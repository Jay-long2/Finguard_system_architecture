/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion } from 'motion/react';
import { 
  FileText, 
  HelpCircle, 
  CheckCircle, 
  AlertCircle, 
  Activity, 
  TrendingUp, 
  Search, 
  Scale, 
  ShieldCheck, 
  PieChart, 
  Sparkles,
  Award
} from 'lucide-react';

export default function IntelligenceReporting() {
  const [taxQuery, setTaxQuery] = useState('Are scanned utility receipts from Kenya Power deductable for SME VAT claims?');
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditResult, setAuditResult] = useState<any | null>({
    matched_resolution: 'KRA Section 17 Income Tax & VAT guidelines mandate that business utility receipts (electricity and telecom) are **100% claimable** if accompanied by ETR/TIMS invoices bearing the registered corporate PIN.',
    exact_statute: 'VAT Act 2013 (Amended Section 17) - Deductibility of Input Tax rules.',
    liability_adjustment: 'No adjustments required. Scanned Utilities are compliant.',
    similarity_distance: 0.941
  });

  const handleTaxAuditQuery = () => {
    setIsAuditing(true);
    setTimeout(() => {
      if (taxQuery.toLowerCase().includes('fuel') || taxQuery.toLowerCase().includes('logistics')) {
        setAuditResult({
          matched_resolution: 'Under KRA Income Tax Act (Cap 470), freight transport expenses and fuel costs incurred directly for business products delivery are fully deductible. However, private passenger vehicle fuel claims are strictly non-deductible.',
          exact_statute: 'Income Tax Act Cap 470 Section 15(2) - Deductibility of Operating Expenses.',
          liability_adjustment: 'Fully Deductible. Logistics receipts approved.',
          similarity_distance: 0.892
        });
      } else {
        setAuditResult({
          matched_resolution: 'Default audit vector response: Business expense guidelines require clear commercial purpose. Ensure double-entry ledger entries have attached ETR TIMS receipts signed with verifiable hash.',
          exact_statute: 'Tax Procedures Act 2015 Section 23 - Keeping of business records.',
          liability_adjustment: 'Compliant upon verification of signed TIMS payload.',
          similarity_distance: 0.812
        });
      }
      setIsAuditing(false);
    }, 1000);
  };

  return (
    <div className="space-y-6" id="intel-main-container">
      {/* 1. Header KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-mono text-slate-500 uppercase font-bold tracking-wider">Gross Revenue (30d)</span>
            <h3 className="text-2xl font-black text-emerald-400 font-sans mt-1">KES 186,612.00</h3>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-emerald-500 mt-3 font-mono">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Matched invoices revenues</span>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-mono text-slate-500 uppercase font-bold tracking-wider">Total operating expenses</span>
            <h3 className="text-2xl font-black text-rose-400 font-sans mt-1">KES 302,000.00</h3>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-rose-450 mt-3 font-mono">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Burn exceeded monthly target</span>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-mono text-slate-500 uppercase font-bold tracking-wider">Net loss margin</span>
            <h3 className="text-2xl font-black text-rose-500 font-sans mt-1">-KES 115,388.00</h3>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-slate-500 mt-3 font-mono">
            <span>Critical Runway: 24 days remaining</span>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-mono text-slate-500 uppercase font-bold tracking-wider">Estimated Tax Accrual (KRA)</span>
            <h3 className="text-2xl font-black text-slate-200 font-sans mt-1">KES 5,618.30</h3>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-emerald-500 mt-3 font-mono">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>VAT Input Offset computed</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Side: Income statement + credit strategist bankability score */}
        <div className="space-y-6">
          {/* Income Statement Segment */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-5.5 space-y-4">
            <div>
              <h4 className="text-sm font-bold text-slate-100">Double-Entry Financial Statement (Income & Loss)</h4>
              <p className="text-xs text-slate-500">Real-time balances pulled from verified schema ledgers.</p>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between items-center py-1.5 border-b border-slate-900">
                <span className="text-slate-400">Total Operating Inflows (Revenue)</span>
                <span className="font-mono font-bold text-emerald-400">KES 186,612.00</span>
              </div>
              
              <div className="pl-3 space-y-1 bg-slate-950/40 p-2 rounded-lg border border-slate-905">
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>Invoices Settled</span>
                  <span className="font-mono">KES 45,000.00</span>
                </div>
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>Outstanding Receivables</span>
                  <span className="font-mono">KES 141,612.00</span>
                </div>
              </div>

              <div className="flex justify-between items-center py-1.5 border-b border-slate-900 pt-2">
                <span className="text-slate-400">Operating Outflows (Expenses)</span>
                <span className="font-mono font-bold text-rose-450">KES 302,000.00</span>
              </div>

              <div className="pl-3 space-y-1 bg-slate-950/40 p-2 rounded-lg border border-slate-905">
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>Office Supplies (under verification)</span>
                  <span className="font-mono">KES 245,000.00</span>
                </div>
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>Logistics and Fuel</span>
                  <span className="font-mono">KES 45,000.00</span>
                </div>
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>Utilities</span>
                  <span className="font-mono">KES 12,000.00</span>
                </div>
              </div>

              <div className="flex justify-between items-center pt-3 border-t border-slate-800">
                <span className="font-bold text-slate-200">RETAINED NET PROFIT / (LOSS)</span>
                <span className="font-mono font-black text-rose-500">KES -115,388.00</span>
              </div>
            </div>
          </div>

          {/* Credit Strategist scorecard */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-5.5 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
              <Award className="w-5 h-5 text-indigo-450" />
              <div>
                <h4 className="text-sm font-bold text-slate-100">Bankability Credit Strategist Scoring (Agent G)</h4>
                <p className="text-xs text-slate-500">Evaluating credit readiness and risk thresholds for working capital.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="text-center p-3 bg-slate-950/60 rounded-xl border border-slate-900">
                <span className="text-[9px] font-mono text-slate-500 uppercase block">Bankability Score</span>
                <span className="text-2xl font-black text-emerald-400 font-mono block mt-1">740/850</span>
                <span className="text-[10px] text-emerald-500 font-semibold font-mono">RISK: LOW</span>
              </div>

              <div className="text-center p-3 bg-slate-950/60 rounded-xl border border-slate-900">
                <span className="text-[9px] font-mono text-slate-500 uppercase block">Liquidity Ratio</span>
                <span className="text-2xl font-black text-amber-500 font-mono block mt-1">1.18</span>
                <span className="text-[10px] text-slate-400">Target safe limit: &gt;1.50</span>
              </div>

              <div className="text-center p-3 bg-slate-950/60 rounded-xl border border-slate-900">
                <span className="text-[9px] font-mono text-slate-500 uppercase block">Debt Coverage (DSCR)</span>
                <span className="text-2xl font-black text-emerald-450 font-mono block mt-1">2.41</span>
                <span className="text-[10px] text-emerald-500 font-semibold font-mono">HEALTHY</span>
              </div>
            </div>

            <div className="p-3 bg-slate-950 border border-slate-850 rounded-lg flex gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="text-[9px] font-mono text-indigo-400 font-bold uppercase tracking-wider block">Agent G Credit Advising Note:</span>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  "Your debt service coverage ratios remain highly bankable due to M-Pesa vault velocity. You qualify for an overdraft of up to **KES 1,200,000.00**. However, resolving overdue accounts (Tana Traders) and securing outstanding late payments will compress your credit risk premium by **140 basis points**."
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Agent F (Tax Auditor) pgvector compliance agent simulator */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-5.5 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
            <Scale className="w-5 h-5 text-emerald-400" />
            <div>
              <h4 className="text-sm font-bold text-slate-100">KRA Tax Auditor pgvector Research Node (Agent F)</h4>
              <p className="text-xs text-slate-500">Querying and auditing deductible guidelines against Kenyan Revenue Authority rules.</p>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-mono font-bold text-slate-500 uppercase">Input Compliance or Deduction Inquiry</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={taxQuery}
                onChange={(e) => setTaxQuery(e.target.value)}
                className="flex-1 px-3 py-2 bg-slate-950 border border-slate-850 rounded-lg font-mono text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
              />
              <button
                onClick={handleTaxAuditQuery}
                disabled={isAuditing}
                className="px-4 bg-emerald-700 hover:bg-emerald-600 font-bold text-xs text-white rounded-lg transition"
              >
                {isAuditing ? 'Vectors query...' : 'Query Auditor'}
              </button>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setTaxQuery('Is logistics and transport cargo fuel fully deductable for SME claims?')} className="text-[9px] font-mono text-emerald-400 hover:underline">
                Query freight transport fuel deductibility
              </button>
            </div>
          </div>

          {auditResult && (
            <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-900">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span className="text-[10px] font-mono text-slate-400">PGVECTOR COSINE SIMILARITY MATCH:</span>
                </div>
                <span className="text-[10.5px] font-mono text-emerald-400 font-black">{(auditResult.similarity_distance * 100).toFixed(1)}% Match</span>
              </div>

              <div className="space-y-3 font-sans text-xs">
                <div>
                  <span className="text-[9.5px] font-mono text-slate-500 block uppercase">Applicable Law / Statute</span>
                  <strong className="text-slate-200 mt-0.5 block">{auditResult.exact_statute}</strong>
                </div>

                <div>
                  <span className="text-[9.5px] font-mono text-slate-500 block uppercase">Resolution Guidelines</span>
                  <p className="text-slate-300 mt-1 leading-relaxed leading-normal">{auditResult.matched_resolution}</p>
                </div>

                <div className="p-2.5 bg-slate-900/60 rounded-lg border border-slate-805 flex justify-between items-center">
                  <span className="text-[9.5px] font-mono text-slate-500 uppercase">LEDGER RECOMMENDATION ACTION:</span>
                  <span className="font-mono text-[10px] font-bold text-emerald-400">{auditResult.liability_adjustment}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
