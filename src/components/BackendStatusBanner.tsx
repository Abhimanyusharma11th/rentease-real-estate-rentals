import React, { useState } from 'react';
import { Database, AlertCircle, CheckCircle2, RefreshCw, Terminal, ExternalLink, X } from 'lucide-react';
import { BackendConnectionStatus } from '../types/database';

interface BackendStatusBannerProps {
  status: BackendConnectionStatus;
  onRefresh: () => void;
  onOpenSetupGuide: () => void;
}

export const BackendStatusBanner: React.FC<BackendStatusBannerProps> = ({
  status,
  onRefresh,
  onOpenSetupGuide,
}) => {
  const [showDetails, setShowDetails] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  if (dismissed && !status.isConnected) {
    return (
      <div className="bg-amber-50 border-b border-amber-200 px-4 py-1.5 text-xs text-amber-900 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-semibold">Notice:</span>
          <span>Running in local DBMS simulation mode. Live MySQL Flask backend is offline.</span>
        </div>
        <button
          onClick={() => setDismissed(false)}
          className="text-amber-800 underline hover:text-amber-950 font-medium cursor-pointer"
        >
          View Connection Status
        </button>
      </div>
    );
  }

  return (
    <>
      <div
        className={`w-full px-4 py-2 border-b text-xs transition-colors ${
          status.isConnected
            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
            : 'bg-amber-50 border-amber-200 text-amber-950'
        }`}
      >
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {status.isConnected ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            )}
            <div>
              <span className="font-bold">
                {status.isConnected
                  ? 'Live MySQL Database Connected'
                  : 'MySQL Flask Backend Offline (Preview Simulator Active)'}
              </span>
              <span className="text-slate-600 ml-2 hidden sm:inline">
                {status.isConnected
                  ? `Host: ${status.host}:${status.port} | Database: ${status.database} | ${status.version}`
                  : 'Showing sample presentation data with full CRUD simulation. Real MySQL backend is not responding.'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onRefresh}
              disabled={status.isChecking}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-slate-300 rounded text-slate-700 hover:bg-slate-50 font-medium transition cursor-pointer"
              title="Test connection to Flask REST API"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${status.isChecking ? 'animate-spin' : ''}`} />
              <span>{status.isChecking ? 'Testing...' : 'Test Connection'}</span>
            </button>

            <button
              onClick={() => setShowDetails(true)}
              className="px-2.5 py-1 bg-slate-900 text-white rounded hover:bg-slate-800 font-medium transition cursor-pointer"
            >
              MySQL Setup Guide
            </button>

            {!status.isConnected && (
              <button
                onClick={() => setDismissed(true)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                title="Dismiss banner"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Setup Guide Modal */}
      {showDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full border border-slate-200 overflow-hidden">
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Database className="w-5 h-5 text-teal-400" />
                <h3 className="text-base font-bold">RentEase MySQL & Flask Connection Guide</h3>
              </div>
              <button
                onClick={() => setShowDetails(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[80vh] overflow-y-auto text-sm text-slate-700">
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Current Probe Target</div>
                  <div className="font-mono text-sm text-slate-900 mt-0.5">http://127.0.0.1:5000/api/health</div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</div>
                  <span
                    className={`inline-block px-2 py-0.5 text-xs font-semibold rounded ${
                      status.isConnected ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {status.isConnected ? 'CONNECTED' : 'DISCONNECTED'}
                  </span>
                </div>
              </div>

              {status.error && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded text-rose-800 text-xs">
                  <strong>Diagnostic Message:</strong> {status.error}
                </div>
              )}

              <div>
                <h4 className="font-bold text-slate-900 mb-1 flex items-center gap-1.5">
                  <Terminal className="w-4 h-4 text-teal-600" />
                  Step 1: Execute SQL in MySQL Workbench
                </h4>
                <p className="text-xs text-slate-600 mb-2">
                  Open your MySQL Workbench connected to <code className="bg-slate-100 px-1 py-0.5 rounded font-mono">localhost:3306</code>:
                </p>
                <ol className="list-decimal list-inside text-xs space-y-1 text-slate-600 ml-1">
                  <li>Run <code className="text-slate-900 font-semibold font-mono">database/schema.sql</code> (Creates database, 8 tables, triggers, views, stored procedures).</li>
                  <li>Run <code className="text-slate-900 font-semibold font-mono">database/sample_data.sql</code> (Populates sample records for all 8 entities).</li>
                </ol>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 mb-1 flex items-center gap-1.5">
                  <Terminal className="w-4 h-4 text-teal-600" />
                  Step 2: Configure Environment (.env)
                </h4>
                <pre className="bg-slate-900 text-slate-100 p-3 rounded font-mono text-xs overflow-x-auto">
{`DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=real_estate_rental_db
FLASK_PORT=5000`}
                </pre>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 mb-1 flex items-center gap-1.5">
                  <Terminal className="w-4 h-4 text-teal-600" />
                  Step 3: Launch the Flask REST Backend
                </h4>
                <pre className="bg-slate-900 text-emerald-400 p-3 rounded font-mono text-xs overflow-x-auto">
{`pip install -r requirements.txt
python backend/app.py`}
                </pre>
              </div>

              <div className="p-3 bg-teal-50 border border-teal-200 rounded-lg text-xs text-teal-900">
                <strong>Academic Presentation Note:</strong> If presenting in a college lab where MySQL is not installed, RentEase includes an in-browser relational DBMS engine that simulates all 8 entities, foreign key integrity, triggers, and active lease checks!
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  onClick={() => {
                    setShowDetails(false);
                    onOpenSetupGuide();
                  }}
                  className="px-4 py-2 border border-slate-300 rounded text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                >
                  Open DBMS Studio
                </button>
                <button
                  onClick={() => {
                    onRefresh();
                    setShowDetails(false);
                  }}
                  className="px-4 py-2 bg-slate-900 text-white rounded hover:bg-slate-800 text-xs font-semibold cursor-pointer"
                >
                  Retry Connection
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
