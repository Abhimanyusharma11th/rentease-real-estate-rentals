import React from 'react';
import { AdminStatistics } from '../types/database';

interface StatisticsSectionProps {
  stats?: AdminStatistics;
}

export const StatisticsSection: React.FC<StatisticsSectionProps> = ({ stats }) => {
  const metrics = [
    {
      label: 'Verified Properties',
      value: stats ? stats.total_properties.toString() : '500+',
      description: 'Listed across 12 urban hubs',
    },
    {
      label: 'Active Tenancies',
      value: stats ? stats.active_leases.toString() : '1,200+',
      description: 'With legally binding digital agreements',
    },
    {
      label: 'Rent Volume Tracked',
      value: stats ? `$${(stats.total_payments_sum).toLocaleString()}` : '$4.2M+',
      description: 'Processed securely with instant receipts',
    },
    {
      label: 'Ticket Resolution Rate',
      value: '99.4%',
      description: 'Average resolution time under 24 hours',
    },
  ];

  return (
    <section className="py-14 bg-slate-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {metrics.map((item) => (
            <div key={item.label} className="border-l border-slate-800 pl-4 sm:pl-6">
              <div className="text-2xl sm:text-4xl font-extrabold tracking-tight text-teal-400 tabular-nums">
                {item.value}
              </div>
              <div className="mt-1 text-xs font-bold text-slate-200">
                {item.label}
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">
                {item.description}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
