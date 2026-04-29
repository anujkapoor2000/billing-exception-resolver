import { CAT_STYLE, SEV_BG, SEV_COLORS, SEV_EMOJI, STATUS_COLOR, fmt } from '../lib/constants.js'

function Spinner({ color = '#3b82f6', size = 12 }) {
  return (
    <div style={{ width:size, height:size, border:`2px solid #1e2740`, borderTopColor:color, borderRadius:'50%', animation:'spin .7s linear infinite', display:'inline-block', flexShrink:0 }} />
  )
}

export default function ExceptionRow({ exc, selected, onSelect, analysingId, resolvingId, delay = 0 }) {
  const isBusy    = analysingId === exc.id || resolvingId === exc.id
  const isResolved= exc.status === 'resolved'
  const isEscalated=exc.status === 'escalated'

  return (
    <div
      onClick={() => !isBusy && onSelect(exc)}
      style={{
        display:'grid', gridTemplateColumns:'32px 1fr auto', alignItems:'center', gap:12,
        padding:'12px 14px', borderRadius:8,
        border:`1px solid ${selected ? '#3b82f6' : isResolved ? 'rgba(16,185,129,.3)' : isEscalated ? 'rgba(239,68,68,.25)' : '#1e2740'}`,
        background: selected ? '#171d2e' : '#111520',
        opacity: isBusy ? 0.6 : 1,
        cursor: isBusy ? 'wait' : 'pointer',
        transition:'all .15s',
        animationDelay:`${delay}s`,
        animation:'slideIn .3s ease both',
      }}
    >
      {/* Severity icon */}
      <div style={{ width:32, height:32, borderRadius:6, background:SEV_BG[exc.severity], border:`1px solid ${SEV_COLORS[exc.severity]}40`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:13, flexShrink:0 }}>
        {isBusy ? <Spinner color={SEV_COLORS[exc.severity]} /> : isResolved ? '✓' : isEscalated ? '⬆' : SEV_EMOJI[exc.severity]}
      </div>

      {/* Main info */}
      <div style={{ minWidth:0 }}>
        <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:2 }}>
          <span style={{ fontSize:10, color:'#64748b' }}>{exc.id} · {exc.severity.toUpperCase()}</span>
          {exc.confidence != null && (
            <span style={{ fontSize:10, color: exc.confidence >= 80 ? '#10b981' : exc.confidence >= 60 ? '#f59e0b' : '#ef4444' }}>
              {exc.confidence}% conf
            </span>
          )}
          <span style={{ fontSize:10, color: STATUS_COLOR[exc.status] || '#64748b', marginLeft:'auto' }}>{exc.status}</span>
        </div>
        <div style={{ fontSize:12, color:'#e2e8f0', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis', marginBottom:4 }}>
          {exc.description}
        </div>
        <span style={{ padding:'2px 7px', borderRadius:3, fontSize:10, background:CAT_STYLE[exc.category]?.bg, color:CAT_STYLE[exc.category]?.color }}>
          {exc.category.toUpperCase()}
        </span>
      </div>

      {/* Amount + age */}
      <div style={{ textAlign:'right', flexShrink:0 }}>
        <div style={{ fontSize:13, fontFamily:'Syne', fontWeight:600, color: Number(exc.amount) < 0 ? '#ef4444' : '#10b981' }}>
          {fmt(Number(exc.amount))}
        </div>
        <div style={{ fontSize:10, color:'#64748b', marginTop:2 }}>{exc.age_label} ago</div>
      </div>
    </div>
  )
}
