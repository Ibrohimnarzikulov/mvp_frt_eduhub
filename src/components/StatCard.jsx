import React from 'react'

const StatCard = ({ icon, label, value, sub, color = 'accent' }) => {
  const colorMap = {
    accent: 'var(--color-accent)',
    danger: 'var(--color-danger)',
    amber:  'var(--color-amber)',
    muted:  'var(--color-text-muted)',
  }
  const c = colorMap[color] || colorMap.accent

  return (
    <div className="edu-card hover:scale-[1.02] cursor-default" style={{ borderColor: c + '33' }}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-2xl">{icon}</span>
        <span
          className="text-xs font-semibold px-2 py-0.5 rounded-full"
          style={{ background: c + '22', color: c }}
        >
          {label}
        </span>
      </div>
      <div className="text-3xl font-bold font-syne" style={{ color: c }}>{value}</div>
      {sub && <div className="text-xs mt-1" style={{ color: 'var(--color-text-muted)' }}>{sub}</div>}
    </div>
  )
}

export default StatCard
