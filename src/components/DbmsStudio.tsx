import React, { useState } from 'react';
import {
  Database,
  Layers,
  Terminal,
  Play,
  CheckCircle2,
  Copy,
  Check,
  FileCode,
  ShieldCheck,
  GitBranch,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import { apiService } from '../services/api';

const PRESET_QUERIES = [
  {
    name: '1. Multi-Table INNER JOIN (Listings & Landlords)',
    category: 'JOIN',
    sql: `SELECT 
    p.property_id,
    p.title,
    p.city,
    p.monthly_rent,
    l.listing_status,
    l.expiry_date,
    ll.name AS landlord_name,
    ll.email AS landlord_email
FROM PROPERTY p
INNER JOIN LISTING l ON p.property_id = l.property_id
INNER JOIN LANDLORD ll ON p.landlord_id = ll.landlord_id
WHERE l.listing_status = 'Active';`,
  },
  {
    name: '2. LEFT JOIN with Aggregation (Property Inquiries)',
    category: 'JOIN & AGGREGATE',
    sql: `SELECT 
    p.property_id,
    p.title,
    p.city,
    p.monthly_rent,
    COUNT(ld.lead_id) AS total_inquiries,
    MAX(ld.created_at) AS most_recent_inquiry
FROM PROPERTY p
LEFT JOIN LEAD ld ON p.property_id = ld.property_id
GROUP BY p.property_id, p.title, p.city, p.monthly_rent
ORDER BY total_inquiries DESC;`,
  },
  {
    name: '3. 4-Way Relational JOIN (Leases, Tenants & Payments)',
    category: 'ADVANCED JOIN',
    sql: `SELECT 
    le.lease_id,
    p.title AS property_title,
    p.city,
    t.name AS tenant_name,
    le.start_date,
    le.end_date,
    le.monthly_rent,
    COALESCE(SUM(pay.amount), 0) AS total_rent_paid_to_date
FROM LEASE le
INNER JOIN PROPERTY p ON le.property_id = p.property_id
INNER JOIN TENANT t ON le.tenant_id = t.tenant_id
LEFT JOIN PAYMENT pay ON le.lease_id = pay.lease_id AND pay.payment_status = 'Completed'
WHERE le.lease_status = 'Active'
GROUP BY le.lease_id, p.title, p.city, t.name, le.start_date, le.end_date, le.monthly_rent;`,
  },
  {
    name: '4. Aggregate Functions & GROUP BY with HAVING',
    category: 'AGGREGATION',
    sql: `SELECT 
    city,
    COUNT(*) AS total_properties,
    ROUND(AVG(monthly_rent), 2) AS average_rent,
    MIN(monthly_rent) AS minimum_rent,
    MAX(monthly_rent) AS maximum_rent,
    ROUND(AVG(security_deposit), 2) AS average_deposit
FROM PROPERTY
GROUP BY city
HAVING COUNT(*) >= 1
ORDER BY average_rent DESC;`,
  },
  {
    name: '5. Subquery in WHERE (Above-Average Rent)',
    category: 'SUBQUERY',
    sql: `SELECT 
    property_id,
    title,
    city,
    monthly_rent
FROM PROPERTY
WHERE monthly_rent > (SELECT AVG(monthly_rent) FROM PROPERTY)
ORDER BY monthly_rent DESC;`,
  },
  {
    name: '6. Correlated Subquery with EXISTS (Active Tenants)',
    category: 'CORRELATED SUBQUERY',
    sql: `SELECT 
    t.tenant_id,
    t.name,
    t.email,
    t.phone
FROM TENANT t
WHERE EXISTS (
    SELECT 1 
    FROM LEASE le 
    WHERE le.tenant_id = t.tenant_id AND le.lease_status = 'Active'
);`,
  },
  {
    name: '7. Stored Procedure Call (Admin Dashboard Stats)',
    category: 'PROCEDURE',
    sql: `CALL sp_get_admin_dashboard_stats();`,
  },
  {
    name: '8. Query Database View (vw_lease_financial_summary)',
    category: 'VIEW',
    sql: `SELECT * FROM vw_lease_financial_summary
WHERE lease_status = 'Active';`,
  },
];

export const DbmsStudio: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'erd' | 'sql-runner' | 'normalization' | 'scripts'>('erd');
  const [selectedPresetIndex, setSelectedPresetIndex] = useState(0);
  const [sqlInput, setSqlInput] = useState(PRESET_QUERIES[0].sql);
  const [queryResult, setQueryResult] = useState<{
    success: boolean;
    columns?: string[];
    data?: Record<string, unknown>[];
    rows_affected?: number;
    error?: string;
    message?: string;
  } | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSelectPreset = (idx: number) => {
    setSelectedPresetIndex(idx);
    setSqlInput(PRESET_QUERIES[idx].sql);
    setQueryResult(null);
  };

  const handleExecuteSql = async () => {
    if (!sqlInput.trim()) return;
    setIsExecuting(true);
    try {
      const res = await apiService.executeCustomSQL(sqlInput);
      setQueryResult(res);
    } catch (err: unknown) {
      setQueryResult({
        success: false,
        error: err instanceof Error ? err.message : 'Execution error',
      });
    } finally {
      setIsExecuting(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const entities = [
    {
      num: 1,
      name: 'LANDLORD',
      pk: 'landlord_id',
      fks: [],
      columns: ['name (VARCHAR 100)', 'email (UNIQUE VARCHAR 120)', 'phone (VARCHAR 25)', 'password_hash (VARCHAR 255)', 'address (VARCHAR 255)', 'created_at (TIMESTAMP)'],
      relations: ['1 Landlord ──< Many Properties'],
    },
    {
      num: 2,
      name: 'PROPERTY',
      pk: 'property_id',
      fks: ['landlord_id ──> LANDLORD(landlord_id) [ON DELETE CASCADE]'],
      columns: ['title (VARCHAR 200)', 'description (TEXT)', 'address (VARCHAR 255)', 'city (VARCHAR 100)', 'property_type (ENUM)', 'bedrooms (INT)', 'bathrooms (INT)', 'monthly_rent (DECIMAL)', 'security_deposit (DECIMAL)', 'availability_status (ENUM)', 'created_at (TIMESTAMP)'],
      relations: ['1 Property ──< Many Listings', '1 Property ──< 1 Active Lease (Rule enforced)', '1 Property ──< Many Leads', '1 Property ──< Many Tickets'],
    },
    {
      num: 3,
      name: 'LISTING',
      pk: 'listing_id',
      fks: ['property_id ──> PROPERTY(property_id) [ON DELETE CASCADE]'],
      columns: ['listing_date (DATE)', 'listing_status (ENUM Active, Expired, Draft, Archived)', 'expiry_date (DATE)'],
      relations: ['Many Listings >── 1 Property'],
    },
    {
      num: 4,
      name: 'TENANT',
      pk: 'tenant_id',
      fks: [],
      columns: ['name (VARCHAR 100)', 'email (UNIQUE VARCHAR 120)', 'phone (VARCHAR 25)', 'password_hash (VARCHAR 255)', 'address (VARCHAR 255)', 'created_at (TIMESTAMP)'],
      relations: ['1 Tenant ──< Many Leases', '1 Tenant ──< Many Payments', '1 Tenant ──< Many Tickets'],
    },
    {
      num: 5,
      name: 'LEASE',
      pk: 'lease_id',
      fks: [
        'property_id ──> PROPERTY(property_id) [ON DELETE RESTRICT]',
        'tenant_id ──> TENANT(tenant_id) [ON DELETE RESTRICT]',
      ],
      columns: ['start_date (DATE)', 'end_date (DATE)', 'monthly_rent (DECIMAL)', 'security_deposit (DECIMAL)', 'lease_status (ENUM Active, Pending, Terminated, Expired)'],
      relations: ['1 Lease ──< Many Payments', 'Trigger: No double active leases allowed per property'],
    },
    {
      num: 6,
      name: 'PAYMENT',
      pk: 'payment_id',
      fks: [
        'lease_id ──> LEASE(lease_id) [ON DELETE CASCADE]',
        'tenant_id ──> TENANT(tenant_id) [ON DELETE RESTRICT]',
      ],
      columns: ['amount (DECIMAL)', 'payment_date (TIMESTAMP)', 'payment_method (ENUM Card, UPI, ACH)', 'payment_status (ENUM Completed, Pending, Failed)'],
      relations: ['Many Payments >── 1 Lease', 'Strict referential integrity on lease and tenant'],
    },
    {
      num: 7,
      name: 'LEAD',
      pk: 'lead_id',
      fks: ['property_id ──> PROPERTY(property_id) [ON DELETE CASCADE]'],
      columns: ['tenant_name (VARCHAR 100)', 'tenant_email (VARCHAR 120)', 'tenant_phone (VARCHAR 25)', 'inquiry_message (TEXT)', 'lead_status (ENUM Pending, Contacted, Scheduled, Approved, Rejected)', 'created_at (TIMESTAMP)'],
      relations: ['Many Leads >── 1 Property', 'Approved Lead can transition to formal LEASE'],
    },
    {
      num: 8,
      name: 'MAINTENANCE_TICKET',
      pk: 'ticket_id',
      fks: [
        'property_id ──> PROPERTY(property_id) [ON DELETE CASCADE]',
        'tenant_id ──> TENANT(tenant_id) [ON DELETE CASCADE]',
        'lead_id ──> LEAD(lead_id) [ON DELETE SET NULL, NULLABLE]',
      ],
      columns: ['issue_description (TEXT)', 'ticket_status (ENUM Open, In Progress, Resolved, Closed)', 'created_at (TIMESTAMP)'],
      relations: ['Many Tickets >── 1 Leased Property', 'Optional Lead reference maintained with SET NULL'],
    },
  ];

  return (
    <div className="py-10 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Banner */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs font-semibold text-teal-600 mb-1 uppercase tracking-wider">
            <Database className="w-4 h-4 text-teal-600" />
            <span>Academic Presentation Suite</span>
            <span aria-hidden="true">·</span>
            <span>B.Tech CSE Project Evaluation</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            DBMS Architecture & SQL Studio
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 max-w-3xl">
            Interactive visual schema inspector, relational ER diagram, SQL query executor, and normalization proofs
            strictly adhering to the 8 core database entities.
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex border-b border-slate-200 mb-8 overflow-x-auto gap-4">
          <button
            onClick={() => setActiveTab('erd')}
            className={`pb-3 text-xs font-bold transition whitespace-nowrap cursor-pointer border-b-2 ${
              activeTab === 'erd'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            1. Relational ER Diagram (8 Entities)
          </button>
          <button
            onClick={() => setActiveTab('sql-runner')}
            className={`pb-3 text-xs font-bold transition whitespace-nowrap cursor-pointer border-b-2 ${
              activeTab === 'sql-runner'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            2. SQL Query Workbench & Runner
          </button>
          <button
            onClick={() => setActiveTab('normalization')}
            className={`pb-3 text-xs font-bold transition whitespace-nowrap cursor-pointer border-b-2 ${
              activeTab === 'normalization'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            3. Normalization Proofs (1NF, 2NF, 3NF)
          </button>
          <button
            onClick={() => setActiveTab('scripts')}
            className={`pb-3 text-xs font-bold transition whitespace-nowrap cursor-pointer border-b-2 ${
              activeTab === 'scripts'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            4. MySQL Workbench Scripts (.sql)
          </button>
        </div>

        {/* TAB 1: ER DIAGRAM */}
        {activeTab === 'erd' && (
          <div className="space-y-6">
            <div className="p-4 bg-teal-50 border border-teal-200 rounded-xl text-xs text-teal-900 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
              <div>
                <strong className="block text-sm font-bold text-teal-950 mb-0.5">
                  8-Entity Relational Schema Compliance
                </strong>
                Every table enforces strict Primary Keys (<span className="font-mono">PK</span>), Foreign Keys (<span className="font-mono">FK</span>),
                referential actions (<span className="font-mono">CASCADE</span>, <span className="font-mono">RESTRICT</span>, <span className="font-mono">SET NULL</span>),
                and checks to prevent duplicate active leases on the same physical property.
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {entities.map((ent) => (
                <div
                  key={ent.name}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs hover:border-teal-500 transition flex flex-col justify-between"
                >
                  <div>
                    {/* Header */}
                    <div className="bg-slate-900 text-white p-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded bg-teal-500 text-slate-950 font-bold text-xs flex items-center justify-center">
                          {ent.num}
                        </span>
                        <span className="font-mono font-bold text-xs tracking-wider">{ent.name}</span>
                      </div>
                      <span className="text-[10px] text-teal-400 font-mono">InnoDB</span>
                    </div>

                    {/* Columns List */}
                    <div className="p-3 text-xs space-y-1.5 font-mono text-slate-700 border-b border-slate-100">
                      <div className="flex items-center gap-1.5 text-amber-600 font-bold">
                        <span>🔑 PK: {ent.pk} (INT AI)</span>
                      </div>

                      {ent.fks.map((fk) => (
                        <div key={fk} className="text-teal-700 text-[11px] leading-tight flex items-start gap-1">
                          <span>🔗 FK: {fk}</span>
                        </div>
                      ))}

                      <div className="pt-1.5 space-y-1 text-slate-600 text-[11px]">
                        {ent.columns.map((col) => (
                          <div key={col} className="truncate">
                            · {col}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Cardinality / Relationships */}
                  <div className="p-3 bg-slate-50 text-[11px] text-slate-600 space-y-1">
                    <div className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                      Relational Cardinality
                    </div>
                    {ent.relations.map((rel) => (
                      <div key={rel} className="text-slate-600">
                        {rel}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: SQL WORKBENCH RUNNER */}
        {activeTab === 'sql-runner' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Preset Selector */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-2">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
                DBMS Presentation Demonstrations
              </h3>
              <p className="text-xs text-slate-500 mb-3">
                Click any query preset to load and execute it against the relational engine:
              </p>
              <div className="space-y-1.5">
                {PRESET_QUERIES.map((item, idx) => (
                  <button
                    key={item.name}
                    onClick={() => handleSelectPreset(idx)}
                    className={`w-full text-left p-2.5 rounded-lg text-xs font-medium transition cursor-pointer flex flex-col gap-0.5 ${
                      selectedPresetIndex === idx
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-800'
                    }`}
                  >
                    <span className="font-bold">{item.name}</span>
                    <span
                      className={`text-[10px] ${
                        selectedPresetIndex === idx ? 'text-teal-400' : 'text-teal-700 font-semibold'
                      }`}
                    >
                      Feature: {item.category}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Right: SQL Editor & Output */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
                <div className="bg-slate-900 text-slate-300 p-3 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-teal-400" />
                    <span className="font-mono font-bold text-white">SQL Query Console</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => copyToClipboard(sqlInput)}
                      className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[11px] font-medium transition cursor-pointer flex items-center gap-1"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? 'Copied' : 'Copy SQL'}</span>
                    </button>

                    <button
                      onClick={handleExecuteSql}
                      disabled={isExecuting}
                      className="px-3.5 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-50"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>{isExecuting ? 'Executing...' : 'Run Query'}</span>
                    </button>
                  </div>
                </div>

                <div className="p-3 bg-slate-950">
                  <textarea
                    rows={8}
                    value={sqlInput}
                    onChange={(e) => setSqlInput(e.target.value)}
                    className="w-full bg-slate-950 text-emerald-400 font-mono text-xs focus:outline-none resize-none"
                    spellCheck={false}
                  />
                </div>
              </div>

              {/* Execution Result */}
              {queryResult && (
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
                  <div className="p-3 bg-slate-100 border-b border-slate-200 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 font-bold text-slate-800">
                      {queryResult.success ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Sparkles className="w-4 h-4 text-rose-600" />
                      )}
                      <span>
                        {queryResult.success
                          ? `Query executed successfully (${queryResult.rows_affected ?? (queryResult.data?.length || 0)} rows returned)`
                          : 'Execution Error'}
                      </span>
                    </div>
                  </div>

                  {queryResult.error ? (
                    <div className="p-4 text-rose-700 bg-rose-50 font-mono text-xs">
                      {queryResult.error}
                    </div>
                  ) : queryResult.data && queryResult.data.length > 0 ? (
                    <div className="overflow-x-auto max-h-72">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-700 font-bold uppercase text-[10px] border-b border-slate-200 sticky top-0">
                          <tr>
                            {queryResult.columns?.map((col) => (
                              <th key={col} className="p-2.5 font-mono">
                                {col}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                          {queryResult.data.map((row, rIdx) => (
                            <tr key={rIdx} className="hover:bg-slate-50">
                              {queryResult.columns?.map((col) => (
                                <td key={col} className="p-2.5 text-slate-800 whitespace-nowrap">
                                  {String(row[col] ?? 'NULL')}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="p-4 text-xs text-slate-500 font-mono">
                      Query returned 0 rows or performed an update/trigger operation.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: NORMALIZATION */}
        {activeTab === 'normalization' && (
          <div className="bg-white rounded-xl border border-slate-200 p-8 shadow-xs space-y-6 text-sm text-slate-700">
            <div>
              <h2 className="text-xl font-bold text-slate-900 mb-2">
                Relational Database Normalization Analysis
              </h2>
              <p className="text-xs text-slate-600">
                RentEase is designed in strict compliance with Boyce-Codd & Third Normal Form (3NF) principles.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-slate-200">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <span className="w-6 h-6 rounded bg-slate-900 text-white text-xs flex items-center justify-center font-mono">
                    1NF
                  </span>
                  <span>First Normal Form</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  - Every attribute contains only atomic, indivisible values.<br />
                  - No repeating groups or multi-valued columns.<br />
                  - Each table defines a distinct Primary Key (<span className="font-mono">landlord_id</span>, <span className="font-mono">property_id</span>, <span className="font-mono">tenant_id</span>).
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <span className="w-6 h-6 rounded bg-slate-900 text-white text-xs flex items-center justify-center font-mono">
                    2NF
                  </span>
                  <span>Second Normal Form</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  - Meets all 1NF requirements.<br />
                  - No partial functional dependency: every non-prime attribute is fully functionally dependent on the primary key.<br />
                  - Relationships between Property and Tenant are separated into distinct entities (<span className="font-mono">LEASE</span> and <span className="font-mono">PAYMENT</span>).
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <span className="w-6 h-6 rounded bg-slate-900 text-white text-xs flex items-center justify-center font-mono">
                    3NF
                  </span>
                  <span>Third Normal Form</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  - Meets all 2NF requirements.<br />
                  - Zero transitive dependencies: non-key attributes never depend on other non-key attributes.<br />
                  - Landlord info is not duplicated in Property; it references <span className="font-mono">landlord_id</span> via foreign key.
                </p>
              </div>
            </div>

            <div className="p-4 bg-teal-50 border border-teal-200 rounded-xl text-xs text-teal-950 space-y-2">
              <strong className="block text-sm font-bold text-teal-900">ACID Property Enforcement</strong>
              <ul className="list-disc list-inside space-y-1 text-slate-700">
                <li><strong>Atomicity:</strong> Lease signing & payment recording wrapped in <code className="font-mono">START TRANSACTION ... COMMIT / ROLLBACK</code>.</li>
                <li><strong>Consistency:</strong> Check constraint enforces <code className="font-mono">end_date &gt; start_date</code> and monthly rent &gt; 0.</li>
                <li><strong>Isolation:</strong> Handled by InnoDB row-level locking (<code className="font-mono">FOR UPDATE</code>).</li>
                <li><strong>Durability:</strong> Transaction logs committed to MySQL InnoDB disk storage.</li>
              </ul>
            </div>
          </div>
        )}

        {/* TAB 4: SCRIPTS */}
        {activeTab === 'scripts' && (
          <div className="space-y-4">
            <div className="p-4 bg-white rounded-xl border border-slate-200">
              <h3 className="text-sm font-bold text-slate-900 mb-1">
                Downloadable SQL Files for MySQL Workbench
              </h3>
              <p className="text-xs text-slate-600 mb-4">
                These scripts are stored directly in your project root at <code className="font-mono">database/</code>:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                  <div className="font-mono font-bold text-slate-900">database/schema.sql</div>
                  <p className="text-slate-500 text-[11px] mt-1">
                    Contains DDL for all 8 tables, indexes, check constraints, foreign keys, triggers, views, and stored procedures.
                  </p>
                </div>
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                  <div className="font-mono font-bold text-slate-900">database/sample_data.sql</div>
                  <p className="text-slate-500 text-[11px] mt-1">
                    Realistic seed data across all 8 tables ready to run in MySQL Workbench with 1 click.
                  </p>
                </div>
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                  <div className="font-mono font-bold text-slate-900">database/queries.sql</div>
                  <p className="text-slate-500 text-[11px] mt-1">
                    Complete demonstration queries for examiner presentation: Joins, Subqueries, Aggregates, Triggers, Views, and ACID.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
