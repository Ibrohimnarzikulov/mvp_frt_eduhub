import React, { createContext, useContext, useState, useEffect } from 'react'

const ThemeContext = createContext(null)
export const useTheme = () => useContext(ThemeContext)

const DARK = {
  '--color-bg':           '#0d1f0f',
  '--color-surface':      '#122314',
  '--color-card':         '#163018',
  '--color-border':       '#1f4022',
  '--color-primary':      '#1a4d1e',
  '--color-accent':       '#22c55e',
  '--color-accent-hover': '#16a34a',
  '--color-text':         '#f0fdf4',
  '--color-text-muted':   '#86efac',
  '--color-danger':       '#ef4444',
  '--color-amber':        '#f59e0b',
  '--color-icon':         '#f0fdf4',
}

const LIGHT = {
  '--color-bg':           '#f0fdf4',
  '--color-surface':      '#ffffff',
  '--color-card':         '#ffffff',
  '--color-border':       '#bbf7d0',
  '--color-primary':      '#ffffff',
  '--color-accent':       '#16a34a',
  '--color-accent-hover': '#15803d',
  '--color-text':         '#052e16',
  '--color-text-muted':   '#166534',
  '--color-danger':       '#ef4444',
  '--color-amber':        '#f59e0b',
  '--color-icon':         '#052e16',
  '--color-txt':'#ffffff'
}

const applyTheme = (vars) => {
  Object.entries(vars).forEach(([k, v]) =>
    document.documentElement.style.setProperty(k, v)
  )
}

export const ThemeProvider = ({ children }) => {
  const [mode, setMode] = useState(
    () => localStorage.getItem('eduhub-mode') || 'dark'
  )

  useEffect(() => {
    applyTheme(mode === 'dark' ? DARK : LIGHT)
    localStorage.setItem('eduhub-mode', mode)
  }, [mode])

  const toggle = () => setMode(m => m === 'dark' ? 'light' : 'dark')

  return (
    <ThemeContext.Provider value={{ mode, toggle }}>
      {children}
    </ThemeContext.Provider>
  )
}