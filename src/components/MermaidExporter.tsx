/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Clipboard, Check, Code } from 'lucide-react';

interface MermaidExporterProps {
  activeId: string;
}

export default function MermaidExporter({ activeId }: MermaidExporterProps) {
  const [copied, setCopied] = useState<boolean>(false);

  // Hardcoded highly precise Mermaid source models for developers to copy
  const mermaidCodes: { [key: string]: string } = {
    c4_context: `graph TD
  member[Chama Member<br><i>Kenyan Mobile User</i>]
  admin[Group Admin<br><i>Kenyan Mobile User / Admin</i>]
  
  subgraph zetu_boundary[Zetu Platform Boundary]
    system[Zetu Platform<br><i>Full-Stack Chama Savings Engine</i>]
  end
  
  daraja[Safaricom Daraja API<br><i>M-Pesa Collections & Payouts</i>]
  at[Africa's Talking API<br><i>SMS OTPs & Alerts Gateway</i>]
  
  member -->|Register, pay contribution, view ledger| system
  admin -->|Create group, lock rotation, trigger disburse| system
  system -->|Request STK Push C2B / Disburse B2C| daraja
  system -->|Dispatch OTP & contribution alert payloads| at
  daraja -->|Show SIM prompt & process secure PIN| member
  daraja -->|Transaction callback metadata webhook| system
  at -->|Deliver cell notifications & reminders| member
  
  style system fill:#15803d,stroke:#22c55e,stroke-width:2px,color:#fff
  style zetu_boundary fill:#111827,stroke:#374151,stroke-dasharray: 5 5,color:#fff
  style daraja fill:#1e3a8a,stroke:#3b82f6,stroke-width:2px,color:#fff
  style at fill:#7c2d12,stroke:#f97316,stroke-width:2px,color:#fff`,

    c4_container: `graph TB
  subgraph clients[Client Applications]
    member_device[Mobile Web Browser<br><i>Lightweight PWA - Chrome/Safari</i>]
    admin_device[Admin Web Dashboard<br><i>PWA Management Workspace</i>]
  end

  subgraph zetu_app[Zetu Containers]
    backend[NestJS API Server<br><i>Node.js Core Controller - Port 3000</i>]
    postgres[(PostgreSQL Database<br><i>v15 Schema Engine</i>)]
  end

  daraja[Safaricom Daraja Gateway<br><i>M-Pesa Web API Sandbox</i>]
  at[Africa's Talking SMS API<br><i>External REST cellular queue</i>]

  member_device -->|HTTPS / JWT REST App| backend
  admin_device -->|HTTPS / JWT REST Admin| backend
  backend -->|SQL Queries via Prisma ORM| postgres
  backend -->|C2B STK Prompt & B2C Cashout| daraja
  backend -->|SMS Notification Requests| at
  daraja -->|Asynchronous Callback Webhooks| backend

  style backend fill:#15803d,stroke:#22c55e,stroke-width:2px,color:#fff
  style postgres fill:#0f172a,stroke:#38bdf8,stroke-width:2px,color:#fff
  style clients fill:none,stroke:#4b5563,stroke-dasharray: 5 5,color:#fff
  style zetu_app fill:#030712,stroke:#1f2937,stroke-width:1px,color:#fff`,

    use_case: `left-to-right direction
graph TD
  member[Chama Member]
  admin[Group Admin]
  daemon[Backend Daemon Cron]

  subgraph System_Use_Cases [Zetu Platform Capabilities]
    uc1((Register & Verify OTP))
    uc2((Create Savings Group))
    uc3((Configure Rotation Order))
    uc4((Trigger STK Push))
    uc5((Process Webhook Callback))
    uc6((Disburse B2C Payout))
    uc7((Dispatch SMS Reminders))
    uc8((View Member Ledger))
  end

  member --> uc1
  member --> uc4
  member --> uc8

  admin --> uc2
  admin --> uc3
  admin --> uc6
  admin --> uc5

  daemon --> uc5
  daemon --> uc7`,

    erd: `erDiagram
  USER {
    string id PK "UUID"
    string phone UK "Unique Kenyan Number"
    string passwordHash "Bcrypt hashed"
    string displayName
    string profilePhotoUrl
    datetime createdAt
  }
  GROUP {
    string id PK "UUID"
    string name UK "Case-Insensitive Unique"
    string description
    decimal contributionAmount "Decimal(12,2) KES"
    string frequency "Weekly/Biweekly/Monthly"
    boolean isStarted
    int currentCycleNo
    string currentWinnerId FK "User reference"
  }
  GROUP_MEMBER {
    string id PK "UUID"
    string userId FK
    string groupId FK
    string role "Admin | Member"
    int rotationIndex "Payout Sequence"
    datetime joinedAt
  }
  INVITATION {
    string id PK "UUID"
    string phone
    string groupId FK
    string status "Pending|Accepted|Declined"
    datetime expiresAt
  }
  CONTRIBUTION {
    string id PK "UUID"
    string userId FK
    string groupId FK
    int cycleNumber
    decimal amount "Decimal(12,2) KES"
    string status "Pending|Paid|Overdue"
    datetime dueDate
    datetime paidAt
  }
  TRANSACTION {
    string id PK "UUID"
    string reference UK "M-Pesa Receipt ID"
    string type "CONTRIBUTION|PAYOUT|PLATFORM_FEE"
    decimal amount "Decimal(12,2) KES"
    string groupId FK
    string userId FK
    datetime timestamp "M-Pesa Execution Time"
  }

  USER ||--o{ GROUP_MEMBER : joins
  GROUP ||--o{ GROUP_MEMBER : has
  GROUP ||--o{ INVITATION : issues
  USER ||--o{ CONTRIBUTION : commits
  GROUP ||--o{ CONTRIBUTION : schedules
  USER ||--o{ TRANSACTION : creates
  GROUP ||--o{ TRANSACTION : logs`,

    dfd: `graph TD
  user[User: Member or Admin] -->|1. Credentials / SMS OTP| auth[1.0 User Auth Process]
  auth -->|Save profile / verify credentials| db_users[(D1: User Store)]
  
  user -->|2. Criteria / config terms| group[2.0 Group Manager Process]
  group -->|Register Chama & invite roster| db_groups[(D2: Group / Members)]

  daraja[Safaricom M-Pesa] -->|3. Webhook callback responses| webhook[3.0 M-Pesa Callback Process]
  webhook -->|Log verified payments| db_ledger[(D3: Transaction Ledger)]

  user -->|4. Trigger payout disburse| payout[4.0 Payout Ledger Process]
  payout -->|Write split ledger lines GROSS & FEE| db_ledger
  payout -->|Disburse B2C funds transfer| daraja

  cron[Background Timer] -->|5. Scan scheduler| reminder[5.0 SMS Reminder Queue]
  db_groups -->|Query payment states| reminder
  reminder -->|SMS cellular payload alerts| at[Africa's Talking SMS API]`,

    sequence: `sequenceDiagram
  autonumber
  actor Member as Member (SIM Handset)
  participant Client as Zetu Client PWA
  participant Core as Backend Server & PostgreSQL
  participant Daraja as Safaricom M-Pesa API
  participant AT as Africa's Talking API

  Member ->> Client: Clicks "Pay Now" on dashboard
  Client ->> Core: POST /api/contributions/pay (headers: JWT)
  Note over Core: Verify member limits & create pending row
  Core ->> Daraja: HTTP Request STK Pull command (phone, amount KES)
  Daraja -->> Core: Returns HTTP 200 (MerchantRequestID, CheckoutID)
  Core -->> Client: Displays loading loader: "App is confirming..."
  Daraja ->> Member: SIM PIN pop up serves on handset
  Member ->> Daraja: Enters PIN, money moves securely
  Daraja ->> Core: Webhook HTTP Callback triggers body JSON
  Note over Core: Validate signature, mark paid, record ledger
  Core ->> AT: Dispatches communication queue event
  AT ->> Member: DELIVER SMS text: "[Zetu] Contribution received!"
  Core ->> Client: Dynamic connection state maps to Paid`
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(mermaidCodes[activeId] || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const currentCode = mermaidCodes[activeId] || '';

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden mt-6" id="mermaid-code-card">
      <div className="bg-slate-950 px-4 py-3 flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Code className="w-4 h-4 text-emerald-500" />
          <span className="text-xs font-mono font-medium text-slate-300">Mermaid.js Source Definition</span>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-950 hover:bg-emerald-900 text-emerald-400 rounded-md text-xs font-medium transition"
          id="btn-copy-mermaid"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Copied Code!</span>
            </>
          ) : (
            <>
              <Clipboard className="w-3.5 h-3.5" />
              <span>Copy Source Specification</span>
            </>
          )}
        </button>
      </div>
      <div className="p-4" id="mermaid-canvas-scroller">
        <pre className="text-[11px] font-mono text-slate-300 overflow-x-auto whitespace-pre leading-relaxed select-all max-h-[250px] scrollbar-thin scrollbar-thumb-slate-800">
          <code>{currentCode}</code>
        </pre>
      </div>
      <div className="bg-slate-950/70 p-3 border-t border-slate-800/80 text-[11px] text-slate-400 leading-normal font-sans">
        💡 <b className="text-slate-300">Developers:</b> This schema matches exactly the backend architecture brief (BAR-001 to BAR-012 setup). Run this standard schema code in <a href="https://mermaid.live" target="_blank" rel="noreferrer" className="text-emerald-400 underline hover:text-emerald-300">mermaid.live</a> or paste on GitHub README markdown blocks.
      </div>
    </div>
  );
}
