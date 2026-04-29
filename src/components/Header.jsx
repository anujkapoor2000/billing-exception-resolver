import { STATUS_COLOR } from '../lib/constants.js'

const s = {
  header: { display:'flex', alignItems:'center', justifyContent:'space-between', padding:'12px 24px', background:'rgba(17,21,32,.97)', borderBottom:'1px solid #1e2740', position:'sticky', top:0, zIndex:10 },
  logo: { display:'flex', alignItems:'center', gap:12 },
  icon: { width:36, height:36, borderRadius:9, background:'linear-gradient(135deg,#3b82f6,#06b6d4)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, flexShrink:0 },
  name: { fontFamily:'Syne', fontWeight:800, fontSize:16, letterSpacing:-0.3 },
  sub:  { fontSize:10, color:'#64748b', letterSpacing:1.5, textTransform:'uppercase', marginTop:1 },
  right:{ display:'flex', alignItems:'center', gap:16 },
  pulse:{ width:7, height:7, borderRadius:'50%', background:'#10b981', animation:'pulse 2s infinite' },
  badge:{ padding:'4px 10px', borderRadius:4, background:'rgba(59,130,246,.1)', border:'1px solid rgba(59,130,246,.3)', fontSize:10, color:'#3b82f6', letterSpacing:1, textTransform:'uppercase' },
}

export default function Header({ stats, onReset }) {
  return (
    <header style={s.header}>
      <div style={s.logo}>
        <div style={s.icon}>⚡</div>
        <div>
          <div style={s.name}>Billing Exception Resolver</div>
          <div style={s.sub}>NTT DATA · Guidewire BillingCenter · AI Agent</div>
        </div>
      </div>
      <div style={s.right}>
        <div style={{ display:'flex', alignItems:'center', gap:6, fontSize:11, color:'#10b981' }}>
          <div style={s.pulse} /> Agent Active
        </div>
        <div style={{ fontSize:11, color:'#64748b' }}>
          <span style={{ color:'#f59e0b' }}>{stats.pending}</span> pending ·{' '}
          <span style={{ color:'#10b981' }}>{stats.resolved}</span> resolved ·{' '}
          <span style={{ color:'#ef4444' }}>{stats.escalated}</span> escalated
        </div>
        <div style={s.badge}>BillingCenter 10.x</div>
        <button onClick={onReset} style={{ padding:'5px 12px', borderRadius:5, background:'transparent', border:'1px solid #1e2740', color:'#64748b', fontFamily:"'DM Mono'", fontSize:11, cursor:'pointer' }}>
          ↺ Reset Demo
        </button>
      </div>
    </header>
  )
}
