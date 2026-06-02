/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Cpu, 
  Terminal, 
  Clock, 
  Database, 
  Search, 
  Server, 
  AlertTriangle, 
  ShieldCheck, 
  CheckCircle, 
  Activity, 
  ArrowRight, 
  Lock, 
  Code, 
  GitCommit, 
  Network, 
  Bot, 
  Layers, 
  User, 
  AlertCircle 
} from 'lucide-react';

interface AgentConfig {
  id: string;
  name: string;
  trigger: string;
  inputSchema: string;
  outputSchema: string;
  algorithm: string;
  dbAccess: string;
  ttl: string;
  confidence: number;
  description: string;
  sampleInput: Record<string, any>;
  sampleOutput: (input: any) => Record<string, any>;
}

export default function AgentSimulator() {
  const [selectedAgentId, setSelectedAgentId] = useState<string>('E');
  const [simulationState, setSimulationState] = useState<'idle' | 'triggering' | 'database' | 'llm' | 'output' | 'complete'>('idle');
  const [logMessages, setLogMessages] = useState<string[]>([]);
  const [simulatedInput, setSimulatedInput] = useState<string>('');
  const [simulatedOutput, setSimulatedOutput] = useState<any>(null);
  const [errorMessages, setErrorMessages] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'agent-inspect' | 'langgraph-run'>('agent-inspect');
  const logContainerRef = useRef<HTMLDivElement>(null);

  // Define 10 Agents Configurations with realistic simulation flows
  const agents: Record<string, AgentConfig> = {
    A: {
      id: 'A',
      name: 'Agent A — Invoice Generator',
      trigger: 'User request (intent: INTENT_GENERATE_INVOICE)',
      inputSchema: 'user_input (Prompt string containing items, customer name, price, and due date)',
      outputSchema: 'InvoiceData (customerName, lineItems: Array, subtotal, taxTotal, totalAmount, dueDate)',
      algorithm: 'Gemini 2.5 Structured Schema Extraction via JSON schema constraints',
      dbAccess: 'None (Pure conceptual parser)',
      ttl: '1 hour Cached Hub Lifetime',
      confidence: 1.0,
      description: 'Parses free-text prompts to draft invoices. Enforces strict currency formats and calculates line costs before submitting to DB.',
      sampleInput: { prompt: "Draft an invoice of KES 18,200 for AirKenya Ltd due on June 15 for charter handling cargo and fueling fees." },
      sampleOutput: (inp) => ({
        invoice_number: `INV-2026-${Math.floor(Math.random() * 9000 + 1000)}`,
        customer_name: "AirKenya Ltd",
        line_items: [
          { description: "Charter handling cargo fees", quantity: 1, unit_price: 15200.00, total: 15200.00 },
          { description: "Fueling administrative fees", quantity: 1, unit_price: 3000.00, total: 3000.00 }
        ],
        subtotal: 18200.00,
        tax_rate: 0.16,
        tax_total: 2912.00,
        total_amount: 21112.00,
        due_date: "2026-06-15",
        currency: "KES"
      })
    },
    B: {
      id: 'B',
      name: 'Agent B — Receipt Scanner',
      trigger: 'User image upload (intent: INTENT_SCAN_RECEIPT)',
      inputSchema: 'raw_upload_bytes (Base64 file stream of receipt image)',
      outputSchema: 'TransactionEntry (merchantName, amount, category, paymentMethod, confidenceScore)',
      algorithm: 'EasyOCR Spatial Clustering + Gemini Vision Pro vision classification mapping',
      dbAccess: 'None (Direct read from vision buffer)',
      ttl: '30 minutes (Volatile receipt storage decay)',
      confidence: 0.90,
      description: 'Extracts spatial texts from invoices/receipts, clusters adjacent lines, and maps items to generic budget categories.',
      sampleInput: { filename: "receipt_gas_station.jpg", bytesSize: "1.4 MB" },
      sampleOutput: (inp) => ({
        merchant_name: "TotalEnergies Westlands",
        amount: 4500.00,
        category: "logistics_and_fuel",
        payment_method: "MPESA",
        ocr_confidence: 0.94,
        raw_text_matches: ["TOTAL KES 4,500", "MPESA TX: TDG82H9DK", "2026-06-02"],
        flagged_duplicate: false
      })
    },
    C: {
      id: 'C',
      name: 'Agent C — Reconciliation Engine',
      trigger: 'M-Pesa Callback webhook (intent: INTENT_RECONCILE_PAYMENT)',
      inputSchema: 'MpesaWebhookPayload (trans_id, amount, phone, bill_ref)',
      outputSchema: 'ReconciliationResult (invoiceId, matchMethod, confidenceScore, autoPostedLedger)',
      algorithm: 'Cascading matches: Exact transaction reference -> rapidfuzz similarity -> LLM lookup fallback',
      dbAccess: 'PostgreSQL read/write sync transaction session',
      ttl: '15 minutes (Transactional rapid invalidate)',
      confidence: 1.0,
      description: 'Resolves incoming payments to open invoices. Implements exact unique indexes, falling back to rapidfuzz string heuristics.',
      sampleInput: { trans_id: "QE928JK2S", amount: 21112.00, phone: "254712345678", bill_ref: "INV 2026 8201" },
      sampleOutput: (inp) => ({
        mpesa_code: "QE928JK2S",
        reconciled: true,
        matched_invoice_id: 10452,
        invoice_number: "INV-2026-8201",
        customer_id: 382,
        matching_method: "FUZZY_BILL_REF_SIMILARITY",
        rapidfuzz_score: 95.8,
        ledger_debit_account: "CASH_MPESA_VAULT",
        ledger_credit_account: "ACCOUNTS_RECEIVABLE",
        posted_at: "2026-06-02T08:15:30Z"
      })
    },
    D: {
      id: 'D',
      name: 'Agent D — Financial Analyst',
      trigger: 'User metrics inquiry (intent: INTENT_FINANCIAL_QUERY)',
      inputSchema: 'ledger_snapshot, recent_transactions, user_input (Inquiry text prompt)',
      outputSchema: 'SQLQueryContext (compiledSQLQuery, resultsArray, descriptiveSummaryMarkdown)',
      algorithm: 'Gemini drafting SQL -> Safe Read-Only Dialect Execution against Postgres Schema -> Natural Language Explanation',
      dbAccess: 'Read-only access to PostgreSQL Schema tables (finguard schema namespace)',
      ttl: '1 hour Server Artifact Cache',
      confidence: 0.90,
      description: 'Generates robust raw Postgres SQL statements dynamically corresponding to speech queries, queries the DB, and explains trends.',
      sampleInput: { query: "What are our total fuel expenditures this quarter compared to last quarter?" },
      sampleOutput: (inp) => ({
        generated_sql: "SELECT SUM(amount) as total, date_trunc('quarter', created_at) as q FROM finguard.expenses WHERE category = 'logistics_and_fuel' GROUP BY q ORDER BY q DESC LIMIT 2;",
        query_results: [
          { q: "2026-04-01T00:00:00Z", total: 48500.00 },
          { q: "2026-01-01T00:00:00Z", total: 32000.00 }
        ],
        narrative_explanation: "Your logistics and fuel expenditures rose by **KES 16,500 (51.5%)** this quarter. This increase is primarily attributed to 4 scanned supplier shell receipts from Shell Westlands registered in May.",
        has_anomaly_detected: false
      })
    },
    E: {
      id: 'E',
      name: 'Agent E — Budget Watchdog',
      trigger: 'RabbitMQ event: expenses.created Webhook callbacks, Receipt update, or Reconciliation sync',
      inputSchema: 'ledger_snapshot, recent_expenses (HMM parameters array)',
      outputSchema: 'AgentEOutput (currentHMMState, transitionProbability, projectedRunwayDays, adviceString)',
      algorithm: 'Hidden Markov Model transition state matrix calculations (HEALTHY -> STABLE -> CRITICAL)',
      dbAccess: 'Module-level Cached Sync Engine PostgreSQL pool',
      ttl: '30 minutes HMM model decay',
      confidence: 0.95,
      description: 'Consumes expenses.created events. Tracks historical burn curves and runs Hidden Markov Model to evaluate transition parameters.',
      sampleInput: { category: "logistics_and_fuel", amount: 4500.00, currentBAlances: "KES 540,200", historicalAvgBurn: "KES 15,400 daily" },
      sampleOutput: (inp) => ({
        hmm_state: "STABLE",
        transition_probability: 0.842,
        historical_state_sequence: ["HEALTHY", "HEALTHY", "STABLE"],
        burn_rate: "KES 16,120 daily (+4.6% drift)",
        projected_runway_days: 33,
        suggested_reallocation: "Utilities caps exceed threshold. Reallocate KES 15,000 from marketing savings pool to logistics safety reserves.",
        issued_verifiable_credential_id: "vc:finguard:watchdog:seq-9082",
        alert_dispatched: true
      })
    },
    F: {
      id: 'F',
      name: 'Agent F — Tax Auditor',
      trigger: 'SME user audit triggers (intent: INTENT_AUDIT_REQUEST)',
      inputSchema: 'tax_regime, auditWindowStart, auditWindowEnd, ledger_snapshot',
      outputSchema: 'AgentFOutput (taxRateUsed, complianceIssuesArray, KRA_references_list, estimatedLiability)',
      algorithm: 'Deterministic VAT/Income arithmetic + pgvector keyword semantics search on KRA laws',
      dbAccess: 'Read relations from finguard.knowledge_base (768-dim embeddings matches)',
      ttl: '1 day audit reports static lock',
      confidence: 1.0,
      description: 'Audits ledger entries for KRA income taxes. Looks up relevant regulatory texts in the pgvector KB to check compliance.',
      sampleInput: { audit_window: "2026-01-01 to 2026-06-01", tax_regime: "SME Corporate Tax" },
      sampleOutput: (inp) => ({
        effective_tax_rate: "29.2%",
        estimated_vat_collected: 821900.00,
        estimated_withholding_liability: 45200.00,
        compliance_issues: [
          { severity: "MEDIUM", description: "3 expenses logged under 'miscellaneous' without verified VAT supplier PINs (Agent B scanned receipts)." }
        ],
        kra_regulatory_grounding: [
          "KRA Income Tax Act Sec 15 (Claimable expenses documentation validation)",
          "VAT Act 2013 on electronic invoice mapping verification"
        ]
      })
    },
    G: {
      id: 'G',
      name: 'Agent G — Credit Strategist',
      trigger: 'Report generation requests (intent: INTENT_REPORT_GENERATION)',
      inputSchema: 'ledger_snapshot, projected_runway, raw_ledger_data',
      outputSchema: 'AgentGOutput (bankabilityScore, riskTier, financialStatements, lendingRecommendations)',
      algorithm: 'Credit scoring heuristic algorithms (ratios of liquidity, cash flows, debt capacity) + NLG reporting',
      dbAccess: 'None (Reads compiled context summaries)',
      ttl: '1 day credit reports lock',
      confidence: 1.0,
      description: 'Scores the SMEs business bankability. Creates financial forecasts, identifies risk tiers, and drafts strategy advice.',
      sampleInput: { totalAssets: "KES 11,200,000", totalLiabilities: "KES 3,400,000", past12MonthsRevenue: "KES 24,000,000" },
      sampleOutput: (inp) => ({
        bankability_score: 78,
        risk_tier: "LOW",
        liquidity_ratio: 3.29,
        actionable_credit_advice: "SME displays strong organic debt coverage ratio. Standard credit worthiness is active; suitable for KES 5,000,000 working capital lines.",
        balance_sheet_narrative: "EBITDA has expanded by 11% year-on-year. M-Pesa vault velocity indicates stable monthly collections."
      })
    },
    H: {
      id: 'H',
      name: 'Agent H — Fraud Sentinel',
      trigger: 'All transaction events (intent: INTENT_FRAUD_DETECTION)',
      inputSchema: 'transaction_payload, historical_expenses, ocr_results',
      outputSchema: 'AgentHOutput (isPotentiallyMalicious, anomalyScore, flagsDetectedArray)',
      algorithm: 'scikit-learn Isolation Forest model execution + duplicate hashes comparisons',
      dbAccess: 'PostgreSQL historical query connections',
      ttl: '5 minutes (Critical threat signals decay fastest)',
      confidence: 0.90,
      description: 'Monitors transactions. Analyzes for anomalies (unusual hours, off-category spikes, duplicate gas invoice hashes) using scikit-learn.',
      sampleInput: { expense_ref: "EXP-9801", category: "office_supplies", amount: 245000.00, initiator: "Accountant" },
      sampleOutput: (inp) => ({
        is_potentially_malicious: true,
        anomaly_score: 0.887,
        malicious_indicators: [
          "Amount KES 245,000 exceeds standard office supplies category caps median (KES 12,000) by over 20x.",
          "Scanned invoice signature matches previous transaction EXP-9041 (Potential receipt double-reimbursement replay attack)."
        ],
        suggested_action: "LOCK_TRANSACTION_FOR_OWNER_APPROVAL",
        model_name: "IsolationForest-v1.5.2"
      })
    },
    I: {
      id: 'I',
      name: 'Agent I — Dunning Profiler',
      trigger: 'Scheduler cron checklist checks (intent: INTENT_DUNNING_PROFILE)',
      inputSchema: 'customer_profile, invoice_history, days_overdue',
      outputSchema: 'AgentIOutput (trustScore, dunningTone, messageDraftText, escalationLevel)',
      algorithm: 'Deterministic score weight matrices (payment delays, volumes) + template tone selector',
      dbAccess: 'None (Reads client snapshot objects)',
      ttl: '1 hour dunning profile static cache',
      confidence: 1.0,
      description: 'Evaluates overdue customers. Scores their payment history, registers escalation paths, and drafts tailored text messages.',
      sampleInput: { customer_name: "Tana Traders", invoice_total: "KES 120,500", days_overdue: 14, past_payment_delays: "Average 4.2 days overdue" },
      sampleOutput: (inp) => ({
        trust_rating: 64,
        suggested_escalation_level: 2,
        determined_tone: "FIRM",
        escalation_template: "Dear Tana Traders, Invoice INV-5020 (KES 120,500) is now 14 days overdue. Please remit via M-Pesa Paybill 289190 to avoid system-wide commercial trade delays.",
        automatic_queue_action: "READY_FOR_SMS_DISPATCH"
      })
    },
    J: {
      id: 'J',
      name: 'Agent J — Stockout Oracle',
      trigger: 'Aggregated stock reports scheduler (intent: INTENT_STOCKOUT_FORECAST)',
      inputSchema: 'stock_items, historicalSells, sales_matrix',
      outputSchema: 'AgentJOutput (itemName, stockoutProb_7d, stockoutProb_14d, advisedReorderAmount)',
      algorithm: 'First-order Markov chain demand/supply dynamic rate estimations',
      dbAccess: 'None',
      ttl: '1 hour forecasts lock',
      confidence: 1.0,
      description: 'Forecasts inventory exhaustion. Uses weekly sales velocity vectors to calculate stockout probabilities and suggests reorders.',
      sampleInput: { inventory_item: "Aviation Fuel Jet-A1", current_stock: "2,400 L", daily_depletion_velocity: "320 L daily" },
      sampleOutput: (inp) => ({
        item_name: "Aviation Fuel Jet-A1",
        current_level: "2,400 Litres",
        stockout_probability_7d: 0.882,
        stockout_probability_14d: 1.000,
        suggested_restock_litres: 8500,
        alert_indicator: "CRITICAL_LOW_STOCK_REORDER_NOW"
      })
    }
  };

  const selectedAgent = agents[selectedAgentId];

  // Triggers simulator phases with logs
  const startSimulation = () => {
    setSimulationState('triggering');
    setErrorMessages([]);
    setLogMessages([]);
    setSimulatedOutput(null);

    const logSteps = [
      { state: 'triggering', msg: `[TRIGGER] Ingesting event: ${selectedAgent.trigger}...`, delay: 600 },
      { state: 'triggering', msg: `[CORRELATION_ID] Stamped request UUID: x-req-${Math.floor(Math.random() * 900000 + 100000)}`, delay: 1100 },
      { state: 'database', msg: `[DB] Connecting session factory. Querying database references: ${selectedAgent.dbAccess}...`, delay: 1800 },
      ...(selectedAgent.id === 'D' ? [{ state: 'database', msg: `[DB_SQL] Running dry-run validation against PostgreSQL catalog tables...`, delay: 2400 }] : []),
      ...(selectedAgent.id === 'F' ? [{ state: 'database', msg: `[DB_VEC] Querying finguard.knowledge_base cosine distance vector metrics...`, delay: 2400 }] : []),
      { state: 'llm', msg: `[ALGORITHM] Invoking model Google ${selectedAgent.algorithm}...`, delay: 3000 },
      { state: 'llm', msg: `[MODEL_STREAM] Processing tokens, model context length validated...`, delay: 3500 },
      { state: 'output', msg: `[INTELLIGENCE_HUB] Committing finalized structured InsightArtifact to MongoDB intelligence_hub (TTL: ${selectedAgent.ttl})...`, delay: 4200 },
      ...(selectedAgent.id === 'E' ? [{ state: 'output', msg: `[SECURITY] Issued Verifiable Credential audit log in MongoDB trust_log for Agent E`, delay: 4600 }] : []),
      { state: 'complete', msg: `[COMPLETE] Write confirmed. Returning state dict to FastAPI Router Gateway.`, delay: 5200 }
    ];

    logSteps.forEach((step, idx) => {
      setTimeout(() => {
        setLogMessages(prev => [...prev, step.msg]);
        setSimulationState(step.state as any);
        if (step.state === 'complete') {
          setSimulatedOutput(selectedAgent.sampleOutput(selectedAgent.sampleInput));
        }
      }, step.delay);
    });
  };

  // Autoscroll the logs console
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logMessages]);

  // Dynamic state machine flow labels
  const stepsList = [
    { key: 'triggering', label: '1. Ingest Event', icon: <Terminal className="w-4 h-4" /> },
    { key: 'database', label: '2. DB Query', icon: <Database className="w-4 h-4" /> },
    { key: 'llm', label: '3. AI Processor', icon: <Cpu className="w-4 h-4" /> },
    { key: 'output', label: '4. Hub Commit', icon: <Layers className="w-4 h-4" /> },
  ];

  // Full LangGraph state variables
  const [lgIntent, setLgIntent] = useState<'INTENT_SCAN_RECEIPT' | 'INTENT_FINANCIAL_QUERY' | 'INTENT_AUDIT_REQUEST' | 'expenses.created'>('expenses.created');
  const [lgInputText, setLgInputText] = useState<string>('M-Pesa payment registered: KES 8,500 of logistics fees');
  const [lgLogs, setLgLogs] = useState<string[]>([]);
  const [lgStateDict, setLgStateDict] = useState<any>(null);
  const [lgRunning, setLgRunning] = useState<boolean>(false);

  // Triggers entire LangGraph lifecycle
  const runLangGraphSimulation = () => {
    setLgRunning(true);
    setLgLogs([]);
    setLgStateDict(null);

    const steps = [
      { msg: `[Orchestrator] Core initiated. user_input="${lgInputText}" | correlation_id=x-req-${Math.floor(Math.random() * 900000)}`, delay: 400 },
      { msg: `[Orchestrator] Current Intent: "${lgIntent}" (SKIPPED Gemini Classifier for programmatic intent)`, delay: 900 },
      { msg: `[Orchestrator] Context Pre-loader active. Loading historical SME indices ledger snapshot...`, delay: 1500 },
      { msg: `[Orchestrator] Routing event to Graph Nodes: conditional_routing("${lgIntent}")`, delay: 2100 },
      ...(lgIntent === 'expenses.created' 
        ? [
            { msg: `[Node: Agent E] Invoking HMM Budget Watchdog because queue finguard.agent_e.events received expenses.created.`, delay: 2800 },
            { msg: `[Node: Agent E] HMM sequence computes state=ALERT | transition_probability=0.892 | projected_runway_days=24`, delay: 3500 },
            { msg: `[Node: Agent E] Issue compliance Verifiable Credential audit hash...`, delay: 4000 }
          ]
        : lgIntent === 'INTENT_SCAN_RECEIPT'
        ? [
            { msg: `[Node: Agent B] Loading vision byte buffers. Triggering Vision OCR extraction OCR...`, delay: 2800 },
            { msg: `[Node: Agent B] EasyOCR clusters lines. Scanned raw elements: Carrefour, KES 12,400.`, delay: 3500 }
          ]
        : lgIntent === 'INTENT_AUDIT_REQUEST'
        ? [
            { msg: `[Node: Agent F] Auditing windows triggers. Matching pgvector embedding cosine distance rules...`, delay: 2800 },
            { msg: `[Node: Agent F] Grounding against 2 KRA (Kenya Revenue Authority) tax acts sections.`, delay: 3500 }
          ]
        : [
            { msg: `[Node: Agent D] Financial prompt parsed. Translating natural query to PostgreSQL dialect syntax...`, delay: 2800 },
            { msg: `[Node: Agent D] Executing read-only safe query against database indices. Returned 12 entries.`, delay: 3500 }
          ]
      ),
      { msg: `[Node: hub_writer] Writing finalized structured states schemas values into Mongo collection intelligence_hub...`, delay: 4600 },
      { msg: `[Orchestrator] State Graph completed cleanly. Marshalling output state dict object parameters.`, delay: 5200 }
    ];

    steps.forEach((step, idx) => {
      setTimeout(() => {
        setLgLogs(p => [...p, step.msg]);
        if (idx === steps.length - 1) {
          setLgRunning(false);
          // Set simulated LangGraph state dict output
          setLgStateDict({
            user_input: lgInputText,
            current_intent: lgIntent,
            correlation_id: `x-req-lg-${Math.floor(Math.random()*100000)}`,
            ledger_snapshot: { cash_balance_kes: 580210.00, overdue_count: 3 },
            error_messages: [],
            retry_count: 0,
            ...(lgIntent === 'expenses.created' ? {
              budget_watchdog_result: {
                hmm_state: "CRITICAL",
                transition_probability: 0.892,
                projected_runway_days: 24,
                suggested_reallocation: "Utilities caps exceed threshold. Reallocate KES 15,000 safety reserves."
              }
            } : lgIntent === 'INTENT_SCAN_RECEIPT' ? {
              transaction_payload: {
                merchant_name: "Carrefour Hub Gate",
                amount: 12400.00,
                category: "office_supplies",
                payment_method: "CASH_VAULT",
                ocr_confidence: 0.96
              }
            } : lgIntent === 'INTENT_AUDIT_REQUEST' ? {
              tax_auditor_result: {
                effective_tax_rate: "30.0%",
                compliance_issues: [{ severity: "HIGH", description: "Tax filing discrepancy warning on digital invoice stamps" }]
              }
            } : {
              sql_context: {
                generated_sql: "SELECT * FROM finguard.invoices LIMIT 5;",
                narrative_explanation: "Retrieved the 5 most recent drafted invoices from PostgreSQL double-entry stores."
              }
            })
          });
        }
      }, step.delay);
    });
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl flex flex-col min-h-[580px]" id="agent-simulator-main">
      
      {/* 1. Header Toolbar Tabs */}
      <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5 text-emerald-400" />
          <div>
            <h3 className="text-sm font-bold text-white font-sans">Multi-Agent State Machine Orchestrator</h3>
            <p className="text-[10px] text-slate-500 font-mono">10 Autonomous Nodes (A–J) Coordinated via LangGraph StateGraph</p>
          </div>
        </div>

        <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-800">
          <button
            onClick={() => setActiveTab('agent-inspect')}
            className={`px-3 py-1 text-xs font-semibold rounded-md transition ${activeTab === 'agent-inspect' ? 'bg-emerald-950 text-emerald-400 border border-emerald-900/50' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Agent Node Inspector
          </button>
          <button
            onClick={() => setActiveTab('langgraph-run')}
            className={`px-3 py-1 text-xs font-semibold rounded-md transition ${activeTab === 'langgraph-run' ? 'bg-emerald-950 text-emerald-400 border border-emerald-900/50' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Graph Loop Run
          </button>
        </div>
      </div>

      {activeTab === 'agent-inspect' ? (
        <div className="grid grid-cols-1 lg:grid-cols-4 flex-1 divide-y lg:divide-y-0 lg:divide-x divide-slate-800">
          
          {/* A. Agents Selector Grid Left (Col 1) */}
          <div className="p-4 space-y-3 bg-slate-950/40 col-span-1 max-h-[500px] lg:max-h-none overflow-y-auto scrollbar-thin">
            <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest block mb-2">Select Active Agent</span>
            <div className="space-y-1.5">
              {Object.values(agents).map(agent => (
                <button
                  key={agent.id}
                  onClick={() => {
                    setSelectedAgentId(agent.id);
                    setSimulationState('idle');
                    setLogMessages([]);
                    setSimulatedOutput(null);
                  }}
                  className={`w-full p-2.5 rounded-lg text-left border flex items-center justify-between transition ${
                    selectedAgentId === agent.id 
                      ? 'bg-emerald-950/40 border-emerald-500/60 text-emerald-400 shadow-md ring-1 ring-emerald-500/10' 
                      : 'bg-slate-950/60 border-slate-850 hover:bg-slate-900 text-slate-300'
                  }`}
                >
                  <div className="flex flex-col truncate pr-2">
                    <span className="text-[11px] font-bold truncate leading-tight">{agent.name}</span>
                    <span className="text-[8.5px] font-mono text-slate-500 italic mt-0.5 mt-0.5 block truncate">
                      Algorithm: {agent.algorithm.split(' ')[0]}
                    </span>
                  </div>
                  <span className="w-5 h-5 rounded-full bg-slate-900/80 border border-slate-800 flex items-center justify-center text-[10px] font-mono font-extrabold text-slate-400">
                    {agent.id}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* B. Inspector Details & Simulation Console Right (Col 2-4) */}
          <div className="col-span-3 p-6 flex flex-col space-y-6">
            
            {/* 1. Agent specs header cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-950/60 border border-slate-850 p-4 rounded-xl">
              <div className="md:col-span-2 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-emerald-950 border border-emerald-900 flex items-center justify-center text-xs font-bold font-mono text-emerald-400">
                    {selectedAgent.id}
                  </span>
                  <h4 className="text-sm font-extrabold text-white">{selectedAgent.name}</h4>
                </div>
                <p className="text-[11.5px] text-slate-450 leading-relaxed font-sans">{selectedAgent.description}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <span className="text-[9.5px] font-mono bg-slate-900 text-slate-400 border border-slate-800 px-2 py-0.5 rounded">
                    🚀 Trigger: <strong>{selectedAgent.trigger.split(' (')[0]}</strong>
                  </span>
                  <span className="text-[9.5px] font-mono bg-slate-900 text-slate-400 border border-slate-800 px-2 py-0.5 rounded">
                    📦 Key Model: <strong>Google Gemini 2.5 Flash</strong>
                  </span>
                </div>
              </div>

              <div className="space-y-2 border-t md:border-t-0 md:border-l border-slate-800 md:pl-4 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
                    <span>Target Verification</span>
                    <span className="text-emerald-400 font-bold">Passed</span>
                  </div>
                  <div className="flex justify-between items-center mt-1 text-[10px] font-mono text-slate-400">
                    <span>Hub Cache TTL</span>
                    <span className="text-slate-300 font-medium">{selectedAgent.ttl.split(' ')[0]} {selectedAgent.ttl.split(' ')[1]}</span>
                  </div>
                  <div className="flex justify-between items-center mt-1 text-[10px] font-mono text-slate-400">
                    <span>Confidence Limit</span>
                    <span className="text-indigo-400 font-bold">{Math.round(selectedAgent.confidence * 100)}%</span>
                  </div>
                </div>

                <div className="text-[9.2px] font-mono text-amber-500 bg-amber-950/20 border border-amber-900/40 p-2 rounded flex gap-1.5 items-start">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                  <span>Immutable DB operations locked at server controller route definitions.</span>
                </div>
              </div>
            </div>

            {/* 2. State Machine Pipeline Visualizer */}
            <div className="space-y-2.5">
              <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest block">Simulation Execution Stages</span>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {stepsList.map(step => {
                  let stepState: 'pending' | 'active' | 'success' = 'pending';
                  if (simulationState === step.key) stepState = 'active';
                  else if (
                    (simulationState === 'database' && step.key === 'triggering') ||
                    (simulationState === 'llm' && (step.key === 'triggering' || step.key === 'database')) ||
                    (simulationState === 'output' && (step.key !== 'output')) ||
                    (simulationState === 'complete')
                  ) {
                    stepState = 'success';
                  }

                  const activeColor = "border-emerald-500 bg-emerald-950/50 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.15)]";
                  const successColor = "border-emerald-700/60 bg-slate-900 text-slate-300";
                  const pendingColor = "border-slate-800 bg-slate-950 text-slate-600";

                  return (
                    <div
                      key={step.key}
                      className={`p-2.5 rounded-lg border flex items-center gap-2 transition duration-200 ${
                        stepState === 'active' ? activeColor : stepState === 'success' ? successColor : pendingColor
                      }`}
                    >
                      {stepState === 'success' ? (
                        <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                      ) : (
                        <div className="shrink-0">{step.icon}</div>
                      )}
                      <span className="text-xs font-semibold leading-tight">{step.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3. Terminal Logger console */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 min-h-[220px]">
              
              {/* Left Console logs */}
              <div className="bg-slate-950 rounded-xl border border-slate-850 p-4 flex flex-col justify-between h-[250px]" id="logs-container">
                <div className="flex items-center justify-between border-b border-slate-900 pb-2 mb-2 shrink-0">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-400">
                    <Terminal className="w-3.5 h-3.5 text-slate-500" />
                    <span>Ledger State Pipeline Logs</span>
                  </div>
                  {simulationState !== 'idle' && simulationState !== 'complete' && (
                    <Activity className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
                  )}
                </div>
                
                <div 
                  ref={logContainerRef}
                  className="flex-1 overflow-y-auto space-y-1.5 font-mono text-[10.5px] leading-snug scrollbar-thin text-slate-300 pr-2 select-all h-full"
                >
                  {logMessages.length === 0 ? (
                    <div className="text-slate-600 italic py-12 text-center h-full flex flex-col items-center justify-center">
                      <span>Click trigger button below to initiate state transition routines</span>
                    </div>
                  ) : (
                    logMessages.map((log, index) => {
                      let color = "text-slate-300";
                      if (log.includes("[TRIGGER]")) color = "text-sky-400";
                      else if (log.includes("[DB]")) color = "text-indigo-400";
                      else if (log.includes("[ALGORITHM]")) color = "text-teal-400";
                      else if (log.includes("[SECURITY]")) color = "text-amber-400";
                      else if (log.includes("[INTELLIGENCE_HUB]")) color = "text-emerald-400";
                      else if (log.includes("[COMPLETE]")) color = "text-emerald-400 font-bold";

                      return <div key={index} className={color}>{log}</div>;
                    })
                  )}
                </div>

                <div className="pt-2 shrink-0">
                  <button
                    onClick={startSimulation}
                    disabled={simulationState !== 'idle' && simulationState !== 'complete'}
                    className="w-full py-2 bg-emerald-700 hover:bg-emerald-600 disabled:opacity-40 active:bg-emerald-800 text-white font-semibold text-xs rounded-lg transition duration-150 shadow"
                    id="trigger-agent-simulation-btn"
                  >
                    Simulate Agent Node {selectedAgent.id} Lifecycle
                  </button>
                </div>
              </div>

              {/* Right Output Schema viewer */}
              <div className="bg-slate-950 rounded-xl border border-slate-850 p-4 flex flex-col justify-between h-[250px]" id="output-container">
                <div className="flex items-center gap-1.5 border-b border-slate-900 pb-2 mb-2 shrink-0 font-mono text-[10px] text-slate-400">
                  <Code className="w-3.5 h-3.5 text-slate-500" />
                  <span>InsightArtifact Read Schema (intelligence_hub)</span>
                </div>

                <div className="flex-1 overflow-y-auto scrollbar-thin max-h-[170px] pr-2">
                  <AnimatePresence mode="wait">
                    {simulatedOutput ? (
                      <motion.pre 
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="text-[10px] font-mono text-slate-300 select-all"
                      >
                        {JSON.stringify(simulatedOutput, null, 2)}
                      </motion.pre>
                    ) : (
                      <div className="text-slate-600 italic py-12 text-center h-full flex flex-col items-center justify-center font-mono text-[10.5px]">
                        <span>Waiting for complete results...</span>
                      </div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="text-[9.5px] font-mono text-slate-500 pt-2 border-t border-slate-920 select-none flex justify-between shrink-0">
                  <span>Document SyncAggregate: MongoDB</span>
                  <span>status: CONFIRMED</span>
                </div>
              </div>

            </div>

          </div>
        </div>
      ) : (
        /* LangGraph full orchestration run dashboard */
        <div className="p-6 space-y-6 flex-1 flex flex-col min-h-0">
          <div className="bg-slate-950/60 border border-slate-850 p-4 rounded-xl space-y-4">
            <h4 className="text-xs font-bold font-mono text-slate-200 border-b border-slate-900 pb-2">Configure Global System Event Triggers</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-[10px] font-mono font-bold text-slate-500 uppercase">1. Choose System Event / Flow Route</label>
                <select
                  value={lgIntent}
                  onChange={(e) => setLgIntent(e.target.value as any)}
                  className="w-full mt-1.5 px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-sans"
                >
                  <option value="expenses.created">expenses.created (RabbitMQ Trigger HMM Budget Watch)</option>
                  <option value="INTENT_SCAN_RECEIPT">INTENT_SCAN_RECEIPT (OCR Receipt Extraction)</option>
                  <option value="INTENT_FINANCIAL_QUERY">INTENT_FINANCIAL_QUERY (Analyst SQL Prompt Query)</option>
                  <option value="INTENT_AUDIT_REQUEST">INTENT_AUDIT_REQUEST (Tax Auditor compliance flow)</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="text-[10px] font-mono font-bold text-slate-500 uppercase">2. Input Signal Free-Text Content Payload</label>
                <input
                  type="text"
                  value={lgInputText}
                  onChange={(e) => setLgInputText(e.target.value)}
                  className="w-full mt-1.5 px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={runLangGraphSimulation}
                disabled={lgRunning}
                className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-600 disabled:opacity-40 text-xs font-bold text-white rounded-lg flex items-center justify-center gap-1.5 transition"
              >
                <Network className="w-4 h-4 text-white shrink-0 animate-pulse" />
                <span>Execute LangGraph State Machine Loop</span>
              </button>
            </div>
          </div>

          {/* Simulation outputs logs grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1 min-h-[250px]">
            
            {/* LangGraph runtime tracing */}
            <div className="bg-slate-950 rounded-xl border border-slate-850 p-4 flex flex-col h-[270px]">
              <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest border-b border-slate-900 pb-2 block shrink-0">LangGraph Execution Steps</span>
              <div className="flex-1 overflow-y-auto space-y-1.5 font-mono text-[10.5px] leading-snug scrollbar-thin text-slate-300 pr-2 pt-3 h-full">
                {lgLogs.length === 0 ? (
                  <div className="text-slate-650 italic py-16 text-center select-none">
                    Waiting for LangGraph run...
                  </div>
                ) : (
                  lgLogs.map((log, index) => {
                    let color = "text-slate-350";
                    if (log.includes("[Orchestrator]")) color = "text-sky-400 font-semibold";
                    else if (log.includes("[Node: Agent")) color = "text-teal-400";
                    else if (log.includes("[Node: hub_writer]")) color = "text-emerald-400";
                    return <div key={index} className={color}>{log}</div>;
                  })
                )}
              </div>
            </div>

            {/* Simulated resulting State Draft */}
            <div className="bg-slate-950 rounded-xl border border-slate-850 p-4 flex flex-col h-[270px]">
              <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest border-b border-slate-900 pb-2 block shrink-0">Updated OrchestratorState Dictionary</span>
              <div className="flex-1 overflow-y-auto pr-2 pt-3 scrollbar-thin h-full">
                {lgStateDict ? (
                  <pre className="text-[10px] font-mono text-slate-300 select-all">
                    {JSON.stringify(lgStateDict, null, 2)}
                  </pre>
                ) : (
                  <div className="text-slate-650 italic py-16 text-center font-mono text-[10.5px] select-none">
                    Waiting for graph completion...
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
