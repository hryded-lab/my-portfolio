'use client'

import React, { createContext, useContext, useState, useCallback, useRef } from 'react'

export type WindowId = 'about' | 'projects' | 'skills' | 'experience' | 'contact' | 'resume' | 'minesweeper' | 'notepad' | 'paint' | 'recyclebin' | 'assistant' | 'mediaplayer' | 'cmdprompt' | 'browser' | 'minecraft' | 'settings' | 'messages' | 'readme'

export type WindowConfig = {
  id: WindowId
  title: string
  icon: string
  defaultSize: { width: number; height: number }
  /** Which side `defaultPosition.x` is measured from. Defaults to left. */
  anchor?: 'left' | 'right' | 'center'
  defaultPosition: { x: number; y: number }
}

/** Space kept clear at the bottom of the screen for the floating taskbar. */
export const WINDOW_BOTTOM_RESERVE = 88

/** Shrinks and shifts a window's default size and position so it sits fully above the taskbar. */
function fitToScreen(cfg: WindowConfig) {
  if (typeof window === 'undefined') return { size: cfg.defaultSize, position: cfg.defaultPosition }
  const width = Math.min(cfg.defaultSize.width, window.innerWidth - 16)
  const height = Math.min(cfg.defaultSize.height, window.innerHeight - WINDOW_BOTTOM_RESERVE - 8)
  const edge = cfg.anchor === 'right' ? window.innerWidth - width - cfg.defaultPosition.x
    : cfg.anchor === 'center' ? Math.round((window.innerWidth - width) / 2) + cfg.defaultPosition.x
    : cfg.defaultPosition.x
  const x = Math.max(8, Math.min(edge, window.innerWidth - width - 8))
  const y = Math.max(8, Math.min(cfg.defaultPosition.y, window.innerHeight - WINDOW_BOTTOM_RESERVE - height))
  return { size: { width, height }, position: { x, y } }
}

export const WINDOWS: Record<WindowId, WindowConfig> = {
  about: {
    id: 'about',
    title: 'Journal',
    icon: '👤',
    defaultSize: { width: 1100, height: 640 },
    anchor: 'center',
    defaultPosition: { x: 30, y: 36 },
  },
  projects: {
    id: 'projects',
    title: 'My Projects',
    icon: '📁',
    defaultSize: { width: 700, height: 500 },
    anchor: 'left',
    defaultPosition: { x: 250, y: 70 },
  },
  skills: {
    id: 'skills',
    title: 'Skills & Technologies',
    icon: '💻',
    defaultSize: { width: 740, height: 540 },
    anchor: 'right',
    defaultPosition: { x: 130, y: 90 },
  },
  experience: {
    id: 'experience',
    title: 'Experience & Education',
    icon: '🎓',
    defaultSize: { width: 580, height: 460 },
    anchor: 'left',
    defaultPosition: { x: 290, y: 110 },
  },
  contact: {
    id: 'contact',
    title: 'Contact Me',
    icon: '📧',
    defaultSize: { width: 500, height: 420 },
    anchor: 'right',
    defaultPosition: { x: 170, y: 120 },
  },
  resume: {
    id: 'resume',
    title: 'Resume · Hryday Lath.pdf',
    icon: '📄',
    defaultSize: { width: 700, height: 540 },
    anchor: 'left',
    defaultPosition: { x: 340, y: 60 },
  },
  minesweeper: {
    id: 'minesweeper',
    title: 'Minesweeper',
    icon: '💣',
    defaultSize: { width: 460, height: 520 },
    anchor: 'right',
    defaultPosition: { x: 150, y: 100 },
  },
  notepad: {
    id: 'notepad',
    title: 'Notepad',
    icon: '📋',
    defaultSize: { width: 500, height: 380 },
    anchor: 'left',
    defaultPosition: { x: 420, y: 150 },
  },
  paint: {
    id: 'paint',
    title: 'Paint',
    icon: '🎨',
    defaultSize: { width: 860, height: 600 },
    anchor: 'center',
    defaultPosition: { x: 0, y: 60 },
  },
  recyclebin: {
    id: 'recyclebin',
    title: 'Recycle Bin',
    icon: '🗑️',
    defaultSize: { width: 480, height: 320 },
    anchor: 'right',
    defaultPosition: { x: 300, y: 200 },
  },
  messages: {
    id: 'messages',
    title: 'Messages',
    icon: '💬',
    defaultSize: { width: 880, height: 580 },
    anchor: 'right',
    defaultPosition: { x: 190, y: 80 },
  },
  readme: {
    id: 'readme',
    title: 'read.md',
    icon: '📄',
    defaultSize: { width: 600, height: 460 },
    anchor: 'right',
    defaultPosition: { x: 160, y: 110 },
  },
  assistant: {
    id: 'assistant',
    title: 'Claude',
    icon: '✳️',
    defaultSize: { width: 960, height: 610 },
    anchor: 'left',
    defaultPosition: { x: 250, y: 50 },
  },
  mediaplayer: {
    id: 'mediaplayer',
    title: 'Spotify',
    icon: '🎵',
    defaultSize: { width: 880, height: 560 },
    anchor: 'center',
    defaultPosition: { x: 40, y: 90 },
  },
  cmdprompt: {
    id: 'cmdprompt',
    title: 'Command Prompt',
    icon: '>_',
    defaultSize: { width: 640, height: 420 },
    anchor: 'left',
    defaultPosition: { x: 320, y: 230 },
  },
  browser: {
    id: 'browser',
    title: 'Internet Explorer',
    icon: '🌐',
    defaultSize: { width: 740, height: 480 },
    anchor: 'right',
    defaultPosition: { x: 110, y: 90 },
  },
  settings: {
    id: 'settings',
    title: 'Settings',
    icon: '⚙️',
    defaultSize: { width: 800, height: 520 },
    anchor: 'right',
    defaultPosition: { x: 210, y: 100 },
  },
  minecraft: {
    id: 'minecraft',
    title: 'Minecraft Classic',
    icon: '⛏️',
    defaultSize: { width: 900, height: 580 },
    anchor: 'center',
    defaultPosition: { x: 0, y: 60 },
  },
}

type WindowState = {
  id: WindowId
  isOpen: boolean
  isMinimized: boolean
  isMaximized: boolean
  position: { x: number; y: number }
  size: { width: number; height: number }
  zIndex: number
}

type WMContext = {
  windows: Record<WindowId, WindowState>
  activeWindowId: WindowId | null
  openWindow: (id: WindowId) => void
  closeWindow: (id: WindowId) => void
  minimizeWindow: (id: WindowId) => void
  maximizeWindow: (id: WindowId) => void
  restoreWindow: (id: WindowId) => void
  focusWindow: (id: WindowId) => void
  setPosition: (id: WindowId, pos: { x: number; y: number }) => void
  setSize: (id: WindowId, size: { width: number; height: number }) => void
  topZ: number
}

const WindowManagerContext = createContext<WMContext | null>(null)

export function WindowManagerProvider({ children }: { children: React.ReactNode }) {
  const topZRef = useRef(100)
  const [topZ, setTopZ] = useState(100)
  const [activeWindowId, setActiveWindowId] = useState<WindowId | null>(null)

  const initState = (): Record<WindowId, WindowState> => {
    const state: Partial<Record<WindowId, WindowState>> = {}
    for (const [id, cfg] of Object.entries(WINDOWS)) {
      state[id as WindowId] = {
        id: id as WindowId,
        isOpen: false,
        isMinimized: false,
        isMaximized: false,
        position: { ...cfg.defaultPosition },
        size: { ...cfg.defaultSize },
        zIndex: 100,
      }
    }
    return state as Record<WindowId, WindowState>
  }

  const [windows, setWindows] = useState<Record<WindowId, WindowState>>(initState)

  const bumpZ = useCallback(() => {
    topZRef.current += 1
    setTopZ(topZRef.current)
    return topZRef.current
  }, [])

  const openWindow = useCallback((id: WindowId) => {
    const z = bumpZ()
    const fit = fitToScreen(WINDOWS[id])
    setWindows(prev => ({
      ...prev,
      [id]: { ...prev[id], isOpen: true, isMinimized: false, zIndex: z, position: fit.position, size: fit.size },
    }))
    setActiveWindowId(id)
  }, [bumpZ])

  const closeWindow = useCallback((id: WindowId) => {
    setWindows(prev => ({ ...prev, [id]: { ...prev[id], isOpen: false, isMinimized: false, isMaximized: false } }))
    setActiveWindowId(prev => prev === id ? null : prev)
  }, [])

  const minimizeWindow = useCallback((id: WindowId) => {
    setWindows(prev => ({ ...prev, [id]: { ...prev[id], isMinimized: true } }))
    setActiveWindowId(prev => prev === id ? null : prev)
  }, [])

  const maximizeWindow = useCallback((id: WindowId) => {
    setWindows(prev => ({ ...prev, [id]: { ...prev[id], isMaximized: true } }))
  }, [])

  const restoreWindow = useCallback((id: WindowId) => {
    const z = bumpZ()
    setWindows(prev => ({ ...prev, [id]: { ...prev[id], isMinimized: false, isMaximized: false, zIndex: z } }))
    setActiveWindowId(id)
  }, [bumpZ])

  const focusWindow = useCallback((id: WindowId) => {
    const z = bumpZ()
    setWindows(prev => ({ ...prev, [id]: { ...prev[id], zIndex: z, isMinimized: false } }))
    setActiveWindowId(id)
  }, [bumpZ])

  const setPosition = useCallback((id: WindowId, pos: { x: number; y: number }) => {
    setWindows(prev => ({ ...prev, [id]: { ...prev[id], position: pos } }))
  }, [])

  const setSize = useCallback((id: WindowId, size: { width: number; height: number }) => {
    setWindows(prev => ({ ...prev, [id]: { ...prev[id], size } }))
  }, [])

  return (
    <WindowManagerContext.Provider value={{ windows, activeWindowId, openWindow, closeWindow, minimizeWindow, maximizeWindow, restoreWindow, focusWindow, setPosition, setSize, topZ }}>
      {children}
    </WindowManagerContext.Provider>
  )
}

export function useWindowManager() {
  const ctx = useContext(WindowManagerContext)
  if (!ctx) throw new Error('useWindowManager must be used inside WindowManagerProvider')
  return ctx
}
