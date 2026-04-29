import { useEffect, useState, useCallback } from 'react'
import { useExceptions } from '../hooks/useExceptions.js'
import Header from '../components/Header.jsx'
import StatsPanel from '../components/StatsPanel.jsx'
import ExceptionRow from '../components/ExceptionRow.jsx'
import DetailPanel from '../components/DetailPanel.jsx'
import Toast from '../components/Toast.jsx'

const FILTERS = ['all','high','medium','payment','suspense','invoice','refund','premium','commission']

function Spinner({ color = '#3b82f6', size = 12 }) {
  return <div style={{ width:size, height:size, border:`2px solid #1e2740`, borderTopColor:color, borderRadius:'50%', animation:'spin .7s linear infinite', display:'inline-block', flexShrink:0 }} />
}

export default function Dashboard() {
  const {
    exceptions, logs, stats,
    loading, analysingId, resolvingId, batchRunning, error,
    fetchAll, analyse, resolve, escalate, batchResolve, reset
  } = useExceptions()

  const [selected, setSelected] = useState(null)
  const [filter, setFilter]     = useState('all')
  const [toast, setToast]       = useState(null)

  useEffect(() => { fetchAll() }, [fetchAll])

  // Keep selected in sync with refreshed data
  useEffect(() => {
    if (selected) {
      const updated = exceptions.find(e => e.id === selected.id)
      if (updated) setSelected(updated)
    }
  }, [exceptions])

  const notify = (message, type = 'success') => setToast({ message, type, key: Date.now() })

  const handleAnalyse = useCallback(async (id) => {
    const result = await analyse(id)
    if (result) notify(`Claude analysed ${id} — ${result.confidence}% confidence`)
    else notify('Analysis failed — check API key', 'error')
  }, [analyse])

  const handleResolve = useCallback(async (id, mode) => {
    const result = await resolve(id, mode)
    if (result) notify(`✓ ${id} resolved successfully`)
    else notify('Resolution failed', 'error')
  }, [resolve])

  const handleEscalate = useCallback(async (id, to) => {
    await escalate(id, to)
    notify(`⬆ ${id} escalated to ${to}`, 'info')
  }, [escalate])

  const handleBatch = useCallback(async () => {
    const result = await batchResolve()
    if (result) notify(`⚡ Batch complete — ${result.resolved} resolved, ${result.escalated} escalated`)
    else notify('Batch resolution failed', 'error')
  }, [batchResolve])

  const handleReset = useCallback(async () => {
    setSelected(null)
    await reset()
    notify('↺ Worklist reset — all exceptions restored', 'info')
  }, [reset])

  const filtered = exceptions.filter(e => {
    if (filter === 'all')    return true
    if (filter === 'high')   return e.severity === 'high'
    if (filter === 'medium') return e.severity === 'medium'
    return e.category === filter
  })

  return (
    <>
      <style>{`
        @keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.5;transform:scale(1.4)}}
        @keyframes slideIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
        @keyframes fadeIn{from{opacity:0;transform:translateX(6px)}to{opacity:1;transform:translateX(0)}}
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes shimmer{0%{opacity:.4}50%{opacity:.9}100%{opacity:.4}}
      `}</style>

      {/* BG Grid */}
      <div style={{ position:'fixed', inset:0, backgroundImage:'linear-gradient(rgba(59,130,246,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(59,130,246,.04) 1px,transparent 1px)', backgroundSize:'40px 40px', pointerEvents:'none', zIndex:0 }} />

      <div style={{ position:'relative', zIndex:1, display:'flex', flexDirection:'column', height:'100vh', overflow:'hidden' }}>
        <Header stats={stats} onReset={handleReset} />

        {error && (
          <div style={{ background:'rgba(239,68,68,.1)', border:'1px solid rgba(239,68,68,.3)', color:'#f87171', padding:'8px 24px', fontSize:11, display:'flex', alignItems:'center', gap:8 }}>
            <span>⚠</span> {error}
          </div>
        )}

        {loading && exceptions.length === 0 ? (
          <div style={{ display:'flex', alignItems:'center', justifyContent:'center', flex:1, gap:12, color:'#64748b' }}>
            <Spinner color="#3b82f6" size={18} />
            <span style={{ fontSize:13 }}>Loading BillingCenter exceptions…</span>
          </div>
        ) : (
          <div style={{ display:'grid', gridTemplateColumns:'250px 1fr 295px', flex:1, overflow:'hidden' }}>

            {/* Left stats */}
            <StatsPanel stats={stats} exceptions={exceptions} />

            {/* Centre worklist */}
            <div style={{ display:'flex', flexDirection:'column', overflow:'hidden' }}>
              {/* Filter bar */}
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'12px 22px', borderBottom:'1px solid #1e2740', gap:8, flexWrap:'wrap' }}>
                <div style={{ fontFamily:'Syne', fontWeight:700, fontSize:14 }}>
                  Exception Worklist <span style={{ fontSize:11, color:'#64748b', fontFamily:"'DM Mono'" }}>({filtered.length})</span>
                </div>
                <div style={{ display:'flex', gap:5, flexWrap:'wrap' }}>
                  {FILTERS.map(f => (
                    <button key={f} onClick={() => setFilter(f)} style={{
                      padding:'4px 10px', borderRadius:4,
                      background: filter === f ? 'rgba(59,130,246,.12)' : 'transparent',
                      color: filter === f ? '#3b82f6' : '#64748b',
                      border: `1px solid ${filter === f ? 'rgba(59,130,246,.4)' : '#1e2740'}`,
                      fontFamily:"'DM Mono'", fontSize:10, cursor:'pointer', textTransform:'uppercase', letterSpacing:.5, transition:'all .15s'
                    }}>{f}</button>
                  ))}
                </div>
              </div>

              {/* Rows */}
              <div style={{ flex:1, overflowY:'auto', padding:'14px 22px', display:'flex', flexDirection:'column', gap:7 }}>
                {filtered.length === 0 ? (
                  <div style={{ textAlign:'center', padding:'50px 0', color:'#64748b' }}>
                    <div style={{ fontSize:28, marginBottom:8 }}>✓</div>
                    <div style={{ fontSize:12 }}>No exceptions in this filter</div>
                  </div>
                ) : filtered.map((e, i) => (
                  <ExceptionRow
                    key={e.id} exc={e}
                    selected={selected?.id === e.id}
                    onSelect={setSelected}
                    analysingId={analysingId}
                    resolvingId={resolvingId}
                    delay={i * 0.03}
                  />
                ))}
              </div>

              {/* Action bar */}
              <div style={{ display:'flex', gap:8, padding:'12px 22px', borderTop:'1px solid #1e2740', background:'#0f131f' }}>
                <button
                  onClick={handleBatch}
                  disabled={batchRunning}
                  style={{ flex:1, padding:'10px 12px', borderRadius:6, background:'rgba(59,130,246,.15)', border:'1px solid rgba(59,130,246,.35)', color:'#60a5fa', fontFamily:"'DM Mono'", fontSize:11, cursor: batchRunning ? 'not-allowed' : 'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:7, opacity: batchRunning ? .7 : 1, transition:'all .2s' }}
                >
                  {batchRunning ? <><Spinner color="#60a5fa" /> Claude Batch Running…</> : '⚡ AI Batch Resolve All'}
                </button>
                <button
                  onClick={() => { fetchAll(); notify('Refreshed from BillingCenter', 'info') }}
                  style={{ flex:1, padding:'10px 12px', borderRadius:6, background:'transparent', border:'1px solid #1e2740', color:'#94a3b8', fontFamily:"'DM Mono'", fontSize:11, cursor:'pointer', transition:'all .2s' }}
                >
                  🔄 Refresh Worklist
                </button>
              </div>
            </div>

            {/* Right detail */}
            <DetailPanel
              selected={selected}
              logs={logs}
              analysingId={analysingId}
              resolvingId={resolvingId}
              onAnalyse={handleAnalyse}
              onResolve={handleResolve}
              onEscalate={handleEscalate}
            />
          </div>
        )}
      </div>

      {toast && (
        <Toast
          key={toast.key}
          message={toast.message}
          type={toast.type}
          onDone={() => setToast(null)}
        />
      )}
    </>
  )
}
