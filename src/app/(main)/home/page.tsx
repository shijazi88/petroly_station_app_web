"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { BottomNav } from "@/components/layout/BottomNav";
import { NozzleCard } from "@/components/NozzleCard";
import { usePumpStore } from "@/stores/pump";
import { useAuthStore } from "@/stores/auth";
import type { Pump, Nozzle, PumpStatus } from "@/types";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

// Pump status 0 = Idle (can be selected)
const IDLE_STATUS: PumpStatus = 0;

export default function HomePage() {
  const router = useRouter();
  const { station } = useAuthStore();
  const { pumps, tanks, fetchPumps, fetchTanks, fetchPrices, fetchStationPumps, startPolling, stopPolling } = usePumpStore();
  const scrollRef = useRef<HTMLDivElement>(null);

  const [selectedPumpFilter, setSelectedPumpFilter] = useState<string>("all");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!station) {
      router.push("/login");
      return;
    }

    const loadData = async () => {
      setIsLoading(true);
      api.loadToken();
      await Promise.all([
        fetchStationPumps(station.id),
        fetchTanks(),
        fetchPrices()
      ]);
      setIsLoading(false);

      // Start polling for pump status updates every 3 seconds
      startPolling(station.id, 3000);
    };

    loadData();

    // Cleanup: stop polling when component unmounts
    return () => {
      stopPolling();
    };
  }, [station, router, fetchStationPumps, fetchTanks, fetchPrices, startPolling, stopPolling]);

  const filteredPumps =
    selectedPumpFilter === "all"
      ? pumps
      : pumps.filter((p) => p.pumpNo.toString() === selectedPumpFilter);

  const getTankForNozzle = (nozzle: Nozzle) => {
    return tanks.find((t) => t.tank_no === nozzle.tankNo);
  };

  // Check if pump is available (idle status = 0)
  const isPumpAvailable = (pump: Pump) => {
    return pump.status === IDLE_STATUS;
  };

  const handleNozzleClick = (pump: Pump, nozzle: Nozzle) => {
    // Only allow selection if pump is idle
    if (!isPumpAvailable(pump)) {
      return;
    }
    // Navigate to authenticate page first, then to order
    router.push(`/authenticate?pump=${pump.pumpNo}&nozzle=${nozzle.nozzleNo}`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header
        showPumpSelector={true}
        selectedPump={station?.name || "Station"}
      />

      <main className="px-4 -mt-4">
        <div className="bg-white rounded-t-3xl min-h-[calc(100vh-120px)] p-4">
          {/* Pump Filter - Horizontal Scroll Pills */}
          <div className="mb-6">
            <div
              ref={scrollRef}
              className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              <button
                onClick={() => setSelectedPumpFilter("all")}
                className={cn(
                  "px-5 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all",
                  selectedPumpFilter === "all"
                    ? "bg-primary text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                )}
              >
                All
              </button>
              {pumps.map((pump) => (
                <button
                  key={pump.pumpNo}
                  onClick={() => setSelectedPumpFilter(pump.pumpNo.toString())}
                  className={cn(
                    "px-5 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all",
                    selectedPumpFilter === pump.pumpNo.toString()
                      ? "bg-primary text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  )}
                >
                  Pump {pump.pumpNo}
                </button>
              ))}
            </div>
          </div>

          {/* Pumps with Nozzles */}
          <div className="space-y-6">
            {filteredPumps.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                No pumps available
              </div>
            ) : (
              filteredPumps.map((pump) => (
                <div key={pump.pumpNo}>
                  {/* Pump Header */}
                  <h3 className="text-base font-bold text-gray-900 mb-3">
                    Pump {pump.pumpNo}
                  </h3>

                  {/* Nozzles Grid - 2 columns */}
                  <div className="grid grid-cols-2 gap-3">
                    {(pump.nozzles || []).map((nozzle) => (
                      <NozzleCard
                        key={`${pump.pumpNo}-${nozzle.nozzleNo}`}
                        nozzle={nozzle}
                        pumpNo={pump.pumpNo}
                        tank={getTankForNozzle(nozzle)}
                        onClick={() => handleNozzleClick(pump, nozzle)}
                        compact
                        pumpStatus={pump.status}
                        pumpStatusName={pump.statusName}
                        disabled={!isPumpAvailable(pump)}
                      />
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
