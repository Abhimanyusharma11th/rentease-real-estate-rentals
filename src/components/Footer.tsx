import React from 'react';
import { Home, Database, Shield, Github, Layers } from 'lucide-react';

interface FooterProps {
  onNavigate: (view: 'home' | 'browse' | 'how-it-works' | 'dbms-studio' | 'landlord-dashboard' | 'tenant-dashboard' | 'admin-dashboard') => void;
  onOpenSetupGuide: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenSetupGuide }) => {
  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-800 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Brand Info */}
          <div className="md:col-span-1 space-y-3">
            <div className="flex items-center gap-2 text-white font-extrabold text-base">
              <div className="w-6 h-6 rounded bg-teal-500 text-slate-950 flex items-center justify-center">
                <Home className="w-3.5 h-3.5" />
              </div>
              <span>RentEase</span>
            </div>
            <p className="text-slate-400 leading-relaxed text-xs">
              Find Your Perfect Rental Home. A full-stack DBMS application streamlining the rental lifecycle for landlords and tenants.
            </p>
            <div className="text-[11px] text-teal-400 font-mono">
              B.Tech CSE Database Project
            </div>
          </div>

          {/* Platform Navigation */}
          <div>
            <div className="text-white font-bold text-xs uppercase tracking-wider mb-3">
              Marketplace
            </div>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => onNavigate('home')}
                  className="hover:text-white transition cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('browse')}
                  className="hover:text-white transition cursor-pointer"
                >
                  Browse Properties
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('how-it-works')}
                  className="hover:text-white transition cursor-pointer"
                >
                  How It Works
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('dbms-studio')}
                  className="hover:text-teal-400 text-teal-300 font-medium transition cursor-pointer flex items-center gap-1.5"
                >
                  <Database className="w-3 h-3" />
                  <span>DBMS Academic Studio</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Dashboards */}
          <div>
            <div className="text-white font-bold text-xs uppercase tracking-wider mb-3">
              Dashboards
            </div>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => onNavigate('landlord-dashboard')}
                  className="hover:text-white transition cursor-pointer"
                >
                  Landlord Dashboard
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('tenant-dashboard')}
                  className="hover:text-white transition cursor-pointer"
                >
                  Tenant Dashboard
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('admin-dashboard')}
                  className="hover:text-white transition cursor-pointer"
                >
                  Admin Master Dashboard
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenSetupGuide}
                  className="hover:text-white transition cursor-pointer flex items-center gap-1"
                >
                  <span>MySQL Workbench Setup</span>
                </button>
              </li>
            </ul>
          </div>

          {/* 8 DBMS Entities Summary */}
          <div>
            <div className="text-white font-bold text-xs uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-teal-400" />
              <span>8 Core Database Entities</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono text-slate-300">
              <span className="bg-slate-900 px-2 py-1 rounded border border-slate-800">1. LANDLORD</span>
              <span className="bg-slate-900 px-2 py-1 rounded border border-slate-800">2. PROPERTY</span>
              <span className="bg-slate-900 px-2 py-1 rounded border border-slate-800">3. LISTING</span>
              <span className="bg-slate-900 px-2 py-1 rounded border border-slate-800">4. TENANT</span>
              <span className="bg-slate-900 px-2 py-1 rounded border border-slate-800">5. LEASE</span>
              <span className="bg-slate-900 px-2 py-1 rounded border border-slate-800">6. PAYMENT</span>
              <span className="bg-slate-900 px-2 py-1 rounded border border-slate-800">7. LEAD</span>
              <span className="bg-slate-900 px-2 py-1 rounded border border-slate-800">8. MAINTENANCE</span>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-400">
          <div>
            &copy; {new Date().getFullYear()} RentEase Marketplace. Designed for B.Tech Computer Science & Engineering DBMS Project.
          </div>
          <div className="flex items-center gap-4">
            <span className="text-slate-400">MySQL Server 8.0+ · Python Flask REST · React & TypeScript</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
