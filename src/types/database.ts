/**
 * RentEase DBMS Entities & Domain Types
 * Matches the exact 8 relational tables required for the B.Tech CSE presentation.
 */

export type PropertyType = 'Apartment' | 'Villa' | 'Condo' | 'Townhouse' | 'Studio';
export type AvailabilityStatus = 'Available' | 'Rented' | 'Under Maintenance' | 'Inactive';
export type ListingStatus = 'Active' | 'Expired' | 'Draft' | 'Archived';
export type LeaseStatus = 'Active' | 'Pending' | 'Terminated' | 'Expired';
export type PaymentMethod = 'Credit Card' | 'Debit Card' | 'Bank Transfer' | 'UPI' | 'Cash' | 'Cheque';
export type PaymentStatus = 'Completed' | 'Pending' | 'Failed' | 'Refunded';
export type LeadStatus = 'Pending' | 'Contacted' | 'Scheduled' | 'Approved' | 'Rejected';
export type TicketStatus = 'Open' | 'In Progress' | 'Resolved' | 'Closed';
export type UserRole = 'landlord' | 'tenant' | 'admin';

// TABLE 1: LANDLORD
export interface Landlord {
  landlord_id: number;
  name: string;
  email: string;
  phone: string;
  password_hash?: string;
  address: string;
  created_at: string;
}

// TABLE 2: PROPERTY
export interface Property {
  property_id: number;
  landlord_id: number;
  title: string;
  description: string;
  address: string;
  city: string;
  property_type: PropertyType;
  bedrooms: number;
  bathrooms: number;
  monthly_rent: number;
  security_deposit: number;
  availability_status: AvailabilityStatus;
  created_at: string;
  image_url?: string; // Optional presentation asset
  landlord_name?: string;
  landlord_email?: string;
  landlord_phone?: string;
}

// TABLE 3: LISTING
export interface Listing {
  listing_id: number;
  property_id: number;
  listing_date: string;
  listing_status: ListingStatus;
  expiry_date: string;
  property_title?: string;
  city?: string;
}

// TABLE 4: TENANT
export interface Tenant {
  tenant_id: number;
  name: string;
  email: string;
  phone: string;
  password_hash?: string;
  address: string;
  created_at: string;
}

// TABLE 5: LEASE
export interface Lease {
  lease_id: number;
  property_id: number;
  tenant_id: number;
  start_date: string;
  end_date: string;
  monthly_rent: number;
  security_deposit: number;
  lease_status: LeaseStatus;
  property_title?: string;
  city?: string;
  tenant_name?: string;
  tenant_email?: string;
  landlord_name?: string;
}

// TABLE 6: PAYMENT
export interface Payment {
  payment_id: number;
  lease_id: number;
  tenant_id: number;
  amount: number;
  payment_date: string;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  property_title?: string;
  tenant_name?: string;
}

// TABLE 7: LEAD
export interface Lead {
  lead_id: number;
  property_id: number;
  tenant_name: string;
  tenant_email: string;
  tenant_phone: string;
  inquiry_message: string;
  lead_status: LeadStatus;
  created_at: string;
  property_title?: string;
  city?: string;
  landlord_id?: number;
}

// TABLE 8: MAINTENANCE_TICKET
export interface MaintenanceTicket {
  ticket_id: number;
  property_id: number;
  tenant_id: number;
  lead_id?: number | null;
  issue_description: string;
  ticket_status: TicketStatus;
  created_at: string;
  property_title?: string;
  tenant_name?: string;
  landlord_name?: string;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  address?: string;
}

export interface AdminStatistics {
  total_landlords: number;
  total_tenants: number;
  total_properties: number;
  active_listings: number;
  active_leases: number;
  total_payments_sum: number;
  pending_leads: number;
  open_maintenance_tickets: number;
}

export interface BackendConnectionStatus {
  isChecking: boolean;
  isConnected: boolean;
  host: string;
  port: number;
  database: string;
  version?: string;
  serverTime?: string;
  error?: string | null;
}
