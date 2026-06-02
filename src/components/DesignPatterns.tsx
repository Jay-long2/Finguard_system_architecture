/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { 
  GitCommit, 
  Layers, 
  Database, 
  Cpu, 
  ShieldCheck, 
  HelpCircle, 
  Activity, 
  Share2, 
  CheckCircle, 
  ArrowRight,
  RefreshCw
} from 'lucide-react';

interface PatternStep {
  title: string;
  source: string;
  target: string;
  desc: string;
}

interface PatternData {
  id: string;
  name: string;
  impact: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  rationale: string;
  codeSnippet: string;
  steps: PatternStep[];
}

export default function DesignPatterns() {
  const [selectedPatternId, setSelectedPatternId] = useState<string>('outbox');
  const [currentStepIdx, setCurrentStepIdx] = useState<number>(0);

  const patterns: Record<string, PatternData> = {
    outbox: {
      id: 'outbox',
      name: '1. Transactional Outbox Pattern',
      impact: 'CRITICAL',
      rationale: 'Solves the dual-write problem: writes to PostgreSQL double-entry ledger and projections to NoSQL MongoDB are kept atomic, avoiding desynchronized states.',
      codeSnippet: `async def log_expense_and_event(session, expense_payload):\n    # Core atomic PostgreSQL transaction\n    async with session.begin():\n        session.add(Expense(**expense_payload))\n        session.add(OutboxEvent(\n            event_id=uuid.uuid4(),\n            aggregate_type="expenses",\n            event_type="expenses.created",\n            payload=expense_payload,\n            status="PENDING"\n        ))`,
      steps: [
        { title: 'Atomic Write', source: 'FastAPI Server', target: 'PostgreSQL DB', desc: 'Saves the spend record and inserts a PENDING outbox row in a single SQL TRANSACTION.' },
        { title: 'Heuristic Poll', source: 'Outbox Worker', target: 'PostgreSQL DB', desc: 'Background thread queries PENDING rows using "SELECT FOR UPDATE SKIP LOCKED" to grab lock slots.' },
        { title: 'Project State', source: 'Outbox Worker', target: 'MongoDB Cache', desc: 'Synchronizes the normalized spend structures to MongoDB matching exp collection.' },
        { title: 'Broker Publish', source: 'Outbox Worker', target: 'RabbitMQ Exchange', desc: 'Dispatches expenses.created AMQP message to queue to trigger background analysis agents.' },
        { title: 'Flag Complete', source: 'Outbox Worker', target: 'PostgreSQL DB', desc: 'Updates that outbox event log row status to "PROCESSED" to stop further retry ticks.' }
      ]
    },
    hub_first: {
      id: 'hub_first',
      name: '2. Hub-First Read-Through Retrieval',
      impact: 'HIGH',
      rationale: 'Saves GPU compute costs. The system chatbot reads cached AI intelligence reports from MongoDB hub first; a live LangGraph query triggers ONLY when records decay past TTLs.',
      codeSnippet: `async def check_hub_and_retrieve(agent_id, query):\n    artifact = await mongo.intelligence_hub.find_one({"agent_id": agent_id})\n    if artifact and not is_expired(artifact):\n        return artifact["compiled_value"]\n    # Else, execute heavy live agent run\n    state = await run_langgraph_node(agent_id, query)\n    return state[agent_id]`,
      steps: [
        { title: 'Chat Prompt Ingest', source: 'User UI', target: 'FastAPI Gateway', desc: 'Merchants click custom analysis requests on dashboards.' },
        { title: 'Check Hub Cache', source: 'FastAPI Gateway', target: 'MongoDB Hub', desc: 'Queries intelligence_hub collections matching agent static IDs.' },
        { title: 'Serve Cached', source: 'MongoDB Hub', target: 'User UI', desc: 'If artifact lives and timestamps are inside TTL bounds (e.g. 30 mins), returns cached metrics instantly.' },
        { title: 'Live Fallback', source: 'FastAPI Gateway', target: 'LangGraph Agents', desc: 'If missing or decayed past TTL, executes respective agent computation dynamically.' }
      ]
    },
    pgvector_rag: {
      id: 'pgvector_rag',
      name: '3. pgvector Regulatory RAG Grounding',
      impact: 'CRITICAL',
      rationale: 'Eliminates AI tax compliance hallucinations. Agent F encodes audited items and performs rapid cosine similarity vectors queries against official KRA taxation briefs saved in PostgreSQL.',
      codeSnippet: `SELECT document_title, content, \n       (vector_embeddings <=> :query_vector) AS distance\nFROM finguard.knowledge_base\nORDER BY distance ASC LIMIT 3;`,
      steps: [
        { title: 'Aggregate Ledger', source: 'Agent F Node', target: 'PostgreSQL DB', desc: 'Queries active business tax items totals (VAT collected accounts, expenditures).' },
        { title: 'Generate Embedding', source: 'Agent F Node', target: 'Gemini Embed API', desc: 'Encodes the compliance audit inquiry context to a 768-dimension floating vector.' },
        { title: 'Similarity Search', source: 'Agent F Node', target: 'PostgreSQL DB', desc: 'Runs vector distance query on finguard.knowledge_base to find official directives.' },
        { title: 'Ground & Report', source: 'Agent F Node', target: 'MongoDB Hub', desc: 'Assembles calculated values and grounds findings on referenced paragraphs, generating compliant summary logs.' }
      ]
    },
    verifiable_credentials: {
      id: 'verifiable_credentials',
      name: '4. Verifiable Credentials for AI Audit Trail',
      impact: 'HIGH',
      rationale: 'Establishes cryptographic, SOC-2 compliant proof of operational actions. Before Agent E commits state transitions alerts, it issues and signs a VC containing agent identities and approval stamps.',
      codeSnippet: `def issue_agent_vc(agent_id, operation, state_data):\n    vc_payload = {\n        "iss": "finguard:auth:gateway",\n        "sub": f"finguard:agent:{agent_id}",\n        "op": operation,\n        "data_hash": hashlib.sha256(json.dumps(state_data).encode()).hexdigest(),\n        "iat": datetime.utcnow().isoformat()\n    }\n    return jwt.encode(vc_payload, settings.JWT_SECRET_KEY, algorithm="HS256")`,
      steps: [
        { title: 'Anomaly Trigger', source: 'Agent E Watchdog', target: 'FastAPI Controller', desc: 'Identifies budget overrun or spending category spike alerts.' },
        { title: 'Compile Claim', source: 'FastAPI Controller', target: 'VC Issuer Engine', desc: 'Assembles metadata (agent ID, operation hash, timestamp, actor approvals).' },
        { title: 'Sign VC Token', source: 'VC Issuer Engine', target: 'VC Issuer Engine', desc: 'Signs JWT token using platform JWT secret key.' },
        { title: 'Write Audit log', source: 'VC Issuer Engine', target: 'MongoDB trust_log', desc: 'Saves the issued VC to MongoDB security audit schemas before committing final budget alert.' }
      ]
    }
  };

  const selectedPattern = patterns[selectedPatternId];

  const handleNextStep = () => {
    setCurrentStepIdx((p) => (p + 1) % selectedPattern.steps.length);
  };

  const handlePrevStep = () => {
    setCurrentStepIdx((p) => (p - 1 + selectedPattern.steps.length) % selectedPattern.steps.length);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl" id="design-patterns-main">
      <div className="bg-slate-950 px-4 py-3 flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-mono font-bold text-slate-200">Inter-Service Core Design Patterns</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-800">
        
        {/* Pattern List Column 1 */}
        <div className="p-4 bg-slate-950/40 col-span-1 space-y-2">
          <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest block mb-2">Select Architecture Pattern</span>
          {Object.values(patterns).map(p => (
            <button
              key={p.id}
              onClick={() => {
                setSelectedPatternId(p.id);
                setCurrentStepIdx(0);
              }}
              className={`w-full p-2.5 rounded-lg text-left border flex flex-col justify-between transition ${
                selectedPatternId === p.id 
                  ? 'bg-emerald-950/30 border-emerald-500/50 text-emerald-400' 
                  : 'bg-slate-950/50 border-slate-850 hover:bg-slate-900 text-slate-300'
              }`}
            >
              <span className="text-xs font-bold leading-snug">{p.name}</span>
              <div className="flex justify-between items-center mt-2 w-full">
                <span className={`text-[8.5px] font-mono font-bold px-1.5 py-0.5 rounded ${
                  p.impact === 'CRITICAL' ? 'bg-rose-950 text-rose-400' : 'bg-amber-950 text-amber-500'
                }`}>
                  IMPACT: {p.impact}
                </span>
                <span className="text-[9.5px] font-mono text-slate-500 font-normal">
                  {p.steps.length} Phases
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* Details & Interactive Flow Columns 2-4 */}
        <div className="p-6 col-span-3 space-y-6">
          
          {/* Pattern description banner */}
          <div className="p-4 bg-slate-950/80 border border-slate-850 rounded-xl space-y-2">
            <h4 className="text-sm font-extrabold text-white">{selectedPattern.name}</h4>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">{selectedPattern.rationale}</p>
          </div>

          {/* Dynamic Interactive Flow Map */}
          <div className="space-y-4">
            <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest block">Data Traversal Sequence Flow Simulator</span>
            
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-5 bg-slate-950/40 border border-slate-850 rounded-xl relative overflow-hidden min-h-[140px]">
              
              <div className="absolute inset-0 bg-grid-pattern opacity-10" />

              <div className="flex items-center gap-1.5 absolute top-3 left-4 text-[9.5px] font-mono text-slate-500 bg-slate-950 px-2.5 py-1 rounded border border-slate-900">
                <Activity className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
                <span>Phase {currentStepIdx + 1} of {selectedPattern.steps.length}: <strong className="text-slate-300">{selectedPattern.steps[currentStepIdx].title}</strong></span>
              </div>

              {/* Step Flow Card Source */}
              <div className="w-full md:w-1/3 bg-slate-900 border border-slate-805 p-3 rounded-lg text-center shadow-md relative z-15 min-h-[75px] flex flex-col justify-center">
                <span className="text-[9px] font-mono text-slate-500 uppercase uppercase">Source Node</span>
                <p className="text-xs font-extrabold text-slate-100 mt-1 font-sans truncate">{selectedPattern.steps[currentStepIdx].source}</p>
              </div>

              {/* Divider Transition Arrow */}
              <div className="flex flex-col items-center shrink-0 w-20">
                <ArrowRight className="w-5 h-5 text-emerald-400 animate-pulse" />
                <span className="text-[8px] font-mono text-emerald-500 mt-1 uppercase font-bold tracking-wider animate-pulse">TRAVERSAL</span>
              </div>

              {/* Step Flow Card Target */}
              <div className="w-full md:w-1/3 bg-indigo-950/10 border border-indigo-900/50 p-3 rounded-lg text-center shadow-md relative z-15 min-h-[75px] flex flex-col justify-center">
                <span className="text-[9px] font-mono text-indigo-400 uppercase font-bold">Target Node/Cache</span>
                <p className="text-xs font-extrabold text-slate-100 mt-1 font-sans truncate">{selectedPattern.steps[currentStepIdx].target}</p>
              </div>

              <div className="md:w-1/4 flex gap-1.5 justify-end w-full shrink-0">
                <button onClick={handlePrevStep} className="p-2 bg-slate-950 border border-slate-800 rounded-lg text-xs font-bold hover:bg-slate-900 text-slate-400 transition">
                  Prev
                </button>
                <button onClick={handleNextStep} className="p-2 bg-emerald-950 border border-emerald-900 text-emerald-400 rounded-lg text-xs font-bold hover:bg-slate-900 transition">
                  Next Step
                </button>
              </div>

            </div>

            <div className="p-3.5 bg-slate-950/70 border border-slate-900 rounded-lg flex gap-2">
              <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
              <div>
                <h5 className="text-[11.5px] font-bold text-slate-200">Execution Action Description:</h5>
                <p className="text-[11.5px] text-slate-400 mt-1 leading-relaxed font-sans">{selectedPattern.steps[currentStepIdx].desc}</p>
              </div>
            </div>
          </div>

          {/* Reference code implementation block */}
          <div className="space-y-2">
            <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest block">Reference Backend Implementation Code</span>
            <div className="bg-slate-950 border border-slate-850 rounded-xl p-4 overflow-hidden">
              <pre className="text-[10.5px] font-mono text-indigo-300 leading-normal overflow-x-auto select-all max-h-[140px] scrollbar-thin scrollbar-thumb-slate-800 whitespace-pre">
                <code>{selectedPattern.codeSnippet}</code>
              </pre>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
