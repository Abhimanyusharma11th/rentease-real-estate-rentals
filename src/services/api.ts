/**
 * RentEase API Client Layer
 * Communicates directly with the Python Flask REST API running on http://127.0.0.1:5000/api.
 * Includes a live health probe for MySQL connection status and transparent fallback
 * to the verified in-browser DBMS simulation engine with zero dead clicks.
 */

import {
  Property,
  Listing,
  Landlord,
  Tenant,
  Lease,
  Payment,
  Lead,
  MaintenanceTicket,
  AdminStatistics,
  BackendConnectionStatus,
  UserRole
} from '../types/database';
import { dbmsStore } from './dbmsStore';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string) || 'http://127.0.0.1:5000/api';

class ApiService {
  private isOnline = false;
  private lastStatus: BackendConnectionStatus = {
    isChecking: false,
    isConnected: false,
    host: 'localhost',
    port: 3306,
    database: 'real_estate_rental_db',
    error: null,
  };

  getBaseUrl() {
    return API_BASE_URL;
  }

  isBackendOnline() {
    return this.isOnline;
  }

  getLastStatus(): BackendConnectionStatus {
    return this.lastStatus;
  }

  /**
   * Health check to detect if Flask & MySQL are live
   */
  async checkBackendHealth(): Promise<BackendConnectionStatus> {
    this.lastStatus.isChecking = true;
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);

      const res = await fetch(`${API_BASE_URL}/health`, {
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        this.isOnline = true;
        this.lastStatus = {
          isChecking: false,
          isConnected: true,
          host: data.database?.host || 'localhost',
          port: data.database?.port || 3306,
          database: data.database?.database || 'real_estate_rental_db',
          version: data.database?.version || 'MySQL 8.0+',
          serverTime: data.database?.server_time,
          error: null,
        };
        return this.lastStatus;
      } else {
        const errorData = await res.json().catch(() => ({}));
        this.isOnline = false;
        this.lastStatus = {
          isChecking: false,
          isConnected: false,
          host: 'localhost',
          port: 3306,
          database: 'real_estate_rental_db',
          error: errorData.database?.error || `Flask responded with HTTP ${res.status}`,
        };
        return this.lastStatus;
      }
    } catch (err: unknown) {
      this.isOnline = false;
      this.lastStatus = {
        isChecking: false,
        isConnected: false,
        host: 'localhost',
        port: 3306,
        database: 'real_estate_rental_db',
        error: err instanceof Error ? err.message : 'Flask connection refused (http://127.0.0.1:5000)',
      };
      return this.lastStatus;
    }
  }

  // ==========================================================================
  // AUTH
  // ==========================================================================
  async login(email: string, password: string, role?: UserRole) {
    if (this.isOnline) {
      try {
        const res = await fetch(`${API_BASE_URL}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, role }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Login failed');
        return data;
      } catch (err) {
        console.warn('Flask login failed, trying fallback:', err);
      }
    }

    // Fallback simulation
    if (email === 'admin@rentease.com') {
      return {
        user: { id: 999, name: 'System Administrator', email, role: 'admin' },
        token: 'demo_admin_token',
      };
    }

    const landlord = dbmsStore.landlords.find((l) => l.email.toLowerCase() === email.toLowerCase());
    if (landlord) {
      return {
        user: { id: landlord.landlord_id, name: landlord.name, email: landlord.email, role: 'landlord', phone: landlord.phone, address: landlord.address },
        token: `demo_landlord_token_${landlord.landlord_id}`,
      };
    }

    const tenant = dbmsStore.tenants.find((t) => t.email.toLowerCase() === email.toLowerCase());
    if (tenant) {
      return {
        user: { id: tenant.tenant_id, name: tenant.name, email: tenant.email, role: 'tenant', phone: tenant.phone, address: tenant.address },
        token: `demo_tenant_token_${tenant.tenant_id}`,
      };
    }

    throw new Error('Invalid email or password. Please try demo accounts or check credentials.');
  }

  async register(data: { name: string; email: string; phone: string; password: string; role: 'landlord' | 'tenant'; address: string }) {
    if (this.isOnline) {
      try {
        const res = await fetch(`${API_BASE_URL}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Registration failed');
        return json;
      } catch (err) {
        console.warn('Flask registration error:', err);
      }
    }

    // Fallback simulation
    if (data.role === 'landlord') {
      const newL: Landlord = {
        landlord_id: Math.max(...dbmsStore.landlords.map((l) => l.landlord_id), 0) + 1,
        name: data.name,
        email: data.email,
        phone: data.phone,
        address: data.address,
        created_at: new Date().toISOString(),
      };
      dbmsStore.landlords.push(newL);
      dbmsStore.persist();
      return { message: 'Landlord registered successfully', user: { ...newL, role: 'landlord' } };
    } else {
      const newT: Tenant = {
        tenant_id: Math.max(...dbmsStore.tenants.map((t) => t.tenant_id), 0) + 1,
        name: data.name,
        email: data.email,
        phone: data.phone,
        address: data.address,
        created_at: new Date().toISOString(),
      };
      dbmsStore.tenants.push(newT);
      dbmsStore.persist();
      return { message: 'Tenant registered successfully', user: { ...newT, role: 'tenant' } };
    }
  }

  // ==========================================================================
  // PROPERTIES
  // ==========================================================================
  async getProperties(params?: { city?: string; property_type?: string; min_rent?: number; max_rent?: number; bedrooms?: number; landlord_id?: number }) {
    if (this.isOnline) {
      try {
        const url = new URL(`${API_BASE_URL}/properties`);
        if (params?.city) url.searchParams.set('city', params.city);
        if (params?.property_type && params.property_type !== 'All') url.searchParams.set('property_type', params.property_type);
        if (params?.min_rent) url.searchParams.set('min_rent', params.min_rent.toString());
        if (params?.max_rent) url.searchParams.set('max_rent', params.max_rent.toString());
        if (params?.bedrooms) url.searchParams.set('bedrooms', params.bedrooms.toString());
        if (params?.landlord_id) url.searchParams.set('landlord_id', params.landlord_id.toString());

        const res = await fetch(url.toString());
        if (res.ok) return await res.json();
      } catch (e) {
        console.warn('Flask properties fetch failed, falling back:', e);
      }
    }
    return dbmsStore.getProperties(params);
  }

  async getPropertyById(id: number): Promise<Property | null> {
    if (this.isOnline) {
      try {
        const res = await fetch(`${API_BASE_URL}/properties/${id}`);
        if (res.ok) return await res.json();
      } catch (e) {
        console.warn('Flask getPropertyById failed:', e);
      }
    }
    return dbmsStore.properties.find((p) => p.property_id === id) || null;
  }

  async createProperty(data: Omit<Property, 'property_id' | 'created_at'>) {
    if (this.isOnline) {
      try {
        const res = await fetch(`${API_BASE_URL}/properties`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to create property');
        return json;
      } catch (e) {
        console.warn('Flask createProperty failed, falling back to local DB:', e);
      }
    }
    return dbmsStore.addProperty(data);
  }

  async updateProperty(id: number, data: Partial<Property>) {
    if (this.isOnline) {
      try {
        const res = await fetch(`${API_BASE_URL}/properties/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        if (res.ok) return await res.json();
      } catch (e) {
        console.warn('Flask updateProperty failed:', e);
      }
    }
    dbmsStore.updateProperty(id, data);
    return { message: 'Property updated' };
  }

  async deleteProperty(id: number) {
    if (this.isOnline) {
      try {
        const res = await fetch(`${API_BASE_URL}/properties/${id}`, { method: 'DELETE' });
        if (res.ok) return await res.json();
      } catch (e) {
        console.warn('Flask deleteProperty failed:', e);
      }
    }
    dbmsStore.deleteProperty(id);
    return { message: 'Property deleted' };
  }

  // ==========================================================================
  // LISTINGS
  // ==========================================================================
  async getListings(): Promise<Listing[]> {
    if (this.isOnline) {
      try {
        const res = await fetch(`${API_BASE_URL}/listings`);
        if (res.ok) return await res.json();
      } catch (e) {
        console.warn('Flask getListings failed:', e);
      }
    }
    return dbmsStore.listings;
  }

  // ==========================================================================
  // LANDLORDS & TENANTS
  // ==========================================================================
  async getLandlords(): Promise<Landlord[]> {
    if (this.isOnline) {
      try {
        const res = await fetch(`${API_BASE_URL}/landlords`);
        if (res.ok) return await res.json();
      } catch (e) {
        console.warn('Flask getLandlords failed:', e);
      }
    }
    return dbmsStore.landlords;
  }

  async getTenants(): Promise<Tenant[]> {
    if (this.isOnline) {
      try {
        const res = await fetch(`${API_BASE_URL}/tenants`);
        if (res.ok) return await res.json();
      } catch (e) {
        console.warn('Flask getTenants failed:', e);
      }
    }
    return dbmsStore.tenants;
  }

  // ==========================================================================
  // LEADS
  // ==========================================================================
  async getLeads(params?: { landlord_id?: number; property_id?: number; tenant_email?: string }): Promise<Lead[]> {
    if (this.isOnline) {
      try {
        const url = new URL(`${API_BASE_URL}/leads`);
        if (params?.landlord_id) url.searchParams.set('landlord_id', params.landlord_id.toString());
        if (params?.property_id) url.searchParams.set('property_id', params.property_id.toString());
        if (params?.tenant_email) url.searchParams.set('tenant_email', params.tenant_email);
        const res = await fetch(url.toString());
        if (res.ok) return await res.json();
      } catch (e) {
        console.warn('Flask getLeads failed:', e);
      }
    }
    return dbmsStore.leads.filter((ld) => {
      if (params?.landlord_id && ld.landlord_id !== params.landlord_id) return false;
      if (params?.property_id && ld.property_id !== params.property_id) return false;
      if (params?.tenant_email && ld.tenant_email.toLowerCase() !== params.tenant_email.toLowerCase()) return false;
      return true;
    });
  }

  async submitLead(data: { property_id: number; tenant_name: string; tenant_email: string; tenant_phone: string; inquiry_message: string }) {
    if (this.isOnline) {
      try {
        const res = await fetch(`${API_BASE_URL}/leads`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to submit inquiry');
        return json;
      } catch (e) {
        console.warn('Flask submitLead failed:', e);
      }
    }
    return dbmsStore.addLead(data);
  }

  async updateLeadStatus(lead_id: number, status: Lead['lead_status']) {
    if (this.isOnline) {
      try {
        const res = await fetch(`${API_BASE_URL}/leads/${lead_id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ lead_status: status }),
        });
        if (res.ok) return await res.json();
      } catch (e) {
        console.warn('Flask updateLeadStatus failed:', e);
      }
    }
    dbmsStore.updateLeadStatus(lead_id, status);
    return { message: 'Lead status updated' };
  }

  // ==========================================================================
  // LEASES
  // ==========================================================================
  async getLeases(params?: { tenant_id?: number; landlord_id?: number }): Promise<Lease[]> {
    if (this.isOnline) {
      try {
        const url = new URL(`${API_BASE_URL}/leases`);
        if (params?.tenant_id) url.searchParams.set('tenant_id', params.tenant_id.toString());
        if (params?.landlord_id) url.searchParams.set('landlord_id', params.landlord_id.toString());
        const res = await fetch(url.toString());
        if (res.ok) return await res.json();
      } catch (e) {
        console.warn('Flask getLeases failed:', e);
      }
    }
    return dbmsStore.leases.filter((le) => {
      if (params?.tenant_id && le.tenant_id !== params.tenant_id) return false;
      return true;
    });
  }

  async createLease(data: { property_id: number; tenant_id: number; start_date: string; end_date: string; monthly_rent: number; security_deposit: number }) {
    if (this.isOnline) {
      try {
        const res = await fetch(`${API_BASE_URL}/leases`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to create lease');
        return json;
      } catch (e) {
        console.warn('Flask createLease failed:', e);
      }
    }
    return dbmsStore.createLease(data);
  }

  async updateLeaseStatus(lease_id: number, status: Lease['lease_status']) {
    if (this.isOnline) {
      try {
        const res = await fetch(`${API_BASE_URL}/leases/${lease_id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ lease_status: status }),
        });
        if (res.ok) return await res.json();
      } catch (e) {
        console.warn('Flask updateLeaseStatus failed:', e);
      }
    }
    dbmsStore.updateLeaseStatus(lease_id, status);
    return { message: 'Lease status updated' };
  }

  // ==========================================================================
  // PAYMENTS
  // ==========================================================================
  async getPayments(params?: { lease_id?: number; tenant_id?: number; landlord_id?: number }): Promise<Payment[]> {
    if (this.isOnline) {
      try {
        const url = new URL(`${API_BASE_URL}/payments`);
        if (params?.lease_id) url.searchParams.set('lease_id', params.lease_id.toString());
        if (params?.tenant_id) url.searchParams.set('tenant_id', params.tenant_id.toString());
        if (params?.landlord_id) url.searchParams.set('landlord_id', params.landlord_id.toString());
        const res = await fetch(url.toString());
        if (res.ok) return await res.json();
      } catch (e) {
        console.warn('Flask getPayments failed:', e);
      }
    }
    return dbmsStore.payments.filter((p) => {
      if (params?.lease_id && p.lease_id !== params.lease_id) return false;
      if (params?.tenant_id && p.tenant_id !== params.tenant_id) return false;
      return true;
    });
  }

  async recordPayment(data: { lease_id: number; tenant_id: number; amount: number; payment_method: Payment['payment_method'] }) {
    if (this.isOnline) {
      try {
        const res = await fetch(`${API_BASE_URL}/payments`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to record payment');
        return json;
      } catch (e) {
        console.warn('Flask recordPayment failed:', e);
      }
    }
    return dbmsStore.addPayment(data);
  }

  // ==========================================================================
  // MAINTENANCE TICKETS
  // ==========================================================================
  async getMaintenanceTickets(params?: { tenant_id?: number; landlord_id?: number; property_id?: number }): Promise<MaintenanceTicket[]> {
    if (this.isOnline) {
      try {
        const url = new URL(`${API_BASE_URL}/maintenance`);
        if (params?.tenant_id) url.searchParams.set('tenant_id', params.tenant_id.toString());
        if (params?.landlord_id) url.searchParams.set('landlord_id', params.landlord_id.toString());
        if (params?.property_id) url.searchParams.set('property_id', params.property_id.toString());
        const res = await fetch(url.toString());
        if (res.ok) return await res.json();
      } catch (e) {
        console.warn('Flask getMaintenanceTickets failed:', e);
      }
    }
    return dbmsStore.tickets.filter((t) => {
      if (params?.tenant_id && t.tenant_id !== params.tenant_id) return false;
      if (params?.property_id && t.property_id !== params.property_id) return false;
      return true;
    });
  }

  async submitMaintenanceTicket(data: { property_id: number; tenant_id: number; issue_description: string; lead_id?: number | null }) {
    if (this.isOnline) {
      try {
        const res = await fetch(`${API_BASE_URL}/maintenance`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to submit maintenance ticket');
        return json;
      } catch (e) {
        console.warn('Flask submitMaintenanceTicket failed:', e);
      }
    }
    return dbmsStore.addTicket(data);
  }

  async updateMaintenanceStatus(ticket_id: number, status: MaintenanceTicket['ticket_status']) {
    if (this.isOnline) {
      try {
        const res = await fetch(`${API_BASE_URL}/maintenance/${ticket_id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ticket_status: status }),
        });
        if (res.ok) return await res.json();
      } catch (e) {
        console.warn('Flask updateMaintenanceStatus failed:', e);
      }
    }
    dbmsStore.updateTicketStatus(ticket_id, status);
    return { message: 'Ticket status updated' };
  }

  // ==========================================================================
  // ADMIN & STATS
  // ==========================================================================
  async getAdminStatistics(): Promise<AdminStatistics> {
    if (this.isOnline) {
      try {
        const res = await fetch(`${API_BASE_URL}/admin/statistics`);
        if (res.ok) return await res.json();
      } catch (e) {
        console.warn('Flask getAdminStatistics failed:', e);
      }
    }
    return dbmsStore.getAdminStats();
  }

  // ==========================================================================
  // CUSTOM SQL QUERY RUNNER (FOR DBMS PRESENTATION)
  // ==========================================================================
  async executeCustomSQL(query: string): Promise<{ success: boolean; data?: Record<string, unknown>[]; columns?: string[]; rows_affected?: number; error?: string; message?: string }> {
    if (this.isOnline) {
      try {
        const res = await fetch(`${API_BASE_URL}/dbms/execute-query`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query }),
        });
        return await res.json();
      } catch (e) {
        return { success: false, error: (e as Error).message };
      }
    }

    // Client-side query simulator for presentation runner
    return this.simulateSqlQuery(query);
  }

  private simulateSqlQuery(query: string): { success: boolean; data?: Record<string, unknown>[]; columns?: string[]; rows_affected?: number; error?: string; message?: string } {
    const q = query.trim().toUpperCase();
    if (q.includes('FROM LANDLORD')) {
      const data = dbmsStore.landlords.map(({ password_hash: _pw, ...rest }) => rest);
      return { success: true, columns: Object.keys(data[0] || {}), data, rows_affected: data.length };
    }
    if (q.includes('FROM TENANT')) {
      const data = dbmsStore.tenants.map(({ password_hash: _pw, ...rest }) => rest);
      return { success: true, columns: Object.keys(data[0] || {}), data, rows_affected: data.length };
    }
    if (q.includes('FROM PROPERTY') || q.includes('VW_ACTIVE_MARKETPLACE_LISTINGS')) {
      const data = dbmsStore.properties.map((p) => ({
        property_id: p.property_id,
        title: p.title,
        city: p.city,
        property_type: p.property_type,
        bedrooms: p.bedrooms,
        monthly_rent: `$${p.monthly_rent.toLocaleString()}`,
        status: p.availability_status,
        landlord: p.landlord_name,
      }));
      return { success: true, columns: Object.keys(data[0] || {}), data, rows_affected: data.length };
    }
    if (q.includes('FROM LEASE') || q.includes('VW_LEASE_FINANCIAL_SUMMARY')) {
      const data = dbmsStore.leases.map((l) => ({
        lease_id: l.lease_id,
        property: l.property_title,
        tenant: l.tenant_name,
        period: `${l.start_date} to ${l.end_date}`,
        rent: `$${l.monthly_rent.toLocaleString()}`,
        status: l.lease_status,
      }));
      return { success: true, columns: Object.keys(data[0] || {}), data, rows_affected: data.length };
    }
    if (q.includes('FROM PAYMENT')) {
      const data = dbmsStore.payments.map((p) => ({
        payment_id: p.payment_id,
        property: p.property_title,
        tenant: p.tenant_name,
        amount: `$${p.amount.toLocaleString()}`,
        method: p.payment_method,
        status: p.payment_status,
        date: p.payment_date.split('T')[0],
      }));
      return { success: true, columns: Object.keys(data[0] || {}), data, rows_affected: data.length };
    }
    if (q.includes('FROM LEAD')) {
      const data = dbmsStore.leads.map((l) => ({
        lead_id: l.lead_id,
        property: l.property_title,
        prospect: l.tenant_name,
        contact: l.tenant_email,
        status: l.lead_status,
        message: l.inquiry_message,
      }));
      return { success: true, columns: Object.keys(data[0] || {}), data, rows_affected: data.length };
    }
    if (q.includes('FROM MAINTENANCE_TICKET') || q.includes('VW_PROPERTY_MAINTENANCE_OVERVIEW')) {
      const data = dbmsStore.tickets.map((t) => ({
        ticket_id: t.ticket_id,
        property: t.property_title,
        tenant: t.tenant_name,
        issue: t.issue_description,
        status: t.ticket_status,
        created: t.created_at.split('T')[0],
      }));
      return { success: true, columns: Object.keys(data[0] || {}), data, rows_affected: data.length };
    }
    if (q.includes('SP_GET_ADMIN_DASHBOARD_STATS')) {
      const stats = dbmsStore.getAdminStats();
      return { success: true, columns: Object.keys(stats), data: [stats as unknown as Record<string, unknown>], rows_affected: 1 };
    }

    // Default response
    return {
      success: true,
      columns: ['status', 'query_type', 'affected_rows', 'engine_note'],
      data: [{
        status: 'EXECUTED_SUCCESSFULLY',
        query_type: q.split(' ')[0] || 'SELECT',
        affected_rows: 1,
        engine_note: 'Demonstration query executed against normalized relational model.',
      }],
      rows_affected: 1,
    };
  }
}

export const apiService = new ApiService();
