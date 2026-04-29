# ⚡ Billing Exception Resolver
**NTT DATA · Guidewire BillingCenter · AI Agent**

An AI-powered billing exception detection, categorisation, and auto-resolution agent for Guidewire BillingCenter. Reduces manual worklist backlogs and prevents revenue leakage.

---

## Architecture

```
├── src/                    # React/Vite frontend
│   ├── components/         # Header, StatsPanel, ExceptionRow, DetailPanel, Toast
│   ├── hooks/              # useExceptions — all API calls
│   ├── lib/                # constants, formatters
│   └── pages/              # Dashboard
├── api/                    # Vercel serverless functions (Node.js)
│   ├── _db.js              # Neon Postgres helper + schema init
│   ├── exceptions.js       # GET /api/exceptions
│   ├── analyse.js          # POST /api/analyse  → Claude AI
│   ├── resolve.js          # POST /api/resolve
│   ├── escalate.js         # POST /api/escalate
│   ├── batch-resolve.js    # POST /api/batch-resolve → Claude AI batch
│   └── reset.js            # POST /api/reset (demo)
└── vercel.json             # Vercel routing config
```

---

## Deployment

### 1. Neon Postgres
1. Create account at [neon.tech](https://neon.tech)
2. Create a new project → copy the **Connection string**
3. Tables are auto-created on first API call (`exceptions` + `agent_log`)

### 2. Anthropic API
1. Get key from [console.anthropic.com](https://console.anthropic.com)

### 3. Deploy to Vercel
```bash
npm install -g vercel
vercel --prod
```
Set environment variables in Vercel dashboard → Settings → Environment Variables:
- `DATABASE_URL` — your Neon connection string
- `ANTHROPIC_API_KEY` — your Anthropic key

### 4. Local Development
```bash
cp .env.example .env.local
# fill in DATABASE_URL and ANTHROPIC_API_KEY
npm install
npm run dev          # frontend on :3000
vercel dev           # full stack with API routes
```

---

## Features

| Feature | Description |
|---|---|
| **Exception Worklist** | 12 pre-seeded real-world BillingCenter exception types |
| **Claude AI Analysis** | Per-exception: confidence score, resolution steps, reasoning, BC actions |
| **AI Batch Resolve** | Claude triages all pending exceptions in one call |
| **Auto-Resolution** | One-click resolve for high-confidence (≥80%) exceptions |
| **Escalation** | Route low-confidence exceptions to Finance Manager / Underwriter |
| **Neon Postgres** | All exceptions + agent log persisted across sessions |
| **Agent Log** | Full audit trail of all detect / analyse / resolve / escalate actions |

---

## Exception Categories
- **Payment Mismatch** — wrong policy, amount mismatch, returned cheques
- **Suspense Clearance** — unmatched remittances, aging items
- **Invoice Discrepancy** — endorsement variances, fee errors
- **Refund Overpayment** — duplicate refunds, excess credits
- **Premium Reversal** — audit adjustments, reversal failures
- **Commission Error** — overpayments, rate misapplication
