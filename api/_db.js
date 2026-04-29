import { neon } from '@neondatabase/serverless'

export function getDb() {
  const sql = neon(process.env.DATABASE_URL)
  return sql
}

export async function initDb() {
  const sql = getDb()
  await sql`
    CREATE TABLE IF NOT EXISTS exceptions (
      id TEXT PRIMARY KEY,
      description TEXT NOT NULL,
      category TEXT NOT NULL CHECK (category IN ('payment','suspense','invoice','refund','premium','commission')),
      severity TEXT NOT NULL CHECK (severity IN ('high','medium','low')),
      amount NUMERIC NOT NULL,
      age_label TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','resolving','resolved','escalated')),
      confidence INTEGER,
      ai_resolution TEXT,
      ai_reasoning TEXT,
      resolved_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `

  await sql`
    CREATE TABLE IF NOT EXISTS agent_log (
      id SERIAL PRIMARY KEY,
      exception_id TEXT REFERENCES exceptions(id) ON DELETE SET NULL,
      log_type TEXT NOT NULL CHECK (log_type IN ('detect','analyse','resolve','escalate','scan','export')),
      message TEXT NOT NULL,
      detail TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `

  // Seed initial data if empty
  const count = await sql`SELECT COUNT(*) as c FROM exceptions`
  if (parseInt(count[0].c) === 0) {
    await sql`
      INSERT INTO exceptions (id, description, category, severity, amount, age_label, status) VALUES
      ('EXC-2847', 'Payment posted to wrong policy — amount mismatch detected', 'payment', 'high', -12450, '2h', 'pending'),
      ('EXC-2846', 'Suspense item unmatched 14 days — MSIG Tokyo branch', 'suspense', 'high', -8300, '14d', 'pending'),
      ('EXC-2845', 'Invoice variance after mid-term endorsement on commercial policy', 'invoice', 'medium', -3200, '3d', 'pending'),
      ('EXC-2844', 'Refund issued twice — duplicate transaction on account', 'refund', 'high', -6750, '1d', 'pending'),
      ('EXC-2843', 'Commission overpayment — rate applied before endorsement approval', 'commission', 'medium', -1890, '5d', 'pending'),
      ('EXC-2842', 'Premium reversal not clearing — Hannover Re account outstanding', 'premium', 'high', -22100, '7d', 'pending'),
      ('EXC-2841', 'Direct bill payment missing — check returned, policy flagged for lapse', 'payment', 'high', -4500, '3d', 'pending'),
      ('EXC-2840', 'Installment fee not collected — billing plan config error', 'invoice', 'low', -145, '1d', 'pending'),
      ('EXC-2839', 'Overpayment by policyholder — Munich Re excess credit sitting idle', 'refund', 'low', 2340, '8d', 'pending'),
      ('EXC-2838', 'Suspense aging 30+ days — unidentified broker remittance', 'suspense', 'high', -15600, '31d', 'pending'),
      ('EXC-2837', 'Write-off threshold exceeded without approval — auto-flagged', 'payment', 'medium', -890, '2d', 'pending'),
      ('EXC-2836', 'Premium audit adjustment not posted — variance after annual audit', 'premium', 'medium', -5670, '6d', 'pending')
      ON CONFLICT (id) DO NOTHING;
    `
    await sql`
      INSERT INTO agent_log (log_type, message, detail) VALUES
      ('detect', 'Agent initialised — BillingCenter connected', 'Monitoring: payment ledger · suspense · invoicing · commissions'),
      ('analyse', '12 exceptions loaded from BillingCenter worklist', 'Pending AI triage for confidence scoring and resolution generation')
      ON CONFLICT DO NOTHING;
    `
  }
}
