import React, { useState, useEffect } from 'react';
import {
  Property,
  Lease,
  Payment,
  Lead,
  MaintenanceTicket,
  AuthUser,
  PaymentMethod
} from '../types/database';
import {
  FileText,
  CreditCard,
  Wrench,
  Heart,
  Send,
  CheckCircle2,
  AlertCircle,
  Home,
  Plus,
  ArrowUpRight,
  ShieldCheck,
  Calendar
} from 'lucide-react';
import { apiService } from '../services/api';

interface TenantDashboardProps {
  currentUser: AuthUser;
  onNavigateBrowse: () => void;
  onSelectPropertyForView: (property: Property) => void;
  savedPropertyIds: number[];
  onToggleSave: (propertyId: number) => void;
}

export const TenantDashboard: React.FC<TenantDashboardProps> = ({
  currentUser,
  onNavigateBrowse,
  onSelectPropertyForView,
  savedPropertyIds,
  onToggleSave,
}) => {
  const [activeTab, setActiveTab] = useState<'leases' | 'leads' | 'payments' | 'tickets' | 'favorites'>('leases');
  const [leases, setLeases] = useState<Lease[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [tickets, setTickets] = useState<MaintenanceTicket[]>([]);
  const [allProperties, setAllProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  // Pay Rent Modal State
  const [payingLease, setPayingLease] = useState<Lease | null>(null);
  const [payAmount, setPayAmount] = useState<number>(0);
  const [payMethod, setPayMethod] = useState<PaymentMethod>('Credit Card');
  const [paySuccess, setPaySuccess] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);

  // New Maintenance Ticket Modal
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [ticketPropertyId, setTicketPropertyId] = useState<number>(0);
  const [ticketIssue, setTicketIssue] = useState('');
  const [ticketSuccess, setTicketSuccess] = useState(false);
  const [ticketError, setTicketError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const props = await apiService.getProperties();
      setAllProperties(props);

      const tenantLeases = await apiService.getLeases({ tenant_id: currentUser.id });
      setLeases(tenantLeases);

      const tenantLeads = await apiService.getLeads({ tenant_email: currentUser.email });
      setLeads(tenantLeads);

      const tenantPayments = await apiService.getPayments({ tenant_id: currentUser.id });
      setPayments(tenantPayments);

      const tenantTickets = await apiService.getMaintenanceTickets({ tenant_id: currentUser.id });
      setTickets(tenantTickets);

      if (tenantLeases.length > 0 && !ticketPropertyId) {
        setTicketPropertyId(tenantLeases[0].property_id);
      }
    } catch (err) {
      console.error('Error loading tenant dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [currentUser]);

  const savedPropertiesList = allProperties.filter((p) => savedPropertyIds.includes(p.property_id));
  const activeLease = leases.find((l) => l.lease_status === 'Active');

  const handleOpenPayModal = (lease: Lease) => {
    setPayingLease(lease);
    setPayAmount(lease.monthly_rent);
    setPayMethod('Credit Card');
    setPaySuccess(false);
    setPayError(null);
  };

  const handleConfirmPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingLease) return;
    setPayError(null);

    try {
      await apiService.recordPayment({
        lease_id: payingLease.lease_id,
        tenant_id: currentUser.id,
        amount: payAmount,
        payment_method: payMethod,
      });

      setPaySuccess(true);
      await loadData();
    } catch (err: unknown) {
      setPayError(err instanceof Error ? err.message : 'Payment failed');
    }
  };

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketPropertyId || !ticketIssue.trim()) {
      setTicketError('Please select a property and describe the issue.');
      return;
    }
    setTicketError(null);

    try {
      await apiService.submitMaintenanceTicket({
        property_id: ticketPropertyId,
        tenant_id: currentUser.id,
        issue_description: ticketIssue.trim(),
      });
      setTicketSuccess(true);
      setTicketIssue('');
      await loadData();
    } catch (err: unknown) {
      setTicketError(err instanceof Error ? err.message : 'Failed to submit ticket');
    }
  };

  return (
    <div className="py-8 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-teal-600 mb-1 uppercase tracking-wider">
              <span>Tenant Portal</span>
              <span aria-hidden="true">·</span>
              <span>Account Hub</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Hello, {currentUser.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">
              Manage your active lease, track rental inquiries, pay monthly rent, and request maintenance.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {activeLease && (
              <button
                onClick={() => handleOpenPayModal(activeLease)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap"
              >
                <CreditCard className="w-4 h-4" />
                <span>Pay Rent (${activeLease.monthly_rent.toLocaleString()})</span>
              </button>
            )}

            <button
              onClick={() => {
                setShowTicketModal(true);
                setTicketSuccess(false);
                setTicketError(null);
              }}
              className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap"
            >
              <Wrench className="w-4 h-4" />
              <span>Report Issue</span>
            </button>
          </div>
        </div>

        {/* 4 KPI Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="text-[11px] font-bold text-slate-500 uppercase">Active Leases</div>
            <div className="text-2xl font-extrabold text-teal-600 tabular-nums mt-1">
              {leases.filter((l) => l.lease_status === 'Active').length}
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">Current rental agreement</div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="text-[11px] font-bold text-slate-500 uppercase">Rental Inquiries</div>
            <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-1">{leads.length}</div>
            <div className="text-[10px] text-slate-400 mt-0.5">Submitted leads</div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="text-[11px] font-bold text-slate-500 uppercase">Payments Logged</div>
            <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-1">{payments.length}</div>
            <div className="text-[10px] text-slate-400 mt-0.5">Verified receipts</div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="text-[11px] font-bold text-slate-500 uppercase">Saved Favorites</div>
            <div className="text-2xl font-extrabold text-rose-500 tabular-nums mt-1">{savedPropertyIds.length}</div>
            <div className="text-[10px] text-slate-400 mt-0.5">Bookmarked homes</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200 mb-6 overflow-x-auto gap-2">
          {[
            { id: 'leases', label: `My Leases (${leases.length})` },
            { id: 'leads', label: `Inquiry Requests (${leads.length})` },
            { id: 'payments', label: `Payment Ledger (${payments.length})` },
            { id: 'tickets', label: `Maintenance (${tickets.length})` },
            { id: 'favorites', label: `Saved Properties (${savedPropertiesList.length})` },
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

        {/* Tab 1: My Leases */}
        {activeTab === 'leases' && (
          <div className="space-y-4">
            {leases.length === 0 ? (
              <div className="bg-white rounded-xl border border-slate-200 p-8 text-center max-w-md mx-auto">
                <FileText className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <h3 className="text-sm font-bold text-slate-900">No active leases yet</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Once a landlord approves your inquiry lead, your signed lease agreement will show up here.
                </p>
                <button
                  onClick={onNavigateBrowse}
                  className="mt-4 px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800 transition cursor-pointer"
                >
                  Browse Available Homes
                </button>
              </div>
            ) : (
              leases.map((lease) => (
                <div
                  key={lease.lease_id}
                  className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xs"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-bold text-slate-700">Lease #{lease.lease_id}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                          lease.lease_status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {lease.lease_status}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-slate-900">{lease.property_title}</h3>
                    <div className="text-xs text-slate-600">Landlord: {lease.landlord_name || 'Verified Owner'}</div>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 pt-1">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-teal-600" />
                        <span>Term: {lease.start_date} to {lease.end_date}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 border-t md:border-t-0 pt-4 md:pt-0">
                    <div className="text-left sm:text-right">
                      <div className="text-[11px] font-semibold text-slate-500 uppercase">Monthly Rent</div>
                      <div className="text-xl font-extrabold text-slate-900 tabular-nums">
                        ${lease.monthly_rent.toLocaleString()}
                      </div>
                    </div>

                    {lease.lease_status === 'Active' && (
                      <button
                        onClick={() => handleOpenPayModal(lease)}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs whitespace-nowrap"
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>Pay Rent</span>
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 2: Inquiry Requests (Leads) */}
        {activeTab === 'leads' && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-600 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200">
                <tr>
                  <th className="p-4">Lead ID</th>
                  <th className="p-4">Target Property</th>
                  <th className="p-4">Message</th>
                  <th className="p-4">Submitted Date</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leads.map((ld) => (
                  <tr key={ld.lead_id} className="hover:bg-slate-50 transition">
                    <td className="p-4 font-mono font-bold text-slate-900">#{ld.lead_id}</td>
                    <td className="p-4 font-bold text-slate-900">{ld.property_title || `Property #${ld.property_id}`}</td>
                    <td className="p-4 text-slate-600 max-w-sm truncate">{ld.inquiry_message}</td>
                    <td className="p-4 font-mono text-slate-500">{new Date(ld.created_at).toLocaleDateString()}</td>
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 3: Payment Ledger */}
        {activeTab === 'payments' && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-600 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200">
                <tr>
                  <th className="p-4">Receipt #</th>
                  <th className="p-4">Lease Reference</th>
                  <th className="p-4">Amount Paid</th>
                  <th className="p-4">Payment Method</th>
                  <th className="p-4">Date & Time</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((pay) => (
                  <tr key={pay.payment_id} className="hover:bg-slate-50 transition">
                    <td className="p-4 font-mono font-bold text-slate-900">PAY-{pay.payment_id}</td>
                    <td className="p-4 font-medium text-slate-800">Lease #{pay.lease_id}</td>
                    <td className="p-4 font-extrabold text-emerald-700 tabular-nums">${pay.amount.toLocaleString()}</td>
                    <td className="p-4 text-slate-700">{pay.payment_method}</td>
                    <td className="p-4 font-mono text-slate-500">{new Date(pay.payment_date).toLocaleDateString()}</td>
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

        {/* Tab 4: Maintenance Tickets */}
        {activeTab === 'tickets' && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-600 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200">
                <tr>
                  <th className="p-4">Ticket #</th>
                  <th className="p-4">Property</th>
                  <th className="p-4">Issue Description</th>
                  <th className="p-4">Submitted</th>
                  <th className="p-4">Current Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tickets.map((t) => (
                  <tr key={t.ticket_id} className="hover:bg-slate-50 transition">
                    <td className="p-4 font-mono font-bold text-slate-900">#{t.ticket_id}</td>
                    <td className="p-4 font-bold text-slate-900">{t.property_title || `Property #${t.property_id}`}</td>
                    <td className="p-4 text-slate-700">{t.issue_description}</td>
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 5: Saved Favorites */}
        {activeTab === 'favorites' && (
          <div>
            {savedPropertiesList.length === 0 ? (
              <div className="bg-white rounded-xl border border-slate-200 p-8 text-center max-w-md mx-auto">
                <Heart className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <h3 className="text-sm font-bold text-slate-900">No saved properties yet</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Click the heart icon on any property in the marketplace to save it for quick review.
                </p>
                <button
                  onClick={onNavigateBrowse}
                  className="mt-4 px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800 transition cursor-pointer"
                >
                  Explore Listings
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {savedPropertiesList.map((p) => (
                  <div
                    key={p.property_id}
                    className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between"
                  >
                    <div>
                      <img
                        src={p.image_url || '/src/assets/images/property_modern_apartment_1794465481154.jpg'}
                        alt={p.title}
                        className="w-full aspect-16/10 object-cover rounded-lg mb-3"
                      />
                      <h4 className="font-bold text-slate-900 text-sm line-clamp-1">{p.title}</h4>
                      <p className="text-xs text-slate-500">{p.city} · {p.property_type}</p>
                      <div className="text-base font-extrabold text-slate-900 tabular-nums mt-2">
                        ${p.monthly_rent.toLocaleString()} / mo
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4 pt-3 border-t border-slate-100">
                      <button
                        onClick={() => onSelectPropertyForView(p)}
                        className="flex-1 py-1.5 bg-slate-900 text-white rounded text-xs font-semibold hover:bg-slate-800 cursor-pointer text-center"
                      >
                        View Details
                      </button>
                      <button
                        onClick={() => onToggleSave(p.property_id)}
                        className="px-3 py-1.5 border border-slate-200 text-rose-600 rounded text-xs font-semibold hover:bg-rose-50 cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Pay Rent Modal */}
      {payingLease && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 overflow-hidden">
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
              <div>
                <div className="text-teal-400 text-[11px] font-bold uppercase tracking-wider">Payment Ledger</div>
                <h3 className="text-base font-bold">Pay Monthly Rent</h3>
              </div>
              <button
                onClick={() => setPayingLease(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                &times;
              </button>
            </div>

            <div className="p-6">
              {paySuccess ? (
                <div className="text-center py-4 space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                  <h4 className="text-base font-bold text-slate-900">Payment Processed Successfully!</h4>
                  <p className="text-xs text-slate-600">
                    A transaction record of <strong>${payAmount.toLocaleString()}</strong> has been recorded in the <code className="font-mono">PAYMENT</code> table.
                  </p>
                  <button
                    onClick={() => setPayingLease(null)}
                    className="mt-4 px-6 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800 cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleConfirmPayment} className="space-y-4 text-xs">
                  {payError && (
                    <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded">
                      {payError}
                    </div>
                  )}

                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="font-bold text-slate-900">{payingLease.property_title}</div>
                    <div className="text-[11px] text-slate-500">Lease Reference #{payingLease.lease_id}</div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Payment Amount ($) *</label>
                    <input
                      type="number"
                      required
                      min="1"
                      step="1"
                      value={payAmount}
                      onChange={(e) => setPayAmount(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 border border-slate-300 rounded text-xs font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Select Payment Method *</label>
                    <select
                      value={payMethod}
                      onChange={(e) => setPayMethod(e.target.value as any)}
                      className="w-full px-3 py-2 border border-slate-300 rounded text-xs bg-white font-medium"
                    >
                      <option value="Credit Card">Credit Card</option>
                      <option value="Debit Card">Debit Card</option>
                      <option value="UPI">UPI (Instant VPA)</option>
                      <option value="Bank Transfer">Bank Wire / ACH</option>
                    </select>
                  </div>

                  <div className="p-3 rounded bg-teal-50 border border-teal-200 text-teal-900 text-[11px]">
                    <strong>DBMS Foreign Key Guarantee:</strong> Payment record is strictly bound to valid lease #{payingLease.lease_id} and verified tenant ID #{currentUser.id}.
                  </div>

                  <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() => setPayingLease(null)}
                      className="px-4 py-2 border border-slate-300 rounded text-slate-700 font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-bold cursor-pointer transition"
                    >
                      Pay ${payAmount.toLocaleString()} Now
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Report Maintenance Issue Modal */}
      {showTicketModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 overflow-hidden">
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
              <div>
                <div className="text-teal-400 text-[11px] font-bold uppercase tracking-wider">Service Request</div>
                <h3 className="text-base font-bold">Report Maintenance Issue</h3>
              </div>
              <button
                onClick={() => setShowTicketModal(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                &times;
              </button>
            </div>

            <div className="p-6">
              {ticketSuccess ? (
                <div className="text-center py-4 space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                  <h4 className="text-base font-bold text-slate-900">Ticket Submitted to Landlord!</h4>
                  <p className="text-xs text-slate-600">
                    Your request has been logged in the <code className="font-mono">MAINTENANCE_TICKET</code> database table with status <span className="font-bold text-rose-600">Open</span>.
                  </p>
                  <button
                    onClick={() => setShowTicketModal(false)}
                    className="mt-4 px-6 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800 cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitTicket} className="space-y-4 text-xs">
                  {ticketError && (
                    <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded">
                      {ticketError}
                    </div>
                  )}

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Select Leased Property *</label>
                    <select
                      value={ticketPropertyId}
                      onChange={(e) => setTicketPropertyId(parseInt(e.target.value) || 0)}
                      className="w-full px-3 py-2 border border-slate-300 rounded text-xs bg-white font-medium"
                    >
                      {leases.map((l) => (
                        <option key={l.property_id} value={l.property_id}>
                          {l.property_title} (Lease #{l.lease_id})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Issue Description *</label>
                    <textarea
                      rows={4}
                      required
                      placeholder="e.g. Dishwasher is leaking water from the front gasket..."
                      value={ticketIssue}
                      onChange={(e) => setTicketIssue(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded text-xs"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() => setShowTicketModal(false)}
                      className="px-4 py-2 border border-slate-300 rounded text-slate-700 font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded font-bold cursor-pointer transition"
                    >
                      Submit Ticket
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
