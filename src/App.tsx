import React, { useState, useEffect } from 'react';
import {
  AuthUser,
  Property,
  BackendConnectionStatus,
  AdminStatistics
} from './types/database';
import { apiService } from './services/api';
import { Navbar } from './components/Navbar';
import { BackendStatusBanner } from './components/BackendStatusBanner';
import { HeroSection } from './components/HeroSection';
import { FeaturedProperties } from './components/FeaturedProperties';
import { HowItWorks } from './components/HowItWorks';
import { WhyChooseUs } from './components/WhyChooseUs';
import { StatisticsSection } from './components/StatisticsSection';
import { Testimonials } from './components/Testimonials';
import { Footer } from './components/Footer';
import { BrowsePropertiesView } from './components/BrowsePropertiesView';
import { PropertyDetailModal } from './components/PropertyDetailModal';
import { AuthModal } from './components/AuthModal';
import { LandlordDashboard } from './components/LandlordDashboard';
import { TenantDashboard } from './components/TenantDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { DbmsStudio } from './components/DbmsStudio';

export default function App() {
  const [currentView, setCurrentView] = useState<
    'home' | 'browse' | 'how-it-works' | 'dbms-studio' | 'landlord-dashboard' | 'tenant-dashboard' | 'admin-dashboard'
  >('home');

  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    // Default to Landlord John Smith initially for rich demonstration, or allow switching
    return {
      id: 1,
      name: 'John Smith',
      email: 'john.smith@rentease.com',
      role: 'landlord',
      phone: '+1 (555) 234-8901',
      address: '742 Evergreen Terrace, Seattle, WA',
    };
  });

  const [properties, setProperties] = useState<Property[]>([]);
  const [adminStats, setAdminStats] = useState<AdminStatistics | undefined>(undefined);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [savedPropertyIds, setSavedPropertyIds] = useState<number[]>([1, 2]);

  // Auth modal
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register-tenant' | 'register-landlord'>('login');

  // Search filter transfer from Hero to Browse
  const [browseFilters, setBrowseFilters] = useState<{
    city?: string;
    property_type?: string;
    min_rent?: number;
    max_rent?: number;
    bedrooms?: number;
  }>({});

  // MySQL / Flask Backend Connection Status
  const [backendStatus, setBackendStatus] = useState<BackendConnectionStatus>({
    isChecking: true,
    isConnected: false,
    host: 'localhost',
    port: 3306,
    database: 'real_estate_rental_db',
    error: null,
  });

  // Probe MySQL Flask backend on startup
  const probeBackend = async () => {
    const status = await apiService.checkBackendHealth();
    setBackendStatus(status);
  };

  const loadPropertiesAndStats = async () => {
    try {
      const [props, stats] = await Promise.all([
        apiService.getProperties(),
        apiService.getAdminStatistics(),
      ]);
      setProperties(props);
      setAdminStats(stats);
    } catch (err) {
      console.warn('Could not fetch properties or stats:', err);
    }
  };

  useEffect(() => {
    probeBackend();
    loadPropertiesAndStats();
  }, []);

  const handleToggleSaveProperty = (propertyId: number) => {
    setSavedPropertyIds((prev) =>
      prev.includes(propertyId) ? prev.filter((id) => id !== propertyId) : [...prev, propertyId]
    );
  };

  const handleHeroSearch = (filters: {
    city: string;
    property_type: string;
    min_rent: number | undefined;
    max_rent: number | undefined;
    bedrooms: number | undefined;
  }) => {
    setBrowseFilters(filters);
    setCurrentView('browse');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAuth = (mode: 'login' | 'register-tenant' | 'register-landlord') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const handleLoginSuccess = (user: AuthUser) => {
    setCurrentUser(user);
    if (user.role === 'admin') {
      setCurrentView('admin-dashboard');
    } else if (user.role === 'landlord') {
      setCurrentView('landlord-dashboard');
    } else {
      setCurrentView('tenant-dashboard');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentView('home');
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans">
      {/* MySQL Connection Status Banner */}
      <BackendStatusBanner
        status={backendStatus}
        onRefresh={probeBackend}
        onOpenSetupGuide={() => {
          setCurrentView('dbms-studio');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Top Bar Navigation */}
      <Navbar
        currentView={currentView}
        onNavigate={(view) => {
          setCurrentView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        currentUser={currentUser}
        onOpenAuthModal={handleOpenAuth}
        onLogout={handleLogout}
        backendStatus={backendStatus}
        onOpenAddPropertyModal={() => {
          if (currentUser?.role === 'landlord') {
            setCurrentView('landlord-dashboard');
          } else {
            handleOpenAuth('register-landlord');
          }
        }}
      />

      {/* Main View Router */}
      <main className="flex-1">
        {currentView === 'home' && (
          <div>
            <HeroSection onSearch={handleHeroSearch} />

            <FeaturedProperties
              properties={properties}
              onSelectProperty={(p) => setSelectedProperty(p)}
              onViewAll={() => {
                setBrowseFilters({});
                setCurrentView('browse');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              savedPropertyIds={savedPropertyIds}
              onToggleSave={handleToggleSaveProperty}
            />

            <HowItWorks />
            <WhyChooseUs />
            <StatisticsSection stats={adminStats} />
            <Testimonials />
          </div>
        )}

        {currentView === 'browse' && (
          <BrowsePropertiesView
            properties={properties}
            onSelectProperty={(p) => setSelectedProperty(p)}
            savedPropertyIds={savedPropertyIds}
            onToggleSave={handleToggleSaveProperty}
            initialFilters={browseFilters}
          />
        )}

        {currentView === 'how-it-works' && (
          <div>
            <div className="bg-slate-900 text-white py-16 text-center">
              <div className="max-w-4xl mx-auto px-4">
                <div className="text-xs font-semibold text-teal-400 mb-2 uppercase tracking-wider">
                  Transparent Rental Process
                </div>
                <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
                  How RentEase Works
                </h1>
                <p className="mt-4 text-slate-300 text-sm sm:text-base max-w-2xl mx-auto">
                  From search to key handoff, explore how our normalized 8-table database manages leases,
                  inquiry leads, verified payments, and maintenance tickets seamlessly.
                </p>
              </div>
            </div>
            <HowItWorks />
            <WhyChooseUs />
            <StatisticsSection stats={adminStats} />
          </div>
        )}

        {currentView === 'dbms-studio' && <DbmsStudio />}

        {currentView === 'landlord-dashboard' && currentUser && (
          <LandlordDashboard
            currentUser={currentUser}
            onNavigateHome={() => setCurrentView('home')}
            onSelectPropertyForView={(p) => setSelectedProperty(p)}
          />
        )}

        {currentView === 'tenant-dashboard' && currentUser && (
          <TenantDashboard
            currentUser={currentUser}
            onNavigateBrowse={() => setCurrentView('browse')}
            onSelectPropertyForView={(p) => setSelectedProperty(p)}
            savedPropertyIds={savedPropertyIds}
            onToggleSave={handleToggleSaveProperty}
          />
        )}

        {currentView === 'admin-dashboard' && currentUser && (
          <AdminDashboard
            currentUser={currentUser}
            onOpenDbmsStudio={() => setCurrentView('dbms-studio')}
          />
        )}
      </main>

      {/* Property Details & Lead Inquiry Modal */}
      {selectedProperty && (
        <PropertyDetailModal
          property={selectedProperty}
          onClose={() => setSelectedProperty(null)}
          isSaved={savedPropertyIds.includes(selectedProperty.property_id)}
          onToggleSave={handleToggleSaveProperty}
          defaultTenantName={currentUser?.name || ''}
          defaultTenantEmail={currentUser?.email || ''}
          defaultTenantPhone={currentUser?.phone || ''}
          onLeadSubmitted={async () => {
            await loadPropertiesAndStats();
          }}
        />
      )}

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authModalMode}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* Global Footer */}
      <Footer
        onNavigate={(view) => {
          setCurrentView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenSetupGuide={() => {
          setCurrentView('dbms-studio');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
}
