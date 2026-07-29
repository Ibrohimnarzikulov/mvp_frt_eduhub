import React from 'react'

const getInitials = (name) => {
  if (!name) return '?'
  const parts = name.trim().split(' ')
  return parts.length >= 2
    ? parts[0][0].toUpperCase() + parts[1][0].toUpperCase()
    : name.slice(0, 2).toUpperCase()
}

const Avatar = ({
  src,
  name,
  size = 38,
  bg = 'var(--color-accent)',
  color = '#fff',
  fontSize,
  style,
  ...rest
}) => {
  const fs = fontSize || Math.round(size * 0.36)
  const common = {
    width: size,
    height: size,
    borderRadius: Math.round(size * 0.22),
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    ...style,
  }

  if (src) {
    return (
      <div style={common} {...rest}>
        <img
          src={src}
          alt={name || ''}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </div>
    )
  }

  return (
    <div
      style={{
        ...common,
        background: bg,
        color,
        fontSize: fs,
        fontWeight: 700,
        fontFamily: 'DM Sans, sans-serif',
      }}
      {...rest}
    >
      {getInitials(name)}
    </div>
  )
}

export default Avatar
