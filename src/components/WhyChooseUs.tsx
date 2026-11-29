import React from 'react';
import { Shield, Zap, DollarSign, Clock } from 'lucide-react';

export const WhyChooseUs: React.FC = () => {
  const features = [
    {
      title: 'Verified Landlord Identities',
      description: 'Every landlord and rental property is authenticated with complete contact details and registration timestamps.',
      icon: Shield,
    },
    {
      title: 'Real-Time Payment Tracking',
      description: 'Integrated multi-method payment logs (Card, UPI, Bank Transfer) with instant verification and transaction receipts.',
      icon: DollarSign,
    },
    {
      title: 'Structured Maintenance Pipeline',
      description: 'Tenants submit tickets directly linked to active lease IDs with transparent status tracking from open to resolved.',
      icon: Zap,
    },
    {
      title: 'ACID Relational Integrity',
      description: 'Enforces strict relational constraints: no double-booked leases, valid foreign key references, and automatic status updates.',
      icon: Clock,
    },
  ];

  return (
    <section className="py-16 bg-slate-50 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <div className="flex items-center gap-2 text-xs font-semibold text-teal-600 mb-2 uppercase tracking-wider">
            <span>Built for Trust</span>
            <span aria-hidden="true">·</span>
            <span>Enterprise DBMS Architecture</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Why Renters & Property Owners Trust RentEase
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-600">
            Engineered with strict relational constraints to eliminate rental disputes, delayed payments, and unaddressed maintenance.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="p-6 bg-white rounded-xl border border-slate-200 hover:border-slate-300 transition"
              >
                <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-teal-600" />
                </div>
                <h3 className="text-sm font-bold text-slate-900 mb-2">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
