import { useEffect, useState } from 'react'

export default function Toast({ message, type = 'success', onDone }) {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const t = setTimeout(() => { setVisible(false); setTimeout(onDone, 300) }, 2600)
    return () => clearTimeout(t)
  }, [onDone])

  const colors = {
    success: { border: '#10b981', color: '#10b981', bg: 'rgba(16,185,129,.08)' },
    error:   { border: '#ef4444', color: '#ef4444', bg: 'rgba(239,68,68,.08)' },
    info:    { border: '#3b82f6', color: '#3b82f6', bg: 'rgba(59,130,246,.08)' },
  }
  const c = colors[type] || colors.info

  return (
    <div style={{
      position:'fixed', bottom:24, right:24, zIndex:1000,
      padding:'12px 18px', borderRadius:8,
      background:`${c.bg}`, backdropFilter:'blur(8px)',
      border:`1px solid ${c.border}`, color:c.color,
      fontFamily:"'DM Mono'", fontSize:12,
      boxShadow:'0 8px 32px rgba(0,0,0,.4)',
      opacity: visible ? 1 : 0,
      transform: visible ? 'translateY(0)' : 'translateY(8px)',
      transition:'all .3s',
      maxWidth:360,
    }}>
      {message}
    </div>
  )
}
