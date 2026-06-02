/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { 
  Database, 
  Table, 
  FolderPlus, 
  FileCode, 
  GitCommit, 
  Server, 
  ShieldCheck, 
  Share2, 
  ListOrdered, 
  BookOpen, 
  Folder, 
  ChevronRight, 
  ChevronDown 
} from 'lucide-react';

interface DBTable {
  name: string;
  description: string;
  columns: { name: string; type: string; desc: string; constraint?: string }[];
}

interface MongoCollection {
  name: string;
  description: string;
  syncFrom: string;
}

interface ApiRoute {
  prefix: string;
  endpoints: { method: 'GET' | 'POST' | 'PUT' | 'DELETE'; path: string; auth: boolean; desc: string }[];
}

export default function SystemReference() {
  const [activeSubTab, setActiveSubTab] = useState<'postgres' | 'api-endpoints' | 'directory-tree'>('postgres');
  const [openFolders, setOpenFolders] = useState<Record<string, boolean>>({
    'app': true,
    'backend': true,
    'app/agents': true
  });

  const toggleFolder = (path: string) => {
    setOpenFolders(p => ({ ...p, [path]: !p[path] }));
  };

  // 1. PostgreSQL Schema definitions
  const pgTables: DBTable[] = [
    {
      name: 'finguard.customers',
      description: 'SME clients database ledger anchor. Tracks communication coordinates and verified accounts.',
      columns: [
        { name: 'customer_id', type: 'BIGINT (PK)', desc: 'Sequenced auto-increment key' },
        { name: 'customer_code', type: 'VARCHAR(20)', desc: 'Case-sensitive unique customer code namespace', constraint: 'UNIQUE' },
        { name: 'customer_name', type: 'VARCHAR(100)', desc: 'Legal organization name' },
        { name: 'phone', type: 'VARCHAR(20)', desc: 'Kenyan Mobile Number', constraint: 'UNIQUE' },
        { name: 'email', type: 'VARCHAR(100)', desc: 'Client billing invoice email target' }
      ]
    },
    {
      name: 'finguard.mpesa_transactions',
      description: 'Daraja webhook callback records cache. Dropped double credits automatically using unique checks.',
      columns: [
        { name: 'mpesa_transaction_id', type: 'BIGINT (PK)', desc: 'Internal sequential lookup key' },
        { name: 'trans_id', type: 'VARCHAR(50)', desc: 'Official Safaricom M-Pesa Code (e.g., QE928JK2S)', constraint: 'UNIQUE' },
        { name: 'amount', type: 'NUMERIC(15,2)', desc: 'Double precision debit amount KES' },
        { name: 'phone', type: 'VARCHAR(20)', desc: 'P2P sender verified phone' },
        { name: 'bill_ref', type: 'VARCHAR(100)', desc: 'Optional bill account reference lookup mapping' },
        { name: 'is_reconciled', type: 'BOOLEAN', desc: 'Flags if payments is matched to invoice', constraint: 'DEFAULT FALSE' }
      ]
    },
    {
      name: 'finguard.invoices',
      description: 'Client invoices records. Tracks outstanding dues and billing totals.',
      columns: [
        { name: 'invoice_id', type: 'BIGINT (PK)', desc: 'Primary key identity' },
        { name: 'invoice_number', type: 'VARCHAR(30)', desc: 'Unique invoice code INV-XXXX', constraint: 'UNIQUE' },
        { name: 'customer_id', type: 'BIGINT (FK)', desc: 'References finguard.customers(customer_id)' },
        { name: 'status', type: 'VARCHAR(20)', desc: 'DRAFT | SENT | PAID | OVERDUE' },
        { name: 'subtotal', type: 'NUMERIC(15,2)', desc: 'Pre-tax amount in KES' },
        { name: 'tax_total', type: 'NUMERIC(15,2)', desc: '16% standard VAT liability' },
        { name: 'total_amount', type: 'NUMERIC(15,2)', desc: 'Total client liability KES' },
        { name: 'amount_paid', type: 'NUMERIC(15,2)', desc: 'Payments summation aggregate' },
        { name: 'balance_due', type: 'NUMERIC(15,2)', desc: 'Total unpaid rest balances' },
        { name: 'due_date', type: 'DATE', desc: 'Deadline threshold' }
      ]
    },
    {
      name: 'finguard.expenses',
      description: 'Double entry debit records mapping outgoings categories.',
      columns: [
        { name: 'expense_id', type: 'BIGINT (PK)', desc: 'Primary sequence' },
        { name: 'expense_ref', type: 'VARCHAR(50)', desc: 'Generic reference code tracking' },
        { name: 'customer_id', type: 'BIGINT (FK)', desc: 'Primary customer association identifier' },
        { name: 'category', type: 'VARCHAR(50)', desc: 'office_supplies | logistics_and_fuel | taxes | utilities' },
        { name: 'amount', type: 'NUMERIC(15,2)', desc: 'KES spent cash totals' },
        { name: 'vault', type: 'vault_type', desc: 'MPESA or CASH logical cash ledger targets', constraint: 'ENUM' },
        { name: 'mpesa_trans_id', type: 'BIGINT (FK)', desc: 'Polished mapping back to webhook callback references' }
      ]
    },
    {
      name: 'finguard.knowledge_base',
      description: 'pgvector grounding storage. Feeds Agent F compliance semantic queries.',
      columns: [
        { name: 'kb_id', type: 'BIGINT (PK)', desc: 'Primary sequence' },
        { name: 'document_title', type: 'VARCHAR(200)', desc: 'Legal rule document tag' },
        { name: 'section_key', type: 'VARCHAR(100)', desc: 'KRA Income Tax sections ID index' },
        { name: 'content', type: 'TEXT', desc: 'Plain text of taxation rules' },
        { name: 'vector_embeddings', type: 'VECTOR(768)', desc: '768-dimensional Gemini-text embeddings coordinate space', constraint: 'PGVECTOR INDEX' }
      ]
    },
    {
      name: 'outbox_events',
      description: 'Durable Transactional Outbox registry. Safely queues state projections without database races.',
      columns: [
        { name: 'event_id', type: 'VARCHAR(64) (PK)', desc: 'Unique UUID v4' },
        { name: 'aggregate_type', type: 'VARCHAR(100)', desc: 'aggregate collection targets (e.g. expenses)' },
        { name: 'event_type', type: 'VARCHAR(100)', desc: 'Trigger identifier (e.g. expenses.created)' },
        { name: 'payload', type: 'JSON', desc: 'Asynchronous event context parameters mapping' },
        { name: 'status', type: 'VARCHAR(20)', desc: 'PENDING | PROCESSED | DEAD_LETTER', constraint: 'DEFAULT PENDING' },
        { name: 'retry_count', type: 'INT', desc: 'Traced loops count (capped at 5 retry thresholds)' }
      ]
    }
  ];

  // 2. MongoDB Collections list
  const mongoCollections: MongoCollection[] = [
    { name: 'intelligence_hub', description: 'Agent outputs Cache. Stores TTL InsightArtifacts accessed by Chat UI first.', syncFrom: 'Agents Outputs' },
    { name: 'customer_profiles', description: 'Customer 360° indices tracking aggregated payment histories.', syncFrom: 'finguard.customers via Outbox' },
    { name: 'budgets', description: 'Consolidation of budget plans indices alongside actual categorization limits.', syncFrom: 'PostgreSQL Outbox' },
    { name: 'expenses', description: 'Mirrored cash spend entries for fast unstructured sorting.', syncFrom: 'finguard.expenses via Outbox' },
    { name: 'notifications', description: 'Target user alert buffers shown in the client menu.', syncFrom: 'FastAPI controllers' },
    { name: 'watchdog_events', description: 'HMM State warnings log history traces.', syncFrom: 'Agent E Budget Watchdog' }
  ];

  // 3. Redis Databases isolation
  const redisLogicalDbs = [
    { db: 'DB 0', name: 'Celery Tasks', description: 'Celery brokerage and task outputs storage (24h default result TTL).' },
    { db: 'DB 1', name: 'Authentication Credentials', description: 'Maintains revoked JWT blacklists and secure one-time SMS verification keys.' },
    { db: 'DB 2', name: 'Endpoint Rate-Limiting', description: 'Tracks client request velocity counters (e.g. 5 failed password entries lockout).' }
  ];

  // 4. RabbitMQ exchange mapping
  const rabbitmqSetup = {
    exchange: 'finguard.events (TOPIC, Durable)',
    queues: [
      { name: 'finguard.agent_e.events', routingKey: 'expenses.created', consumer: 'Agent E Budget HMM consumer' }
    ]
  };

  // 5. API Routes list
  const apiRoutes: ApiRoute[] = [
    {
      prefix: '/api/auth',
      endpoints: [
        { method: 'POST', path: '/register', auth: false, desc: 'Creates verified organizational user credentials' },
        { method: 'POST', path: '/login', auth: false, desc: 'Authenticates user, sets session JWT, checks rate limits' },
        { method: 'POST', path: '/refresh', auth: false, desc: 'Rotates expired access tokens' },
        { method: 'POST', path: '/logout', auth: true, desc: 'Revokes JWT, committing session hash to Redis DB 1 blacklist' }
      ]
    },
    {
      prefix: '/api/invoices',
      endpoints: [
        { method: 'GET', path: '/', auth: true, desc: 'Lists drafted and pending SME invoices' },
        { method: 'POST', path: '/', auth: true, desc: 'Commits structured invoice parameters' },
        { method: 'POST', path: '/ai-generate', auth: true, desc: 'Invokes Agent A to draft invoice parameters from free prompt strings' }
      ]
    },
    {
      prefix: '/api/ocr',
      endpoints: [
        { method: 'POST', path: '/upload', auth: true, desc: 'Accepts drag-and-drop receipt files, triggering async Celery OCR tasks' },
        { method: 'GET', path: '/results/:id', auth: true, desc: 'Queries OCR matches extracted elements' }
      ]
    },
    {
      prefix: '/api/reconciliation',
      endpoints: [
        { method: 'POST', path: '/reconcile', auth: true, desc: 'Runs cascade checks to reconcile overdue balances manually' }
      ]
    },
    {
      prefix: '/api/ai-insights',
      endpoints: [
        { method: 'POST', path: '/chat', auth: true, desc: 'Renders streaming AI answers, checking intelligence_hub caches first' }
      ]
    }
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl" id="system-reference-main">
      
      {/* Tab select bar */}
      <div className="bg-slate-950 px-4 py-3 flex items-center justify-between border-b border-slate-800 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-mono font-bold text-slate-200">System Technical Document Indexes</span>
        </div>

        <div className="flex gap-1.5 bg-slate-900 p-1 rounded-md border border-slate-800">
          <button
            onClick={() => setActiveSubTab('postgres')}
            className={`px-3 py-1 text-[11px] font-mono rounded transition ${activeSubTab === 'postgres' ? 'bg-indigo-950 text-indigo-400 font-bold' : 'text-slate-400 hover:text-slate-200'}`}
          >
            DB Schemas Reference
          </button>
          <button
            onClick={() => setActiveSubTab('api-endpoints')}
            className={`px-3 py-1 text-[11px] font-mono rounded transition ${activeSubTab === 'api-endpoints' ? 'bg-teal-950 text-teal-400 font-bold' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Router Controller Indexes
          </button>
          <button
            onClick={() => setActiveSubTab('directory-tree')}
            className={`px-3 py-1 text-[11px] font-mono rounded transition ${activeSubTab === 'directory-tree' ? 'bg-slate-800 text-slate-100 font-bold' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Directory Structural Map
          </button>
        </div>
      </div>

      <div className="p-5" id="reference-scrollable-content">
        
        {activeSubTab === 'postgres' ? (
          <div className="space-y-6" id="postgres-schema-tab">
            
            {/* PostgreSQL schema mapping grids */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pgTables.map(t => (
                <div key={t.name} className="bg-slate-950 border border-slate-850 p-4 rounded-xl flex flex-col justify-between" id={`table-card-${t.name}`}>
                  <div>
                    <div className="flex items-center gap-1.5 border-b border-slate-900 pb-2 mb-2">
                      <Table className="w-4 h-4 text-indigo-400" />
                      <span className="text-xs font-mono font-bold text-slate-100">{t.name}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-normal mb-3 font-sans">{t.description}</p>
                    
                    <div className="space-y-1.5 max-h-[170px] overflow-y-auto pr-1 scrollbar-thin">
                      {t.columns.map(c => (
                        <div key={c.name} className="flex flex-col border-b border-slate-920 last:border-none pb-1">
                          <div className="flex justify-between items-center font-mono text-[10px]">
                            <span className="font-bold text-slate-200">{c.name}</span>
                            <span className="text-indigo-450">{c.type}</span>
                          </div>
                          <span className="text-[9.2px] text-slate-500 font-sans mt-0.5">{c.desc}</span>
                          {c.constraint && (
                            <span className="text-[8.5px] font-mono text-amber-500 font-semibold mt-0.5">⚠️ {c.constraint}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="text-[9px] font-mono text-slate-600 border-t border-slate-900 pt-2 mt-2">
                    Engine: Relational Double Entry PostgreSQL
                  </div>
                </div>
              ))}
            </div>

            {/* MongoDB / NoSQL Read representations */}
            <hr className="border-slate-850" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              <div className="col-span-2 bg-slate-950 border border-slate-850 p-4 rounded-xl">
                <div className="flex items-center gap-2 border-b border-slate-900 pb-2 mb-3">
                  <Database className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-mono font-bold text-slate-100">MongoDB Normalized Collections (NoSQL read-layer)</span>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[220px] overflow-y-auto scrollbar-thin pr-1">
                  {mongoCollections.map(mc => (
                    <div key={mc.name} className="p-2.5 bg-slate-900 border border-slate-800 rounded-lg flex flex-col justify-between">
                      <div>
                        <span className="text-[10.5px] font-mono font-bold text-emerald-400">{mc.name}</span>
                        <p className="text-[10px] text-slate-450 mt-1 font-sans leading-normal">{mc.description}</p>
                      </div>
                      <span className="text-[8.5px] font-mono text-slate-500 mt-2 block italic">Source: {mc.syncFrom}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Logical Redis cache tables */}
              <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 border-b border-slate-900 pb-2 mb-2">
                    <Server className="w-4 h-4 text-rose-400" />
                    <span className="text-xs font-mono font-bold text-slate-100">Redis Cache Isolation</span>
                  </div>
                  <div className="space-y-2 mt-2 max-h-[170px] overflow-y-auto scrollbar-thin pr-1">
                    {redisLogicalDbs.map(r => (
                      <div key={r.db} className="font-mono text-[9.5px] border-b border-slate-900 last:border-none pb-1.5">
                        <div className="flex justify-between font-bold text-slate-200">
                          <span>{r.db}</span>
                          <span className="text-rose-450">{r.name}</span>
                        </div>
                        <p className="text-[8.5px] text-slate-500 font-sans mt-0.5 leading-normal">{r.description}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="text-[8px] font-mono text-slate-600 border-t border-slate-900 pt-1">
                  Redis instance running on port 6379 logical DB separation
                </div>
              </div>

            </div>

          </div>
        ) : activeSubTab === 'api-endpoints' ? (
          <div className="space-y-4 font-sans" id="api-endpoints-tab">
            
            <div className="space-y-4 max-h-[480px] overflow-y-auto pr-2 scrollbar-thin">
              {apiRoutes.map(group => (
                <div key={group.prefix} className="bg-slate-950/70 border border-slate-850 p-4 rounded-xl">
                  <h4 className="text-xs font-mono font-bold text-slate-100 mb-3 flex items-center gap-1.5">
                    <Server className="w-3.5 h-3.5 text-teal-400" />
                    <span>Module prefix: <span className="text-teal-400">{group.prefix}</span></span>
                  </h4>
                  
                  <div className="divide-y divide-slate-900">
                    {group.endpoints.map(ep => (
                      <div key={ep.path} className="py-2.5 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className={`text-[8.5px] font-mono font-bold px-1.5 py-0.5 rounded ${
                            ep.method === 'POST' ? 'bg-teal-950 text-teal-400 border border-teal-900' : 'bg-indigo-950 text-indigo-400 border border-indigo-900'
                          }`}>
                            {ep.method}
                          </span>
                          <span className="text-[10.5px] font-mono text-slate-200 select-all font-semibold">
                            {group.prefix}{ep.path}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-[10px] text-slate-450 font-sans">{ep.desc}</span>
                          {ep.auth ? (
                            <span className="text-[8px] font-mono font-semibold bg-amber-950/30 text-amber-500 border border-amber-900 px-1.5 py-0.5 rounded shrink-0">
                              🔒 JWT JWTAuthActive
                            </span>
                          ) : (
                            <span className="text-[8px] font-mono bg-slate-900 text-slate-500 px-1.5 py-0.5 rounded shrink-0">
                              🔓 PUBLIC
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

          </div>
        ) : (
          /* Directory structural map file tree */
          <div className="space-y-4 font-mono text-xs text-slate-300" id="dir-map-tab">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Directory Structure Overview</span>
            <div className="bg-slate-950 border border-slate-850 rounded-xl p-4 max-h-[460px] overflow-y-auto scrollbar-thin">
              
              {/* app node */}
              <div className="space-y-1">
                <div onClick={() => toggleFolder('app')} className="flex items-center gap-1.5 cursor-pointer text-amber-400 select-none hover:text-amber-300">
                  {openFolders['app'] ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  <Folder className="w-4 h-4" />
                  <span className="font-bold">app/</span>
                  <span className="text-[10px] text-slate-600 font-normal">— LangGraph and Orchestrator logic directory</span>
                </div>
                
                {openFolders['app'] && (
                  <div className="pl-6 border-l border-slate-900 ml-2 space-y-1">
                    
                    {/* app/agents node */}
                    <div onClick={() => toggleFolder('app/agents')} className="flex items-center gap-1.5 cursor-pointer text-amber-400/90 select-none">
                      {openFolders['app/agents'] ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                      <Folder className="w-3.5 h-3.5" />
                      <span className="font-bold">agents/</span>
                      <span className="text-[10px] text-slate-600 font-normal">— The 10 AI Agents Modules Nodes</span>
                    </div>

                    {openFolders['app/agents'] && (
                      <div className="pl-6 border-l border-slate-900 ml-2 space-y-1 text-slate-400 text-[11px]">
                        <div><span className="text-teal-500 font-semibold">[A] a_generator/</span> — Invoice Extractor parser (Structured Gemini)</div>
                        <div><span className="text-teal-500 font-semibold">[B] b_scanner/</span> — Receipt Vision OCR preprocessing</div>
                        <div><span className="text-teal-500 font-semibold">[C] c_reconciliation/</span> — Webhook fuzzy matching processor</div>
                        <div><span className="text-teal-500 font-semibold">[D] d_analyst/</span> — Metrics SQL drafting and NLG narrator</div>
                        <div><span className="text-teal-500 font-semibold">[E] e_watchdog/</span> — HMM sequence checking engine</div>
                        <div><span className="text-teal-500 font-semibold">[F] f_auditor/</span> — Tax RAG compliance agent</div>
                        <div><span className="text-teal-500 font-semibold">[G] g_strategist/</span> — Lending Scoring algorithm generator</div>
                        <div><span className="text-teal-500 font-semibold">[H] h_sentinel/</span> — Anomaly classifier sentinel (scikit-learn Isolation Forest)</div>
                        <div><span className="text-teal-500 font-semibold">[I] i_dunning/</span> — Past dues dunning dunning messaging compiler</div>
                        <div><span className="text-teal-500 font-semibold">[J] j_oracle/</span> — Stockout Markov chain oracle</div>
                        <div><span className="text-amber-500 font-bold">orchestrator/</span> — StateGraph definition (OrchestratorState model)</div>
                      </div>
                    )}

                    <div className="flex items-center gap-1.5 text-slate-400"><FileCode className="w-3.5 h-3.5 text-slate-650" /><span>core/events.py</span><span className="text-[9px] text-slate-600 ml-1">(AMQP client aio-pika bridge)</span></div>
                    <div className="flex items-center gap-1.5 text-slate-400"><FileCode className="w-3.5 h-3.5 text-slate-650" /><span>llm/client.py</span><span className="text-[9px] text-slate-600 ml-1">(Gemini API wrapper connection)</span></div>
                  </div>
                )}
              </div>

              {/* backend node */}
              <div className="space-y-1 mt-2">
                <div onClick={() => toggleFolder('backend')} className="flex items-center gap-1.5 cursor-pointer text-amber-400 select-none hover:text-amber-300">
                  {openFolders['backend'] ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  <Folder className="w-4 h-4" />
                  <span className="font-bold">backend/</span>
                  <span className="text-[10px] text-slate-600 font-normal">— FastAPI Core application layers</span>
                </div>

                {openFolders['backend'] && (
                  <div className="pl-6 border-l border-slate-900 ml-2 space-y-1 text-slate-400 text-[11px]">
                    <div><Folder className="w-3.5 h-3.5 inline text-amber-500/80 mr-1" /><span className="font-bold">routers/</span> — 30+ FastAPI specific endpoint triggers</div>
                    <div><Folder className="w-3.5 h-3.5 inline text-amber-500/80 mr-1" /><span className="font-bold">database/</span> — PostgreSQL & MongoDB motor drivers</div>
                    <div><Folder className="w-3.5 h-3.5 inline text-amber-500/80 mr-1" /><span className="font-bold">workers/</span> — Outbox projector database syncer background thread</div>
                    <div className="flex items-center gap-1.5 text-slate-400"><FileCode className="w-3.5 h-3.5 text-slate-650" /><span>app.py</span><span className="text-[9px] text-slate-650 ml-1">(Lifespan registers & API mappings)</span></div>
                    <div className="flex items-center gap-1.5 text-slate-400"><FileCode className="w-3.5 h-3.5 text-slate-650" /><span>celery_app.py</span><span className="text-[9px] text-slate-650 ml-1">(Tasks broker config DB 0)</span></div>
                  </div>
                )}
              </div>

              {/* extra directories plain list */}
              <div className="flex items-center gap-1.5 mt-2 text-amber-400/60"><Folder className="w-4 h-4" /><span className="font-bold">ai_agent/</span><span className="text-[10px] text-slate-600 ml-1">— Standalone module-level SDK interfaces</span></div>
              <div className="flex items-center gap-1.5 mt-1 text-amber-400/60"><Folder className="w-4 h-4" /><span className="font-bold">alembic/</span><span className="text-[10px] text-slate-600 ml-1">— Relational migrations (9 versioned schemas lines)</span></div>
              <div className="flex items-center gap-1.5 mt-1 text-amber-400/60"><Folder className="w-4 h-4" /><span className="font-bold">finance-app/</span><span className="text-[10px] text-slate-600 ml-1">— Next.js app client UI files</span></div>

            </div>
          </div>
        )}

      </div>

    </div>
  );
}
