import React, { useState } from 'react';
import { X, User, Key, Mail, Phone, MapPin, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { AuthUser, UserRole } from '../types/database';
import { apiService } from '../services/api';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'register-tenant' | 'register-landlord' | 'forgot-password';
  onLoginSuccess: (user: AuthUser) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'login',
  onLoginSuccess,
}) => {
  const [mode, setMode] = useState<'login' | 'register-tenant' | 'register-landlord' | 'forgot-password'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('tenant');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleQuickDemoFill = (role: 'landlord' | 'tenant' | 'admin') => {
    setErrorMessage(null);
    setSuccessNotice(null);
    if (role === 'landlord') {
      setEmail('john.smith@rentease.com');
      setPassword('password123');
      setSelectedRole('landlord');
      setMode('login');
    } else if (role === 'tenant') {
      setEmail('alex.turner@gmail.com');
      setPassword('password123');
      setSelectedRole('tenant');
      setMode('login');
    } else {
      setEmail('admin@rentease.com');
      setPassword('admin123');
      setSelectedRole('admin');
      setMode('login');
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessNotice(null);
    setIsLoading(true);

    try {
      if (mode === 'login') {
        const res = await apiService.login(email.trim(), password, selectedRole);
        onLoginSuccess(res.user);
        onClose();
      } else if (mode === 'register-tenant' || mode === 'register-landlord') {
        const role = mode === 'register-landlord' ? 'landlord' : 'tenant';
        const res = await apiService.register({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
          role,
          address: address.trim(),
        });
        onLoginSuccess(res.user);
        onClose();
      } else if (mode === 'forgot-password') {
        // Mock password reset link
        setSuccessNotice(`Password reset instructions have been dispatched to ${email}. Check your inbox.`);
      }
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Authentication request failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="bg-slate-900 text-white p-6 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-teal-400 text-xs font-bold uppercase tracking-wider mb-1">
              <ShieldCheck className="w-4 h-4" />
              <span>Role-Based Authentication</span>
            </div>
            <h3 className="text-lg font-bold">
              {mode === 'login' && 'Sign In to RentEase'}
              {mode === 'register-tenant' && 'Create Tenant Account'}
              {mode === 'register-landlord' && 'Register as Property Landlord'}
              {mode === 'forgot-password' && 'Reset Your Password'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Demo Accounts Helper */}
        <div className="bg-slate-50 border-b border-slate-200 p-3 text-xs">
          <div className="text-slate-500 font-semibold mb-1.5 flex items-center justify-between">
            <span>Instant Demo Logins (for examiners & testers):</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleQuickDemoFill('landlord')}
              className="px-2 py-1.5 bg-white hover:bg-teal-50 border border-slate-200 hover:border-teal-300 rounded text-slate-800 text-[11px] font-medium transition cursor-pointer text-center"
            >
              👤 Landlord
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemoFill('tenant')}
              className="px-2 py-1.5 bg-white hover:bg-teal-50 border border-slate-200 hover:border-teal-300 rounded text-slate-800 text-[11px] font-medium transition cursor-pointer text-center"
            >
              🔑 Tenant
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemoFill('admin')}
              className="px-2 py-1.5 bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-300 rounded text-slate-800 text-[11px] font-medium transition cursor-pointer text-center"
            >
              ⚡ Admin
            </button>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-6">
          {errorMessage && (
            <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs">
              {errorMessage}
            </div>
          )}

          {successNotice && (
            <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{successNotice}</span>
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-3.5">
            {/* Registration Fields */}
            {(mode === 'register-tenant' || mode === 'register-landlord') && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Legal Name *</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. John Smith"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number *</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      placeholder="e.g. +1 (555) 234-5678"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Physical Address *</label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. 100 Main Street, Seattle, WA"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>
              </>
            )}

            {/* Email Field */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address *</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>

            {/* Password Field */}
            {mode !== 'forgot-password' && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700">Password *</label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => setMode('forgot-password')}
                      className="text-[11px] text-teal-600 hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Key className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>
            )}

            {/* Submit button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-50"
            >
              <span>
                {isLoading
                  ? 'Processing...'
                  : mode === 'login'
                  ? 'Sign In to Account'
                  : mode === 'forgot-password'
                  ? 'Send Reset Link'
                  : 'Complete Registration'}
              </span>
            </button>
          </form>

          {/* Mode Switchers */}
          <div className="mt-6 pt-4 border-t border-slate-100 text-center text-xs text-slate-600 space-y-2">
            {mode === 'login' ? (
              <div>
                Don't have an account yet?{' '}
                <button
                  onClick={() => setMode('register-tenant')}
                  className="text-teal-700 font-bold hover:underline cursor-pointer"
                >
                  Register as Tenant
                </button>
                {' or '}
                <button
                  onClick={() => setMode('register-landlord')}
                  className="text-teal-700 font-bold hover:underline cursor-pointer"
                >
                  Landlord
                </button>
              </div>
            ) : (
              <div>
                Already have an account?{' '}
                <button
                  onClick={() => setMode('login')}
                  className="text-teal-700 font-bold hover:underline cursor-pointer"
                >
                  Sign In
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
