import React, { useState, useEffect } from 'react';
import {
  Property,
  Listing,
  Lead,
  Lease,
  Payment,
  MaintenanceTicket,
  AuthUser,
  PropertyType
} from '../types/database';
import {
  Home,
  PlusCircle,
  Clock,
  CheckCircle,
  XCircle,
  FileText,
  DollarSign,
  Wrench,
  Trash2,
  Edit,
  ExternalLink,
  Users,
  AlertCircle,
  Shield,
  Layers
} from 'lucide-react';
import { apiService } from '../services/api';

interface LandlordDashboardProps {
  currentUser: AuthUser;
  onNavigateHome: () => void;
  onSelectPropertyForView: (prop: Property) => void;
}

export const LandlordDashboard: React.FC<LandlordDashboardProps> = ({
  currentUser,
  onNavigateHome,
  onSelectPropertyForView,
}) => {
  const [activeTab, setActiveTab] = useState<'properties' | 'listings' | 'leads' | 'leases' | 'payments' | 'tickets'>('properties');
  const [properties, setProperties] = useState<Property[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [leases, setLeases] = useState<Lease[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [tickets, setTickets] = useState<MaintenanceTicket[]>([]);
  const [loading, setLoading] = useState(true);

  // Add / Edit Property Modal State
  const [showPropertyModal, setShowPropertyModal] = useState(false);
  const [editingPropertyId, setEditingPropertyId] = useState<number | null>(null);
  const [propTitle, setPropTitle] = useState('');
  const [propDesc, setPropDesc] = useState('');
  const [propAddress, setPropAddress] = useState('');
  const [propCity, setPropCity] = useState('');
  const [propType, setPropType] = useState<PropertyType>('Apartment');
  const [propBedrooms, setPropBedrooms] = useState(2);
  const [propBathrooms, setPropBathrooms] = useState(2);
  const [propRent, setPropRent] = useState(2500);
  const [propDeposit, setPropDeposit] = useState(3500);
  const [propImage, setPropImage] = useState('/src/assets/images/property_modern_apartment_1794465481154.jpg');

  // Approval Modal for converting a Lead to a formal Lease
  const [approvingLead, setApprovingLead] = useState<Lead | null>(null);
  const [leaseStartDate, setLeaseStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [leaseEndDate, setLeaseEndDate] = useState(
    new Date(Date.now() + 365 * 86400000).toISOString().split('T')[0]
  );
  const [actionError, setActionError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const allProps = await apiService.getProperties({ landlord_id: currentUser.id });
      setProperties(allProps);

      const allListings = await apiService.getListings();
      setListings(allListings.filter((l) => allProps.some((p: Property) => p.property_id === l.property_id)));

      const allLeads = await apiService.getLeads({ landlord_id: currentUser.id });
      setLeads(allLeads);

      const allLeases = await apiService.getLeases();
      setLeases(allLeases.filter((le) => allProps.some((p: Property) => p.property_id === le.property_id)));

      const allPayments = await apiService.getPayments({ landlord_id: currentUser.id });
      setPayments(allPayments);

      const allTickets = await apiService.getMaintenanceTickets({ landlord_id: currentUser.id });
      setTickets(allTickets);
    } catch (err) {
      console.error('Error fetching landlord dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [currentUser]);

  // KPIs
  const totalProperties = properties.length;
  const activeListingsCount = listings.filter((l) => l.listing_status === 'Active').length;
  const pendingLeadsCount = leads.filter((ld) => ld.lead_status === 'Pending').length;
  const activeLeases = leases.filter((le) => le.lease_status === 'Active');
  const monthlyRentalIncome = activeLeases.reduce((sum, le) => sum + le.monthly_rent, 0);

  const handleOpenAddProperty = () => {
    setEditingPropertyId(null);
    setPropTitle('');
    setPropDesc('');
    setPropAddress('');
    setPropCity('Seattle');
    setPropType('Apartment');
    setPropBedrooms(2);
    setPropBathrooms(2);
    setPropRent(2400);
    setPropDeposit(3000);
    setPropImage('/src/assets/images/property_modern_apartment_1794465481154.jpg');
    setShowPropertyModal(true);
  };

  const handleOpenEditProperty = (p: Property) => {
    setEditingPropertyId(p.property_id);
    setPropTitle(p.title);
    setPropDesc(p.description);
    setPropAddress(p.address);
    setPropCity(p.city);
    setPropType(p.property_type);
    setPropBedrooms(p.bedrooms);
    setPropBathrooms(p.bathrooms);
    setPropRent(p.monthly_rent);
    setPropDeposit(p.security_deposit);
    setPropImage(p.image_url || '/src/assets/images/property_modern_apartment_1794465481154.jpg');
    setShowPropertyModal(true);
  };

  const handleSaveProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);
    try {
      if (editingPropertyId) {
        await apiService.updateProperty(editingPropertyId, {
          title: propTitle,
          description: propDesc,
          address: propAddress,
          city: propCity,
          property_type: propType,
          bedrooms: propBedrooms,
          bathrooms: propBathrooms,
          monthly_rent: propRent,
          security_deposit: propDeposit,
          image_url: propImage,
        });
      } else {
        await apiService.createProperty({
          landlord_id: currentUser.id,
          title: propTitle,
          description: propDesc,
          address: propAddress,
          city: propCity,
          property_type: propType,
          bedrooms: propBedrooms,
          bathrooms: propBathrooms,
          monthly_rent: propRent,
          security_deposit: propDeposit,
          availability_status: 'Available',
          image_url: propImage,
        });
      }
      setShowPropertyModal(false);
      await loadData();
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : 'Failed to save property');
    }
  };

  const handleDeleteProperty = async (propId: number) => {
    if (!confirm('Are you sure you want to delete this property? All associated listings and records will be updated.')) return;
    try {
      await apiService.deleteProperty(propId);
      await loadData();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to delete');
    }
  };

  const handleRejectLead = async (leadId: number) => {
    try {
      await apiService.updateLeadStatus(leadId, 'Rejected');
      await loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleConfirmApproveLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!approvingLead) return;
    setActionError(null);

    try {
      // Find tenant id or match by email
      const allTenants = await apiService.getTenants();
      let matchedTenant = allTenants.find((t) => t.email.toLowerCase() === approvingLead.tenant_email.toLowerCase());
      let tenantId = matchedTenant ? matchedTenant.tenant_id : 1; // Fallback to 1 if not registered yet

      const prop = properties.find((p) => p.property_id === approvingLead.property_id);

      // Create Active Lease
      await apiService.createLease({
        property_id: approvingLead.property_id,
        tenant_id: tenantId,
        start_date: leaseStartDate,
        end_date: leaseEndDate,
        monthly_rent: prop?.monthly_rent || 2500,
        security_deposit: prop?.security_deposit || 3000,
      });

      // Update lead status to Approved
      await apiService.updateLeadStatus(approvingLead.lead_id, 'Approved');

      setApprovingLead(null);
      await loadData();
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : 'Failed to approve lead and generate lease.');
    }
  };

  const handleUpdateTicketStatus = async (ticketId: number, newStatus: MaintenanceTicket['ticket_status']) => {
    try {
      await apiService.updateMaintenanceStatus(ticketId, newStatus);
      await loadData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="py-8 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-teal-600 mb-1 uppercase tracking-wider">
              <span>Landlord Control Center</span>
              <span aria-hidden="true">·</span>
              <span>Portfolio Management</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Welcome back, {currentUser.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">
              Manage your properties, review tenant inquiries, and track rental agreements.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleOpenAddProperty}
              className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add New Property</span>
            </button>
          </div>
        </div>

        {/* 5 Top KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="text-[11px] font-bold text-slate-500 uppercase">Total Properties</div>
            <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-1">{totalProperties}</div>
            <div className="text-[10px] text-slate-400 mt-0.5">In portfolio</div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="text-[11px] font-bold text-slate-500 uppercase">Active Listings</div>
            <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-1">{activeListingsCount}</div>
            <div className="text-[10px] text-slate-400 mt-0.5">Marketplace live</div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="text-[11px] font-bold text-slate-500 uppercase">Tenant Leads</div>
            <div className="text-2xl font-extrabold text-teal-600 tabular-nums mt-1">{pendingLeadsCount}</div>
            <div className="text-[10px] text-slate-400 mt-0.5">Pending inquiries</div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="text-[11px] font-bold text-slate-500 uppercase">Active Leases</div>
            <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-1">{activeLeases.length}</div>
            <div className="text-[10px] text-slate-400 mt-0.5">Occupied units</div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 col-span-2 lg:col-span-1">
            <div className="text-[11px] font-bold text-slate-500 uppercase">Monthly Income</div>
            <div className="text-2xl font-extrabold text-emerald-600 tabular-nums mt-1">
              ${monthlyRentalIncome.toLocaleString()}
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">From active leases</div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 mb-6 overflow-x-auto gap-2">
          {[
            { id: 'properties', label: `Properties (${properties.length})` },
            { id: 'listings', label: `Listings (${listings.length})` },
            { id: 'leads', label: `Inquiry Leads (${leads.length})` },
            { id: 'leases', label: `Leases (${leases.length})` },
            { id: 'payments', label: `Payment History (${payments.length})` },
            { id: 'tickets', label: `Maintenance (${tickets.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`pb-3 px-3 text-xs font-bold transition whitespace-nowrap cursor-pointer border-b-2 ${
                activeTab === tab.id
                  ? 'border-teal-600 text-teal-700'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Properties Management */}
        {activeTab === 'properties' && (
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-600 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200">
                  <tr>
                    <th className="p-4">Property</th>
                    <th className="p-4">Location</th>
                    <th className="p-4">Type & Bed/Bath</th>
                    <th className="p-4">Monthly Rent</th>
                    <th className="p-4">Deposit</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {properties.map((p) => (
                    <tr key={p.property_id} className="hover:bg-slate-50/75 transition">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.image_url || '/src/assets/images/property_modern_apartment_1794465481154.jpg'}
                            alt={p.title}
                            className="w-12 h-10 object-cover rounded-md bg-slate-200 shrink-0"
                          />
                          <div>
                            <div className="font-bold text-slate-900 line-clamp-1">{p.title}</div>
                            <div className="text-[11px] text-slate-500 font-mono">ID: #{p.property_id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-slate-700">
                        <div>{p.city}</div>
                        <div className="text-[11px] text-slate-400 line-clamp-1">{p.address}</div>
                      </td>
                      <td className="p-4 text-slate-700">
                        <span className="font-semibold">{p.property_type}</span>
                        <div className="text-[11px] text-slate-500">{p.bedrooms} Beds · {p.bathrooms} Baths</div>
                      </td>
                      <td className="p-4 font-bold text-slate-900 tabular-nums">
                        ${p.monthly_rent.toLocaleString()}
                      </td>
                      <td className="p-4 text-slate-700 tabular-nums">
                        ${p.security_deposit.toLocaleString()}
                      </td>
                      <td className="p-4">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${
                            p.availability_status === 'Available'
                              ? 'bg-emerald-100 text-emerald-800'
                              : p.availability_status === 'Rented'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {p.availability_status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => onSelectPropertyForView(p)}
                            className="p-1.5 text-slate-500 hover:text-slate-900 transition cursor-pointer"
                            title="Preview Listing"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleOpenEditProperty(p)}
                            className="p-1.5 text-slate-500 hover:text-teal-700 transition cursor-pointer"
                            title="Edit Property"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteProperty(p.property_id)}
                            className="p-1.5 text-slate-500 hover:text-rose-600 transition cursor-pointer"
                            title="Delete Property"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Listings Management */}
        {activeTab === 'listings' && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-600 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200">
                <tr>
                  <th className="p-4">Listing ID</th>
                  <th className="p-4">Property</th>
                  <th className="p-4">Listing Date</th>
                  <th className="p-4">Expiry Date</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {listings.map((l) => (
                  <tr key={l.listing_id} className="hover:bg-slate-50 transition">
                    <td className="p-4 font-mono font-bold text-slate-900">#{l.listing_id}</td>
                    <td className="p-4 font-semibold text-slate-800">{l.property_title || `Property #${l.property_id}`}</td>
                    <td className="p-4 text-slate-600 font-mono">{l.listing_date}</td>
                    <td className="p-4 text-slate-600 font-mono">{l.expiry_date}</td>
                    <td className="p-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${
                          l.listing_status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {l.listing_status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 3: Tenant Leads */}
        {activeTab === 'leads' && (
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-600 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200">
                  <tr>
                    <th className="p-4">Lead ID</th>
                    <th className="p-4">Interested Prospect</th>
                    <th className="p-4">Target Property</th>
                    <th className="p-4">Inquiry Message</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Review Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {leads.map((ld) => (
                    <tr key={ld.lead_id} className="hover:bg-slate-50 transition">
                      <td className="p-4 font-mono font-bold text-slate-900">#{ld.lead_id}</td>
                      <td className="p-4">
                        <div className="font-bold text-slate-900">{ld.tenant_name}</div>
                        <div className="text-[11px] text-slate-500">{ld.tenant_email} · {ld.tenant_phone}</div>
                      </td>
                      <td className="p-4 font-semibold text-slate-800">
                        {ld.property_title || `Property #${ld.property_id}`}
                      </td>
                      <td className="p-4 text-slate-600 max-w-xs truncate">
                        {ld.inquiry_message || 'General inquiry'}
                      </td>
                      <td className="p-4">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${
                            ld.lead_status === 'Approved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : ld.lead_status === 'Rejected'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {ld.lead_status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        {ld.lead_status === 'Pending' || ld.lead_status === 'Scheduled' || ld.lead_status === 'Contacted' ? (
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => {
                                setApprovingLead(ld);
                                setActionError(null);
                              }}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[11px] font-bold transition cursor-pointer"
                            >
                              Approve & Lease
                            </button>
                            <button
                              onClick={() => handleRejectLead(ld.lead_id)}
                              className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded text-[11px] font-bold transition cursor-pointer"
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400 font-medium">Processed</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 4: Leases */}
        {activeTab === 'leases' && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-600 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200">
                <tr>
                  <th className="p-4">Lease ID</th>
                  <th className="p-4">Property</th>
                  <th className="p-4">Tenant Name</th>
                  <th className="p-4">Period</th>
                  <th className="p-4">Monthly Rent</th>
                  <th className="p-4">Deposit</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leases.map((le) => (
                  <tr key={le.lease_id} className="hover:bg-slate-50 transition">
                    <td className="p-4 font-mono font-bold text-slate-900">#{le.lease_id}</td>
                    <td className="p-4 font-bold text-slate-900">{le.property_title || `Property #${le.property_id}`}</td>
                    <td className="p-4 text-slate-700 font-medium">{le.tenant_name || `Tenant #${le.tenant_id}`}</td>
                    <td className="p-4 font-mono text-slate-600">{le.start_date} to {le.end_date}</td>
                    <td className="p-4 font-bold text-slate-900 tabular-nums">${le.monthly_rent.toLocaleString()}</td>
                    <td className="p-4 text-slate-700 tabular-nums">${le.security_deposit.toLocaleString()}</td>
                    <td className="p-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${
                          le.lease_status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {le.lease_status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 5: Payments */}
        {activeTab === 'payments' && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-600 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200">
                <tr>
                  <th className="p-4">Payment ID</th>
                  <th className="p-4">Lease Reference</th>
                  <th className="p-4">Tenant</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Date & Time</th>
                  <th className="p-4">Method</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((pay) => (
                  <tr key={pay.payment_id} className="hover:bg-slate-50 transition">
                    <td className="p-4 font-mono font-bold text-slate-900">#{pay.payment_id}</td>
                    <td className="p-4 font-medium text-slate-800">Lease #{pay.lease_id}</td>
                    <td className="p-4 text-slate-700 font-semibold">{pay.tenant_name || `Tenant #${pay.tenant_id}`}</td>
                    <td className="p-4 font-extrabold text-emerald-700 tabular-nums">${pay.amount.toLocaleString()}</td>
                    <td className="p-4 font-mono text-slate-500">{new Date(pay.payment_date).toLocaleDateString()}</td>
                    <td className="p-4 text-slate-700">{pay.payment_method}</td>
                    <td className="p-4">
                      <span className="inline-block px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800">
                        {pay.payment_status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 6: Maintenance Tickets */}
        {activeTab === 'tickets' && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-600 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200">
                <tr>
                  <th className="p-4">Ticket ID</th>
                  <th className="p-4">Property</th>
                  <th className="p-4">Tenant</th>
                  <th className="p-4">Reported Issue</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Update Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tickets.map((t) => (
                  <tr key={t.ticket_id} className="hover:bg-slate-50 transition">
                    <td className="p-4 font-mono font-bold text-slate-900">#{t.ticket_id}</td>
                    <td className="p-4 font-bold text-slate-900">{t.property_title || `Property #${t.property_id}`}</td>
                    <td className="p-4 text-slate-700">{t.tenant_name || `Tenant #${t.tenant_id}`}</td>
                    <td className="p-4 text-slate-700 max-w-xs">{t.issue_description}</td>
                    <td className="p-4 font-mono text-slate-500">{new Date(t.created_at).toLocaleDateString()}</td>
                    <td className="p-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${
                          t.ticket_status === 'Resolved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : t.ticket_status === 'In Progress'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {t.ticket_status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <select
                        value={t.ticket_status}
                        onChange={(e) => handleUpdateTicketStatus(t.ticket_id, e.target.value as any)}
                        className="px-2 py-1 text-xs border border-slate-300 rounded bg-white font-medium cursor-pointer"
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

      {/* Add / Edit Property Modal */}
      {showPropertyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full border border-slate-200 overflow-hidden my-8">
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
              <h3 className="text-base font-bold">
                {editingPropertyId ? 'Edit Property Details' : 'Add New Rental Property'}
              </h3>
              <button
                onClick={() => setShowPropertyModal(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSaveProperty} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto text-xs">
              {actionError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded">
                  {actionError}
                </div>
              )}

              <div>
                <label className="block font-bold text-slate-700 mb-1">Property Title *</label>
                <input
                  type="text"
                  required
                  value={propTitle}
                  onChange={(e) => setPropTitle(e.target.value)}
                  placeholder="e.g. Pinehurst Modern Skyline Residence"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={propDesc}
                  onChange={(e) => setPropDesc(e.target.value)}
                  placeholder="Describe location, amenities, and interior highlights..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Street Address *</label>
                  <input
                    type="text"
                    required
                    value={propAddress}
                    onChange={(e) => setPropAddress(e.target.value)}
                    placeholder="e.g. 520 Pike Street"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">City *</label>
                  <input
                    type="text"
                    required
                    value={propCity}
                    onChange={(e) => setPropCity(e.target.value)}
                    placeholder="e.g. Seattle"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Type</label>
                  <select
                    value={propType}
                    onChange={(e) => setPropType(e.target.value as any)}
                    className="w-full px-2.5 py-2 border border-slate-300 rounded-lg text-xs bg-white"
                  >
                    <option value="Apartment">Apartment</option>
                    <option value="Villa">Villa</option>
                    <option value="Condo">Condo</option>
                    <option value="Townhouse">Townhouse</option>
                    <option value="Studio">Studio</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Bedrooms</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={propBedrooms}
                    onChange={(e) => setPropBedrooms(parseInt(e.target.value) || 1)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Bathrooms</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={propBathrooms}
                    onChange={(e) => setPropBathrooms(parseInt(e.target.value) || 1)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Monthly Rent ($) *</label>
                  <input
                    type="number"
                    min="100"
                    step="50"
                    required
                    value={propRent}
                    onChange={(e) => setPropRent(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Security Deposit ($) *</label>
                  <input
                    type="number"
                    min="0"
                    step="50"
                    required
                    value={propDeposit}
                    onChange={(e) => setPropDeposit(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Property Image Asset</label>
                <select
                  value={propImage}
                  onChange={(e) => setPropImage(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white"
                >
                  <option value="/src/assets/images/property_modern_apartment_1794465481154.jpg">
                    Modern Apartment Interior
                  </option>
                  <option value="/src/assets/images/property_luxury_villa_1794465481899.jpg">
                    Suburban Luxury Villa
                  </option>
                  <option value="/src/assets/images/property_urban_loft_1794465481519.jpg">
                    Urban Industrial Loft
                  </option>
                  <option value="/src/assets/images/hero_rental_home_1794465481065.jpg">
                    Contemporary Estate
                  </option>
                </select>
              </div>

              <div className="pt-4 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowPropertyModal(false)}
                  className="px-4 py-2 border border-slate-300 rounded text-slate-700 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-slate-900 text-white rounded font-bold hover:bg-slate-800 transition cursor-pointer"
                >
                  {editingPropertyId ? 'Save Changes' : 'Publish Property'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Approve Lead & Create Formal Lease Modal */}
      {approvingLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 overflow-hidden">
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
              <div>
                <div className="text-teal-400 text-[11px] font-bold uppercase tracking-wider">DBMS Transaction</div>
                <h3 className="text-base font-bold">Approve Lead & Generate Lease</h3>
              </div>
              <button
                onClick={() => setApprovingLead(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleConfirmApproveLead} className="p-6 space-y-4 text-xs">
              {actionError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded">
                  {actionError}
                </div>
              )}

              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <div className="font-bold text-slate-900">{approvingLead.tenant_name}</div>
                <div className="text-[11px] text-slate-500">{approvingLead.tenant_email} · {approvingLead.tenant_phone}</div>
                <div className="text-[11px] text-teal-700 font-semibold mt-1">Property: {approvingLead.property_title}</div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Lease Start Date *</label>
                <input
                  type="date"
                  required
                  value={leaseStartDate}
                  onChange={(e) => setLeaseStartDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded text-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Lease End Date *</label>
                <input
                  type="date"
                  required
                  value={leaseEndDate}
                  onChange={(e) => setLeaseEndDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded text-xs"
                />
              </div>

              <div className="p-3 rounded bg-amber-50 border border-amber-200 text-amber-900 text-[11px] leading-relaxed">
                <strong>DBMS Referential Trigger:</strong> This action creates an active <code className="font-mono">LEASE</code> record and automatically triggers an update setting Property availability to <code className="font-mono">Rented</code>.
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setApprovingLead(null)}
                  className="px-4 py-2 border border-slate-300 rounded text-slate-700 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-bold cursor-pointer transition"
                >
                  Confirm & Execute Lease
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
