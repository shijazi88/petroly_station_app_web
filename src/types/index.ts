// API Response Types
export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

// Authentication Types
export interface LoginRequest {
  employee_id: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  employee: Employee;
}

export interface NfcAuthResponse {
  station_employee_id: string;
}

export interface Employee {
  id: number;
  central_id: number;
  user_id: number;
  employee_id: string;
  nfc_card_id?: string;
  first_name: string;
  last_name: string;
  mobile?: string;
  email?: string;
  position?: string;
  station_id: number;
  status: 'active' | 'inactive';
}

// Station Types
export interface Station {
  id: number;
  name: string;
  location: {
    latitude: number;
    longitude: number;
    address: string;
    distance?: number | null;
  };
  company: {
    id: number;
    name: string;
  };
  status: 'active' | 'inactive' | 'maintenance';
  fuel_types: string[];
  fuel_prices: Record<string, number | null>;
  has_pumps: boolean;
  has_tanks: boolean;
}

// Stations API Response
export interface StationsResponse {
  pagination: {
    current_page: number;
    page_size: number;
    total: number;
    total_pages: number;
    has_more: boolean;
  };
  fuel_prices: unknown[];
  stations: Station[];
}

// Pump Types
export type PumpStatus = 0 | 1 | 2 | 3 | 4;
export const PUMP_STATUS_MAP: Record<PumpStatus, string> = {
  0: 'Idle',
  1: 'Nozzle Up',
  2: 'Authorized',
  3: 'Filling',
  4: 'Offline',
};

export interface Pump {
  id: number;
  pumpNo: number;
  name: string;
  status: PumpStatus;
  statusName: string;
  volume: number;
  amount: number;
  unitPrice: number;
  productCode: number;
  lastPollAt?: string;
  nozzles: Nozzle[];
}

// Nozzle Types
export interface Nozzle {
  id: number;
  nozzleNo: number;
  tankNo: number;
  productCode: number;
  productName: string | null;
  unitPrice: number;
}

// Tank Types
export interface Tank {
  id: number;
  tank_no: number;
  product_code: number;
  product_name: string;
  capacity: number;
  probe_length?: number;
  gross_volume: number;
  net_volume: number;
  fuel_level: number;
  water_level?: number;
  temperature?: number;
  last_poll_at?: string;
}

// Fuel Price Types
export interface FuelPrice {
  id: number;
  product_code: number;
  product_name: string;
  unit_price: number;
  last_poll_at?: string;
}

// Order Types
export type OrderStatus = 'pending' | 'authorized' | 'fueling' | 'completed' | 'cancelled' | 'failed';
export type FuelingType = 'full_tank' | 'specific_amount' | 'specific_volume';
export type PresetType = 'none' | 'volume' | 'amount';
export type PaymentType = 'cash' | 'pos' | 'wallet';

export interface Order {
  id: number;
  central_id?: number;
  local_uuid: string;
  station_id: number;
  pump_id?: number;
  pump_no: number;
  nozzle_id?: number;
  nozzle_no: number;
  employee_id: string;
  client_id?: number;
  car_id?: number;
  fuel_type: string;
  product_code: number;
  fueling_type: FuelingType;
  preset_type: PresetType;
  preset_value?: number;
  amount: number;
  amount_with_vat?: number;
  volume: number;
  unit_price: number;
  vat_percentage: number;
  payment_type?: PaymentType;
  status: OrderStatus;
  authorize_ref_guid?: string;
  petech_record_id?: number;
  rfid?: string;
  start_fueling_date?: string;
  end_fueling_date?: string;
  is_synced: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderRequest {
  station_id: number | string;
  pump_no: number | string;
  nozzle_no: number | string;
  fueling_type: FuelingType;
  preset_value?: number | string;
  employee_id: string;
  unit_price: number | string;
  auto_authorize: boolean;
  car_id?: number;
  client_id?: number;
  rfid?: string;
}

export interface CreateOrderResponse {
  order_id: number;
  local_uuid: string;
  status: OrderStatus;
  is_synced: boolean;
  created_at: string;
  authorization?: {
    authorized: boolean;
    authorize_ref_guid?: string;
  };
}

export interface UpdateOrderRequest {
  volume?: number;
  amount?: number;
  status?: OrderStatus;
  payment_type?: PaymentType;
}

export interface OrderSummary extends Order {
  customer_name?: string;
  card_id?: string;
  pump_name?: string;
}

// Vehicle Types
export interface Vehicle {
  id: number;
  car_id: string;
  plate_number: string;
  make?: string;
  model?: string;
  year?: number;
  fuel_type?: string;
  client_id?: number;
  client_name?: string;
}

// WebSocket Event Types
export interface PumpStatusEvent {
  pump_no: number;
  status: PumpStatus;
  current_volume?: number;
  current_amount?: number;
  current_unit_price?: number;
  current_product_code?: number;
}

export interface OrderUpdateEvent {
  orderId: number;
  order: Order;
}

export interface ConnectionStatusEvent {
  central: boolean;
  petech: boolean;
  mode: 'online' | 'offline';
}

// UI State Types
export interface FuelingProgress {
  orderId: number;
  volume: number;
  amount: number;
  progress: number;
  status: OrderStatus;
  customerName?: string;
  pricePerLiter: number;
}
