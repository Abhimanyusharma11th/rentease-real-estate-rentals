import React, { useState, useMemo } from 'react';
import { Property, PropertyType, AvailabilityStatus } from '../types/database';
import { Search, MapPin, BedDouble, Bath, SlidersHorizontal, ArrowUpDown, Heart, ArrowUpRight } from 'lucide-react';

interface BrowsePropertiesViewProps {
  properties: Property[];
  onSelectProperty: (property: Property) => void;
  savedPropertyIds?: number[];
  onToggleSave?: (propertyId: number) => void;
  initialFilters?: {
    city?: string;
    property_type?: string;
    min_rent?: number;
    max_rent?: number;
    bedrooms?: number;
  };
}

export const BrowsePropertiesView: React.FC<BrowsePropertiesViewProps> = ({
  properties,
  onSelectProperty,
  savedPropertyIds = [],
  onToggleSave,
  initialFilters,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCity, setSelectedCity] = useState(initialFilters?.city || 'All');
  const [selectedType, setSelectedType] = useState<string>(initialFilters?.property_type || 'All');
  const [minRent, setMinRent] = useState<string>(initialFilters?.min_rent?.toString() || '');
  const [maxRent, setMaxRent] = useState<string>(initialFilters?.max_rent?.toString() || '');
  const [bedrooms, setBedrooms] = useState<string>(initialFilters?.bedrooms ? initialFilters.bedrooms.toString() : 'Any');
  const [onlyAvailable, setOnlyAvailable] = useState(true);
  const [sortBy, setSortBy] = useState<'rent-asc' | 'rent-desc' | 'bedrooms' | 'newest'>('newest');

  // Unique cities from database
  const cities = useMemo(() => {
    const list = Array.from(new Set(properties.map((p) => p.city)));
    return ['All', ...list.sort()];
  }, [properties]);

  // Filtered & sorted properties
  const filteredProperties = useMemo(() => {
    return properties
      .filter((p) => {
        if (onlyAvailable && p.availability_status !== 'Available') return false;
        if (selectedCity !== 'All' && p.city.toLowerCase() !== selectedCity.toLowerCase()) return false;
        if (selectedType !== 'All' && p.property_type !== selectedType) return false;
        if (minRent && p.monthly_rent < parseFloat(minRent)) return false;
        if (maxRent && p.monthly_rent > parseFloat(maxRent)) return false;
        if (bedrooms !== 'Any' && p.bedrooms < parseInt(bedrooms)) return false;
        if (searchTerm) {
          const term = searchTerm.toLowerCase();
          const matchTitle = p.title.toLowerCase().includes(term);
          const matchDesc = p.description.toLowerCase().includes(term);
          const matchAddr = p.address.toLowerCase().includes(term);
          if (!matchTitle && !matchDesc && !matchAddr) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'rent-asc') return a.monthly_rent - b.monthly_rent;
        if (sortBy === 'rent-desc') return b.monthly_rent - a.monthly_rent;
        if (sortBy === 'bedrooms') return b.bedrooms - a.bedrooms;
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
  }, [properties, onlyAvailable, selectedCity, selectedType, minRent, maxRent, bedrooms, searchTerm, sortBy]);

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedCity('All');
    setSelectedType('All');
    setMinRent('');
    setMaxRent('');
    setBedrooms('Any');
    setOnlyAvailable(false);
    setSortBy('newest');
  };

  return (
    <div className="py-10 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs font-semibold text-teal-600 mb-1 uppercase tracking-wider">
            <span>Marketplace Catalog</span>
            <span aria-hidden="true">·</span>
            <span>Live Relational Inventory</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Browse Rental Properties
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-600">
            Discover verified apartments, villas, condos, and studios directly listed by landlords.
          </p>
        </div>

        {/* Filter Controls Bar */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-xs mb-8 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search title, neighborhood..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-900 bg-white"
              />
            </div>

            {/* City Selector */}
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-900 bg-white cursor-pointer"
              >
                {cities.map((c) => (
                  <option key={c} value={c}>
                    City: {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Property Type */}
            <div>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-900 bg-white cursor-pointer"
              >
                <option value="All">All Property Types</option>
                <option value="Apartment">Apartment</option>
                <option value="Villa">Villa</option>
                <option value="Condo">Condo</option>
                <option value="Townhouse">Townhouse</option>
                <option value="Studio">Studio</option>
              </select>
            </div>

            {/* Bedrooms */}
            <div>
              <select
                value={bedrooms}
                onChange={(e) => setBedrooms(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-900 bg-white cursor-pointer"
              >
                <option value="Any">Any Bedrooms</option>
                <option value="1">1+ Bedrooms</option>
                <option value="2">2+ Bedrooms</option>
                <option value="3">3+ Bedrooms</option>
                <option value="4">4+ Bedrooms</option>
              </select>
            </div>
          </div>

          {/* Second Filter Row */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-100 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="text-slate-500 font-medium">Rent:</span>
                <input
                  type="number"
                  placeholder="Min $"
                  value={minRent}
                  onChange={(e) => setMinRent(e.target.value)}
                  className="w-20 px-2.5 py-1.5 border border-slate-300 rounded text-xs bg-white"
                />
                <span className="text-slate-400">-</span>
                <input
                  type="number"
                  placeholder="Max $"
                  value={maxRent}
                  onChange={(e) => setMaxRent(e.target.value)}
                  className="w-20 px-2.5 py-1.5 border border-slate-300 rounded text-xs bg-white"
                />
              </div>

              <label className="flex items-center gap-1.5 cursor-pointer text-slate-700">
                <input
                  type="checkbox"
                  checked={onlyAvailable}
                  onChange={(e) => setOnlyAvailable(e.target.checked)}
                  className="rounded text-teal-600 focus:ring-teal-500"
                />
                <span className="font-medium">Only Available Now</span>
              </label>

              {(searchTerm || selectedCity !== 'All' || selectedType !== 'All' || minRent || maxRent || bedrooms !== 'Any' || !onlyAvailable) && (
                <button
                  onClick={resetFilters}
                  className="text-teal-700 hover:text-teal-900 font-semibold underline cursor-pointer ml-2"
                >
                  Reset Filters
                </button>
              )}
            </div>

            {/* Sorting */}
            <div className="flex items-center gap-2">
              <span className="text-slate-500 font-medium flex items-center gap-1">
                <ArrowUpDown className="w-3.5 h-3.5" />
                Sort:
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-2.5 py-1.5 border border-slate-300 rounded text-xs bg-white text-slate-900 cursor-pointer"
              >
                <option value="newest">Newest Listed</option>
                <option value="rent-asc">Rent: Low to High</option>
                <option value="rent-desc">Rent: High to Low</option>
                <option value="bedrooms">Most Bedrooms</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results Counter */}
        <div className="flex items-center justify-between text-xs text-slate-500 mb-6 font-medium">
          <span>
            Showing <strong className="text-slate-900">{filteredProperties.length}</strong> matching rental units
          </span>
          <span className="hidden sm:inline">All listings backed by strict referential database keys</span>
        </div>

        {/* Property Grid */}
        {filteredProperties.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center max-w-lg mx-auto">
            <Search className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-900">No matching properties found</h3>
            <p className="text-xs text-slate-600 mt-1">
              Try adjusting your rent budget, city filter, or bedroom count to see more listings.
            </p>
            <button
              onClick={resetFilters}
              className="mt-4 px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800 transition cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProperties.map((property) => {
              const isSaved = savedPropertyIds.includes(property.property_id);
              return (
                <div
                  key={property.property_id}
                  className="bg-white rounded-xl border border-slate-200 hover:border-slate-300 hover:shadow-lg transition flex flex-col overflow-hidden group"
                >
                  {/* Photo Container */}
                  <div className="relative aspect-4/3 w-full bg-slate-100 overflow-hidden">
                    <img
                      src={property.image_url || '/src/assets/images/property_modern_apartment_1794465481154.jpg'}
                      alt={property.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/src/assets/images/property_modern_apartment_1794465481154.jpg';
                      }}
                    />

                    <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-xs text-white text-[11px] font-semibold px-2.5 py-1 rounded">
                      {property.availability_status}
                    </div>

                    {onToggleSave && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleSave(property.property_id);
                        }}
                        className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-slate-700 hover:text-rose-600 flex items-center justify-center transition shadow-xs cursor-pointer"
                        title={isSaved ? 'Remove from saved' : 'Save property'}
                      >
                        <Heart className={`w-4 h-4 ${isSaved ? 'fill-rose-500 text-rose-500' : ''}`} />
                      </button>
                    )}
                  </div>

                  {/* Card Details */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                        <span className="font-semibold text-slate-700">{property.property_type}</span>
                        <span aria-hidden="true">·</span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          {property.city}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-slate-900 line-clamp-1 group-hover:text-teal-700 transition">
                        {property.title}
                      </h3>

                      <p className="mt-1.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {property.description}
                      </p>
                    </div>

                    <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <div className="text-[11px] text-slate-500 uppercase tracking-wider font-semibold">Monthly Rent</div>
                        <div className="text-lg font-extrabold text-slate-900 tabular-nums">
                          ${property.monthly_rent.toLocaleString()}
                          <span className="text-xs font-normal text-slate-500"> / mo</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 text-xs text-slate-600">
                        <span className="flex items-center gap-1 font-medium">
                          <BedDouble className="w-3.5 h-3.5 text-slate-400" />
                          {property.bedrooms} Beds
                        </span>
                        <span className="flex items-center gap-1 font-medium">
                          <Bath className="w-3.5 h-3.5 text-slate-400" />
                          {property.bathrooms} Baths
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => onSelectProperty(property)}
                      className="mt-4 w-full py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <span>View Details & Apply</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
