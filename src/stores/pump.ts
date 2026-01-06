import { create } from "zustand";
import type { Pump, Nozzle, Tank, FuelPrice, PumpStatusEvent, PumpStatus } from "@/types";
import { api } from "@/lib/api";
import { socketClient } from "@/lib/socket";

// Helper to normalize pump data from API (snake_case) to our types (camelCase)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizePump(apiPump: any): Pump {
  // Get nozzles array - handle different possible field names
  const nozzlesArray = apiPump.nozzles || apiPump.Nozzles || [];

  // Log pump structure in development if nozzles are missing
  if (process.env.NODE_ENV === 'development' && nozzlesArray.length === 0) {
    console.log('Pump data structure (no nozzles found):', Object.keys(apiPump));
  }

  return {
    id: apiPump.id,
    pumpNo: apiPump.pumpNo ?? apiPump.pump_no ?? apiPump.PumpNo ?? apiPump.no ?? 1,
    name: apiPump.name ?? apiPump.Name ?? `Pump ${apiPump.pumpNo ?? apiPump.pump_no ?? apiPump.PumpNo ?? 1}`,
    status: (apiPump.status ?? apiPump.Status ?? 0) as PumpStatus,
    statusName: apiPump.statusName ?? apiPump.status_name ?? apiPump.StatusName ?? "Unknown",
    // Handle both current_volume/current_amount and volume/amount field names
    volume: apiPump.current_volume ?? apiPump.volume ?? apiPump.Volume ?? 0,
    amount: apiPump.current_amount ?? apiPump.amount ?? apiPump.Amount ?? 0,
    unitPrice: apiPump.unitPrice ?? apiPump.unit_price ?? apiPump.UnitPrice ?? 0,
    productCode: apiPump.productCode ?? apiPump.product_code ?? apiPump.ProductCode ?? 0,
    lastPollAt: apiPump.lastPollAt ?? apiPump.last_poll_at ?? apiPump.LastPollAt,
    nozzles: nozzlesArray.map(normalizeNozzle),
  };
}

// Helper to normalize nozzle data
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeNozzle(apiNozzle: any): Nozzle {
  // Log to debug if nozzle data structure is unexpected
  if (process.env.NODE_ENV === 'development' && !apiNozzle.nozzleNo && !apiNozzle.nozzle_no && !apiNozzle.NozzleNo) {
    console.log('Nozzle data structure:', apiNozzle);
  }

  // Parse nozzle_number which may come as string "1" from API
  const nozzleNumber = apiNozzle.nozzle_number ? parseInt(apiNozzle.nozzle_number, 10) : null;

  return {
    id: apiNozzle.id,
    // Handle multiple possible field name formats
    nozzleNo: apiNozzle.nozzleNo ?? apiNozzle.nozzle_no ?? nozzleNumber ?? apiNozzle.NozzleNo ?? apiNozzle.no ?? apiNozzle.number ?? 1,
    tankNo: apiNozzle.tankNo ?? apiNozzle.tank_no ?? apiNozzle.TankNo ?? 1,
    productCode: apiNozzle.productCode ?? apiNozzle.product_code ?? apiNozzle.ProductCode ?? 1,
    productName: apiNozzle.productName ?? apiNozzle.product_name ?? apiNozzle.ProductName ?? apiNozzle.fuel_type ?? null,
    unitPrice: apiNozzle.unitPrice ?? apiNozzle.unit_price ?? apiNozzle.price_per_liter ?? apiNozzle.UnitPrice ?? apiNozzle.price ?? 0,
  };
}

interface PumpState {
  pumps: Pump[];
  tanks: Tank[];
  prices: FuelPrice[];
  selectedPump: Pump | null;
  selectedNozzle: Nozzle | null;
  isLoading: boolean;
  error: string | null;
  isConnected: boolean;
  pollingInterval: NodeJS.Timeout | null;

  // Actions
  fetchPumps: () => Promise<void>;
  fetchStationPumps: (stationId: number) => Promise<void>;
  fetchTanks: () => Promise<void>;
  fetchPrices: () => Promise<void>;
  selectPump: (pump: Pump | null) => void;
  selectNozzle: (nozzle: Nozzle | null) => void;
  updatePumpStatus: (statusEvents: PumpStatusEvent[]) => void;
  startPolling: (stationId: number, intervalMs?: number) => void;
  stopPolling: () => void;
  connectSocket: (token?: string) => void;
  disconnectSocket: () => void;
  clearError: () => void;
}

export const usePumpStore = create<PumpState>((set, get) => ({
  pumps: [],
  tanks: [],
  prices: [],
  selectedPump: null,
  selectedNozzle: null,
  isLoading: false,
  error: null,
  isConnected: false,
  pollingInterval: null,

  fetchPumps: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.getPumpList();
      if (response.code === 200 && response.data) {
        // Normalize pump data to handle snake_case from API
        const normalizedPumps = response.data.map(normalizePump);
        set({ pumps: normalizedPumps, isLoading: false });
      } else {
        throw new Error(response.message || "Failed to fetch pumps");
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to fetch pumps",
        isLoading: false,
      });
    }
  },

  fetchStationPumps: async (stationId: number) => {
    try {
      const response = await api.getStationPumps(stationId);
      if (response.code === 200 && response.data) {
        // Normalize pump data to handle snake_case from API
        const normalizedPumps = response.data.map(normalizePump);
        set({ pumps: normalizedPumps });
      }
    } catch (error) {
      console.error("Failed to fetch station pumps:", error);
    }
  },

  fetchTanks: async () => {
    try {
      const response = await api.getTanks();
      if (response.code === 200 && response.data) {
        set({ tanks: response.data });
      }
    } catch (error) {
      console.error("Failed to fetch tanks:", error);
    }
  },

  fetchPrices: async () => {
    try {
      const response = await api.getPrices();
      if (response.code === 200 && response.data) {
        set({ prices: response.data });
      }
    } catch (error) {
      console.error("Failed to fetch prices:", error);
    }
  },

  selectPump: (pump: Pump | null) => {
    set({ selectedPump: pump, selectedNozzle: null });
  },

  selectNozzle: (nozzle: Nozzle | null) => {
    set({ selectedNozzle: nozzle });
  },

  updatePumpStatus: (statusEvents: PumpStatusEvent[]) => {
    const { pumps } = get();
    const updatedPumps = pumps.map((pump) => {
      const statusEvent = statusEvents.find((e) => e.pump_no === pump.pumpNo);
      if (statusEvent) {
        return {
          ...pump,
          status: statusEvent.status,
          volume: statusEvent.current_volume ?? pump.volume,
          amount: statusEvent.current_amount ?? pump.amount,
          unitPrice: statusEvent.current_unit_price ?? pump.unitPrice,
          productCode: statusEvent.current_product_code ?? pump.productCode,
        };
      }
      return pump;
    });
    set({ pumps: updatedPumps });
  },

  startPolling: (stationId: number, intervalMs: number = 3000) => {
    // Clear any existing interval
    const existingInterval = get().pollingInterval;
    if (existingInterval) {
      clearInterval(existingInterval);
    }

    // Start new polling interval
    const interval = setInterval(() => {
      get().fetchStationPumps(stationId);
    }, intervalMs);

    set({ pollingInterval: interval });
  },

  stopPolling: () => {
    const interval = get().pollingInterval;
    if (interval) {
      clearInterval(interval);
      set({ pollingInterval: null });
    }
  },

  connectSocket: (token?: string) => {
    socketClient.connect(token);

    socketClient.onConnected(() => {
      set({ isConnected: true });
      socketClient.subscribeToPumps();
    });

    socketClient.onDisconnected(() => {
      set({ isConnected: false });
    });

    socketClient.onPumpStatus((data) => {
      get().updatePumpStatus(data);
    });
  },

  disconnectSocket: () => {
    socketClient.unsubscribeFromPumps();
    socketClient.disconnect();
    set({ isConnected: false });
  },

  clearError: () => set({ error: null }),
}));
