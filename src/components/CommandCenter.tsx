/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bot, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Calendar, 
  AlertCircle, 
  CheckCircle, 
  XCircle, 
  FileText, 
  Send, 
  MessageSquare, 
  Activity, 
  Terminal, 
  ShieldCheck, 
  CornerDownRight, 
  Layers, 
  Clock, 
  Lock,
  Play,
  RotateCcw,
  Database
} from 'lucide-react';

interface CommandCenterProps {
  currentRole: string;
  addCredentialsLog: (log: { id: string; agent: string; action: string; badge: string; vcHash: string; timestamp: string }) => void;
  vcLogs: any[];
}

export default function CommandCenter({ currentRole, addCredentialsLog, vcLogs }: CommandCenterProps) {
  const [subTab, setSubTab] = useState<'overview' | 'actions' | 'analyst'>('overview');

  // Interactive AI action items state
  const [actionItems, setActionItems] = useState([
    {
      id: 'act-1',
      agentId: 'H',
      agentName: 'Agent H — Fraud Sentinel',
      type: 'ANOMALY_DETECTION',
      title: 'Flagged Suspect Cash Outflow',
      description: 'Transaction EXP-9801 initiated by Accountant is logged under "office_supplies" for KES 245,000.00. This is 20x the average for this category.',
      severity: 'HIGH',
      badge: 'FRAUD_WARNING',
      payload: { expense_ref: "EXP-9801", category: "office_supplies", amount: 245000.00 },
      status: 'pending' as 'pending' | 'approved' | 'rejected'
    },
    {
      id: 'act-2',
      agentId: 'I',
      agentName: 'Agent I — Dunning Profiler',
      type: 'DUNNING_PROFILE',
      title: 'Drafted Urgent Escalation Notice',
      description: 'Customer "Tana Traders" has invoice INV-5020 (KES 120,500.00) overdue by 14 days. Drafted a "FIRM" escalation message ready for SMS gateway dispatch.',
      severity: 'MEDIUM',
      badge: 'DUNNING_DRAFT',
      draftText: 'Dear Tana Traders, Invoice INV-5020 (KES 120,500) is now 14 days overdue. Please remit via M-Pesa Paybill 289190 to avoid system-wide commercial trade delays.',
      status: 'pending' as 'pending' | 'approved' | 'rejected'
    },
    {
      id: 'act-3',
      agentId: 'E',
      agentName: 'Agent E — Budget Watchdog',
      type: 'BUDGET_REALLOCATION',
      title: 'Budget Runway Recovery Proposal',
      description: 'Burn rate has drifted to KES 16,120 daily (+4.6% drift). Projecting a runway collapse to 24 days. Recommend reallocating KES 15,000 from marketing savings pool to logistics.',
      severity: 'CRITICAL',
      badge: 'WATCHDOG_ALERT',
      status: 'pending' as 'pending' | 'approved' | 'rejected'
    }
  ]);

  // AI Analyst state
  const [query, setQuery] = useState('What are our total expenditures this quarter compared to last?');
  const [analystLogs, setAnalystLogs] = useState<any[]>([
    {
      userQuery: 'What were our fuel expenses last month?',
      sql: "SELECT SUM(amount) as total FROM finguard.expenses WHERE category = 'logistics_and_fuel' AND created_at >= NOW() - INTERVAL '30 days';",
      results: [
        { total: 45000.00 }
      ],
      explanation: 'Logistics and fuel expenses for the last 30 days total **KES 45,000.00**. This reflects 10 verified scanned supplier receipts, primarily from TotalEnergies Westlands.',
      timestamp: '10 mins ago'
    }
  ]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAction = (id: string, action: 'approved' | 'rejected') => {
    setActionItems(prev => prev.map(item => {
      if (item.id === id) {
        if (action === 'approved') {
          // Add to global verifiable credentials log
          const randHash = 'vc:finguard:watchdog:' + Math.random().toString(36).substring(2, 10).toUpperCase();
          addCredentialsLog({
            id: item.id,
            agent: item.agentName,
            action: item.title,
            badge: item.badge,
            vcHash: randHash,
            timestamp: new Date().toISOString()
          });
        }
        return { ...item, status: action };
      }
      return item;
    }));
  };

  const executeAnalystQuery = () => {
    if (!query.trim()) return;
    setIsAnalyzing(true);
    setTimeout(() => {
      let mockSql = '';
      let mockResults: any[] = [];
      let mockExplanation = '';

      if (query.toLowerCase().includes('fuel') || query.toLowerCase().includes('expenditure')) {
        mockSql = "SELECT SUM(amount) as total, category FROM finguard.expenses GROUP BY category ORDER BY total DESC;";
        mockResults = [
          { total: 48500.00, category: 'logistics_and_fuel' },
          { total: 12000.00, category: 'utilities' },
          { total: 6500.00, category: 'office_supplies' }
        ];
        mockExplanation = 'Your overall expenditure for this segment is led heavily by **logistics_and_fuel** (KES 48,500.00). This indicates a **51.5% spike** compared to the previous quarter averages, mainly from scanned supplier fuel receipts recorded in Westlands.';
      } else {
        mockSql = "SELECT * FROM finguard.invoices WHERE status = 'OVERDUE' ORDER BY due_date ASC LIMIT 5;";
        mockResults = [
          { invoice_number: 'INV-2026-5020', total_amount: 120500.00, customer_name: 'Tana Traders', due_date: '2026-05-19' },
          { invoice_number: 'INV-2026-8201', total_amount: 21112.00, customer_name: 'AirKenya Ltd', due_date: '2026-06-01' }
        ];
        mockExplanation = 'Retrieved 2 currently active **OVERDUE** invoices amounting to **KES 141,612.00**. Dunning Agent I recommends dispatching the drafted escalation notice for INV-2026-5020.';
      }

      setAnalystLogs(prev => [
        {
          userQuery: query,
          sql: mockSql,
          results: mockResults,
          explanation: mockExplanation,
          timestamp: 'Just now'
        },
        ...prev
      ]);
      setIsAnalyzing(false);
    }, 1500);
  };

  return (
    <div className="space-y-6" id="command-center-widget">
      {/* Tab Selectors */}
      <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 w-fit">
        <button
          onClick={() => setSubTab('overview')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-md transition ${subTab === 'overview' ? 'bg-emerald-950 text-emerald-400 border border-emerald-900/50' : 'text-slate-400 hover:text-slate-200'}`}
        >
          SME Workspace Overview
        </button>
        <button
          onClick={() => setSubTab('actions')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-md transition relative ${subTab === 'actions' ? 'bg-emerald-950 text-emerald-400 border border-emerald-900/50' : 'text-slate-400 hover:text-slate-200'}`}
        >
          AI Action Center
          {actionItems.filter(i => i.status === 'pending').length > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white animate-pulse">
              {actionItems.filter(i => i.status === 'pending').length}
            </span>
          )}
        </button>
        <button
          onClick={() => setSubTab('analyst')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-md transition ${subTab === 'analyst' ? 'bg-emerald-950 text-emerald-400 border border-emerald-900/50' : 'text-slate-400 hover:text-slate-200'}`}
        >
          AI Financial Analyst
        </button>
      </div>

      {subTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Main KPI widget area */}
          <div className="md:col-span-3 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-mono text-slate-500 uppercase font-bold tracking-wider">M-Pesa Vault Balance</span>
                  <h3 className="text-2xl font-black text-emerald-400 font-sans mt-1">KES 540,200.00</h3>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-slate-440 mt-3 font-mono">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="text-emerald-500">+12%</span> vs last month
                </div>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-mono text-slate-500 uppercase font-bold tracking-wider">Direct Cash Reserve</span>
                  <h3 className="text-2xl font-black text-slate-200 font-sans mt-1">KES 40,010.00</h3>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-slate-440 mt-3 font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                  <span>Petty Cash safe deposit</span>
                </div>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-mono text-slate-500 uppercase font-bold tracking-wider">Unrealized Receivables</span>
                  <h3 className="text-2xl font-black text-indigo-400 font-sans mt-1">KES 141,612.00</h3>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-indigo-500 mt-3 font-mono">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>2 Overdue Invoices</span>
                </div>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-mono text-slate-500 uppercase font-bold tracking-wider">Burn Runway Forecast</span>
                  <h3 className="text-2xl font-black text-rose-400 font-sans mt-1">24 Days</h3>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-rose-500 mt-3 font-mono animate-pulse">
                  <TrendingDown className="w-3.5 h-3.5" />
                  <span>Watchdog State: CRITICAL</span>
                </div>
              </div>
            </div>

            {/* Micro-interactive custom SVG charts to represent financial summary of active double-entry accounts */}
            <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-100">Live Double-Entry Ledgers Velocity</h4>
                  <p className="text-xs text-slate-500">Real-time credit & debit data routing comparison (KES)</p>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-950/40 text-emerald-400 border border-emerald-900/50 text-[10px] font-mono font-bold animate-pulse">
                  ● ACTIVE DATA SYNC
                </span>
              </div>

              <div className="w-full h-48 bg-slate-950/80 border border-slate-900 rounded-lg relative overflow-hidden flex items-end p-2 gap-1">
                {/* Embedded custom high-fidelity SVG chart showing transactional velocity */}
                <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <linearGradient id="chartGradient-credit" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity="0.15" />
                      <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                    </linearGradient>
                    <linearGradient id="chartGradient-debit" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.1" />
                      <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  
                  {/* Grid lines */}
                  <line x1="0" y1="40" x2="100%" y2="40" stroke="#1e293b" strokeDasharray="3 3" />
                  <line x1="0" y1="80" x2="100%" y2="80" stroke="#1e293b" strokeDasharray="3 3" />
                  <line x1="0" y1="120" x2="100%" y2="120" stroke="#1e293b" strokeDasharray="3 3" />
                  <line x1="0" y1="160" x2="100%" y2="160" stroke="#1e293b" strokeDasharray="3 3" />

                  {/* Area Paths */}
                  <path d="M 0 140 Q 150 70 300 110 T 600 60 T 900 150 L 900 192 L 0 192 Z" fill="url(#chartGradient-credit)" />
                  <path d="M 0 160 Q 150 120 300 150 T 600 90 T 900 120 L 900 192 L 0 192 Z" fill="url(#chartGradient-debit)" />

                  {/* Line Paths */}
                  <path d="M 0 140 Q 150 70 300 110 T 600 60 T 900 150" fill="none" stroke="#10b981" strokeWidth="2.5" />
                  <path d="M 0 160 Q 150 120 300 150 T 600 90 T 900 120" fill="none" stroke="#f43f5e" strokeWidth="1.5" strokeDasharray="5 3" />

                  {/* Legend overlay */}
                  <g transform="translate(20, 20)">
                    <rect x="0" y="0" width="10" height="10" rx="2" fill="#10b981" />
                    <text x="16" y="9" fill="#94a3b8" fontSize="10" fontFamily="monospace">M-PESA DEPOSITS</text>
                    
                    <rect x="150" y="0" width="10" height="10" rx="2" fill="#f43f5e" />
                    <text x="166" y="9" fill="#94a3b8" fontSize="10" fontFamily="monospace">EXPENSE CASH FLOW OUT</text>
                  </g>
                </svg>
              </div>
            </div>
          </div>

          {/* Right sidebar info panel */}
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-200 uppercase tracking-widest border-b border-slate-850 pb-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Verification State</span>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">Current Role:</span>
                  <span className="px-2 py-0.5 bg-slate-950 text-indigo-400 border border-indigo-900/50 rounded font-mono text-[10px] font-bold">
                    {currentRole}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">Cryptographic Ledger:</span>
                  <span className="text-xs text-emerald-400 font-mono font-bold">MUTABLE ON-CHAIN</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">Audit Status:</span>
                  <span className="text-xs text-emerald-400 font-mono font-bold flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" /> SECURE
                  </span>
                </div>
              </div>
              <div className="text-[10px] font-mono text-amber-500 bg-amber-950/20 border border-amber-900/40 p-2.5 rounded-lg">
                Role-based progressive access is active. Accountants landing on reporting indices will be restricted from modifying direct database records.
              </div>
            </div>

            {/* Cryptographic Verifiable Credentials list */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-200 uppercase tracking-widest border-b border-slate-850 pb-2">
                <Layers className="w-4 h-4 text-emerald-400" />
                <span>Verifiable audit trail</span>
              </div>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1 scrollbar-thin">
                {vcLogs.length === 0 ? (
                  <div className="text-center text-xs text-slate-500 py-6">
                    No credentials issued in current session. Approve items in the Action Center to sign cryptographic records.
                  </div>
                ) : (
                  vcLogs.map((log, idx) => (
                    <div key={idx} className="p-2.5 bg-slate-950 border border-slate-800 rounded-lg space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-mono px-1.5 py-0.5 bg-slate-900 text-indigo-400 rounded-md font-bold">
                          {log.badge}
                        </span>
                        <span className="text-[9px] font-mono text-slate-500">
                          {new Date(log.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-200 truncate">{log.action}</p>
                      <div className="flex items-center gap-1 text-[9px] font-mono text-emerald-500">
                        <ShieldCheck className="w-3 h-3" />
                        <span>{log.vcHash}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'actions' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6.5 space-y-4">
            <div>
              <h4 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <Activity className="w-5 h-5 text-rose-500" />
                <span>AI Action Center (Human-in-the-Loop Workflow)</span>
              </h4>
              <p className="text-xs text-slate-400 mt-1 max-w-xl">
                Autonomously acting agents post critical system notifications here. Take direct action (approve, sign verifiable credentials, or block) to secure financial balances.
              </p>
            </div>

            <div className="divide-y divide-slate-800">
              {actionItems.map(item => (
                <div key={item.id} className="py-5 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1.5 max-w-2xl">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 bg-slate-950 border border-slate-800 text-slate-400' rounded font-mono text-[9.5px]">
                        {item.agentName}
                      </span>
                      <span className={`text-[9.5px] font-mono font-bold px-1.5 py-0.5 rounded-full ${
                        item.severity === 'CRITICAL' ? 'bg-rose-950 text-rose-400' : item.severity === 'HIGH' ? 'bg-amber-950 text-amber-500' : 'bg-slate-800 text-slate-400'
                      }`}>
                        {item.severity}
                      </span>
                    </div>
                    <h5 className="text-sm font-extrabold text-slate-100">{item.title}</h5>
                    <p className="text-xs text-slate-400 font-sans leading-relaxed">{item.description}</p>
                    {item.draftText && (
                      <div className="p-3 bg-slate-950 rounded-lg border border-slate-850 font-mono text-[10.5px] text-slate-300 relative">
                        <CornerDownRight className="w-4 h-4 text-slate-500 absolute top-3 left-3" />
                        <span className="pl-6 block italic">"{item.draftText}"</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                    {item.status === 'pending' ? (
                      <>
                        <button
                          onClick={() => handleAction(item.id, 'rejected')}
                          className="px-3.5 py-2 border border-slate-800 rounded-lg text-xs font-bold text-slate-400 hover:bg-slate-950 transition"
                        >
                          Deny Action
                        </button>
                        <button
                          onClick={() => handleAction(item.id, 'approved')}
                          className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg text-xs font-bold shadow transition flex items-center gap-1.5"
                        >
                          <ShieldCheck className="w-4 h-4" />
                          <span>Approve & Sign VC</span>
                        </button>
                      </>
                    ) : item.status === 'approved' ? (
                      <span className="text-emerald-500 text-xs font-bold flex items-center gap-1 font-mono">
                        <CheckCircle className="w-4 h-4" /> Approved & Cryptographically Signed
                      </span>
                    ) : (
                      <span className="text-slate-500 text-xs font-semibold flex items-center gap-1 font-mono">
                        <XCircle className="w-4 h-4" /> Discarded
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {subTab === 'analyst' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Query input panel */}
          <div className="md:col-span-2 space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5.5 space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
                <Bot className="w-4 w-4 text-emerald-400" />
                <span className="text-xs font-mono font-bold text-slate-200">Submit Financial Query to Agent D (Narrator-Analyst)</span>
              </div>
              
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Type transaction request..."
                    className="flex-1 px-3.5 py-2.5 bg-slate-950 border border-slate-850 rounded-lg font-mono text-xs text-slate-100 focus:outline-none focus:border-emerald-500 transition"
                  />
                  <button
                    onClick={executeAnalystQuery}
                    disabled={isAnalyzing}
                    className="px-4 bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg font-bold text-xs flex items-center justify-center transition shadow-md"
                  >
                    {isAnalyzing ? (
                      <div className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <span className="text-[9px] font-mono text-slate-500 uppercase">Suggested Prompts:</span>
                  <button onClick={() => setQuery('What are our total expenditures this quarter compared to last?')} className="text-[9px] font-mono text-emerald-400 hover:underline">
                    Compare quarters fuel spend
                  </button>
                  <span className="text-slate-700">|</span>
                  <button onClick={() => setQuery('Show me overdue accounts')} className="text-[9px] font-mono text-emerald-400 hover:underline">
                    Get overdue invoices
                  </button>
                </div>
              </div>
            </div>

            {/* Generated trace outputs */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5.5 space-y-4">
              <h4 className="text-xs font-mono font-bold text-slate-200 border-b border-slate-800 pb-2 flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-slate-500" />
                <span>Analyst Node Execution Logs (Agent D)</span>
              </h4>

              <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1 scrollbar-thin">
                {analystLogs.map((log, index) => (
                  <div key={index} className="space-y-3 p-3.5 bg-slate-950 rounded-xl border border-slate-850">
                    <div className="flex justify-between items-center text-[10px] font-mono text-slate-500">
                      <span>User Query: "{log.userQuery}"</span>
                      <span>{log.timestamp}</span>
                    </div>

                    <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-805">
                      <span className="text-[9px] font-mono text-teal-400 font-bold tracking-wider">GENERATED SQL:</span>
                      <pre className="text-[10px] font-mono text-slate-300 overflow-x-auto select-all mt-1 whitespace-pre-wrap">{log.sql}</pre>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[9px] font-mono text-emerald-500 font-bold tracking-wider">RESULT SNAPSHOT:</span>
                      <pre className="text-[9.5px] font-mono text-slate-400 max-h-24 overflow-y-auto select-all scrollbar-none whitespace-pre bg-slate-900/30 p-2.5 rounded-lg">{JSON.stringify(log.results, null, 2)}</pre>
                    </div>

                    <div className="border-t border-slate-900 pt-3 flex gap-2">
                      <MessageSquare className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <span className="text-[9px] font-mono text-indigo-400 font-bold tracking-wider">NARRATOR TRANSLATION & DRIFT TREND ANALYSIS:</span>
                        <p className="text-xs text-slate-300 font-sans leading-relaxed">{log.explanation}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right sidebar info panel */}
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-200 uppercase tracking-widest border-b border-slate-850 pb-2">
                <Database className="w-4 h-4 text-emerald-400" />
                <span>DB Schema Grounding</span>
              </div>
              <p className="text-xs text-slate-400 font-sans leading-relaxed">
                Agent D reads read-only mapped indexes of <strong>finguard.expenses</strong>, <strong>finguard.income</strong> and <strong>finguard.invoices</strong> PostgreSQL tables securely, automatically sanitizing query generation against unexpected drops or database injections.
              </p>
              <div className="border-t border-slate-800 pt-3">
                <span className="text-[10px] font-mono text-slate-500">Target dialect:</span>
                <p className="text-xs text-slate-200 font-mono mt-0.5">PostgreSQL Raw SQL (double-entry standard)</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
