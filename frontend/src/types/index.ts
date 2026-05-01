// --- Enums ---
export type UserRole = 'admin' | 'officer' | 'driver'
export type VehicleType = 'car' | 'truck' | 'motorcycle' | 'ev' | 'van'
export type SpotType = 'regular' | 'handicap' | 'ev' | 'reserved' | 'motorcycle'
export type SpotStatus = 'available' | 'occupied' | 'reserved' | 'out_of_service'
export type SessionStatus = 'active' | 'completed' | 'cancelled'
export type CitationStatus = 'unpaid' | 'paid' | 'appealed' | 'dismissed' | 'under_review'
export type ViolationType =
  | 'expired_meter'
  | 'no_permit'
  | 'handicap_violation'
  | 'wrong_spot_type'
  | 'blocking_fire_lane'
  | 'double_parking'
  | 'no_parking_zone'
  | 'other'
export type PermitType = 'weekly' | 'monthly' | 'annual'
export type PermitStatus = 'active' | 'expired' | 'revoked'
export type PaymentType = 'session' | 'citation' | 'permit'
export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'refunded'
export type PaymentMethod = 'credit_card' | 'debit_card' | 'cash' | 'mobile_pay'

// --- Paginated Response ---
export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  page_size: number
  pages: number
}

// --- Auth ---
export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  password: string
  full_name: string
  phone?: string
}

export interface TokenResponse {
  access_token: string
  refresh_token: string
  token_type: string
}

// --- User ---
export interface User {
  id: number
  email: string
  full_name: string
  phone?: string
  role: UserRole
  is_active: boolean
  created_at: string
}

// --- Vehicle ---
export interface Vehicle {
  id: number
  plate_number: string
  make?: string
  model?: string
  color?: string
  year?: number
  vehicle_type: VehicleType
  owner_id?: number
  created_at: string
}

export interface VehicleCreate {
  plate_number: string
  make?: string
  model?: string
  color?: string
  year?: number
  vehicle_type?: VehicleType
  owner_id?: number
}

// --- Parking Lot ---
export interface ParkingLot {
  id: number
  name: string
  address?: string
  total_floors: number
  hourly_rate: number
  daily_max_rate?: number
  description?: string
  created_at: string
}

export interface ParkingLotOccupancy {
  lot_id: number
  lot_name: string
  total_spots: number
  available: number
  occupied: number
  reserved: number
  out_of_service: number
  occupancy_rate: number
}

// --- Parking Spot ---
export interface ParkingSpot {
  id: number
  lot_id: number
  spot_number: string
  floor: number
  spot_type: SpotType
  status: SpotStatus
}

// --- Session ---
export interface ParkingSession {
  id: number
  vehicle_id?: number
  spot_id?: number
  entry_time: string
  exit_time?: string
  fee?: number
  status: SessionStatus
  duration_minutes?: number
  plate_number?: string
  spot_number?: string
  lot_name?: string
}

export interface SessionEnter {
  plate_number: string
  spot_id: number
}

// --- Citation ---
export interface Citation {
  id: number
  vehicle_id?: number
  spot_id?: number
  officer_id?: number
  violation_type: ViolationType
  fine_amount: number
  notes?: string
  appeal_notes?: string
  status: CitationStatus
  issued_at: string
  updated_at?: string
  plate_number?: string
  officer_name?: string
}

export interface CitationCreate {
  vehicle_id: number
  spot_id?: number
  violation_type: ViolationType
  fine_amount: number
  notes?: string
}

// --- Permit ---
export interface Permit {
  id: number
  vehicle_id: number
  lot_id: number
  permit_type: PermitType
  start_date: string
  end_date: string
  status: PermitStatus
  created_at: string
  plate_number?: string
  lot_name?: string
  days_remaining?: number
}

export interface PermitCreate {
  vehicle_id: number
  lot_id: number
  permit_type: PermitType
  start_date: string
  end_date: string
}

// --- Payment ---
export interface Payment {
  id: number
  user_id?: number
  session_id?: number
  citation_id?: number
  permit_id?: number
  amount: number
  payment_type: PaymentType
  payment_method: PaymentMethod
  status: PaymentStatus
  transaction_ref?: string
  created_at: string
}

export interface PaymentCreate {
  session_id?: number
  citation_id?: number
  permit_id?: number
  amount: number
  payment_type: PaymentType
  payment_method?: PaymentMethod
}

// --- Reports ---
export interface OccupancyReport {
  lot_id: number
  lot_name: string
  total: number
  occupied: number
  available: number
  reserved: number
  out_of_service: number
  occupancy_rate: number
}

export interface RevenueReport {
  total_revenue: number
  by_type: Record<string, number>
  daily: { date: string; revenue: number }[]
  period_days: number
}

export interface CitationReport {
  total_citations: number
  total_fines_issued: number
  by_violation_type: Record<string, number>
  by_status: Record<string, number>
}
