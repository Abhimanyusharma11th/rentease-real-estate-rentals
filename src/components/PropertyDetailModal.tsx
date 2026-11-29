import React, { useState } from 'react';
import { Property, Lead } from '../types/database';
import { X, MapPin, BedDouble, Bath, DollarSign, User, Phone, Mail, Send, CheckCircle2, Shield, Heart } from 'lucide-react';
import { apiService } from '../services/api';

interface PropertyDetailModalProps {
  property: Property | null;
  onClose: () => void;
  isSaved?: boolean;
  onToggleSave?: (propertyId: number) => void;
  onLeadSubmitted?: (lead: Lead) => void;
  defaultTenantName?: string;
  defaultTenantEmail?: string;
  defaultTenantPhone?: string;
}

export const PropertyDetailModal: React.FC<PropertyDetailModalProps> = ({
  property,
  onClose,
  isSaved = false,
  onToggleSave,
  onLeadSubmitted,
  defaultTenantName = '',
  defaultTenantEmail = '',
  defaultTenantPhone = '',
}) => {
  const [tenantName, setTenantName] = useState(defaultTenantName);
  const [tenantEmail, setTenantEmail] = useState(defaultTenantEmail);
  const [tenantPhone, setTenantPhone] = useState(defaultTenantPhone);
  const [inquiryMessage, setInquiryMessage] = useState(
    'Hello, I am interested in this rental property. Could we schedule a tour or discuss lease terms?'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!property) return null;

  const handleSubmitLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tenantName || !tenantEmail || !tenantPhone) {
      setErrorMessage('Please fill in your name, email, and phone number.');
      return;
    }
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const res = await apiService.submitLead({
        property_id: property.property_id,
        tenant_name: tenantName,
        tenant_email: tenantEmail,
        tenant_phone: tenantPhone,
        inquiry_message: inquiryMessage,
      });

      setSubmitSuccess(true);
      if (onLeadSubmitted) {
        onLeadSubmitted(res);
      }
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to submit inquiry');
    } finally {
      setIsSubmitting(false);
    }
  };

  const amenities = [
    'Central Air Conditioning & Heating',
    'In-Unit Washer & Dryer',
    'Reserved Covered Parking',
    'High-Speed Fiber Internet Ready',
    'Stainless Steel Kitchen Appliances',
    'Hardwood Flooring Throughout',
    'Private Balcony / Patio',
    'Pet Friendly (Cats & Dogs Allowed)',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full border border-slate-200 overflow-hidden my-8">
        {/* Header with image banner */}
        <div className="relative aspect-16/9 sm:aspect-21/9 max-h-80 w-full bg-slate-900">
          <img
            src={property.image_url || '/src/assets/images/property_modern_apartment_1794465481154.jpg'}
            alt={property.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/src/assets/images/property_modern_apartment_1794465481154.jpg';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/40" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-900 flex items-center justify-center transition cursor-pointer shadow-md"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Save button */}
          {onToggleSave && (
            <button
              onClick={() => onToggleSave(property.property_id)}
              className="absolute top-4 right-16 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-700 hover:text-rose-600 flex items-center justify-center transition cursor-pointer shadow-md"
            >
              <Heart className={`w-5 h-5 ${isSaved ? 'fill-rose-500 text-rose-500' : ''}`} />
            </button>
          )}

          {/* Overlay titles */}
          <div className="absolute bottom-4 left-6 right-6 text-white">
            <div className="flex items-center gap-2 text-xs font-semibold text-teal-300 uppercase tracking-wider mb-1">
              <span>{property.property_type}</span>
              <span aria-hidden="true">·</span>
              <span>{property.city}</span>
              <span aria-hidden="true">·</span>
              <span className="bg-teal-500/30 px-2 py-0.5 rounded text-white text-[11px]">
                {property.availability_status}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white drop-shadow-sm">
              {property.title}
            </h2>
            <div className="flex items-center gap-1.5 text-xs text-slate-200 mt-1">
              <MapPin className="w-3.5 h-3.5 text-teal-400 shrink-0" />
              <span>{property.address}, {property.city}</span>
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Key figures strip */}
            <div className="grid grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <div>
                <div className="text-[11px] font-semibold text-slate-500 uppercase">Monthly Rent</div>
                <div className="text-base font-extrabold text-slate-900 tabular-nums mt-0.5">
                  ${property.monthly_rent.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-semibold text-slate-500 uppercase">Security Deposit</div>
                <div className="text-base font-extrabold text-slate-900 tabular-nums mt-0.5">
                  ${property.security_deposit.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-semibold text-slate-500 uppercase">Bedrooms</div>
                <div className="text-base font-extrabold text-slate-900 tabular-nums mt-0.5">
                  {property.bedrooms}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-semibold text-slate-500 uppercase">Bathrooms</div>
                <div className="text-base font-extrabold text-slate-900 tabular-nums mt-0.5">
                  {property.bathrooms}
                </div>
              </div>
            </div>

            {/* Description */}
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-2">
                About this Residence
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {property.description}
              </p>
            </div>

            {/* Amenities Grid */}
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-2.5">
                Included Features & Amenities
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
                {amenities.map((item) => (
                  <div key={item} className="flex items-center gap-2">
                    <Shield className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Landlord Contact Info */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
                Verified Landlord Information
              </h4>
              <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-slate-700">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-teal-600" />
                  <span className="font-semibold">{property.landlord_name || 'Landlord Owner'}</span>
                </div>
                {property.landlord_email && (
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-teal-600" />
                    <span>{property.landlord_email}</span>
                  </div>
                )}
                {property.landlord_phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-teal-600" />
                    <span>{property.landlord_phone}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Submit Inquiry / Rental Lead Form */}
          <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-1">
                Request Rental / Schedule Tour
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Submits a formalized record to the <code className="font-mono text-teal-700">LEAD</code> entity for landlord review.
              </p>

              {submitSuccess ? (
                <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                  <div className="font-bold text-sm">Inquiry Submitted!</div>
                  <p>
                    Your rental request has been added to the database as a new Lead. The landlord has been notified and can approve into a formal Lease.
                  </p>
                  <button
                    onClick={() => setSubmitSuccess(false)}
                    className="mt-2 text-xs font-semibold text-emerald-800 underline cursor-pointer"
                  >
                    Send another inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitLead} className="space-y-3">
                  {errorMessage && (
                    <div className="p-2.5 rounded bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                      {errorMessage}
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Your Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={tenantName}
                      onChange={(e) => setTenantName(e.target.value)}
                      placeholder="e.g. Alex Turner"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={tenantEmail}
                      onChange={(e) => setTenantEmail(e.target.value)}
                      placeholder="e.g. alex.turner@gmail.com"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={tenantPhone}
                      onChange={(e) => setTenantPhone(e.target.value)}
                      placeholder="e.g. +1 (555) 012-3456"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Inquiry Message
                    </label>
                    <textarea
                      rows={3}
                      value={inquiryMessage}
                      onChange={(e) => setInquiryMessage(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-sm disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isSubmitting ? 'Recording Lead...' : 'Submit Rental Request'}</span>
                  </button>
                </form>
              )}
            </div>

            <div className="pt-4 border-t border-slate-200 text-[11px] text-slate-500 text-center">
              Protected by RentEase DBMS referential constraints.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
