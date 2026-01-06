import { io, Socket } from "socket.io-client";
import type { PumpStatusEvent, OrderUpdateEvent, ConnectionStatusEvent } from "@/types";

type SocketEventHandler<T> = (data: T) => void;

class SocketClient {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 10;
  private reconnectDelay = 1000;

  // Event handlers storage
  private pumpStatusHandlers: Set<SocketEventHandler<PumpStatusEvent[]>> = new Set();
  private orderUpdateHandlers: Set<SocketEventHandler<OrderUpdateEvent>> = new Set();
  private connectionStatusHandlers: Set<SocketEventHandler<ConnectionStatusEvent>> = new Set();
  private connectedHandlers: Set<() => void> = new Set();
  private disconnectedHandlers: Set<() => void> = new Set();

  connect(token?: string) {
    if (this.socket?.connected) {
      return;
    }

    const socketUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

    this.socket = io(socketUrl, {
      auth: token ? { token } : undefined,
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: this.maxReconnectAttempts,
      reconnectionDelay: this.reconnectDelay,
    });

    this.setupEventListeners();
  }

  private setupEventListeners() {
    if (!this.socket) return;

    this.socket.on("connect", () => {
      console.log("Socket connected");
      this.reconnectAttempts = 0;
      this.connectedHandlers.forEach((handler) => handler());
    });

    this.socket.on("disconnect", (reason) => {
      console.log("Socket disconnected:", reason);
      this.disconnectedHandlers.forEach((handler) => handler());
    });

    this.socket.on("connect_error", (error) => {
      console.error("Socket connection error:", error);
      this.reconnectAttempts++;
    });

    // Pump status events
    this.socket.on("pump:status", (data: PumpStatusEvent[]) => {
      this.pumpStatusHandlers.forEach((handler) => handler(data));
    });

    // Order events
    this.socket.on("order:updated", (data: OrderUpdateEvent) => {
      this.orderUpdateHandlers.forEach((handler) => handler(data));
    });

    this.socket.on("order:completed", (data: OrderUpdateEvent) => {
      this.orderUpdateHandlers.forEach((handler) => handler(data));
    });

    // Connection status events
    this.socket.on("connection:status", (data: ConnectionStatusEvent) => {
      this.connectionStatusHandlers.forEach((handler) => handler(data));
    });

    this.socket.on("sync:mode", (data: { mode: string }) => {
      this.connectionStatusHandlers.forEach((handler) =>
        handler({ ...data, central: true, petech: true } as ConnectionStatusEvent)
      );
    });

    this.socket.on("connection:central", (data: { connected: boolean }) => {
      this.connectionStatusHandlers.forEach((handler) =>
        handler({ central: data.connected, petech: true, mode: "online" })
      );
    });

    this.socket.on("connection:petech", (data: { connected: boolean }) => {
      this.connectionStatusHandlers.forEach((handler) =>
        handler({ central: true, petech: data.connected, mode: "online" })
      );
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  // Subscription methods
  subscribeToPumps() {
    this.socket?.emit("subscribe:pumps");
  }

  unsubscribeFromPumps() {
    this.socket?.emit("unsubscribe:pumps");
  }

  subscribeToOrder(orderId: number) {
    this.socket?.emit("subscribe:order", { orderId });
  }

  unsubscribeFromOrder(orderId: number) {
    this.socket?.emit("unsubscribe:order", { orderId });
  }

  // Event handler registration
  onPumpStatus(handler: SocketEventHandler<PumpStatusEvent[]>) {
    this.pumpStatusHandlers.add(handler);
    return () => this.pumpStatusHandlers.delete(handler);
  }

  onOrderUpdate(handler: SocketEventHandler<OrderUpdateEvent>) {
    this.orderUpdateHandlers.add(handler);
    return () => this.orderUpdateHandlers.delete(handler);
  }

  onConnectionStatus(handler: SocketEventHandler<ConnectionStatusEvent>) {
    this.connectionStatusHandlers.add(handler);
    return () => this.connectionStatusHandlers.delete(handler);
  }

  onConnected(handler: () => void) {
    this.connectedHandlers.add(handler);
    return () => this.connectedHandlers.delete(handler);
  }

  onDisconnected(handler: () => void) {
    this.disconnectedHandlers.add(handler);
    return () => this.disconnectedHandlers.delete(handler);
  }

  // Utility methods
  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }

  ping() {
    this.socket?.emit("ping");
  }
}

// Export singleton instance
export const socketClient = new SocketClient();
