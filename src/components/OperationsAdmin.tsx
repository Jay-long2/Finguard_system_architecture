/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  HelpCircle, 
  CheckCircle, 
  AlertCircle, 
  Layers, 
  RotateCcw, 
  UserPlus, 
  Users, 
  Database, 
  Terminal, 
  Lock, 
  TrendingDown, 
  Package,
  Activity,
  Play
} from 'lucide-react';

interface OperationsAdminProps {
  currentRole: string;
  setCurrentRole: (role: string) => void;
}

export default function OperationsAdmin({ currentRole, setCurrentRole }: OperationsAdminProps) {
  // Inventory stocks tracked by Stockout Oracle (Agent J)
  const [inventory, setInventory] = useState([
    { id: 'inv-1', item_name: 'Jet Fuel (Premium Diesel Bulk)', stock_level: 4200, unit: 'Liters', d_velocity: 640, s_probability: 91.5, recommendation: 4500 },
    { id: 'inv-2', item_name: 'Aviation Lubricants Grade-A', stock_level: 180, unit: 'Units', d_velocity: 12, s_probability: 4.2, recommendation: 0 },
    { id: 'inv-3', item_name: 'Corporate Stationery Materials', stock_level: 54, unit: 'Packs', d_velocity: 8, s_probability: 64.8, recommendation: 120 }
  ]);

  // Blocked IPs logs (Security Gateways Lockdown limit)
  const [blockedIps, setBlockedIps] = useState([
    { ip: '192.168.1.182', attempts: 5, date: '2026-06-02 08:31:02', reason: 'Brute-force lockout triggered (FastAPI Authenticator)' },
    { ip: '197.248.81.43', attempts: 5, date: '2026-06-02 07:11:45', reason: 'Repeated API invalid JWT token payload headers matching' }
  ]);

  const handleSimulateRestock = (id: string, volume: number) => {
    setInventory(prev => prev.map(inv => {
      if (inv.id === id) {
        return {
          ...inv,
          stock_level: inv.stock_level + volume,
          s_probability: 0.1
        };
      }
      return inv;
    }));
  };

  return (
    <div className="space-y-6" id="admin-main-container">
      {/* 1. Header KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-mono text-slate-500 uppercase font-bold tracking-wider">Active Organizational Role</span>
            <h3 className="text-2xl font-black text-indigo-400 font-sans mt-1 capitalize">{currentRole}</h3>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-indigo-500 mt-3 font-mono">
            <span>Progressive disclosure mode is active</span>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-mono text-slate-500 uppercase font-bold tracking-wider">Stockout oracle warning</span>
            <h3 className="text-2xl font-black text-amber-500 font-sans mt-1">
              {inventory.filter(i => i.s_probability > 50).length} Items Depleting Fast
            </h3>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-amber-500 mt-3 font-mono animate-pulse">
            <TrendingDown className="w-3.5 h-3.5" />
            <span>Markov Chain velocity alert</span>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-mono text-slate-500 uppercase font-bold tracking-wider">Authentication Lockdown gateways</span>
            <h3 className="text-2xl font-black text-rose-500 font-sans mt-1">2 Nodes Isolated</h3>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-rose-500 mt-3 font-mono">
            <Lock className="w-3.5 h-3.5" />
            <span>Rate limiting: 5 Auth failures per min</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Side: Role Manager Config */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-5.5 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
            <Users className="w-5 h-5 text-indigo-400" />
            <div>
              <h4 className="text-sm font-bold text-slate-100">Role-Based Access Control Center (RBAC)</h4>
              <p className="text-xs text-slate-500">Toggle roles to simulate client-side progressive disclosure boundaries.</p>
            </div>
          </div>

          <div className="space-y-3">
            <span className="text-[10px] font-mono text-slate-500 uppercase font-bold">Select Active User Role:</span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {['OWNER', 'ADMIN', 'MANAGER', 'ACCOUNTANT', 'VIEWER'].map(role => (
                <button
                  key={role}
                  onClick={() => setCurrentRole(role)}
                  className={`px-3 py-2.5 rounded-lg text-left transition text-xs font-bold border ${currentRole === role ? 'bg-indigo-950 border-indigo-500 text-indigo-400' : 'bg-slate-950 border-slate-850 text-slate-400 hover:border-slate-800'}`}
                >
                  {role}
                </button>
              ))}
            </div>

            <div className="p-3.5 bg-slate-950 border border-slate-850 rounded-xl space-y-2 mt-4">
              <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-wider block">Role Authorization Bounds Mapping</span>
              <div className="text-xs space-y-1 text-slate-400 font-sans leading-relaxed">
                {currentRole === 'OWNER' && (
                  <p>🟢 <strong>OWNER Status</strong>: Full permissions. You have cryptographic clearance to sign critical verification parameters, reallocate budget chunks, and authorize blocked transactions directly.</p>
                )}
                {currentRole === 'ADMIN' && (
                  <p>🟢 <strong>ADMIN Status</strong>: High permissions. Clearances cover standard invoice drafting, OCR uploads, and M-Pesa testing; however database drops and master system keys access are blocked.</p>
                )}
                {currentRole === 'MANAGER' && (
                  <p>🟡 <strong>MANAGER Status</strong>: Restricted permissions. Clearances exclude cryptographical signing key bounds. You cannot commit budget reallocations to ledger.</p>
                )}
                {currentRole === 'ACCOUNTANT' && (
                  <p>🔴 <strong>ACCOUNTANT Status</strong>: Read-only core limits. Clearances cover accounts payable/receivable mapping and audit queries; but direct payment or fund movement is locked.</p>
                )}
                {currentRole === 'VIEWER' && (
                  <p>🔒 <strong>VIEWER Status</strong>: Read-only locks. Clearances restricted strictly to viewing dashboard elements. Uploading OCR bills, creating invoices, and editing roles is disabled.</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Agent J Stockout Oracle */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-5.5 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
            <Package className="w-5 h-5 text-emerald-400" />
            <div>
              <h4 className="text-sm font-bold text-slate-100">Stockout Oracle Depletion Demand Forecasting (Agent J)</h4>
              <p className="text-xs text-slate-500">Estimating material demand frequencies via standard Markov Chains.</p>
            </div>
          </div>

          <div className="space-y-4 max-h-72 overflow-y-auto pr-1 scrollbar-thin">
            {inventory.map(inv => (
              <div key={inv.id} className="p-3.5 bg-slate-950/80 border border-slate-850 rounded-xl space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-200">{inv.item_name}</span>
                  <span className={`px-2 py-0.5 rounded text-[9.5px] font-mono font-bold ${
                    inv.s_probability > 70 ? 'bg-rose-950 text-rose-400 border border-rose-900/50' : 'bg-emerald-950 text-emerald-400 border border-emerald-900/50'
                  }`}>
                    7d Stockout Probability: {inv.s_probability}%
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[10px] font-mono text-slate-600 block">Current Stock</span>
                    <strong className="text-slate-350">{inv.stock_level.toLocaleString()} {inv.unit}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-slate-600 block">Daily Velocity (Sales)</span>
                    <strong className="text-slate-350">{inv.d_velocity} {inv.unit}/day</strong>
                  </div>
                </div>

                {inv.s_probability > 50 && (
                  <div className="pt-2 border-t border-slate-900 flex justify-between items-center flex-wrap gap-2">
                    <span className="text-[10px] font-mono text-amber-500 italic">
                      Recommended Restock: {inv.recommendation} {inv.unit}
                    </span>
                    <button
                      onClick={() => handleSimulateRestock(inv.id, inv.recommendation)}
                      className="px-2.5 py-1 bg-emerald-950 hover:bg-emerald-900 border border-emerald-900 text-emerald-400 rounded text-[9.5px] font-mono font-bold transition flex items-center gap-1"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Trigger Restock Order
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Security lockouts dashboard */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-5.5 space-y-4">
        <h4 className="text-xs font-mono font-bold text-slate-200 border-b border-slate-800 pb-2 flex items-center gap-1.5">
          <Lock className="w-4 h-4 text-rose-500" />
          <span>Security Gateway Throttling Isolated IP Ranges</span>
        </h4>

        <div className="space-y-2">
          {blockedIps.map((b, index) => (
            <div key={index} className="p-3 bg-slate-950/80 border border-slate-850 rounded-xl flex items-center justify-between flex-wrap gap-2 text-xs">
              <div className="space-y-0.5">
                <span className="text-rose-400 font-mono font-bold block">{b.ip}</span>
                <p className="text-slate-400">{b.reason}</p>
              </div>
              <div className="text-right">
                <span className="px-1.5 py-0.5 bg-rose-950 border border-rose-900/50 text-rose-400 rounded font-mono text-[9px] font-bold block">
                  ISOLATED LOCKDOWN
                </span>
                <span className="text-[10px] font-mono text-slate-500 mt-0.5 block">{b.date}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
