/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { diagramsList } from './data/diagramsData';
import { DiagramData } from './types';
import DiagramViewer from './components/DiagramViewer';
import DiagramBuilder from './components/DiagramBuilder';
import MermaidExporter from './components/MermaidExporter';
import AgentSimulator from './components/AgentSimulator';
import SystemReference from './components/SystemReference';
import DesignPatterns from './components/DesignPatterns';

// SME Portal Components
import CommandCenter from './components/CommandCenter';
import Receivables from './components/Receivables';
import Payables from './components/Payables';
import IntelligenceReporting from './components/IntelligenceReporting';
import OperationsAdmin from './components/OperationsAdmin';

import { 
  Network, 
  Layers, 
  Compass, 
  HelpCircle, 
  Map, 
  Clock, 
  Database, 
  ShieldCheck, 
  Bot, 
  Cpu, 
  Terminal, 
  BookOpen, 
  Layout,
  GitCommit,
  Briefcase,
  TrendingUp,
  TrendingDown,
  DollarSign,
  PieChart,
  Settings,
  ChevronRight,
  ShieldAlert
} from 'lucide-react';

export default function App() {
  // Mode selection: default is user-facing SME Portal ('sme-portal') so that business workflows are center stage.
  // Developers can toggle to 'architect' to view technical blueprints, diagrams, and DB schemas.
  const [mode, setMode] = useState<'sme-portal' | 'architect'>('sme-portal');
  const [activeTab, setActiveTab ] = useState<'blueprints' | 'agent-sim' | 'patterns' | 'schemas' | 'sandbox'>('blueprints');
  const [selectedDiagram, setSelectedDiagram] = useState<DiagramData>(diagramsList[0]);

  // SME Workspace Subtabs
  const [smeTab, setSmeTab] = useState<'command' | 'receivables' | 'payables' | 'intelligence' | 'operations'>('command');
  
  // High-fidelity organizational role (Ownership & progressive access simulation)
  const [currentRole, setCurrentRole] = useState<string>('OWNER');

  // Cryptographically signed action logging state passed across pages
  const [vcLogs, setVcLogs] = useState<any[]>([]);

  const addCredentialsLog = (log: { id: string; agent: string; action: string; badge: string; vcHash: string; timestamp: string }) => {
    setVcLogs(prev => [log, ...prev]);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col font-sans text-slate-100" id="zetu-root-app">
      
      {/* 1. Global Navigation Bar Header */}
      <header className="bg-slate-900 border-b border-slate-800 shrink-0 sticky top-0 z-40 shadow-xl" id="brand-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 sm:h-16 flex flex-col sm:flex-row items-center justify-between gap-4 py-2 sm:py-0">
          
          {/* Logo Brand Title */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-emerald-700/20 border border-emerald-500 rounded-lg flex items-center justify-center animate-pulse">
              <Cpu className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-black font-mono tracking-widest text-white">FINGUARD</span>
                <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 bg-emerald-950 text-emerald-400 border border-emerald-900/40 rounded">
                  v3.0 ENTERPRISE
                </span>
              </div>
              <h1 className="text-xs text-slate-400 font-sans tracking-tight">Enterprise Multi-Agent SME Finance Platform</h1>
            </div>
          </div>

          {/* Mode Switcher: Business Portal vs Architect Console */}
          <div className="flex bg-slate-950 border border-slate-850 p-1 rounded-lg">
            <button
              onClick={() => setMode('sme-portal')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] font-bold transition shrink-0 ${mode === 'sme-portal' ? 'bg-indigo-950 text-indigo-400 border border-indigo-900/40 shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
              id="mode-sme-toggle"
            >
              <Briefcase className="w-3.5 h-3.5 text-indigo-400" />
              <span>💼 SME Workspace</span>
            </button>
            <button
              onClick={() => setMode('architect')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] font-bold transition shrink-0 ${mode === 'architect' ? 'bg-emerald-950 text-emerald-400 border border-emerald-900/40 shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
              id="mode-architect-toggle"
            >
              <Network className="w-3.5 h-3.5 text-emerald-400" />
              <span>🌐 Architect Console</span>
            </button>
          </div>

          {/* System Telemetry Metadata */}
          <div className="hidden lg:flex items-center gap-3 font-mono text-[9px] text-slate-400 bg-slate-950 border border-slate-850 px-3 py-1.5 rounded-md shadow-inner" id="header-metadata">
            <div className="flex items-center gap-1.5 text-slate-300">
              <Clock className="w-3.5 h-3.5 text-emerald-550" />
              <span>2026-06-02 UTC</span>
            </div>
            <span className="text-slate-800">|</span>
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Decimal Ledger Active</span>
            </div>
          </div>
          
        </div>
      </header>

      {/* 2. Main Workstation Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col min-h-0" id="main-workstation-scroll">
        
        {/* PARADIGM A: SME Workstation Portal (Multi-agent Task Mapped Pages) */}
        {mode === 'sme-portal' && (
          <div className="space-y-6 flex flex-col lg:flex-row gap-6 items-start min-h-0">
            {/* Sidebar Left Navigation */}
            <aside className="w-full lg:w-64 bg-slate-900 border border-slate-800 rounded-xl p-3 shrink-0" id="sme-sidebar">
              <div className="px-3 py-2 border-b border-slate-800 mb-3 flex items-center justify-between">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-bold">OPERATIONAL ZONES</span>
                <span className="px-1.5 py-0.5 bg-slate-950 border border-slate-800 text-[9px] text-indigo-400 font-mono rounded capitalize font-bold">
                  {currentRole.toLowerCase()}
                </span>
              </div>
              
              <nav className="space-y-1">
                <button
                  onClick={() => setSmeTab('command')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-lg transition text-left leading-none ${smeTab === 'command' ? 'bg-slate-950 text-emerald-400 border border-slate-850' : 'text-slate-450 hover:bg-slate-950 hover:text-slate-200'}`}
                >
                  <Briefcase className="w-4 h-4 shrink-0" />
                  <span className="flex-1">Command Center</span>
                  <ChevronRight className={`w-3.5 h-3.5 text-slate-600 transition ${smeTab === 'command' ? 'rotate-90 text-emerald-400' : ''}`} />
                </button>

                <button
                  onClick={() => setSmeTab('receivables')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-lg transition text-left leading-none ${smeTab === 'receivables' ? 'bg-slate-950 text-emerald-400 border border-slate-850' : 'text-slate-450 hover:bg-slate-950 hover:text-slate-200'}`}
                >
                  <TrendingUp className="w-4 h-4 shrink-0" />
                  <span className="flex-1">Receivables (Money In)</span>
                  <ChevronRight className={`w-3.5 h-3.5 text-slate-600 transition ${smeTab === 'receivables' ? 'rotate-90 text-emerald-400' : ''}`} />
                </button>

                <button
                  onClick={() => setSmeTab('payables')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-lg transition text-left leading-none ${smeTab === 'payables' ? 'bg-slate-950 text-emerald-400 border border-slate-850' : 'text-slate-450 hover:bg-slate-950 hover:text-slate-200'}`}
                >
                  <TrendingDown className="w-4 h-4 shrink-0" />
                  <span className="flex-1">Payables (Money Out)</span>
                  <ChevronRight className={`w-3.5 h-3.5 text-slate-600 transition ${smeTab === 'payables' ? 'rotate-90 text-emerald-400' : ''}`} />
                </button>

                <button
                  onClick={() => setSmeTab('intelligence')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-lg transition text-left leading-none ${smeTab === 'intelligence' ? 'bg-slate-950 text-emerald-400 border border-slate-850' : 'text-slate-450 hover:bg-slate-950 hover:text-slate-200'}`}
                >
                  <PieChart className="w-4 h-4 shrink-0" />
                  <span className="flex-1">Intelligence & Reporting</span>
                  <ChevronRight className={`w-3.5 h-3.5 text-slate-600 transition ${smeTab === 'intelligence' ? 'rotate-90 text-emerald-400' : ''}`} />
                </button>

                {/* Progressive disclosure limits Settings & Admin away from Viewer standard roles */}
                {currentRole !== 'VIEWER' ? (
                  <button
                    onClick={() => setSmeTab('operations')}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-lg transition text-left leading-none ${smeTab === 'operations' ? 'bg-slate-950 text-emerald-400 border border-slate-850' : 'text-slate-450 hover:bg-slate-950 hover:text-slate-200'}`}
                  >
                    <Settings className="w-4 h-4 shrink-0" />
                    <span className="flex-1">Operations & Admin</span>
                    <ChevronRight className={`w-3.5 h-3.5 text-slate-600 transition ${smeTab === 'operations' ? 'rotate-90 text-emerald-400' : ''}`} />
                  </button>
                ) : (
                  <div className="px-3 py-2 border border-dashed border-slate-800/40 rounded-lg text-[10px] text-slate-500 font-mono mt-2">
                    🔒 Settings section locked under Viewer limits. Select Owner role in Operations tab to disclose.
                  </div>
                )}
              </nav>

              <div className="border-t border-slate-800 mt-4 pt-3 px-3">
                <span className="text-[9px] font-mono text-slate-500 uppercase block">Active Context API</span>
                <p className="text-[10px] text-slate-300 font-mono mt-0.5">Gemini-2.5 Flash / Dec(15,2)</p>
              </div>
            </aside>

            {/* SME Panel Body content */}
            <div className="flex-1 w-full space-y-6">
              {smeTab === 'command' && (
                <CommandCenter 
                  currentRole={currentRole} 
                  addCredentialsLog={addCredentialsLog} 
                  vcLogs={vcLogs} 
                />
              )}
              {smeTab === 'receivables' && (
                <Receivables />
              )}
              {smeTab === 'payables' && (
                <Payables />
              )}
              {smeTab === 'intelligence' && (
                <IntelligenceReporting />
              )}
              {smeTab === 'operations' && (
                <OperationsAdmin 
                  currentRole={currentRole} 
                  setCurrentRole={setCurrentRole} 
                />
              )}
            </div>
          </div>
        )}

        {/* PARADIGM B: Architect blueprinted microservice visualization console */}
        {mode === 'architect' && (
          <div className="space-y-6 flex flex-col">
            
            {/* Original Technical console Header */}
            <div className="flex bg-slate-900 border border-slate-800 p-1.5 rounded-lg overflow-x-auto max-w-full">
              <button
                onClick={() => setActiveTab('blueprints')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] font-bold transition shrink-0 ${activeTab === 'blueprints' ? 'bg-slate-950 text-emerald-400 shadow-md border border-slate-850' : 'text-slate-400 hover:text-slate-200'}`}
              >
                <Compass className="w-3.5 h-3.5 text-emerald-500" />
                <span>Microservices Models</span>
              </button>
              <button
                onClick={() => setActiveTab('agent-sim')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] font-bold transition shrink-0 ${activeTab === 'agent-sim' ? 'bg-slate-950 text-emerald-400 shadow-md border border-slate-850' : 'text-slate-400 hover:text-slate-200'}`}
              >
                <Bot className="w-3.5 h-3.5 text-emerald-500" />
                <span>Agent Simulator Console</span>
              </button>
              <button
                onClick={() => setActiveTab('patterns')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] font-bold transition shrink-0 ${activeTab === 'patterns' ? 'bg-slate-950 text-emerald-400 shadow-md border border-slate-850' : 'text-slate-400 hover:text-slate-200'}`}
              >
                <GitCommit className="w-3.5 h-3.5 text-emerald-500" />
                <span>Design Patterns Spec</span>
              </button>
              <button
                onClick={() => setActiveTab('schemas')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] font-bold transition shrink-0 ${activeTab === 'schemas' ? 'bg-slate-950 text-emerald-400 shadow-md border border-slate-850' : 'text-slate-400 hover:text-slate-200'}`}
              >
                <Database className="w-3.5 h-3.5 text-emerald-500" />
                <span>Tech DB Schemas</span>
              </button>
              <button
                onClick={() => setActiveTab('sandbox')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] font-bold transition shrink-0 ${activeTab === 'sandbox' ? 'bg-slate-950 text-emerald-400 shadow-md border border-slate-850' : 'text-slate-400 hover:text-slate-200'}`}
              >
                <Layout className="w-3.5 h-3.5 text-emerald-500" />
                <span>Interactive Sandbox</span>
              </button>
            </div>

            {activeTab === 'blueprints' && (
              <div className="space-y-6" id="blueprints-workflow-view">
                
                {/* Diagram selector grid header */}
                <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-lg" id="diagram-button-bar">
                  <div className="flex items-center gap-2 mb-3">
                    <Map className="w-4 h-4 text-emerald-500" />
                    <span className="text-xs font-mono font-bold text-slate-300 uppercase tracking-widest">Select FinGuard Microservice Model</span>
                  </div>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                    {diagramsList.map((diag) => {
                      const isActive = selectedDiagram.id === diag.id;
                      return (
                        <button
                          key={diag.id}
                          onClick={() => setSelectedDiagram(diag)}
                          className={`px-3 py-2 rounded-lg text-left transition-all duration-150 flex flex-col justify-between h-20 ${isActive ? 'bg-emerald-950/70 border-emerald-500/80 text-emerald-400 ring-1 ring-emerald-500/20' : 'bg-slate-950 border-slate-850 text-slate-300 hover:border-slate-750 hover:bg-slate-900'} border`}
                          id={`btn-select-${diag.id}`}
                        >
                          <span className="text-[11px] font-extrabold font-sans truncate tracking-tight">{diag.title}</span>
                          <span className="text-[8.5px] font-mono uppercase tracking-wider text-slate-500 mt-1 block">
                            {diag.nodes.length} Elements · {diag.edges.length} Tracks
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Core SVG Viewer + Details Inspector */}
                <DiagramViewer diagram={selectedDiagram} />

                {/* Copyable code tab Section */}
                <MermaidExporter activeId={selectedDiagram.id} />

              </div>
            )}

            {activeTab === 'agent-sim' && (
              <div id="simulator-workflow-view" className="space-y-6">
                <AgentSimulator />
              </div>
            )}

            {activeTab === 'patterns' && (
              <div id="patterns-workflow-view" className="space-y-6">
                <DesignPatterns />
              </div>
            )}

            {activeTab === 'schemas' && (
              <div id="schemas-workflow-view" className="space-y-6">
                <SystemReference />
              </div>
            )}

            {activeTab === 'sandbox' && (
              <div id="sandbox-workflow-view" className="space-y-6">
                <DiagramBuilder />
              </div>
            )}
          </div>
        )}

        {/* 3. Invariants & Architecture Compliance Panel */}
        <section className="mt-8 border-t border-slate-900 pt-8 pb-4" id="quality-assurance-bar">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            <div className="bg-slate-900/40 border border-slate-900 p-4.5 rounded-xl space-y-2.5" id="invariant-money">
              <div className="flex items-center gap-2">
                <div className="p-1 px-1.5 bg-emerald-950 border border-emerald-900 rounded text-emerald-400 font-mono text-xs font-black">
                  Decimal
                </div>
                <h4 className="text-xs font-bold font-mono text-slate-200">Precise Financial Math</h4>
              </div>
              <p className="text-[11.5px] text-slate-400 leading-relaxed font-sans mt-1">
                IEEE-754 floating-point numbers induce rounding drifts in financial transactions. FinGuard mandates a minimum of <strong className="text-slate-300 font-medium">PostgreSQL Decimal(15, 2)</strong> columns and uses strict python <strong className="font-mono text-emerald-400">decimal.Decimal</strong> in double-entry books.
              </p>
            </div>

            <div className="bg-slate-900/40 border border-slate-900 p-4.5 rounded-xl space-y-2.5" id="invariant-idem">
              <div className="flex items-center gap-2">
                <div className="p-1 px-1.5 bg-sky-950 border border-sky-900 rounded text-sky-450 font-mono text-xs font-black">
                  Idempotent
                </div>
                <h4 className="text-xs font-bold font-mono text-slate-200">M-Pesa Webhook Idempotency</h4>
              </div>
              <p className="text-[11.5px] text-slate-400 leading-relaxed font-sans mt-1">
                Network connection dropouts cause Telecomm nodes to repeat success webhook callbacks. FinGuard implements append-only ledger entries with a strict <strong className="text-slate-300 font-medium">UNIQUE constraint</strong> on <code className="text-sky-450 font-mono text-[10px]">mpesa_transactions.trans_id</code>, dropping duplicates.
              </p>
            </div>

            <div className="bg-slate-900/40 border border-slate-900 p-4.5 rounded-xl space-y-2.5" id="invariant-limits">
              <div className="flex items-center gap-2">
                <div className="p-1 px-1.5 bg-indigo-950 border border-indigo-900 rounded text-indigo-400 font-mono text-xs font-black">
                  Limits
                </div>
                <h4 className="text-xs font-bold font-mono text-slate-200">Security Gateways Lockdown</h4>
              </div>
              <p className="text-[11.5px] text-slate-400 leading-relaxed font-sans mt-1">
                To prevent brute-forcing and bot activity, FastAPI routers throttle calling clients to a maximum of **5 authentication requests per minute** per IP address, locking accounts for 30 minutes after 5 continuous failures.
              </p>
            </div>

          </div>
        </section>

      </main>

      {/* 4. Global Footer Section */}
      <footer className="bg-slate-950 border-t border-slate-900/80 py-4.5 text-center shrink-0" id="global-system-footer">
        <p className="text-[11px] font-mono text-slate-500">
          FinGuard System Architect & Intelligence Workspace © 2026 · Compiled for FinGuard Multi-Agent Operations.
        </p>
      </footer>
    </div>
  );
}
