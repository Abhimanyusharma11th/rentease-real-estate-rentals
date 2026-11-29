import React, { useState, useEffect } from 'react';
import {
  AdminStatistics,
  Landlord,
  Tenant,
  Property,
  Listing,
  Lease,
  Payment,
  Lead,
  MaintenanceTicket,
  AuthUser
} from '../types/database';
import {
  ShieldCheck,
  Users,
  Building,
  Key,
  DollarSign,
  AlertCircle,
  Wrench,
  Layers,
  Database,
  Trash2,
  RefreshCw,
  Search
} from 'lucide-react';
import { apiService } from '../services/api';

interface AdminDashboardProps {
  currentUser: AuthUser;
  onOpenDbmsStudio: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  currentUser,
  onOpenDbmsStudio,
}) => {
  const [stats, setStats] = useState<AdminStatistics | null>(null);
  const [activeEntityTab, setActiveEntityTab] = useState<
    'landlords' | 'tenants' | 'properties' | 'listings' | 'leases' | 'payments' | 'leads' | 'tickets'
  >('properties');

  const [landlords, setLandlords] = useState<Landlord[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [leases, setLeases] = useState<Lease[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [tickets, setTickets] = useState<MaintenanceTicket[]>([]);

  const [loading, setLoading] = useState(true);
  const [searchFilter, setSearchFilter] = useState('');

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [s, lds, tns, prps, lsts, lss, pays, ldsList, tcks] = await Promise.all([
        apiService.getAdminStatistics(),
        apiService.getLandlords(),
        apiService.getTenants(),
        apiService.getProperties(),
        apiService.getListings(),
        apiService.getLeases(),
        apiService.getPayments(),
        apiService.getLeads(),
        apiService.getMaintenanceTickets(),
      ]);

      setStats(s);
      setLandlords(lds);
      setTenants(tns);
      setProperties(prps);
      setListings(lsts);
      setLeases(lss);
      setPayments(pays);
      setLeads(ldsList);
      setTickets(tcks);
    } catch (err) {
      console.error('Error fetching admin records:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const handleDeleteProperty = async (id: number) => {
    if (!confirm(`Delete Property #${id}? This will cascade delete associated listings and leads according to schema ON DELETE CASCADE rules.`)) return;
    await apiService.deleteProperty(id);
    await loadAllData();
  };

  const handleUpdateTicketStatus = async (id: number, status: MaintenanceTicket['ticket_status']) => {
    await apiService.updateMaintenanceStatus(id, status);
    await loadAllData();
  };

  const handleUpdateLeaseStatus = async (id: number, status: Lease['lease_status']) => {
    await apiService.updateLeaseStatus(id, status);
    await loadAllData();
  };

  return (
    <div className="py-8 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-rose-600 mb-1 uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4 text-rose-600" />
              <span>DBMS Master Console</span>
              <span aria-hidden="true">·</span>
              <span>All 8 Relational Entities</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              System Administration Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">
              Complete administrative authority over landlords, tenants, leases, payments, and tickets.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onOpenDbmsStudio}
              className="px-3.5 py-2 bg-slate-900 text-teal-300 hover:text-white hover:bg-slate-800 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs whitespace-nowrap"
            >
              <Database className="w-3.5 h-3.5" />
              <span>SQL Presentation Studio</span>
            </button>

            <button
              onClick={loadAllData}
              className="p-2 border border-slate-300 bg-white hover:bg-slate-50 rounded-lg text-slate-700 transition cursor-pointer"
              title="Refresh database records"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* 8 Stats Cards - One for each Entity */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3 mb-8">
          <div className="bg-white p-3 rounded-lg border border-slate-200">
            <div className="text-[10px] font-bold text-slate-500 uppercase">1. Landlords</div>
            <div className="text-xl font-extrabold text-slate-900 tabular-nums mt-0.5">{stats?.total_landlords ?? 0}</div>
          </div>
          <div className="bg-white p-3 rounded-lg border border-slate-200">
            <div className="text-[10px] font-bold text-slate-500 uppercase">2. Tenants</div>
            <div className="text-xl font-extrabold text-slate-900 tabular-nums mt-0.5">{stats?.total_tenants ?? 0}</div>
          </div>
          <div className="bg-white p-3 rounded-lg border border-slate-200">
            <div className="text-[10px] font-bold text-slate-500 uppercase">3. Properties</div>
            <div className="text-xl font-extrabold text-slate-900 tabular-nums mt-0.5">{stats?.total_properties ?? 0}</div>
          </div>
          <div className="bg-white p-3 rounded-lg border border-slate-200">
            <div className="text-[10px] font-bold text-slate-500 uppercase">4. Listings</div>
            <div className="text-xl font-extrabold text-slate-900 tabular-nums mt-0.5">{stats?.active_listings ?? 0}</div>
          </div>
          <div className="bg-white p-3 rounded-lg border border-slate-200">
            <div className="text-[10px] font-bold text-slate-500 uppercase">5. Active Leases</div>
            <div className="text-xl font-extrabold text-teal-600 tabular-nums mt-0.5">{stats?.active_leases ?? 0}</div>
          </div>
          <div className="bg-white p-3 rounded-lg border border-slate-200">
            <div className="text-[10px] font-bold text-slate-500 uppercase">6. Payments</div>
            <div className="text-xl font-extrabold text-emerald-600 tabular-nums mt-0.5">
              ${(stats?.total_payments_sum ? Math.round(stats.total_payments_sum / 1000) : 0)}k
            </div>
          </div>
          <div className="bg-white p-3 rounded-lg border border-slate-200">
            <div className="text-[10px] font-bold text-slate-500 uppercase">7. Leads</div>
            <div className="text-xl font-extrabold text-amber-600 tabular-nums mt-0.5">{stats?.pending_leads ?? 0}</div>
          </div>
          <div className="bg-white p-3 rounded-lg border border-slate-200">
            <div className="text-[10px] font-bold text-slate-500 uppercase">8. Tickets</div>
            <div className="text-xl font-extrabold text-rose-600 tabular-nums mt-0.5">{stats?.open_maintenance_tickets ?? 0}</div>
          </div>
        </div>

        {/* Entity Tabs */}
        <div className="flex border-b border-slate-200 mb-6 overflow-x-auto gap-2">
          {[
            { id: 'landlords', label: `1. Landlords (${landlords.length})` },
            { id: 'properties', label: `2. Properties (${properties.length})` },
            { id: 'listings', label: `3. Listings (${listings.length})` },
            { id: 'tenants', label: `4. Tenants (${tenants.length})` },
            { id: 'leases', label: `5. Leases (${leases.length})` },
            { id: 'payments', label: `6. Payments (${payments.length})` },
            { id: 'leads', label: `7. Leads (${leads.length})` },
            { id: 'tickets', label: `8. Maintenance (${tickets.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveEntityTab(tab.id as any)}
              className={`pb-3 px-3 text-xs font-bold transition whitespace-nowrap cursor-pointer border-b-2 ${
                activeEntityTab === tab.id
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Landlords Table */}
        {activeEntityTab === 'landlords' && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-600 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200">
                <tr>
                  <th className="p-4">Landlord ID</th>
                  <th className="p-4">Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Phone</th>
                  <th className="p-4">Address</th>
                  <th className="p-4">Registered Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {landlords.map((l) => (
                  <tr key={l.landlord_id} className="hover:bg-slate-50">
                    <td className="p-4 font-mono font-bold text-slate-900">#{l.landlord_id}</td>
                    <td className="p-4 font-bold text-slate-900">{l.name}</td>
                    <td className="p-4 text-slate-600">{l.email}</td>
                    <td className="p-4 text-slate-600">{l.phone}</td>
                    <td className="p-4 text-slate-500">{l.address}</td>
                    <td className="p-4 font-mono text-slate-400">{new Date(l.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 2: Properties Table */}
        {activeEntityTab === 'properties' && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-600 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200">
                <tr>
                  <th className="p-4">Prop ID</th>
                  <th className="p-4">Title & City</th>
                  <th className="p-4">Landlord (FK)</th>
                  <th className="p-4">Type</th>
                  <th className="p-4">Rent / Deposit</th>
                  <th className="p-4">Availability</th>
                  <th className="p-4 text-right">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {properties.map((p) => (
                  <tr key={p.property_id} className="hover:bg-slate-50">
                    <td className="p-4 font-mono font-bold text-slate-900">#{p.property_id}</td>
                    <td className="p-4">
                      <div className="font-bold text-slate-900">{p.title}</div>
                      <div className="text-[11px] text-slate-400">{p.city} · {p.address}</div>
                    </td>
                    <td className="p-4 font-medium text-slate-700">{p.landlord_name} (ID: #{p.landlord_id})</td>
                    <td className="p-4 text-slate-600">{p.property_type} ({p.bedrooms}b/{p.bathrooms}b)</td>
                    <td className="p-4 tabular-nums">
                      <span className="font-bold text-slate-900">${p.monthly_rent}</span>
                      <span className="text-slate-400 text-[11px]"> / ${p.security_deposit}</span>
                    </td>
                    <td className="p-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${
                          p.availability_status === 'Available' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {p.availability_status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleDeleteProperty(p.property_id)}
                        className="text-rose-600 hover:text-rose-800 p-1 cursor-pointer"
                        title="Delete Property"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 3: Listings Table */}
        {activeEntityTab === 'listings' && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-600 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200">
                <tr>
                  <th className="p-4">Listing ID</th>
                  <th className="p-4">Property (FK)</th>
                  <th className="p-4">Listing Date</th>
                  <th className="p-4">Expiry Date</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {listings.map((l) => (
                  <tr key={l.listing_id} className="hover:bg-slate-50">
                    <td className="p-4 font-mono font-bold text-slate-900">#{l.listing_id}</td>
                    <td className="p-4 font-bold text-slate-800">Property #{l.property_id} ({l.property_title})</td>
                    <td className="p-4 font-mono text-slate-600">{l.listing_date}</td>
                    <td className="p-4 font-mono text-slate-600">{l.expiry_date}</td>
                    <td className="p-4">
                      <span className="inline-block px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800">
                        {l.listing_status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 4: Tenants Table */}
        {activeEntityTab === 'tenants' && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-600 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200">
                <tr>
                  <th className="p-4">Tenant ID</th>
                  <th className="p-4">Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Phone</th>
                  <th className="p-4">Address</th>
                  <th className="p-4">Joined Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tenants.map((t) => (
                  <tr key={t.tenant_id} className="hover:bg-slate-50">
                    <td className="p-4 font-mono font-bold text-slate-900">#{t.tenant_id}</td>
                    <td className="p-4 font-bold text-slate-900">{t.name}</td>
                    <td className="p-4 text-slate-600">{t.email}</td>
                    <td className="p-4 text-slate-600">{t.phone}</td>
                    <td className="p-4 text-slate-500">{t.address}</td>
                    <td className="p-4 font-mono text-slate-400">{new Date(t.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 5: Leases Table */}
        {activeEntityTab === 'leases' && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-600 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200">
                <tr>
                  <th className="p-4">Lease ID</th>
                  <th className="p-4">Property (FK)</th>
                  <th className="p-4">Tenant (FK)</th>
                  <th className="p-4">Period</th>
                  <th className="p-4">Monthly Rent</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leases.map((le) => (
                  <tr key={le.lease_id} className="hover:bg-slate-50">
                    <td className="p-4 font-mono font-bold text-slate-900">#{le.lease_id}</td>
                    <td className="p-4 font-bold text-slate-900">{le.property_title}</td>
                    <td className="p-4 text-slate-700">{le.tenant_name}</td>
                    <td className="p-4 font-mono text-slate-500">{le.start_date} to {le.end_date}</td>
                    <td className="p-4 font-bold text-slate-900 tabular-nums">${le.monthly_rent}</td>
                    <td className="p-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${
                          le.lease_status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {le.lease_status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <select
                        value={le.lease_status}
                        onChange={(e) => handleUpdateLeaseStatus(le.lease_id, e.target.value as any)}
                        className="px-2 py-1 text-xs border border-slate-300 rounded bg-white cursor-pointer"
                      >
                        <option value="Active">Active</option>
                        <option value="Terminated">Terminated</option>
                        <option value="Expired">Expired</option>
                        <option value="Pending">Pending</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 6: Payments Table */}
        {activeEntityTab === 'payments' && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-600 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200">
                <tr>
                  <th className="p-4">Payment ID</th>
                  <th className="p-4">Lease (FK)</th>
                  <th className="p-4">Tenant (FK)</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Method</th>
                  <th className="p-4">Date & Time</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((p) => (
                  <tr key={p.payment_id} className="hover:bg-slate-50">
                    <td className="p-4 font-mono font-bold text-slate-900">PAY-{p.payment_id}</td>
                    <td className="p-4 text-slate-700">Lease #{p.lease_id}</td>
                    <td className="p-4 font-semibold text-slate-800">{p.tenant_name || `Tenant #${p.tenant_id}`}</td>
                    <td className="p-4 font-extrabold text-emerald-700 tabular-nums">${p.amount.toLocaleString()}</td>
                    <td className="p-4 text-slate-700">{p.payment_method}</td>
                    <td className="p-4 font-mono text-slate-400">{new Date(p.payment_date).toLocaleString()}</td>
                    <td className="p-4">
                      <span className="inline-block px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800">
                        {p.payment_status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 7: Leads Table */}
        {activeEntityTab === 'leads' && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-600 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200">
                <tr>
                  <th className="p-4">Lead ID</th>
                  <th className="p-4">Prospect</th>
                  <th className="p-4">Property (FK)</th>
                  <th className="p-4">Message</th>
                  <th className="p-4">Created Date</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leads.map((ld) => (
                  <tr key={ld.lead_id} className="hover:bg-slate-50">
                    <td className="p-4 font-mono font-bold text-slate-900">#{ld.lead_id}</td>
                    <td className="p-4 font-bold text-slate-900">{ld.tenant_name} ({ld.tenant_email})</td>
                    <td className="p-4 text-slate-700">{ld.property_title}</td>
                    <td className="p-4 text-slate-600 max-w-sm truncate">{ld.inquiry_message}</td>
                    <td className="p-4 font-mono text-slate-400">{new Date(ld.created_at).toLocaleDateString()}</td>
                    <td className="p-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${
                          ld.lead_status === 'Approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {ld.lead_status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 8: Maintenance Tickets */}
        {activeEntityTab === 'tickets' && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-600 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200">
                <tr>
                  <th className="p-4">Ticket ID</th>
                  <th className="p-4">Property (FK)</th>
                  <th className="p-4">Tenant (FK)</th>
                  <th className="p-4">Description</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Update Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tickets.map((t) => (
                  <tr key={t.ticket_id} className="hover:bg-slate-50">
                    <td className="p-4 font-mono font-bold text-slate-900">#{t.ticket_id}</td>
                    <td className="p-4 font-bold text-slate-900">{t.property_title}</td>
                    <td className="p-4 text-slate-700">{t.tenant_name}</td>
                    <td className="p-4 text-slate-600 max-w-xs">{t.issue_description}</td>
                    <td className="p-4 font-mono text-slate-400">{new Date(t.created_at).toLocaleDateString()}</td>
                    <td className="p-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${
                          t.ticket_status === 'Resolved' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {t.ticket_status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <select
                        value={t.ticket_status}
                        onChange={(e) => handleUpdateTicketStatus(t.ticket_id, e.target.value as any)}
                        className="px-2 py-1 text-xs border border-slate-300 rounded bg-white cursor-pointer"
                      >
                        <option value="Open">Open</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
