export const CATEGORIES = [
  { id: 'payment',    label: 'Payment Mismatch',   color: '#f87171' },
  { id: 'suspense',   label: 'Suspense Clearance', color: '#c084fc' },
  { id: 'invoice',    label: 'Invoice Discrepancy',color: '#fbbf24' },
  { id: 'refund',     label: 'Refund Overpayment', color: '#22d3ee' },
  { id: 'premium',    label: 'Premium Reversal',   color: '#34d399' },
  { id: 'commission', label: 'Commission Error',   color: '#60a5fa' },
]

export const CAT_STYLE = {
  payment:    { bg: 'rgba(239,68,68,0.1)',  color: '#f87171' },
  suspense:   { bg: 'rgba(168,85,247,0.1)', color: '#c084fc' },
  invoice:    { bg: 'rgba(245,158,11,0.1)', color: '#fbbf24' },
  refund:     { bg: 'rgba(6,182,212,0.1)',  color: '#22d3ee' },
  premium:    { bg: 'rgba(16,185,129,0.1)', color: '#34d399' },
  commission: { bg: 'rgba(59,130,246,0.1)', color: '#60a5fa' },
}

export const SEV_COLORS  = { high: '#ef4444', medium: '#f59e0b', low: '#3b82f6' }
export const SEV_BG      = { high: 'rgba(239,68,68,0.12)', medium: 'rgba(245,158,11,0.12)', low: 'rgba(59,130,246,0.12)' }
export const SEV_EMOJI   = { high: '🔴', medium: '🟡', low: '🔵' }
export const STATUS_COLOR= { pending: '#f59e0b', resolved: '#10b981', escalated: '#ef4444', resolving: '#3b82f6' }

export const LOG_COLORS  = { detect: '#3b82f6', analyse: '#f59e0b', resolve: '#10b981', escalate: '#ef4444', scan: '#06b6d4', export: '#c084fc' }

export const fmt = (n) => {
  const abs = Math.abs(n).toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
  return n < 0 ? `-${abs}` : `+${abs}`
}

export const fmtTime = (iso) => {
  if (!iso) return ''
  return new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}
