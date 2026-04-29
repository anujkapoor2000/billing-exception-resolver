import { LOG_COLORS, fmtTime } from '../lib/constants.js'

function Spinner({ color = '#3b82f6', size = 12 }) {
  return <div style={{ width:size, height:size, border:`2px solid #1e2740`, borderTopColor:color, borderRadius:'50%', animation:'spin .7s linear infinite', display:'inline-block' }} />
}

export default function DetailPanel({
  selected, logs, analysingId, resolvingId,
  onAnalyse, onResolve, onEscalate
}) {
  const isBusy = analysingId || resolvingId

  return (
    <div style={{ borderLeft:'1px solid #1e2740', display:'flex', flexDirection:'column', overflow:'hidden' }}>
      <div style={{ padding:'14px 18px', borderBottom:'1px solid #1e2740', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div style={{ fontFamily:'Syne', fontWeight:700, fontSize:13 }}>AI Agent Log</div>
        <div style={{ fontSize:10, color:'#64748b' }}>{logs.length} entries</div>
      </div>

      {/* Log */}
      <div style={{ flex:1, overflowY:'auto', padding:'14px 18px', display:'flex', flexDirection:'column', gap:7 }}>
        {logs.length === 0 && (
          <div style={{ fontSize:11, color:'#475569', textAlign:'center', paddingTop:20 }}>No activity yet</div>
        )}
        {logs.map(l => (
          <div key={l.id} style={{ padding:'9px 11px', borderRadius:5, borderLeft:`2px solid ${LOG_COLORS[l.log_type] || '#64748b'}`, background:'#111520', animation:'fadeIn .35s ease both' }}>
            <div style={{ fontSize:10, color:'#475569', marginBottom:2 }}>{fmtTime(l.created_at)}</div>
            <div style={{ fontSize:11, color:'#e2e8f0', lineHeight:1.5 }}>{l.message}</div>
            {l.detail && <div style={{ fontSize:10, color:'#64748b', marginTop:3, lineHeight:1.4 }}>{l.detail}</div>}
          </div>
        ))}
      </div>

      {/* Selected exception panel */}
      <div style={{ padding:'14px 18px', borderTop:'1px solid #1e2740', background:'#0f131f' }}>
        <div style={{ fontSize:10, color:'#64748b', letterSpacing:2, textTransform:'uppercase', marginBottom:10 }}>Selected Exception</div>

        {!selected ? (
          <div style={{ fontSize:11, color:'#475569', textAlign:'center', padding:'20px 0' }}>
            Click an exception to review
          </div>
        ) : (
          <>
            <div style={{ fontSize:12, color:'#94a3b8', marginBottom:6, fontWeight:500 }}>{selected.id} · {selected.category.toUpperCase()}</div>

            {/* Confidence bar */}
            {selected.confidence != null && (
              <>
                <div style={{ display:'flex', justifyContent:'space-between', fontSize:11, marginBottom:5 }}>
                  <span style={{ color:'#64748b' }}>AI Confidence</span>
                  <span style={{ color: selected.confidence >= 80 ? '#10b981' : selected.confidence >= 60 ? '#f59e0b' : '#ef4444', fontWeight:500 }}>
                    {selected.confidence}%
                  </span>
                </div>
                <div style={{ background:'#1e2740', borderRadius:3, height:4, marginBottom:10 }}>
                  <div style={{ width:`${selected.confidence}%`, height:4, borderRadius:3, background:`linear-gradient(90deg,${selected.confidence >= 80 ? '#10b981,#06b6d4' : selected.confidence >= 60 ? '#f59e0b,#f97316' : '#ef4444,#dc2626'})`, transition:'width .5s' }} />
                </div>
              </>
            )}

            {/* AI Resolution */}
            {selected.ai_resolution && (
              <div style={{ fontSize:11, color:'#94a3b8', lineHeight:1.6, marginBottom:8, padding:'8px 10px', background:'rgba(59,130,246,.06)', borderRadius:5, border:'1px solid rgba(59,130,246,.15)' }}>
                <span style={{ color:'#3b82f6', fontSize:10, display:'block', marginBottom:3 }}>AI RESOLUTION</span>
                {selected.ai_resolution}
              </div>
            )}

            {/* AI Reasoning */}
            {selected.ai_reasoning && (
              <div style={{ fontSize:10, color:'#64748b', lineHeight:1.5, marginBottom:10, padding:'7px 10px', background:'rgba(255,255,255,.02)', borderRadius:5, border:'1px solid #1e2740' }}>
                <span style={{ color:'#475569', display:'block', marginBottom:2 }}>REASONING</span>
                {selected.ai_reasoning}
              </div>
            )}

            {/* No AI data yet */}
            {!selected.ai_resolution && (
              <div style={{ fontSize:11, color:'#475569', marginBottom:10, fontStyle:'italic' }}>
                AI analysis not yet generated for this exception.
              </div>
            )}

            {/* Action buttons */}
            <div style={{ display:'flex', flexDirection:'column', gap:7 }}>
              {selected.status === 'pending' && !selected.ai_resolution && (
                <button
                  onClick={() => onAnalyse(selected.id)}
                  disabled={!!isBusy}
                  style={{ width:'100%', padding:'9px 12px', borderRadius:6, background:'rgba(59,130,246,.15)', border:'1px solid rgba(59,130,246,.4)', color:'#60a5fa', fontFamily:"'DM Mono'", fontSize:11, cursor: isBusy ? 'not-allowed' : 'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:8, opacity: isBusy ? .5 : 1, transition:'all .2s' }}
                >
                  {analysingId === selected.id
                    ? <><Spinner color="#60a5fa" /> Analysing with Claude…</>
                    : '🔍 Analyse with Claude AI'}
                </button>
              )}

              {selected.status === 'pending' && selected.ai_resolution && selected.confidence >= 80 && (
                <button
                  onClick={() => onResolve(selected.id, 'auto')}
                  disabled={!!isBusy}
                  style={{ width:'100%', padding:'9px 12px', borderRadius:6, background:'rgba(16,185,129,.18)', border:'1px solid rgba(16,185,129,.4)', color:'#10b981', fontFamily:"'DM Mono'", fontSize:11, cursor: isBusy ? 'not-allowed' : 'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:8, opacity: isBusy ? .5 : 1, transition:'all .2s' }}
                >
                  {resolvingId === selected.id
                    ? <><Spinner color="#10b981" /> Resolving…</>
                    : '✓ Auto-Resolve Exception'}
                </button>
              )}

              {selected.status === 'pending' && (
                <button
                  onClick={() => onEscalate(selected.id, 'Finance Manager')}
                  disabled={!!isBusy}
                  style={{ width:'100%', padding:'9px 12px', borderRadius:6, background:'transparent', border:'1px solid rgba(239,68,68,.35)', color:'#f87171', fontFamily:"'DM Mono'", fontSize:11, cursor: isBusy ? 'not-allowed' : 'pointer', opacity: isBusy ? .5 : 1, transition:'all .2s' }}
                >
                  ⬆ Escalate to Finance Manager
                </button>
              )}

              {selected.status === 'resolved' && (
                <div style={{ textAlign:'center', padding:'10px', fontSize:11, color:'#10b981', border:'1px solid rgba(16,185,129,.3)', borderRadius:6, background:'rgba(16,185,129,.06)' }}>
                  ✓ Exception resolved
                </div>
              )}
              {selected.status === 'escalated' && (
                <div style={{ textAlign:'center', padding:'10px', fontSize:11, color:'#ef4444', border:'1px solid rgba(239,68,68,.3)', borderRadius:6, background:'rgba(239,68,68,.06)' }}>
                  ⬆ Escalated for manual review
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
