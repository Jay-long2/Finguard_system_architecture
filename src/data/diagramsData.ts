/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DiagramData } from '../types';

export const diagramsList: DiagramData[] = [
  {
    id: 'c4_context',
    title: 'C4 Context Diagram',
    description: 'System-level boundary illustrating FinGuard\'s external interactions. It defines what systems live inside FinGuard\'s perimeter and how merchants, clients, and cellular money rails interface with the Multi-Agent Finance Hub.',
    technicalHighlights: [
      'Core Actors: SME Owner (Ops Manager), Customers, and System Administrators.',
      'Money Integrations: Safaricom M-Pesa (Daraja API) for immediate cash collection (STK push webhooks) and disbursement.',
      'Notification Rails: SendGrid for billing summaries and Africa\'s Talking cellular OTPs.',
      'Tax Compliance Gateway: Kenya Revenue Authority (KRA) for grounding tax auditor rules.'
    ],
    nodes: [
      {
        id: 'sme_owner',
        label: 'SME Owner',
        type: 'Actor',
        description: 'Business operator who invokes AI analytics, visualizes cash flows, reviews and approves dunning or expense anomalies, and receives budget runway warnings.',
        x: 180,
        y: 180,
        tech: 'Business Administrator'
      },
      {
        id: 'customer',
        label: 'SME Customer',
        type: 'Actor',
        description: 'Client who receives electronic invoices, triggers payment confirmations via M-Pesa SIM toolkits, and receives friendly automated dunning reminders.',
        x: 180,
        y: 450,
        tech: 'P2P Buyer / Client'
      },
      {
        id: 'finguard_agent',
        label: 'FinGuard Platform',
        type: 'System',
        description: 'Multi-Agent AI Financial Operations Platform. Coordinates the 10-Agent LangGraph workflow, maintains double-entry cash ledgers, processes receipts, and issues alerts.',
        x: 500,
        y: 310,
        tech: 'Full-Stack Multi-Agent Core'
      },
      {
        id: 'daraja_gateway',
        label: 'M-Pesa Daraja API',
        type: 'External',
        description: 'Kenya\'s dominant mobile wallet rail. Dispatches C2B STK Prompt receipts and performs B2C payouts to suppliers or contractors.',
        x: 850,
        y: 180,
        tech: 'Telecom money API'
      },
      {
        id: 'sendgrid_email',
        label: 'SendGrid Email API',
        type: 'External',
        description: 'Transactional messaging portal. Dispatches high-fidelity billing statements, periodic audit reports, and stockout warnings.',
        x: 850,
        y: 450,
        tech: 'Mailing Gateway API'
      }
    ],
    edges: [
      { id: 'ctx_e1', from: 'sme_owner', to: 'finguard_agent', label: 'Inspects forecasts, reviews ledger, triggers scans, approves actions', protocol: 'HTTPS/JSON' },
      { id: 'ctx_e2', from: 'customer', to: 'finguard_agent', label: 'Transacts, triggers collections, receives statements', protocol: 'Web Client Portal' },
      { id: 'ctx_e3', from: 'finguard_agent', to: 'daraja_gateway', label: 'Invokes STK triggers (C2B) or registers supplier cashout (B2C)', protocol: 'OAuth2/REST' },
      { id: 'ctx_e4', from: 'finguard_agent', to: 'sendgrid_email', label: 'Queues invoice billing summaries & warning digests', protocol: 'REST API Key' },
      { id: 'ctx_e5', from: 'daraja_gateway', to: 'customer', label: 'Prompts PIN inputs on SIM handset', protocol: 'SIM Toolkit Push' },
      { id: 'ctx_e6', from: 'daraja_gateway', to: 'finguard_agent', label: 'Issues instant confirmation webhooks', protocol: 'HTTPS JSON POST' },
      { id: 'ctx_e7', from: 'sendgrid_email', to: 'customer', label: 'Delivers billing and past-due alerts', protocol: 'SMTP Cellular Email' }
    ]
  },
  {
    id: 'c4_container',
    title: 'C4 Container Diagram',
    description: 'Detailed runtimes mapping. Deconstructs the full-stack FinGuard system into its constituent executable subsystems (Web UI, API server, background message brokers, workers, and dual relational/document stores).',
    technicalHighlights: [
      'Next.js 15 Client: Connects using TanStack Query over JSON-RPC, providing low-latency system telemetry.',
      'FastAPI 0.118 Backend: Mounts Vite middleware in local dev and executes async SQLModel queries alongside Motor DB drivers.',
      'Message Bridge: RabbitMQ 3.13 exchange routes transaction triggers asynchronously to keep HMM models reactive.',
      'Storage: PostgreSQL handles immutable cash ledgers with pgvector; MongoDB acts as read-model store synchronized via transaction outbox.'
    ],
    nodes: [
      {
        id: 'nextjs_ui',
        label: 'Next.js 15 PWA Client',
        type: 'Device',
        description: 'Single Page App providing rich visualizations, drag-and-drop OCR receipt uploads, AI-insight chat consoles, and operations logs.',
        x: 150,
        y: 180,
        tech: 'React 18 / Tailwind'
      },
      {
        id: 'fastapi_server',
        label: 'FastAPI Controller Gateway',
        type: 'API',
        description: 'High-speed event orchestrator. Hosts 30+ endpoint routers, mounts LangGraph multi-agent processors, initiates Celery queue jobs, and runs RabbitMQ listeners.',
        x: 500,
        y: 180,
        tech: 'Python 3.12 / FastAPI, Port 3000'
      },
      {
        id: 'postgres_db',
        label: 'PostgreSQL Ledger',
        type: 'Database',
        description: 'Double-entry source-of-truth. Stores clients profiles, invoices lists, double-entry cash leg indices, and pgvector tax knowledge references.',
        x: 350,
        y: 380,
        tech: 'PostgreSQL 16 + pgvector'
      },
      {
        id: 'mongodb_read',
        label: 'MongoDB Read-Cache',
        type: 'Database',
        description: 'Normalized read model repository synced asynchronously via Transactional Outbox. Hosts the intelligence_hub collection for AI insights chat prompts.',
        x: 650,
        y: 380,
        tech: 'MongoDB 7'
      },
      {
        id: 'rabbitmq_broker',
        label: 'RabbitMQ Event Bridge',
        type: 'System',
        description: 'Durable event bus. Exposes finguard.events TOPIC exchange, routing actions such as expenses.created to Agent E queues.',
        x: 850,
        y: 180,
        tech: 'RabbitMQ 3.13'
      },
      {
        id: 'celery_worker',
        label: 'Celery OCR & Watchdog Worker',
        type: 'System',
        description: 'Background task thread run. Executes async EasyOCR pipelines, schedules periodic compliance watches, and logs telemetry values.',
        x: 850,
        y: 380,
        tech: 'Celery / Redis Broker'
      }
    ],
    edges: [
      { id: 'con_e1', from: 'nextjs_ui', to: 'fastapi_server', label: 'JSON APIs & Streaming LLM Chat', protocol: 'HTTPS / REST JWT' },
      { id: 'con_e2', from: 'fastapi_server', to: 'postgres_db', label: 'Double-entry commits & pgvector RAG query', protocol: 'SQLModel (Async)' },
      { id: 'con_e3', from: 'fastapi_server', to: 'mongodb_read', label: 'Polls fresh hub artifacts & chat logs', protocol: 'Motor Driver (Async)' },
      { id: 'con_e4', from: 'fastapi_server', to: 'rabbitmq_broker', label: 'Publishes persistent payments/expense actions', protocol: 'aio-pika (AMQP)' },
      { id: 'con_e5', from: 'rabbitmq_broker', to: 'fastapi_server', label: 'Subscribes to expense events for Agent E Budget Watchdog', protocol: 'Durable Consumer' },
      { id: 'con_e6', from: 'fastapi_server', to: 'celery_worker', label: 'Triggers heavy OCR image processes', protocol: 'Redis Task Queue (DB 0)' }
    ]
  },
  {
    id: 'use_case',
    title: 'Use Case Diagram',
    description: 'A structural mapping of system capabilities, demonstrating how SME owners trigger multi-agent analysis loops and how the system acts on programmatic ledger changes.',
    technicalHighlights: [
      'Interactive Invoice Building: SMEs input prompts, Agent A extracts structures, and registers entries.',
      'OCR-Driven Matching: Scanning receipts invokes Agent B, which pushes data into double-entry cash boxes.',
      'Hidden Markov Watchdog: Agent E runs on payments triggers to recheck budget bounds.',
      'Strategic Bankability Auditing: Invokes Agent G scoring engine to compile credits forecasts.'
    ],
    nodes: [
      { id: 'use_sme', label: 'SME Owner', type: 'Actor', x: 120, y: 300 },
      { id: 'use_agent_e', label: 'Agent E Budget Watch', type: 'System', x: 880, y: 180 },
      { id: 'use_agent_f', label: 'Agent F Tax Auditor', type: 'System', x: 880, y: 420 },

      { id: 'uc_ai_invoice', label: 'AI Invoice Drafting (Agent A)', type: 'Use Case', x: 450, y: 110, description: 'SME owner submits free-form voice/text. Agent A uses structured Gemini outputs to create invoice fields, validating totals.' },
      { id: 'uc_ocr_scan', label: 'OCR Receipt Processing (Agent B)', type: 'Use Case', x: 450, y: 180, description: 'User uploads image. System runs Tesseract/EasyOCR preprocessing, and uses Gemini to map merchant, KES amount, and categories.' },
      { id: 'uc_recon', label: 'Automated Reconciliation (Agent C)', type: 'Use Case', x: 450, y: 250, description: 'Ingests M-Pesa webhooks. Matches against open invoice numbers using exact receipts -> rapidfuzz customer lookup -> LLM fallback.' },
      { id: 'uc_predict', label: 'SQL Deep Inquiries (Agent D)', type: 'Use Case', x: 450, y: 320, description: 'User types free-form metrics queries. Agent D translates prompts to raw Postgres SQL, executes, and renders structured NLG answers.' },
      { id: 'uc_hmm_watch', label: 'HMM Budget Watchdog (Agent E)', type: 'Use Case', x: 450, y: 390, description: 'Monitors cash burn. Applies a Hidden Markov Model (HEALTHY -> STABLE -> CRITICAL), registers runway estimations, and writes VCs.' },
      { id: 'uc_tax_vector', label: 'pgvector Tax Auditing (Agent F)', type: 'Use Case', x: 450, y: 460, description: 'Aggregates ledger items. Executes pgvector similarity matches on KRA documentation database, listing issues & references.' },
      { id: 'uc_dunning', label: 'Tone-Based Escalation (Agent I)', type: 'Use Case', x: 450, y: 530, description: 'Triggers past due rules. Evaluates client trust ratings, picks message tones (GENTLE -> DEMANDING) and drafts SMS alerts.' }
    ],
    edges: [
      { id: 'uc_s1', from: 'use_sme', to: 'uc_ai_invoice', label: 'Inputs prompt' },
      { id: 'use_s2', from: 'use_sme', to: 'uc_ocr_scan', label: 'Uploads receipt' },
      { id: 'use_s3', from: 'use_sme', to: 'uc_predict', label: 'Asks metrics questions' },
      { id: 'use_s4', from: 'use_sme', to: 'uc_tax_vector', label: 'Requests audits' },
      { id: 'use_e1', from: 'uc_hmm_watch', to: 'use_agent_e', label: 'Feeds event parameters' },
      { id: 'use_f1', from: 'uc_tax_vector', to: 'use_agent_f', label: 'Validates regulations' },
      { id: 'use_i1', from: 'uc_recon', to: 'uc_hmm_watch', label: 'Triggers watchdog' }
    ]
  },
  {
    id: 'erd',
    title: 'Entity Relationship Diagram (ERD)',
    description: 'FinGuard database schema architecture. Restricts transactional modifications via append-only outbox logs, secures customer balances, and maps coordinates in a double-entry cash ledger.',
    technicalHighlights: [
      'Transactional Outbox: Maintains outbox_events table. Stores aggregate changes, retry metrics, and failure traces.',
      'Fuzzy and Exact Anchors: M-Pesa transactions include trans_id indexes to naturally avoid double collection credits.',
      'Double Entry Cash: Ledger entries record payment references, debit account numbers, and credits values precisely.',
      'pgvector Grounding: Knowledge base contains 768-dimension vector embeddings to facilitate instant RAG matching.'
    ],
    nodes: [
      {
        id: 'tbl_customers',
        label: 'finguard.customers',
        type: 'Entity',
        x: 180,
        y: 180,
        meta: {
          fields: [
            { name: 'customer_id', type: 'BIGINT (PK)', constraints: 'Auto-increment' },
            { name: 'customer_code', type: 'VARCHAR(20)', constraints: 'Unique Namespace' },
            { name: 'customer_name', type: 'VARCHAR(100)', constraints: 'Not Null' },
            { name: 'phone', type: 'VARCHAR(15)', constraints: 'Unique Identifier' },
            { name: 'email', type: 'VARCHAR(100)', constraints: 'Format Checked' }
          ]
        }
      },
      {
        id: 'tbl_transactions',
        label: 'finguard.mpesa_transactions',
        type: 'Entity',
        x: 520,
        y: 180,
        meta: {
          fields: [
            { name: 'mpesa_transaction_id', type: 'BIGINT (PK)', constraints: 'PostgreSQL ID' },
            { name: 'trans_id', type: 'VARCHAR(50)', constraints: 'Unique daraja reference' },
            { name: 'amount', type: 'NUMERIC(15,2)', constraints: 'Positive KES' },
            { name: 'phone', type: 'VARCHAR(20)', constraints: 'Sender Phone' },
            { name: 'is_reconciled', type: 'BOOLEAN', constraints: 'Default false' }
          ]
        }
      },
      {
        id: 'tbl_invoices',
        label: 'finguard.invoices',
        type: 'Entity',
        x: 180,
        y: 440,
        meta: {
          fields: [
            { name: 'invoice_id', type: 'BIGINT (PK)', constraints: 'SQL primary key' },
            { name: 'invoice_number', type: 'VARCHAR(30)', constraints: 'Unique Bill Ref' },
            { name: 'customer_id', type: 'BIGINT (FK)', constraints: 'References customers' },
            { name: 'subtotal', type: 'NUMERIC(15,2)', constraints: 'Pre-tax summation' },
            { name: 'total_amount', type: 'NUMERIC(15,2)', constraints: 'Post-tax total' },
            { name: 'balance_due', type: 'NUMERIC(15,2)', constraints: 'PostgreSQL Decimal' }
          ]
        }
      },
      {
        id: 'tbl_outbox',
        label: 'outbox_events',
        type: 'Entity',
        x: 850,
        y: 180,
        meta: {
          fields: [
            { name: 'event_id', type: 'VARCHAR(64) (PK)', constraints: 'UUID v4' },
            { name: 'aggregate_type', type: 'VARCHAR(100)', constraints: 'e.g. expenses' },
            { name: 'event_type', type: 'VARCHAR(100)', constraints: 'expenses.created' },
            { name: 'payload', type: 'JSON', constraints: 'Full transaction payload' },
            { name: 'status', type: 'VARCHAR(20)', constraints: 'PENDING|PROCESSED|DEAD_LETTER' },
            { name: 'retry_count', type: 'INT', constraints: 'Max 5 retries limit' }
          ],
          rules: [
            'Enforces outbox polling sequence to project PostgreSQL ledger entries into NoSQL MongoDB collections safely.'
          ]
        }
      },
      {
        id: 'tbl_expenses',
        label: 'finguard.expenses',
        type: 'Entity',
        x: 520,
        y: 440,
        meta: {
          fields: [
            { name: 'expense_id', type: 'BIGINT (PK)', constraints: 'Postgres sequence' },
            { name: 'expense_ref', type: 'VARCHAR(50)', constraints: 'Tracking Reference' },
            { name: 'customer_id', type: 'BIGINT (FK)', constraints: 'References customers' },
            { name: 'category', type: 'VARCHAR(50)', constraints: 'e.g. utilities, logistics' },
            { name: 'amount', type: 'NUMERIC(15,2)', constraints: 'Debit decimal KES' }
          ]
        }
      },
      {
        id: 'tbl_kb',
        label: 'finguard.knowledge_base',
        type: 'Entity',
        x: 850,
        y: 440,
        meta: {
          fields: [
            { name: 'kb_id', type: 'BIGINT (PK)', constraints: 'Article Identifier' },
            { name: 'document_title', type: 'VARCHAR(200)', constraints: 'Article title header' },
            { name: 'section_key', type: 'VARCHAR(100)', constraints: 'Rules anchor id' },
            { name: 'content', type: 'TEXT', constraints: 'Official KRA legal briefs' },
            { name: 'vector_embeddings', type: 'VECTOR(768)', constraints: 'pgvector embedding coordinates' }
          ]
        }
      }
    ],
    edges: [
      { id: 'erd_e1', from: 'tbl_customers', to: 'tbl_invoices', label: '1 to Many relationship', protocol: 'FOREIGN KEY' },
      { id: 'erd_e2', from: 'tbl_transactions', to: 'tbl_expenses', label: 'Tracks aggregate bills', protocol: 'FOREIGN KEY' },
      { id: 'erd_e3', from: 'tbl_customers', to: 'tbl_expenses', label: 'Incurs expenses', protocol: 'FOREIGN KEY' },
      { id: 'erd_e4', from: 'tbl_invoices', to: 'tbl_expenses', label: 'Matches allocations', protocol: 'FOREIGN KEY' }
    ]
  },
  {
    id: 'dfd',
    title: 'Data Flow Diagram (DFD Level 1)',
    description: 'System-level details mapping how transaction events enter the platform, register inside outbox logs, normalize into Mongo documents, and feed the 10-Agent network.',
    technicalHighlights: [
      'Transactional Isolation: All writes to PostgreSQL automatically create outbox line entries within same db transaction.',
      'Outbox Polling: Projector process uses FOR UPDATE SKIP LOCKED locks to query pending events.',
      'MongoDB Sync: Standardizes JSON structures into Motor collections for quick chat access.',
      'Agent Triggers: Message parameters map to respective agents (A–J) automatically.'
    ],
    nodes: [
      { id: 'dfd_m_pesa', label: 'Daraja Webhook', type: 'Actor', x: 100, y: 300 },

      { id: 'p1_ingestion', label: '1.0 Safe Webhook Ingestion', type: 'API', x: 380, y: 150, description: 'Accepts M-Pesa notifications. Checks payloads signature tokens, verifies schemas, and prevents duplicates.' },
      { id: 'p2_db_transaction', label: '2.0 Atomic Ledger Transaction', type: 'API', x: 380, y: 300, description: 'Writes ledger amounts into PostgreSQL. Simultaneously inserts a matching PENDING transaction row in outbox_events.' },
      { id: 'p3_projector_sync', label: '3.0 Outbox Projector Sync', type: 'API', x: 380, y: 450, description: 'Background project thread. Scans outbox rows, pushes structured records to Mongo collections, and flags events as PROCESSED.' },
      { id: 'p4_langgraph_flow', label: '4.0 LangGraph State Engine', type: 'API', x: 740, y: 300, description: 'Invokes AI agents. Feeds states data, accumulates validation warnings, and dumps InsightArtifacts to MongoDB hubs.' },
      { id: 'p5_rabbitmq_publish', label: '5.0 Queue Publisher', type: 'API', x: 740, y: 150, description: 'Accepts finished transactional elements to route warnings dynamically via Routing Keys to specific workers.' },

      { id: 'ds_postgres', label: 'D1: SQL ledger', type: 'Database', x: 580, y: 300 },
      { id: 'ds_mongo', label: 'D2: MongoDB Read Store', type: 'Database', x: 580, y: 450 },
      { id: 'ds_rabbitmq', label: 'D3: RabbitMQ durable bus', type: 'Database', x: 580, y: 150 }
    ],
    edges: [
      { id: 'df_f1', from: 'dfd_m_pesa', to: 'p1_ingestion', label: 'Ingests secure KES transfers', protocol: 'HTTPS Webhook' },
      { id: 'df_f2', from: 'p1_ingestion', to: 'p2_db_transaction', label: 'Sends safe parameters pool', protocol: 'Data Objects' },
      { id: 'df_f3', from: 'p2_db_transaction', to: 'ds_postgres', label: 'Commits Double-Entry & Outbox details', protocol: 'SQL transactional' },
      { id: 'df_f4', from: 'ds_postgres', to: 'p3_projector_sync', label: 'Reads PENDING outbox logs', protocol: 'SELECT SKIP LOCKED' },
      { id: 'df_f5', from: 'p3_projector_sync', to: 'ds_mongo', label: 'Syncs collections caches', protocol: 'Upsert (Async)' },
      { id: 'df_f6', from: 'p3_projector_sync', to: 'ds_rabbitmq', label: 'Pushes transaction context parameters', protocol: 'Durable Channel' },
      { id: 'df_f7', from: 'ds_mongo', to: 'p4_langgraph_flow', label: 'Pulls compiled historical insights', protocol: 'Cache Lookup' },
      { id: 'df_f8', from: 'p4_langgraph_flow', to: 'ds_mongo', label: 'Overwrites Intelligence Hub artifacts', protocol: 'TTL Storage' },
      { id: 'df_f9', from: 'p2_db_transaction', to: 'p5_rabbitmq_publish', label: 'Emits reactive signals', protocol: 'Event Trigger' },
      { id: 'df_f10', from: 'p5_rabbitmq_publish', to: 'ds_rabbitmq', label: 'Dumps metrics elements', protocol: 'AMQP Publish' }
    ]
  },
  {
    id: 'sequence',
    title: 'Sequence Diagram (Event-Driven Watchdog Flow)',
    description: 'Detailed asynchronous choreography of an incoming expense transaction routing into the HMM Budget Watchdog (Agent E) via PostgreSQL outbox queues and RabbitMQ durable queues.',
    technicalHighlights: [
      'Transactional Integrity: Invoices payments commits concurrently with a matching outbox event block.',
      'Outbox Polling: Projector process queries postgres skip locked locks to execute safe Mongo upserts.',
      'RabbitMQ Routing: Outbox worker dispatches expenses.created message to Top Exchange.',
      'Durable Queueing: Agent E queue accepts elements, running HMM transition computations autonomously.'
    ],
    nodes: [
      { id: 's_fastapi', label: 'FastAPI Router', type: 'API', x: 100, y: 0 },
      { id: 's_postgres', label: 'PostgreSQL DB', type: 'Database', x: 300, y: 0 },
      { id: 's_projector', label: 'Outbox Projector', type: 'System', x: 500, y: 0 },
      { id: 's_rabbitmq', label: 'RabbitMQ Broker', type: 'System', x: 700, y: 0 },
      { id: 's_agent_e', label: 'Agent E (Budget Watch)', type: 'API', x: 900, y: 0 },
      { id: 's_hub', label: 'Intelligence Hub (Mongo)', type: 'Database', x: 1050, y: 0 }
    ],
    edges: [
      { id: 'seq_s1', from: 's_fastapi', to: 's_postgres', label: '1. Record expense write & INSERT outbox_events PENDING', sequenceNumber: 1, pathType: 'sequence' },
      { id: 'seq_s2', from: 's_postgres', to: 's_fastapi', label: '2. Returns HTTP 202 (Expense logged, outbox registered)', sequenceNumber: 2, pathType: 'sequence' },
      { id: 'seq_s3', from: 's_projector', to: 's_postgres', label: '3. Webhook cron: SELECT FOR UPDATE SKIP LOCKED batch', sequenceNumber: 3, pathType: 'sequence' },
      { id: 'seq_s4', from: 's_postgres', to: 's_projector', label: '4. Returns PENDING outbox logs datasets list', sequenceNumber: 4, pathType: 'sequence' },
      { id: 'seq_s5', from: 's_projector', to: 's_rabbitmq', label: '5. AMQP publish: expenses.created payload', sequenceNumber: 5, pathType: 'sequence' },
      { id: 'seq_s6', from: 's_projector', to: 's_postgres', label: '6. UPDATE outbox_events set status=PROCESSED', sequenceNumber: 6, pathType: 'sequence' },
      { id: 'seq_s7', from: 's_rabbitmq', to: 's_agent_e', label: '7. Deliver message to finguard.agent_e.events queue', sequenceNumber: 7, pathType: 'sequence' },
      { id: 'seq_s8', from: 's_agent_e', to: 's_postgres', label: '8. Reads historical ledger curves cache (Sync DB connection Pool)', sequenceNumber: 8, pathType: 'sequence' },
      { id: 'seq_s9', from: 's_agent_e', to: 's_agent_e', label: '9. Computes HMM probability state & runway estimation', sequenceNumber: 9, pathType: 'sequence' },
      { id: 'seq_s10', from: 's_agent_e', to: 's_hub', label: '10. Issue VC, writes InsightArtifact (30m TTL, state=ALERT)', sequenceNumber: 10, pathType: 'sequence' },
      { id: 'seq_s11', from: 's_hub', to: 's_agent_e', label: '11. Acknowledges safe write insertion', sequenceNumber: 11, pathType: 'sequence' },
      { id: 'seq_s12', from: 's_agent_e', to: 's_rabbitmq', label: '12. Message acknowledged: message.ack()', sequenceNumber: 12, pathType: 'sequence' }
    ]
  }
];
