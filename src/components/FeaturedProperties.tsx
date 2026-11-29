import React from 'react';
import { Property } from '../types/database';
import { MapPin, BedDouble, Bath, ArrowUpRight, ShieldCheck, Heart } from 'lucide-react';

interface FeaturedPropertiesProps {
  properties: Property[];
  onSelectProperty: (property: Property) => void;
  onViewAll: () => void;
  savedPropertyIds?: number[];
  onToggleSave?: (propertyId: number) => void;
}

export const FeaturedProperties: React.FC<FeaturedPropertiesProps> = ({
  properties,
  onSelectProperty,
  onViewAll,
  savedPropertyIds = [],
  onToggleSave,
}) => {
  return (
    <section className="py-16 bg-slate-50 border-y border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-teal-600 mb-1.5 uppercase tracking-wider">
              <span>Verified Listings</span>
              <span aria-hidden="true">·</span>
              <span>Direct Landlord Connection</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Featured Rental Properties
            </h2>
          </div>
          <button
            onClick={onViewAll}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 hover:text-teal-700 transition cursor-pointer self-start sm:self-auto"
          >
            <span>Explore All Properties ({properties.length})</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        {/* Property Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {properties.slice(0, 6).map((property) => {
            const isSaved = savedPropertyIds.includes(property.property_id);
            return (
              <div
                key={property.property_id}
                className="bg-white rounded-xl border border-slate-200 hover:border-slate-300 hover:shadow-lg transition flex flex-col overflow-hidden group"
              >
                {/* Image Container with Fallback */}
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

                  {/* Availability Badge */}
                  <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-xs text-white text-[11px] font-semibold px-2.5 py-1 rounded">
                    {property.availability_status}
                  </div>

                  {/* Bookmark Button */}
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

                {/* Card Content */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Unboxed Metadata with Typographic Separators */}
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
                    <span>View Property Details</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
