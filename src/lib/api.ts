import axios, { AxiosInstance, AxiosError } from "axios";
import type {
  ApiResponse,
  LoginRequest,
  LoginResponse,
  NfcAuthResponse,
  Employee,
  Station,
  StationsResponse,
  Pump,
  Tank,
  FuelPrice,
  Order,
  CreateOrderRequest,
  CreateOrderResponse,
  UpdateOrderRequest,
  OrderSummary,
  Vehicle,
} from "@/types";

class ApiClient {
  private client: AxiosInstance;
  private token: string | null = null;
  private companyId: string = "1";
  private language: string = "ar";
  private version: string = "1.0.1";

  constructor() {
    // Use empty baseURL to leverage Next.js rewrites proxy (avoids CORS)
    this.client = axios.create({
      baseURL: "",
      timeout: 30000,
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
    });

    // Request interceptor to add auth token and custom headers
    this.client.interceptors.request.use(
      (config) => {
        // Add custom headers
        config.headers["Accept-Language"] = this.language;
        config.headers["version"] = this.version;
        config.headers["company-id"] = this.companyId;

        if (this.token) {
          config.headers.Authorization = `Bearer ${this.token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError<ApiResponse<null>>) => {
        if (error.response?.status === 401) {
          // Token expired or invalid
          this.clearToken();
          if (typeof window !== "undefined") {
            window.location.href = "/login";
          }
        }
        return Promise.reject(error);
      }
    );
  }

  setToken(token: string) {
    this.token = token;
    if (typeof window !== "undefined") {
      localStorage.setItem("auth_token", token);
    }
  }

  clearToken() {
    this.token = null;
    if (typeof window !== "undefined") {
      localStorage.removeItem("auth_token");
    }
  }

  loadToken() {
    if (typeof window !== "undefined") {
      this.token = localStorage.getItem("auth_token");
    }
  }

  getToken(): string | null {
    return this.token;
  }

  setCompanyId(companyId: string) {
    this.companyId = companyId;
    if (typeof window !== "undefined") {
      localStorage.setItem("company_id", companyId);
    }
  }

  setLanguage(language: string) {
    this.language = language;
  }

  // ==================== Auth Endpoints ====================

  async login(data: LoginRequest): Promise<ApiResponse<LoginResponse>> {
    const response = await this.client.post<ApiResponse<LoginResponse>>(
      "/api/v1/employee/login",
      data
    );
    if (response.data.data?.token) {
      this.setToken(response.data.data.token);
    }
    return response.data;
  }

  async getProfile(): Promise<ApiResponse<Employee>> {
    const response = await this.client.get<ApiResponse<Employee>>(
      "/api/v1/employee/profile"
    );
    return response.data;
  }

  async authenticateNfc(cardId: string): Promise<ApiResponse<NfcAuthResponse>> {
    const response = await this.client.post<ApiResponse<NfcAuthResponse>>(
      "/api/v1/authentication/nfc",
      { card_id: cardId }
    );
    return response.data;
  }

  // ==================== Station Endpoints ====================

  async getStations(): Promise<ApiResponse<StationsResponse>> {
    const response = await this.client.get<ApiResponse<StationsResponse>>("/api/v1/stations");
    return response.data;
  }

  async getStation(stationId: number): Promise<ApiResponse<Station>> {
    const response = await this.client.get<ApiResponse<Station>>(
      `/api/v1/stations/${stationId}`
    );
    return response.data;
  }

  async getStationStatus(): Promise<
    ApiResponse<{ mode: string; central: boolean; petech: boolean }>
  > {
    const response = await this.client.get<
      ApiResponse<{ mode: string; central: boolean; petech: boolean }>
    >("/api/v1/station/status");
    return response.data;
  }

  // ==================== Pump Endpoints ====================

  async getPumpStatus(): Promise<ApiResponse<Pump[]>> {
    const response = await this.client.get<ApiResponse<Pump[]>>("/api/v1/pumps/status");
    return response.data;
  }

  async getPumpList(): Promise<ApiResponse<Pump[]>> {
    const response = await this.client.get<ApiResponse<Pump[]>>("/api/v1/pumps/list");
    return response.data;
  }

  async getStationPumps(stationId: number): Promise<ApiResponse<Pump[]>> {
    const response = await this.client.get<ApiResponse<Pump[]>>(`/api/v1/stations/${stationId}/pumps`);
    return response.data;
  }

  async authorizePump(
    pumpId: number,
    data: { nozzle_no: number; preset_type?: string; preset_value?: number }
  ): Promise<ApiResponse<{ authorize_ref_guid: string }>> {
    const response = await this.client.post<
      ApiResponse<{ authorize_ref_guid: string }>
    >(`/api/v1/pumps/${pumpId}/authorize`, data);
    return response.data;
  }

  async cancelPumpAuthorization(
    authorizeGuid: string
  ): Promise<ApiResponse<null>> {
    const response = await this.client.post<ApiResponse<null>>(
      `/api/v1/pumps/cancel/${authorizeGuid}`
    );
    return response.data;
  }

  // ==================== Tank & Prices ====================

  async getTanks(): Promise<ApiResponse<Tank[]>> {
    const response = await this.client.get<ApiResponse<Tank[]>>("/api/v1/station/tanks");
    return response.data;
  }

  async getPrices(): Promise<ApiResponse<FuelPrice[]>> {
    const response = await this.client.get<ApiResponse<FuelPrice[]>>(
      "/api/v1/station/prices"
    );
    return response.data;
  }

  // ==================== Order Endpoints ====================

  async createOrder(data: CreateOrderRequest): Promise<ApiResponse<CreateOrderResponse>> {
    const response = await this.client.post<ApiResponse<CreateOrderResponse>>("/api/v1/orders", data);
    return response.data;
  }

  async getOrder(orderId: number): Promise<ApiResponse<Order>> {
    const response = await this.client.get<ApiResponse<Order>>(
      `/api/v1/orders/${orderId}`
    );
    return response.data;
  }

  async getOrderSummary(orderId: number): Promise<ApiResponse<OrderSummary>> {
    const response = await this.client.get<ApiResponse<OrderSummary>>(
      `/api/v1/orders/${orderId}/summary`
    );
    return response.data;
  }

  async getCurrentOrders(): Promise<ApiResponse<Order[]>> {
    const response = await this.client.get<ApiResponse<Order[]>>(
      "/api/v1/orders/current/list"
    );
    return response.data;
  }

  async getMyOrders(): Promise<ApiResponse<Order[]>> {
    const response = await this.client.get<ApiResponse<Order[]>>(
      "/api/v1/orders/my-orders"
    );
    return response.data;
  }

  async updateOrder(
    orderId: number,
    data: UpdateOrderRequest
  ): Promise<ApiResponse<Order>> {
    const response = await this.client.put<ApiResponse<Order>>(
      `/api/v1/orders/${orderId}`,
      data
    );
    return response.data;
  }

  async authorizeOrder(orderId: number): Promise<ApiResponse<Order>> {
    const response = await this.client.post<ApiResponse<Order>>(
      `/api/v1/orders/${orderId}/authorize`
    );
    return response.data;
  }

  async cancelOrder(orderId: number): Promise<ApiResponse<Order>> {
    const response = await this.client.post<ApiResponse<Order>>(
      `/api/v1/orders/${orderId}/cancel`
    );
    return response.data;
  }

  async startFueling(orderId: number): Promise<ApiResponse<Order>> {
    const response = await this.client.post<ApiResponse<Order>>(
      `/api/v1/orders/${orderId}/fueling/start`
    );
    return response.data;
  }

  async updateFueling(
    orderId: number,
    data: { volume: number; amount: number }
  ): Promise<ApiResponse<Order>> {
    const response = await this.client.put<ApiResponse<Order>>(
      `/api/v1/orders/${orderId}/fueling/update`,
      data
    );
    return response.data;
  }

  async endFueling(orderId: number): Promise<ApiResponse<Order>> {
    const response = await this.client.post<ApiResponse<Order>>(
      `/api/v1/orders/${orderId}/fueling/end`
    );
    return response.data;
  }

  async processPayment(
    orderId: number,
    data: { payment_method: string; amount: number }
  ): Promise<ApiResponse<Order>> {
    const response = await this.client.post<ApiResponse<Order>>(
      `/api/v1/orders/${orderId}/payment`,
      data
    );
    return response.data;
  }

  // ==================== Vehicle Endpoints ====================

  async getVehicleByQr(carId: string): Promise<ApiResponse<Vehicle>> {
    const response = await this.client.get<ApiResponse<Vehicle>>(
      `/api/v1/vehicles/qr/${carId}`
    );
    return response.data;
  }
}

// Export singleton instance
export const api = new ApiClient();
