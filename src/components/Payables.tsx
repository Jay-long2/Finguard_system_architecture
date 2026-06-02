/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  UploadCloud, 
  HelpCircle, 
  CheckCircle, 
  AlertCircle, 
  Trash2, 
  FileText, 
  Activity, 
  Play, 
  ShieldAlert, 
  TrendingDown, 
  Layers, 
  Sparkles,
  Terminal,
  RotateCcw
} from 'lucide-react';

interface Expense {
  id: string;
  category: 'logistics_and_fuel' | 'utilities' | 'office_supplies' | 'marketing';
  supplier_name: string;
  amount: number;
  date: string;
  source: 'OCR_SCAN' | 'MANUAL';
  flagged?: boolean;
}

export default function Payables() {
  const [expenses, setExpenses] = useState<Expense[]>([
    {
      id: 'exp-1',
      category: 'logistics_and_fuel',
      supplier_name: 'TotalEnergies Westlands',
      amount: 45000.00,
      date: '2026-05-28',
      source: 'OCR_SCAN'
    },
    {
      id: 'exp-2',
      category: 'utilities',
      supplier_name: 'Kenya Power',
      amount: 12000.00,
      date: '2026-05-29',
      source: 'OCR_SCAN'
    },
    {
      id: 'exp-3',
      category: 'office_supplies',
      supplier_name: 'Westlands Supplies',
      amount: 245000.00,
      date: '2026-06-02',
      source: 'OCR_SCAN',
      flagged: true // Anomaly caught by Agent H
    }
  ]);

  // Selected preset receipt to simulate upload (Agent B)
  const [selectedReceiptPreset, setSelectedReceiptPreset] = useState<'fuel' | 'power' | 'supplies'>('fuel');
  const [ocrSteps, setOcrSteps] = useState<string[]>([]);
  const [isOcrActive, setIsOcrActive] = useState(false);

  // Budget category tracker limits and current spend
  const budgets = [
    { name: 'logistics_and_fuel', displayName: 'Logistics and Fuel', limit: 80000.00, current: 45000.00 },
    { name: 'utilities', displayName: 'Utilities', limit: 30000.00, current: 12000.00 },
    { name: 'office_supplies', displayName: 'Office Supplies', limit: 50000.00, current: 245000.00 }, // Exceeded!
    { name: 'marketing', displayName: 'Marketing', limit: 60000.00, current: 15000.00 }
  ];

  const handleSimulateOCR = () => {
    setIsOcrActive(true);
    setOcrSteps([]);
    
    const steps = [
      'Inbound document received inside Celery S3 payload...',
      'Scaling bounding coordinate grid and running spatial OCR text extraction...',
      'Mapping tokens with Gemini Pro Vision classification tags...',
      'Auditing extracted coordinates for structural expense data extraction...',
      'Checking transaction against double-entry fraud Sentinel H heuristics...'
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
      if (currentStep < steps.length) {
        setOcrSteps(prev => [...prev, steps[currentStep]]);
        currentStep++;
      } else {
        clearInterval(interval);
        
        // Add parsed expense to main state
        let newExpense: Expense;
        if (selectedReceiptPreset === 'fuel') {
          newExpense = {
            id: `exp-${Date.now()}`,
            category: 'logistics_and_fuel',
            supplier_name: 'TotalEnergies Westlands',
            amount: 3500.00,
            date: new Date().toISOString().split('T')[0],
            source: 'OCR_SCAN'
          };
        } else if (selectedReceiptPreset === 'power') {
          newExpense = {
            id: `exp-${Date.now()}`,
            category: 'utilities',
            supplier_name: 'Kenya Power',
            amount: 8500.00,
            date: new Date().toISOString().split('T')[0],
            source: 'OCR_SCAN'
          };
        } else {
          newExpense = {
            id: `exp-${Date.now()}`,
            category: 'office_supplies',
            supplier_name: 'Westlands Supplies Ltd',
            amount: 245000.00,
            date: new Date().toISOString().split('T')[0],
            source: 'OCR_SCAN',
            flagged: true
          };
        }

        setExpenses(prev => [newExpense, ...prev]);
        setIsOcrActive(false);
      }
    }, 700);
  };

  return (
    <div className="space-y-6" id="payables-main-container">
      {/* 1. Header KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-mono text-slate-500 uppercase font-bold tracking-wider">Expenses Outflow This Month</span>
            <h3 className="text-2xl font-black text-rose-450 font-sans mt-1">
              KES {expenses.reduce((acc, current) => acc + current.amount, 0).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
            </h3>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-rose-500 mt-3 font-mono">
            <TrendingDown className="w-3.5 h-3.5" strokeWidth={2.5} />
            <span>Upward velocity in debit accounts</span>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-mono text-slate-500 uppercase font-bold tracking-wider">Active Watchdog Alerts</span>
            <h3 className="text-2xl font-black text-amber-500 font-sans mt-1">
              {expenses.filter(e => e.flagged).length} Anomalies Mapped
            </h3>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-amber-500 mt-3 font-mono">
            <ShieldAlert className="w-3.5 h-3.5 animate-pulse" />
            <span>Isolation Forest classifier active</span>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-mono text-slate-500 uppercase font-bold tracking-wider">Remaining global runway</span>
            <h3 className="text-2xl font-black text-rose-400 font-sans mt-1">24 Days</h3>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-rose-500 mt-3 font-mono">
            <AlertCircle className="w-3.5 h-3.5 animate-pulse" />
            <span>Watchdog State: CRITICAL LIMIT</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Side: Category Budgets Limit Progress Bars */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-5.5 space-y-5">
          <div>
            <h4 className="text-sm font-bold text-slate-100">Category Budgets and Limit Thresholds</h4>
            <p className="text-xs text-slate-500">Watchdog E maps active depleting categories against maximum allowable limits.</p>
          </div>

          <div className="space-y-4 pt-2">
            {budgets.map(b => {
              // Recalculating current budget including any simulation drift
              const currentSpend = expenses.filter(e => e.category === b.name).reduce((acc, curr) => acc + curr.amount, 0);
              const percent = Math.min(100, Math.round((currentSpend / b.limit) * 100));
              const isOver = currentSpend > b.limit;

              return (
                <div key={b.name} className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-semibold text-slate-300 capitalize">{b.displayName}</span>
                    <span className={`font-mono font-bold ${isOver ? 'text-rose-400' : 'text-slate-400'}`}>
                      KES {currentSpend.toLocaleString()} / KES {b.limit.toLocaleString()} ({percent}%)
                    </span>
                  </div>
                  
                  <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-900">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${isOver ? 'bg-rose-500' : 'bg-indigo-500'}`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  {isOver && (
                    <div className="flex items-center gap-1 text-[10px] text-rose-400 font-mono font-bold">
                      <ShieldAlert className="w-3 h-3 animate-pulse" />
                      <span>CRITICAL EXPENDITURE DRIFT ALERT BY AGENT E</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Expenses double-entry debit ledger list */}
          <div className="border-t border-slate-800 pt-4 space-y-3">
            <h5 className="text-xs font-mono font-bold text-slate-400">Expenses Debit Ledger</h5>
            
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1 scrollbar-thin">
              {expenses.map(e => (
                <div key={e.id} className="p-2.5 bg-slate-950/80 border border-slate-850 rounded-lg flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-mono text-slate-500 block">
                      {e.date} · via {e.source}
                    </span>
                    <span className="text-xs font-bold text-slate-250 capitalize">
                      {e.category.replace(/_/g, ' ')}
                    </span>
                    <span className="text-[10.5px] text-slate-400 block italic">@{e.supplier_name}</span>
                  </div>

                  <div className="text-right space-y-1">
                    <span className="text-xs font-black text-slate-200 block">
                      KES {e.amount.toLocaleString(undefined, {minimumFractionDigits: 2})}
                    </span>
                    {e.flagged && (
                      <span className="px-1.5 py-0.5 bg-rose-950 border border-rose-900/50 text-rose-400 rounded-full text-[8.5px] font-mono font-bold animate-pulse">
                        ANOMALOUS_OUTFLOW
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Agent B receipt scanner OCR simulation */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-5.5 space-y-4">
          <h4 className="text-xs font-mono font-bold text-slate-200 border-b border-slate-800 pb-2 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>OCR Document Processing Queue (Agent B)</span>
          </h4>

          <div className="border-2 border-dashed border-slate-800 hover:border-slate-700 p-6.5 rounded-xl text-center space-y-4 bg-slate-950/40 transition">
            <div className="mx-auto w-12 h-12 bg-slate-900 border border-slate-850 rounded-lg flex items-center justify-center">
              <UploadCloud className="w-6 h-6 text-slate-450" />
            </div>
            
            <div className="space-y-1">
              <span className="text-xs text-slate-300 block">Select a mock raw paper supplier receipt to process</span>
              <p className="text-[10.5px] text-slate-500 max-w-xs mx-auto">Emulates loading image buffers into Agent B extraction pipeline</p>
            </div>

            <div className="flex justify-center gap-2">
              <button
                onClick={() => setSelectedReceiptPreset('fuel')}
                className={`px-3 py-1 bg-slate-900 border rounded-lg text-[10px] font-mono font-bold transition ${selectedReceiptPreset === 'fuel' ? 'border-emerald-500 text-emerald-400 bg-emerald-950/25' : 'border-slate-800 text-slate-450'}`}
              >
                Fuel Receipt (KES 3,500)
              </button>
              <button
                onClick={() => setSelectedReceiptPreset('power')}
                className={`px-3 py-1 bg-slate-900 border rounded-lg text-[10px] font-mono font-bold transition ${selectedReceiptPreset === 'power' ? 'border-emerald-500 text-emerald-400 bg-emerald-950/25' : 'border-slate-800 text-slate-450'}`}
              >
                KPower Utility (KES 8,500)
              </button>
              <button
                onClick={() => setSelectedReceiptPreset('supplies')}
                className={`px-3 py-1 bg-slate-900 border rounded-lg text-[10px] font-mono font-bold transition ${selectedReceiptPreset === 'supplies' ? 'border-emerald-500 text-emerald-400 bg-emerald-950/25' : 'border-slate-800 text-slate-450'}`}
              >
                Office Supplies Anomalous (KES 245,000)
              </button>
            </div>

            <button
              onClick={handleSimulateOCR}
              disabled={isOcrActive}
              className="px-5 py-2 bg-emerald-700 hover:bg-emerald-600 disabled:opacity-40 text-xs font-bold text-white rounded-lg transition"
            >
              {isOcrActive ? 'Processing Document...' : 'Simulate Upload & OCR Queue'}
            </button>
          </div>

          <div className="bg-slate-950 border border-slate-850 rounded-xl p-4.5 space-y-2.5">
            <div className="flex items-center gap-2 border-b border-slate-900 pb-1.5">
              <Terminal className="w-3.5 h-3.5 text-slate-500" />
              <span className="text-[10px] font-mono font-bold text-slate-400">OCR PIPELINE EXECUTION PIPES</span>
            </div>

            <div className="space-y-1.5 font-mono text-[10px]">
              {ocrSteps.length === 0 ? (
                <div className="text-center text-slate-600 py-3 italic">
                  Queue idle. Activate OCR simulation above to observe steps.
                </div>
              ) : (
                ocrSteps.map((step, idx) => (
                  <div key={idx} className="flex gap-2">
                    <span className="text-emerald-500 font-bold">[{idx + 1}]</span>
                    <span className="text-slate-300 leading-normal">{step}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
