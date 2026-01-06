import { create } from "zustand";
import type {
  Order,
  CreateOrderRequest,
  CreateOrderResponse,
  FuelingType,
  PaymentType,
  OrderUpdateEvent,
} from "@/types";
import { api } from "@/lib/api";
import { socketClient } from "@/lib/socket";

interface OrderState {
  currentOrder: Order | null;
  currentOrderResponse: CreateOrderResponse | null;
  orders: Order[];
  isLoading: boolean;
  error: string | null;

  // Actions
  createOrder: (data: CreateOrderRequest) => Promise<CreateOrderResponse>;
  fetchOrder: (orderId: number) => Promise<void>;
  fetchCurrentOrders: () => Promise<void>;
  authorizeOrder: (orderId: number) => Promise<void>;
  cancelOrder: (orderId: number) => Promise<void>;
  startFueling: (orderId: number) => Promise<void>;
  endFueling: (orderId: number) => Promise<void>;
  processPayment: (orderId: number, paymentMethod: PaymentType, amount: number) => Promise<void>;
  subscribeToOrder: (orderId: number) => void;
  unsubscribeFromOrder: (orderId: number) => void;
  setCurrentOrder: (order: Order | null) => void;
  updateOrder: (order: Order) => void;
  clearError: () => void;
  reset: () => void;
}

export const useOrderStore = create<OrderState>((set, get) => ({
  currentOrder: null,
  currentOrderResponse: null,
  orders: [],
  isLoading: false,
  error: null,

  createOrder: async (data: CreateOrderRequest) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.createOrder(data);
      // Accept both 200 and 201 (created) as success codes
      if ((response.code === 200 || response.code === 201) && response.data) {
        set({ currentOrderResponse: response.data, isLoading: false });
        return response.data;
      } else {
        throw new Error(response.message || "Failed to create order");
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to create order";
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  fetchOrder: async (orderId: number) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.getOrder(orderId);
      if (response.code === 200 && response.data) {
        set({ currentOrder: response.data, isLoading: false });
      } else {
        throw new Error(response.message || "Failed to fetch order");
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to fetch order",
        isLoading: false,
      });
    }
  },

  fetchCurrentOrders: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.getCurrentOrders();
      if (response.code === 200 && response.data) {
        set({ orders: response.data, isLoading: false });
      } else {
        throw new Error(response.message || "Failed to fetch orders");
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to fetch orders",
        isLoading: false,
      });
    }
  },

  authorizeOrder: async (orderId: number) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.authorizeOrder(orderId);
      if (response.code === 200 && response.data) {
        set({ currentOrder: response.data, isLoading: false });
      } else {
        throw new Error(response.message || "Failed to authorize order");
      }
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : "Failed to authorize order",
        isLoading: false,
      });
      throw error;
    }
  },

  cancelOrder: async (orderId: number) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.cancelOrder(orderId);
      if (response.code === 200 && response.data) {
        set({ currentOrder: response.data, isLoading: false });
      } else {
        throw new Error(response.message || "Failed to cancel order");
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to cancel order",
        isLoading: false,
      });
      throw error;
    }
  },

  startFueling: async (orderId: number) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.startFueling(orderId);
      if (response.code === 200 && response.data) {
        set({ currentOrder: response.data, isLoading: false });
      } else {
        throw new Error(response.message || "Failed to start fueling");
      }
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : "Failed to start fueling",
        isLoading: false,
      });
      throw error;
    }
  },

  endFueling: async (orderId: number) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.endFueling(orderId);
      // API returns { status, final_liters, final_amount, completed_at } not the full Order
      if (response.code === 200) {
        set({ isLoading: false });
      } else {
        throw new Error(response.message || "Failed to end fueling");
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to end fueling",
        isLoading: false,
      });
      throw error;
    }
  },

  processPayment: async (orderId: number, paymentMethod: PaymentType, amount: number) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.processPayment(orderId, {
        payment_method: paymentMethod,
        amount: amount,
      });
      if (response.code === 200 && response.data) {
        set({ currentOrder: response.data, isLoading: false });
      } else {
        throw new Error(response.message || "Failed to process payment");
      }
    } catch (error) {
      set({
        error:
          error instanceof Error ? error.message : "Failed to process payment",
        isLoading: false,
      });
      throw error;
    }
  },

  subscribeToOrder: (orderId: number) => {
    socketClient.subscribeToOrder(orderId);

    socketClient.onOrderUpdate((data: OrderUpdateEvent) => {
      if (data.orderId === orderId) {
        get().updateOrder(data.order);
      }
    });
  },

  unsubscribeFromOrder: (orderId: number) => {
    socketClient.unsubscribeFromOrder(orderId);
  },

  setCurrentOrder: (order: Order | null) => {
    set({ currentOrder: order });
  },

  updateOrder: (order: Order) => {
    set({ currentOrder: order });
    // Also update in orders list if present
    const { orders } = get();
    const updatedOrders = orders.map((o) => (o.id === order.id ? order : o));
    set({ orders: updatedOrders });
  },

  clearError: () => set({ error: null }),

  reset: () =>
    set({
      currentOrder: null,
      currentOrderResponse: null,
      orders: [],
      isLoading: false,
      error: null,
    }),
}));
