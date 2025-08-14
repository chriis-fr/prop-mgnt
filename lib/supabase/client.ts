import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types for TypeScript
export interface User {
  id: string
  email: string
  full_name: string
  phone?: string
  role: "admin" | "caretaker" | "tenant"
  created_at: string
  updated_at: string
}

export interface Property {
  id: string
  name: string
  address: string
  description?: string
  total_units: number
  caretaker_id?: string
  created_at: string
  updated_at: string
}

export interface Unit {
  id: string
  property_id: string
  unit_number: string
  unit_type: string
  monthly_rent: number
  status: "vacant" | "occupied" | "maintenance"
  created_at: string
  updated_at: string
}

export interface Tenant {
  id: string
  user_id?: string
  id_number: string
  full_name: string
  phone: string
  email?: string
  emergency_contact?: string
  emergency_phone?: string
  unit_id?: string
  lease_start_date?: string
  lease_end_date?: string
  deposit_amount?: number
  status: "active" | "inactive" | "pending"
  created_at: string
  updated_at: string
}

export interface Payment {
  id: string
  tenant_id: string
  unit_id: string
  amount: number
  payment_type: string
  payment_method?: string
  payment_date?: string
  due_date: string
  status: "pending" | "paid" | "overdue" | "partial"
  reference_number?: string
  notes?: string
  created_at: string
  updated_at: string
}

export interface UtilityBill {
  id: string
  unit_id: string
  bill_type: string
  amount: number
  billing_period_start: string
  billing_period_end: string
  due_date: string
  status: "pending" | "paid" | "overdue"
  meter_reading_previous?: number
  meter_reading_current?: number
  rate_per_unit?: number
  created_at: string
  updated_at: string
}

export interface MaintenanceRequest {
  id: string
  tenant_id: string
  unit_id: string
  title: string
  description: string
  priority: "low" | "medium" | "high" | "urgent"
  status: "pending" | "in_progress" | "completed" | "cancelled"
  assigned_to?: string
  estimated_cost?: number
  actual_cost?: number
  completed_at?: string
  created_at: string
  updated_at: string
}
