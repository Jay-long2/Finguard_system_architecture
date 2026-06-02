/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  HelpCircle, 
  CheckCircle, 
  AlertCircle, 
  PhoneCall, 
  Database, 
  FileText, 
  Sparkles, 
  Play, 
  RotateCcw, 
  ShieldCheck, 
  User, 
  Mail, 
  TrendingUp,
  XCircle,
  TrendingDown
} from 'lucide-react';

interface Invoice {
  id: string;
  invoice_number: string;
  customer_name: string;
  status: 'DRAFT' | 'SENT' | 'PAID' | 'OVERDUE';
  subtotal: number;
  tax_total: number;
  total_amount: number;
  balance_due: number;
  due_date: string;
  dunningTone?: string;
}

export default function Receivables() {
  const [invoices, setInvoices] = useState<Invoice[]>([
    {
      id: 'inv-1',
      invoice_number: 'INV-2026-5020',
      customer_name: 'Tana Traders',
      status: 'OVERDUE',
      subtotal: 103879.31,
      tax_total: 16620.69,
      total_amount: 120500.00,
      balance_due: 120500.00,
      due_date: '2026-05-19',
      dunningTone: 'FIRM'
    },
    {
      id: 'inv-2',
      invoice_number: 'INV-2026-8201',
      customer_name: 'AirKenya Ltd',
      status: 'OVERDUE',
      subtotal: 18200.00,
      tax_total: 2912.00,
      total_amount: 21112.00,
      balance_due: 21112.00,
      due_date: '2026-06-01',
      dunningTone: 'POLITE'
    },
    {
      id: 'inv-3',
      invoice_number: 'INV-2026-1042',
      customer_name: 'TotalEnergies',
      status: 'PAID',
      subtotal: 38793.10,
      tax_total: 6206.90,
      total_amount: 45000.00,
      balance_due: 0.00,
      due_date: '2026-05-10',
      dunningTone: 'N/A'
    }
  ]);

  // Invoice generator inputs (Agent A)
  const [aiPrompt, setAiPrompt] = useState('Draft an invoice of KES 18,200 for AirKenya Ltd due on June 15 for charter handling cargo and fueling fees.');
  const [isDrafting, setIsDrafting] = useState(false);
  const [draftResult, setDraftResult] = useState<any | null>(null);

  // M-Pesa Webhook simulator (Agent C)
  const [mTransactionId, setMTransactionId] = useState('QE928JK2S');
  const [mAmount, setMAmount] = useState('120500.00');
  const [mPhone, setMPhone] = useState('254712345678');
  const [mBillRef, setMBillRef] = useState('INV 5020');
  const [isPaying, setIsPaying] = useState(false);
  const [payResult, setPayResult] = useState<any | null>(null);

  const handleDraftInvoice = () => {
    setIsDrafting(true);
    setTimeout(() => {
      // Basic simulated extraction based on common prompts
      const isAirKenya = aiPrompt.toLowerCase().includes('airkenya');
      const drafted = {
        invoice_number: `INV-2026-${Math.floor(Math.random() * 9000 + 1000)}`,
        customer_name: isAirKenya ? "AirKenya Ltd" : "Custom Client",
        line_items: isAirKenya ? [
          { description: "Charter handling cargo fees", quantity: 1, unit_price: 15200.00, total: 15200.00 },
          { description: "Fueling administrative fees", quantity: 1, unit_price: 3000.00, total: 3000.00 }
        ] : [
          { description: "General Consulting Services", quantity: 1, unit_price: 10000.00, total: 10000.00 }
        ],
        subtotal: isAirKenya ? 18200.00 : 10000.00,
        tax_rate: 0.16,
        tax_total: isAirKenya ? 2912.00 : 1600.00,
        total_amount: isAirKenya ? 21112.00 : 11600.00,
        due_date: isAirKenya ? "2026-06-15" : "2026-06-30",
        currency: "KES",
        confidence: 0.98
      };
      setDraftResult(drafted);
      setIsDrafting(false);
    }, 1200);
  };

  const handleCommitDraft = () => {
    if (!draftResult) return;
    const newInv: Invoice = {
      id: `inv-${Date.now()}`,
      invoice_number: draftResult.invoice_number,
      customer_name: draftResult.customer_name,
      status: 'SENT',
      subtotal: draftResult.subtotal,
      tax_total: draftResult.tax_total,
      total_amount: draftResult.total_amount,
      balance_due: draftResult.total_amount,
      due_date: draftResult.due_date,
      dunningTone: 'POLITE'
    };
    setInvoices(prev => [newInv, ...prev]);
    setDraftResult(null);
  };

  const handleSimulateWebhook = () => {
    setIsPaying(true);
    setPayResult(null);
    setTimeout(() => {
      // Find matches using fuzzy heuristic
      const numAmount = parseFloat(mAmount);
      const isMatch = numAmount === 120500.00 || (mBillRef.toLowerCase().includes('5020') || mBillRef.toLowerCase().includes('tana'));
      
      if (isMatch) {
        setPayResult({
          matched: true,
          match_invoice: 'INV-2026-5020',
          similarity_score: 97.4,
          ledger_debit: 'CASH_MPESA_VAULT',
          ledger_credit: 'ACCOUNTS_RECEIVABLE',
          amount_processed: numAmount,
          customer_name: 'Tana Traders',
          posted_at: new Date().toISOString()
        });

        // Resolve matching invoice in main state
        setInvoices(prev => prev.map(inv => {
          if (inv.invoice_number === 'INV-2026-5020') {
            return {
              ...inv,
              status: 'PAID',
              balance_due: Math.max(0, inv.balance_due - numAmount)
            };
          }
          return inv;
        }));
      } else {
        setPayResult({
          matched: false,
          similarity_score: 12.5,
          message: 'No record matched. Cascade routing lookup failed PostgreSQL exact key and Rapidfuzz limits.'
        });
      }
      setIsPaying(false);
    }, 1500);
  };

  return (
    <div className="space-y-6" id="receivables-main-container">
      {/* 1. Header KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-mono text-slate-500 uppercase font-bold tracking-wider">Total Receivables Balance</span>
            <h3 className="text-2xl font-black text-indigo-400 font-sans mt-1">
              KES {invoices.reduce((acc, current) => acc + current.balance_due, 0).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
            </h3>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-indigo-500 mt-3 font-mono">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Active ledger accounts</span>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-mono text-slate-500 uppercase font-bold tracking-wider">Overdue liabilities</span>
            <h3 className="text-2xl font-black text-rose-500 font-sans mt-1">
              KES {invoices.filter(i => i.status === 'OVERDUE').reduce((acc, current) => acc + current.balance_due, 0).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
            </h3>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-rose-500 mt-3 font-mono">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Requires critical follow-up</span>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-mono text-slate-500 uppercase font-bold tracking-wider">Average payment velocity</span>
            <h3 className="text-2xl font-black text-emerald-400 font-sans mt-1">11.4 Days</h3>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-emerald-500 mt-3 font-mono">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Fast collection velocity</span>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-mono text-slate-500 uppercase font-bold tracking-wider">MPesa matching confidence</span>
            <h3 className="text-2xl font-black text-slate-200 font-sans mt-1">98.2%</h3>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-emerald-500 mt-3 font-mono">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Fuzzy score limit: &gt;90.0%</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Side: Overdue Invoices Ledger with Dunning profile settings */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-5.5 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <div>
              <h4 className="text-sm font-bold text-slate-100">Receivables Ledger & Invoices</h4>
              <p className="text-xs text-slate-500">Track outstanding dues, payments, and dunning tones.</p>
            </div>
          </div>

          <div className="space-y-4 max-h-[480px] overflow-y-auto pr-1 scrollbar-thin">
            {invoices.map(inv => (
              <div key={inv.id} className="p-4 bg-slate-950/80 border border-slate-850 rounded-xl space-y-3">
                <div className="flex justify-between items-center flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-mono font-bold text-slate-100">{inv.invoice_number}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold ${
                    inv.status === 'PAID' ? 'bg-emerald-950 text-emerald-400 border border-emerald-900/50' : inv.status === 'OVERDUE' ? 'bg-rose-950 text-rose-400 border border-rose-900/50' : 'bg-slate-900 text-slate-400 border border-slate-800'
                  }`}>
                    {inv.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[10px] font-mono text-slate-600 block">Customer</span>
                    <span className="font-bold text-slate-300">{inv.customer_name}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-slate-600 block">Due Date</span>
                    <span className="font-semibold text-slate-300">{inv.due_date}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-slate-600 block">Invoice Total</span>
                    <span className="font-bold text-slate-100">KES {inv.total_amount.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-slate-600 block">Balance Due</span>
                    <span className="font-black text-rose-400">KES {inv.balance_due.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                  </div>
                </div>

                {inv.status === 'OVERDUE' && (
                  <div className="pt-2 border-t border-slate-900 flex justify-between items-center">
                    <span className="text-[10px] font-mono text-slate-500">
                      Dunning Tone Escalation Status: <strong className="text-amber-500">{inv.dunningTone}</strong>
                    </span>
                    <div className="flex gap-1.5">
                      <button className="text-[9.5px] font-mono px-2 py-0.5 bg-rose-950/20 text-rose-400 hover:bg-rose-950/40 rounded flex items-center gap-1">
                        <PhoneCall className="w-3 h-3" /> Call
                      </button>
                      <button className="text-[9.5px] font-mono px-2 py-0.5 bg-indigo-950/20 text-indigo-400 hover:bg-indigo-950/40 rounded flex items-center gap-1">
                        <Mail className="w-3 h-3" /> Email
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Agent A interactive bill creator + Agent C M-Pesa simulator */}
        <div className="space-y-6">
          {/* Agent A: Prompt basis invoice generator */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-5.5 space-y-4">
            <h4 className="text-xs font-mono font-bold text-slate-200 border-b border-slate-800 pb-2 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>Prompt-Based Invoice Auto-Drafting (Agent A)</span>
            </h4>

            <div className="space-y-2">
              <textarea
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="Give billing details and prompt to draft..."
                rows={2}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-lg text-xs font-mono text-slate-200 focus:outline-none focus:border-emerald-500 transition resize-none leading-relaxed"
              />
              <button
                onClick={handleDraftInvoice}
                disabled={isDrafting}
                className="w-full py-2 bg-emerald-700 hover:bg-emerald-600 disabled:opacity-40 text-xs font-bold text-white rounded-lg flex items-center justify-center gap-1.5 transition"
              >
                {isDrafting ? 'Extracting via Structured Schema...' : 'Draft Invoice with Agent A'}
              </button>
            </div>

            <AnimatePresence mode="wait">
              {draftResult && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-4 shadow-inner"
                >
                  <div className="flex justify-between items-center pb-2 border-b border-slate-900">
                    <div>
                      <span className="text-[10px] font-mono text-slate-500">DRAFT OUTBOX:</span>
                      <h5 className="text-xs font-bold text-slate-200">{draftResult.invoice_number}</h5>
                    </div>
                    <span className="px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-900/50 text-[9px] font-mono font-bold">
                      Confidence: {Math.round(draftResult.confidence * 100)}%
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-sans">
                      <span className="text-slate-450">Client Name:</span>
                      <strong className="text-slate-200">{draftResult.customer_name}</strong>
                    </div>
                    <div className="flex justify-between text-xs font-sans">
                      <span className="text-slate-450">Subtotal:</span>
                      <strong className="text-slate-200">KES {draftResult.subtotal.toLocaleString(undefined, {minimumFractionDigits: 2})}</strong>
                    </div>
                    <div className="flex justify-between text-xs font-sans">
                      <span className="text-slate-450">Taxes (16% VAT):</span>
                      <strong className="text-slate-200">KES {draftResult.tax_total.toLocaleString(undefined, {minimumFractionDigits: 2})}</strong>
                    </div>
                    <div className="flex justify-between text-xs font-sans">
                      <span className="text-slate-450">Due Date:</span>
                      <strong className="text-slate-200">{draftResult.due_date}</strong>
                    </div>
                    <div className="flex justify-between text-xs font-sans pt-1 border-t border-slate-900">
                      <span className="font-bold text-slate-200">GRAND TOTAL:</span>
                      <strong className="text-emerald-400 font-black">KES {draftResult.total_amount.toLocaleString(undefined, {minimumFractionDigits: 2})}</strong>
                    </div>
                  </div>

                  <div className="pt-2 flex gap-2">
                    <button
                      onClick={() => setDraftResult(null)}
                      className="flex-1 py-1.5 border border-slate-800 rounded-lg text-xs font-bold text-slate-400 hover:bg-slate-900 transition"
                    >
                      Dismiss Draft
                    </button>
                    <button
                      onClick={handleCommitDraft}
                      className="flex-1 py-1.5 bg-indigo-950 hover:bg-indigo-900 border border-indigo-900 text-indigo-400 rounded-lg text-xs font-bold transition"
                    >
                      Commit to ledger
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* M-Pesa Webhook & Reconciliation Simulator */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-5.5 space-y-4">
            <h4 className="text-xs font-mono font-bold text-slate-200 border-b border-slate-800 pb-2 flex items-center gap-1.5">
              <Database className="w-4 h-4 text-emerald-400" />
              <span>Safaricom M-Pesa Webhook Simulator (Agent C)</span>
            </h4>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-mono font-bold text-slate-500 uppercase">M-Pesa Transaction ID</label>
                <input
                  type="text"
                  value={mTransactionId}
                  onChange={(e) => setMTransactionId(e.target.value)}
                  className="w-full mt-1.5 px-3 py-2 bg-slate-950 border border-slate-850 rounded-lg text-xs font-mono text-slate-200"
                />
              </div>
              <div>
                <label className="text-[10px] font-mono font-bold text-slate-500 uppercase">Amount (KES)</label>
                <input
                  type="text"
                  value={mAmount}
                  onChange={(e) => setMAmount(e.target.value)}
                  className="w-full mt-1.5 px-3 py-2 bg-slate-950 border border-slate-850 rounded-lg text-xs font-mono text-slate-200"
                />
              </div>
              <div>
                <label className="text-[10px] font-mono font-bold text-slate-500 uppercase">Sender Phone</label>
                <input
                  type="text"
                  value={mPhone}
                  onChange={(e) => setMPhone(e.target.value)}
                  className="w-full mt-1.5 px-3 py-2 bg-slate-950 border border-slate-850 rounded-lg text-xs font-mono text-slate-200"
                />
              </div>
              <div>
                <label className="text-[10px] font-mono font-bold text-slate-500 uppercase">Bill Account Reference</label>
                <input
                  type="text"
                  value={mBillRef}
                  onChange={(e) => setMBillRef(e.target.value)}
                  className="w-full mt-1.5 px-3 py-2 bg-slate-950 border border-slate-850 rounded-lg text-xs font-mono text-slate-200"
                />
              </div>
            </div>

            <button
              onClick={handleSimulateWebhook}
              disabled={isPaying}
              className="w-full py-2 bg-indigo-950 hover:bg-indigo-900 border border-indigo-900 text-indigo-400 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5"
            >
              {isPaying ? (
                <div className="w-4 h-4 border-2 border-t-transparent border-indigo-400 rounded-full animate-spin" />
              ) : (
                <>
                  <Play className="w-4 h-4 text-indigo-400" />
                  <span>Emulate Callback Webhook</span>
                </>
              )}
            </button>

            <AnimatePresence mode="wait">
              {payResult && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`p-3.5 border rounded-xl space-y-3 ${
                    payResult.matched ? 'bg-emerald-950/20 border-emerald-900/40 text-emerald-400' : 'bg-rose-950/20 border-rose-900/40 text-rose-400'
                  }`}
                >
                  <div className="flex items-center justify-between pb-1.5 border-b border-slate-900">
                    <span className="text-[10px] font-mono text-slate-500 uppercase font-bold tracking-wider">Reconciliation Agent C Outbox</span>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold ${
                      payResult.matched ? 'bg-emerald-950 border border-emerald-900/40 text-emerald-400' : 'bg-rose-950 border border-rose-900/40 text-rose-400'
                    }`}>
                      {payResult.matched ? `Fuzzy Map: ${payResult.similarity_score}%` : 'NO_MATCH_FOUND'}
                    </span>
                  </div>

                  {payResult.matched ? (
                    <div className="space-y-1.5 font-mono text-[11px] text-slate-300">
                      <div className="flex justify-between">
                        <span>Matched Invoice:</span>
                        <strong className="text-slate-100">{payResult.match_invoice} ({payResult.customer_name})</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>Processed Amount:</span>
                        <strong className="text-emerald-500">KES {payResult.amount_processed.toLocaleString()}</strong>
                      </div>
                      <div className="flex justify-between text-[10px] text-slate-500 italic">
                        <span>Debit Account:</span>
                        <span>{payResult.ledger_debit} (posted)</span>
                      </div>
                      <div className="flex justify-between text-[10px] text-slate-500 italic">
                        <span>Credit Account:</span>
                        <span>{payResult.ledger_credit} (posted)</span>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs font-mono font-medium text-rose-400 leading-normal">{payResult.message}</p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
