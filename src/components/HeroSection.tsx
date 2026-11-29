import React, { useState } from 'react';
import { Search, MapPin, Home, DollarSign, BedDouble } from 'lucide-react';
import { PropertyType } from '../types/database';

interface HeroSectionProps {
  onSearch: (filters: {
    city: string;
    property_type: string;
    min_rent: number | undefined;
    max_rent: number | undefined;
    bedrooms: number | undefined;
  }) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onSearch }) => {
  const [city, setCity] = useState('');
  const [propertyType, setPropertyType] = useState<string>('All');
  const [minRent, setMinRent] = useState<string>('');
  const [maxRent, setMaxRent] = useState<string>('');
  const [bedrooms, setBedrooms] = useState<string>('Any');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch({
      city: city.trim(),
      property_type: propertyType,
      min_rent: minRent ? parseFloat(minRent) : undefined,
      max_rent: maxRent ? parseFloat(maxRent) : undefined,
      bedrooms: bedrooms !== 'Any' ? parseInt(bedrooms) : undefined,
    });
  };

  return (
    <section className="relative min-h-[580px] flex items-center justify-center overflow-hidden bg-slate-950">
      {/* Background Photography with Scrim */}
      <div className="absolute inset-0 z-0">
        <img
          src="/src/assets/images/hero_rental_home_1794465481065.jpg"
          alt="Modern luxury rental residence"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center scale-105 transition-transform duration-1000"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/60 to-slate-950/75" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        {/* Anti-slop: clean unboxed kicker with dot separator */}
        <div className="flex items-center justify-center gap-2 text-xs font-semibold text-teal-400 mb-3 tracking-wide">
          <span>Verified Marketplace</span>
          <span aria-hidden="true">·</span>
          <span>College DBMS Presentation Engine</span>
          <span aria-hidden="true">·</span>
          <span>Zero Brokerage Friction</span>
        </div>

        {/* Display Headline */}
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white max-w-3xl mx-auto text-balance leading-tight">
          Find Your Perfect Rental Home
        </h1>

        <p className="mt-4 text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
          Discover properties that match your lifestyle and budget with verified leases, transparent payments, and rapid maintenance.
        </p>

        {/* Advanced Multi-Field Search Card */}
        <div className="mt-8 max-w-4xl mx-auto bg-white rounded-xl shadow-2xl p-4 sm:p-5 border border-slate-200 text-left">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {/* Field 1: Location */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Location
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="e.g. Seattle, Austin"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-slate-900 bg-white"
                />
              </div>
            </div>

            {/* Field 2: Property Type */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Property Type
              </label>
              <div className="relative">
                <Home className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-slate-900 bg-white appearance-none cursor-pointer"
                >
                  <option value="All">All Types</option>
                  <option value="Apartment">Apartment</option>
                  <option value="Villa">Villa</option>
                  <option value="Condo">Condo</option>
                  <option value="Townhouse">Townhouse</option>
                  <option value="Studio">Studio</option>
                </select>
              </div>
            </div>

            {/* Field 3: Minimum Rent */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Min Rent ($)
              </label>
              <div className="relative">
                <DollarSign className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  placeholder="Min rent"
                  min="0"
                  step="100"
                  value={minRent}
                  onChange={(e) => setMinRent(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-slate-900 bg-white"
                />
              </div>
            </div>

            {/* Field 4: Maximum Rent */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Max Rent ($)
              </label>
              <div className="relative">
                <DollarSign className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  placeholder="Max rent"
                  min="0"
                  step="100"
                  value={maxRent}
                  onChange={(e) => setMaxRent(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-slate-900 bg-white"
                />
              </div>
            </div>

            {/* Field 5: Bedrooms & Search Button */}
            <div className="flex flex-col justify-end">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Bedrooms
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <BedDouble className="w-4 h-4 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <select
                    value={bedrooms}
                    onChange={(e) => setBedrooms(e.target.value)}
                    className="w-full pl-8 pr-2 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-slate-900 bg-white cursor-pointer"
                  >
                    <option value="Any">Any</option>
                    <option value="1">1+ Bed</option>
                    <option value="2">2+ Beds</option>
                    <option value="3">3+ Beds</option>
                    <option value="4">4+ Beds</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer shrink-0 shadow-sm"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Search</span>
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Quick popular city shortcuts */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-300">
          <span className="text-slate-400">Popular hubs:</span>
          {['Seattle', 'Austin', 'San Francisco', 'Chicago'].map((c) => (
            <button
              key={c}
              onClick={() => {
                setCity(c);
                onSearch({
                  city: c,
                  property_type: 'All',
                  min_rent: undefined,
                  max_rent: undefined,
                  bedrooms: undefined,
                });
              }}
              className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
            >
              {c}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
