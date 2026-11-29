import React from 'react';
import { Search, FileText, Key, Wrench } from 'lucide-react';

export const HowItWorks: React.FC = () => {
  const steps = [
    {
      step: '01',
      title: 'Discover & Search',
      description: 'Filter verified listings by location, rent budget, bedrooms, and amenities directly from registered landlords.',
      icon: Search,
    },
    {
      step: '02',
      title: 'Submit Inquiry Lead',
      description: 'Directly contact the landlord to schedule physical or virtual visits without paying intermediary middleman fees.',
      icon: FileText,
    },
    {
      step: '03',
      title: 'Sign Digital Lease',
      description: 'Formalize agreement with verified lease contracts adhering to strict DBMS single-active-lease referential rules.',
      icon: Key,
    },
    {
      step: '04',
      title: 'Rent & Maintenance',
      description: 'Track rent payments, download receipts, and submit 24/7 maintenance tickets with automated landlord resolution status.',
      icon: Wrench,
    },
  ];

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="flex items-center justify-center gap-2 text-xs font-semibold text-teal-600 mb-2 uppercase tracking-wider">
            <span>Streamlined Workflow</span>
            <span aria-hidden="true">·</span>
            <span>End-to-End Rental Management</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            How RentEase Works
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-600">
            A complete platform unifying every phase of the rental lifecycle between landlords and tenants.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="p-6 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-lg bg-slate-900 text-teal-400 flex items-center justify-center font-bold text-sm">
                      <Icon className="w-5 h-5 text-teal-400" />
                    </div>
                    <span className="font-mono text-xl font-extrabold text-slate-300 tabular-nums">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
