import React from 'react';
import { Home, Database, User, LogOut, PlusCircle, ShieldCheck } from 'lucide-react';
import { AuthUser, BackendConnectionStatus } from '../types/database';

interface NavbarProps {
  currentView: 'home' | 'browse' | 'how-it-works' | 'dbms-studio' | 'landlord-dashboard' | 'tenant-dashboard' | 'admin-dashboard';
  onNavigate: (view: 'home' | 'browse' | 'how-it-works' | 'dbms-studio' | 'landlord-dashboard' | 'tenant-dashboard' | 'admin-dashboard') => void;
  currentUser: AuthUser | null;
  onOpenAuthModal: (mode: 'login' | 'register-tenant' | 'register-landlord') => void;
  onLogout: () => void;
  backendStatus: BackendConnectionStatus;
  onOpenAddPropertyModal?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigate,
  currentUser,
  onOpenAuthModal,
  onLogout,
  backendStatus,
  onOpenAddPropertyModal,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 text-left text-slate-900 hover:text-teal-700 transition cursor-pointer whitespace-nowrap shrink-0"
        >
          <div className="w-8 h-8 rounded-lg bg-slate-900 text-teal-400 flex items-center justify-center font-bold shadow-xs">
            <Home className="w-4 h-4 text-teal-400" />
          </div>
          <div>
            <span className="text-xl font-extrabold tracking-tight text-slate-900">RentEase</span>
          </div>
        </button>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          <button
            onClick={() => onNavigate('home')}
            className={`transition whitespace-nowrap shrink-0 cursor-pointer ${
              currentView === 'home' ? 'text-teal-600 font-semibold' : 'hover:text-slate-900'
            }`}
          >
            Home
          </button>
          <button
            onClick={() => onNavigate('browse')}
            className={`transition whitespace-nowrap shrink-0 cursor-pointer ${
              currentView === 'browse' ? 'text-teal-600 font-semibold' : 'hover:text-slate-900'
            }`}
          >
            Browse Properties
          </button>
          <button
            onClick={() => onNavigate('how-it-works')}
            className={`transition whitespace-nowrap shrink-0 cursor-pointer ${
              currentView === 'how-it-works' ? 'text-teal-600 font-semibold' : 'hover:text-slate-900'
            }`}
          >
            How It Works
          </button>
          <button
            onClick={() => onNavigate('dbms-studio')}
            className={`flex items-center gap-1.5 transition whitespace-nowrap shrink-0 cursor-pointer ${
              currentView === 'dbms-studio' ? 'text-teal-600 font-semibold' : 'hover:text-slate-900'
            }`}
          >
            <Database className="w-3.5 h-3.5 text-teal-500" />
            <span>DBMS Studio</span>
          </button>

          {/* Role specific dashboard link */}
          {currentUser && (
            <button
              onClick={() => {
                if (currentUser.role === 'admin') onNavigate('admin-dashboard');
                else if (currentUser.role === 'landlord') onNavigate('landlord-dashboard');
                else onNavigate('tenant-dashboard');
              }}
              className={`flex items-center gap-1.5 transition whitespace-nowrap shrink-0 cursor-pointer ${
                currentView.includes('dashboard') ? 'text-teal-600 font-semibold' : 'hover:text-slate-900'
              }`}
            >
              {currentUser.role === 'admin' ? (
                <ShieldCheck className="w-3.5 h-3.5 text-rose-500" />
              ) : (
                <User className="w-3.5 h-3.5 text-teal-500" />
              )}
              <span className="capitalize">{currentUser.role} Dashboard</span>
            </button>
          )}
        </nav>

        {/* Zone 3: Primary Action & Authentication */}
        <div className="flex items-center gap-3 shrink-0">
          {currentUser ? (
            <div className="flex items-center gap-3">
              <div className="hidden sm:block text-right">
                <div className="text-xs font-bold text-slate-900">{currentUser.name}</div>
                <div className="text-[11px] text-slate-500 capitalize">{currentUser.role}</div>
              </div>

              {currentUser.role === 'landlord' && onOpenAddPropertyModal && (
                <button
                  onClick={onOpenAddPropertyModal}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold shadow-xs transition cursor-pointer whitespace-nowrap"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Add Property</span>
                </button>
              )}

              <button
                onClick={onLogout}
                className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                title="Log Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onOpenAuthModal('login')}
                className="px-3.5 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 transition cursor-pointer whitespace-nowrap"
              >
                Sign In
              </button>

              <button
                onClick={() => onOpenAuthModal('register-landlord')}
                className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 text-xs font-semibold transition cursor-pointer whitespace-nowrap shadow-xs"
              >
                List Your Property
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
