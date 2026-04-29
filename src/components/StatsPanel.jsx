import { CATEGORIES } from '../lib/constants.js'

const fmt$ = (n) => `$${Math.round(Number(n) / 1000)}K`

export default function StatsPanel({ stats, exceptions }) {
  const pending  = exceptions.filter(e => e.status === 'pending')
  const catCounts= CATEGORIES.map(c => ({ ...c, count: pending.filter(e => e.category === c.id).length }))
  const maxCount = Math.max(...catCounts.map(c => c.count), 1)
  const total    = exceptions.length

  const cards = [
    { val: stats.pending,   label: 'Pending Exceptions',  delta: `${stats.escalated} escalated`, color: '#f59e0b' },
    { val: stats.resolved,  label: 'Auto-Resolved Today', delta: `${total} total loaded`,        color: '#10b981' },
    { val: fmt$(stats.risk_amount),      label: 'Revenue at Risk',    delta: 'from pending debits',      color: '#ef4444' },
    { val: fmt$(stats.recovered_amount), label: 'Amount Recovered',   delta: 'via resolution',           color: '#3b82f6' },
  ]

  return (
    <div style={{ borderRight:'1px solid #1e2740', padding:18, display:'flex', flexDirection:'column', gap:10, overflowY:'auto' }}>
      <div style={{ fontSize:10, color:'#64748b', letterSpacing:2, textTransform:'uppercase', marginBottom:2 }}>Worklist Summary</div>

      {cards.map(c => (
        <div key={c.label} style={{ padding:'12px 14px', borderRadius:8, border:'1px solid #1e2740', background:'#111520', position:'relative', overflow:'hidden', transition:'border-color .2s', cursor:'default' }}>
          <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background:c.color }} />
          <div style={{ fontFamily:'Syne', fontSize:26, fontWeight:800, color:c.color, letterSpacing:-1 }}>{c.val}</div>
          <div style={{ fontSize:11, color:'#64748b', marginTop:2 }}>{c.label}</div>
          <div style={{ fontSize:10, color:'#475569', marginTop:5 }}>{c.delta}</div>
        </div>
      ))}

      <div style={{ height:1, background:'#1e2740', margin:'4px 0' }} />
      <div style={{ fontSize:10, color:'#64748b', letterSpacing:2, textTransform:'uppercase', marginBottom:2 }}>By Category</div>

      {catCounts.map(c => (
        <div key={c.id} style={{ paddingBottom:8, borderBottom:'1px solid rgba(30,39,64,.5)' }}>
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4, alignItems:'center' }}>
            <span style={{ fontSize:11, display:'flex', alignItems:'center', gap:6 }}>
              <span style={{ width:7, height:7, borderRadius:2, background:c.color, display:'inline-block', flexShrink:0 }} />
              {c.label}
            </span>
            <span style={{ fontSize:11, color:c.color, fontWeight:500 }}>{c.count}</span>
          </div>
          <div style={{ background:'#1e2740', borderRadius:2, height:3 }}>
            <div style={{ width:`${Math.round(c.count/maxCount*100)}%`, height:3, background:c.color, borderRadius:2, transition:'width .6s' }} />
          </div>
        </div>
      ))}
    </div>
  )
}
