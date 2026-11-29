import React from 'react';
import { Quote } from 'lucide-react';

export const Testimonials: React.FC = () => {
  const testimonials = [
    {
      name: 'Sarah Jenkins',
      role: 'Property Owner & Landlord',
      location: 'Austin, TX (3 Active Listings)',
      quote:
        'Managing tenant inquiries and rental payments manually was taking hours each week. RentEase unified my listings, leases, and maintenance tickets in one relational database. Vacancy dropped from 45 days to under a week.',
    },
    {
      name: 'Alex Turner',
      role: 'Tenant & Software Engineer',
      location: 'San Francisco, CA',
      quote:
        'Found and rented the SoMa Foundry loft within 48 hours. Being able to pay monthly rent online and submit appliance repair tickets directly through the platform gives absolute peace of mind.',
    },
    {
      name: 'Elena Rostova',
      role: 'Multi-Family Estate Manager',
      location: 'Chicago, IL',
      quote:
        'The database rules prohibiting overlapping active leases and validating payment foreign keys ensure our accounting books stay completely synchronized with zero double bookings.',
    },
  ];

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <div className="flex items-center gap-2 text-xs font-semibold text-teal-600 mb-2 uppercase tracking-wider">
            <span>Verified Feedback</span>
            <span aria-hidden="true">·</span>
            <span>Landlord & Tenant Experiences</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Trusted by Renters and Property Owners
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <div
              key={t.name}
              className="p-6 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between"
            >
              <div>
                <Quote className="w-6 h-6 text-teal-600 mb-4 opacity-75" />
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed italic">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-200">
                <div className="font-bold text-xs text-slate-900">{t.name}</div>
                <div className="text-[11px] text-teal-700 font-medium">{t.role}</div>
                <div className="text-[11px] text-slate-500">{t.location}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
