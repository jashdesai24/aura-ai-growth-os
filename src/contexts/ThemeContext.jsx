import { createContext, useCallback, useEffect, useMemo, useState } from 'react'

// Owns dark/light mode as app-wide state. Reads the saved preference (or system
// preference on first visit) once, then keeps <html class="dark"> in sync so
// every Tailwind dark: utility across the app reacts automatically.
export const ThemeContext = createContext(null)

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    // Migrate from legacy key ('aura-theme') to new key ('vertexiq-theme')
    // transparently — existing users' preference is preserved on first load.
    const legacy = localStorage.getItem('aura-theme')
    if (legacy) {
      localStorage.setItem('vertexiq-theme', legacy)
      localStorage.removeItem('aura-theme')
      return legacy
    }
    const saved = localStorage.getItem('vertexiq-theme')
    if (saved) return saved
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    localStorage.setItem('vertexiq-theme', theme)
  }, [theme])

  const toggleTheme = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), [])

  // Memoized so consumers (Navbar, etc.) only re-render when theme itself
  // changes, not on every ThemeProvider render.
  const value = useMemo(() => ({ theme, toggleTheme, setTheme }), [theme, toggleTheme])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
