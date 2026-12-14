'use client'

import { createContext, useContext, useState, useEffect } from 'react'

export type AppTheme = {
  mode: 'dark' | 'light'
  bg: string
  bgSecondary: string
  bgCard: string
  bgCardHover: string
  bgInput: string
  border: string
  borderLight: string
  text: string
  textSecondary: string
  textMuted: string
  accent: string
  accentBg: string
  accentBorder: string
  success: string
  successBg: string
  error: string
  errorBg: string
  tagBg: string
  tagBorder: string
  tagText: string
  headerBg: string
  selectedBg: string
  selectedText: string
  progressTrack: string
  menuBar: string
  menuBarText: string
  menuBarHover: string
  statusBar: string
  statusBarText: string
}

export const darkTheme: AppTheme = {
  mode: 'dark',
  bg: '#1e232a',
  bgSecondary: '#232930',
  bgCard: 'rgba(255,255,255,0.04)',
  bgCardHover: 'rgba(255,255,255,0.07)',
  bgInput: '#171b21',
  border: '#3b434c',
  borderLight: 'rgba(255,255,255,0.08)',
  text: '#e8edf2',
  textSecondary: 'rgba(232,237,242,0.72)',
  textMuted: 'rgba(232,237,242,0.42)',
  accent: '#6cb2ff',
  accentBg: 'rgba(108,178,255,0.10)',
  accentBorder: 'rgba(108,178,255,0.32)',
  success: '#A8FF78',
  successBg: 'rgba(168,255,120,0.1)',
  error: '#ff5566',
  errorBg: 'rgba(255,85,102,0.1)',
  tagBg: 'rgba(108,178,255,0.10)',
  tagBorder: 'rgba(108,178,255,0.28)',
  tagText: '#6cb2ff',
  headerBg: '#232930',
  selectedBg: 'rgba(255,200,40,0.20)',
  selectedText: '#e8edf2',
  progressTrack: 'rgba(255,255,255,0.05)',
  menuBar: '#232930',
  menuBarText: 'rgba(232,237,242,0.72)',
  menuBarHover: 'rgba(255,255,255,0.08)',
  statusBar: '#232930',
  statusBarText: 'rgba(232,237,242,0.42)',
}

export const lightTheme: AppTheme = {
  mode: 'light',
  bg: '#ffffff',
  bgSecondary: '#f5f6f8',
  bgCard: '#ffffff',
  bgCardHover: '#f2f3f5',
  bgInput: '#ffffff',
  border: '#c4c9ce',
  borderLight: '#e6e9ec',
  text: '#1c2126',
  textSecondary: '#4a5259',
  textMuted: '#9aa0a6',
  accent: '#0067c0',
  accentBg: 'rgba(9,105,218,0.06)',
  accentBorder: 'rgba(9,105,218,0.2)',
  success: '#1a7f37',
  successBg: 'rgba(26,127,55,0.08)',
  error: '#cf222e',
  errorBg: 'rgba(207,34,46,0.08)',
  tagBg: '#ddf4ff',
  tagBorder: '#54aeff66',
  tagText: '#0969da',
  headerBg: '#f5f6f8',
  selectedBg: 'rgba(255,200,40,0.30)',
  selectedText: '#1c2126',
  progressTrack: '#eaeef2',
  menuBar: '#f5f6f8',
  menuBarText: '#4a5259',
  menuBarHover: '#e6e9ec',
  statusBar: '#f5f6f8',
  statusBarText: '#9aa0a6',
}

type ThemeContextType = {
  t: AppTheme
  toggle: () => void
}

const ThemeContext = createContext<ThemeContextType>({
  t: darkTheme,
  toggle: () => {},
})

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [t, setT] = useState<AppTheme>(darkTheme)
  const toggle = () => setT(prev => prev.mode === 'dark' ? lightTheme : darkTheme)

  // The theme object only drives inline styles. Everything themed through CSS
  // variables — the brutal and aero token blocks — keys off data-theme on <html>,
  // which nothing was setting, so those surfaces never followed the toggle.
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', t.mode)
  }, [t.mode])
  return (
    <ThemeContext.Provider value={{ t, toggle }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  return useContext(ThemeContext)
}
