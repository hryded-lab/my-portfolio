'use client'

import { useState, useCallback, useEffect, useRef, useSyncExternalStore } from 'react'
import { useWindowManager, type WindowId } from '@/lib/windowManager'
import DesktopContextMenu from './DesktopContextMenu'
import BlissWallpaper from './BlissWallpaper'
import Ambient from './ambient/Ambient'
import { IconReadme } from './ReadmeIcon'
import {
  IconUser, IconFolder, IconLaptopSkills as IconLaptop, IconGradCap,
  IconEnvelope, IconNotepad, IconResume,
  IconRecycleBin,
} from './XPIcons'


type DesktopIcon = {
  key: string
  window: WindowId
  label: string
  Icon: React.ComponentType<{ size?: number }>
}

const ICON_W = 72
const ICON_H = 92
const TASKBAR_CLEAR = 86

const icons: DesktopIcon[] = [
  { key: 'about',      window: 'about',      label: 'Journal',     Icon: IconUser },
  { key: 'projects',   window: 'projects',   label: 'My Projects', Icon: IconFolder },
  { key: 'skills',     window: 'skills',     label: 'Skills',      Icon: IconLaptop },
  { key: 'experience', window: 'experience', label: 'Experience',  Icon: IconGradCap },
  { key: 'contact',    window: 'contact',    label: 'Contact Me',  Icon: IconEnvelope },
  { key: 'resume',     window: 'resume',     label: 'Resume',      Icon: IconResume },
  { key: 'notepad',    window: 'notepad',    label: 'Notepad',     Icon: IconNotepad },
  { key: 'readme',     window: 'readme',     label: 'read.md',     Icon: IconReadme },
  { key: 'recyclebin', window: 'recyclebin', label: 'Recycle Bin', Icon: IconRecycleBin },
]

type Pos = { x: number; y: number }

function defaultPositions(): Record<string, Pos> {
  const W = window.innerWidth
  const H = window.innerHeight
  const out: Record<string, Pos> = {}
  icons.slice(0, 7).forEach((icon, i) => {
    out[icon.key] = { x: 10 + (i % 2) * 88, y: 10 + Math.floor(i / 2) * 100 }
  })
  out.readme = { x: W - ICON_W - 24, y: 14 }
  out.recyclebin = { x: W - ICON_W - 18, y: H - ICON_H - TASKBAR_CLEAR }
  return out
}

function loadPositions(): Record<string, Pos> {
  if (typeof window === 'undefined') return {}
  return defaultPositions()
}

// The icon being dragged shoves any icon it runs into, and shoved icons shove the next
// one along, so nothing ever sits on top of anything else.
const BOX_W = 84
const BOX_H = 98

function resolvePush(all: Record<string, Pos>, movedKey: string, to: Pos): Record<string, Pos> {
  const next: Record<string, Pos> = { ...all, [movedKey]: clamp(to) }
  const queue = [movedKey]
  let guard = 0
  while (queue.length && guard++ < 60) {
    const mKey = queue.shift() as string
    const m = next[mKey]
    for (const k of Object.keys(next)) {
      if (k === mKey) continue
      const o = next[k]
      const dx = o.x - m.x
      const dy = o.y - m.y
      const penX = BOX_W - Math.abs(dx)
      const penY = BOX_H - Math.abs(dy)
      if (penX <= 0 || penY <= 0) continue
      // Push along the axis that needs the least movement, away from the mover.
      let moved: Pos
      if (penX <= penY) moved = { x: o.x + (dx >= 0 ? penX : -penX), y: o.y }
      else moved = { x: o.x, y: o.y + (dy >= 0 ? penY : -penY) }
      let c = clamp(moved)
      // Pinned against a screen edge: slide it sideways along the wall instead.
      if (Math.abs(c.x - m.x) < BOX_W && Math.abs(c.y - m.y) < BOX_H) {
        const alt = penX <= penY
          ? { x: o.x, y: o.y + (dy >= 0 ? penY : -penY) }
          : { x: o.x + (dx >= 0 ? penX : -penX), y: o.y }
        c = clamp(alt)
      }
      next[k] = c
      queue.push(k)
    }
  }
  return next
}

// Server renders no icons; the client fills them in once it knows the screen size.
const subscribeNever = () => () => {}

function clamp(pos: Pos): Pos {
  return {
    x: Math.max(0, Math.min(pos.x, window.innerWidth - ICON_W)),
    y: Math.max(0, Math.min(pos.y, window.innerHeight - ICON_H - TASKBAR_CLEAR + 20)),
  }
}

export default function Desktop() {
  const { openWindow, windows } = useWindowManager()
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null)
  const mounted = useSyncExternalStore(subscribeNever, () => true, () => false)
  const [positions, setPositions] = useState<Record<string, Pos>>(loadPositions)

  useEffect(() => {
    const onResize = () => setPositions(prev => Object.fromEntries(Object.entries(prev).map(([k, v]) => [k, clamp(v)])))
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const moveIcon = useCallback((key: string, pos: Pos) => {
    setPositions(prev => resolvePush(prev, key, pos))
  }, [])

  const handleOpen = (id: WindowId) => {
    if (windows[id].isOpen && !windows[id].isMinimized) return
    openWindow(id)
  }

  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    setContextMenu({ x: e.clientX, y: e.clientY })
  }, [])

  const handleDesktopClick = useCallback(() => {
    setContextMenu(null)
  }, [])

  return (
    <div
      onContextMenu={handleContextMenu}
      onClick={handleDesktopClick}
      style={{ position: 'fixed', inset: 0, overflow: 'hidden' }}
    >
      {/* Original SVG landscape wallpaper */}
      <BlissWallpaper />

      <Ambient />

      {/* Desktop icons — drag them anywhere; positions are remembered */}
      {mounted && icons.map(icon => (
        <DesktopIconItem
          key={icon.key}
          label={icon.label}
          Icon={icon.Icon}
          pos={clamp(positions[icon.key] ?? { x: 10, y: 10 })}
          onMove={pos => moveIcon(icon.key, pos)}
          onDrop={pos => moveIcon(icon.key, pos)}
          onOpen={() => handleOpen(icon.window)}
        />
      ))}

      {/* Credits */}
      <div
        style={{
          position: 'absolute', bottom: 82, left: 10,
          maxWidth: 'min(52ch, 45vw)',
          color: 'rgba(255,255,255,0.6)', fontSize: 9, fontFamily: 'Tahoma, Arial',
          textShadow: '0 1px 3px rgba(0,0,0,0.95)', pointerEvents: 'none',
          zIndex: 1, textAlign: 'left', lineHeight: 1.6,
        }}
      >
        Wallpaper © <a href="https://grafismasakini.com/article/frutiger-aero-and-the-nostalgia-for-early-2000s-digital-aesthetics/en" target="_blank" rel="noopener noreferrer" style={{ color: 'rgba(255,255,255,0.6)', textDecoration: 'none', pointerEvents: 'auto' }}>grafismasakini.com</a>
        &nbsp;·&nbsp;
        Icons © <a href="https://www.pinterest.com/pin/897342294504788059/" target="_blank" rel="noopener noreferrer" style={{ color: 'rgba(255,255,255,0.6)', textDecoration: 'none', pointerEvents: 'auto' }}>Pinterest / XP icon set</a>
        &nbsp;·&nbsp;
        Paint powered by <a href="https://jspaint.app" target="_blank" rel="noopener noreferrer" style={{ color: 'rgba(255,255,255,0.6)', textDecoration: 'none', pointerEvents: 'auto' }}>jspaint.app</a>
        &nbsp;·&nbsp;
        Minesweeper inspired by © 1990 Microsoft Corporation
      </div>

      {/* Context menu */}
      {contextMenu && (
        <DesktopContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          onClose={() => setContextMenu(null)}
        />
      )}
    </div>
  )
}

function DesktopIconItem({ label, Icon, pos, onMove, onDrop, onOpen }: {
  label: string
  Icon: React.ComponentType<{ size?: number }>
  pos: Pos
  onMove: (pos: Pos) => void
  onDrop: (pos: Pos) => void
  onOpen: () => void
}) {
  const [selected, setSelected] = useState(false)
  const [dragging, setDragging] = useState(false)
  const drag = useRef<{ startX: number; startY: number; originX: number; originY: number; moved: boolean } | null>(null)
  const justDragged = useRef(false)

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { startX: e.clientX, startY: e.clientY, originX: pos.x, originY: pos.y, moved: false }
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.startX
    const dy = e.clientY - d.startY
    if (!d.moved && Math.hypot(dx, dy) < 5) return
    d.moved = true
    setDragging(true)
    setSelected(true)
    onMove({ x: d.originX + dx, y: d.originY + dy })
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    drag.current = null
    if (!d) return
    if (d.moved) {
      justDragged.current = true
      setDragging(false)
      onDrop({ x: d.originX + (e.clientX - d.startX), y: d.originY + (e.clientY - d.startY) })
    }
  }

  // Enter/Space stands in for the double-click a keyboard can't perform.
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      setSelected(false)
      onOpen()
    }
  }

  return (
    <div
      className={`desktop-icon${selected ? ' selected' : ''}`}
      role="button"
      aria-label={`${label}, press Enter to open`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onClick={(e) => {
        e.stopPropagation()
        if (justDragged.current) { justDragged.current = false; return }
        setSelected(true)
      }}
      onDoubleClick={(e) => {
        e.stopPropagation()
        if (justDragged.current) { justDragged.current = false; return }
        setSelected(false)
        onOpen()
      }}
      onKeyDown={handleKeyDown}
      onBlur={() => setSelected(false)}
      tabIndex={0}
      style={{
        position: 'absolute', left: pos.x, top: pos.y, zIndex: dragging ? 5 : 1,
        touchAction: 'none',
        transition: dragging ? 'none' : undefined,
        opacity: dragging ? 0.85 : 1,
      }}
    >
      {/* Icon with selection highlight */}
      <div style={{
        padding: 2,
        borderRadius: 2,
        background: selected ? 'rgba(49,106,197,0.5)' : 'transparent',
        border: selected ? '1px dotted rgba(255,255,255,0.8)' : '1px solid transparent',
        display: 'inline-block',
        lineHeight: 0,
        pointerEvents: 'none',
      }}>
        <Icon size={44} />
      </div>
      <span style={{
        color: '#fff',
        fontSize: 13,
        fontFamily: "'DM Sans', system-ui, sans-serif",
        textAlign: 'center',
        textShadow: '0 1px 3px rgba(0,0,0,1), 0 0 8px rgba(0,0,0,1), 1px 1px 0 rgba(0,0,0,0.8)',
        lineHeight: 1.3,
        padding: '2px 5px',
        background: selected ? 'rgba(49,106,197,0.75)' : 'transparent',
        borderRadius: 2,
        display: 'block',
        maxWidth: 106,
        // overflowWrap, not wordBreak — the latter splits inside words, which turned
        // "My Projects" into "My Projec / ts".
        overflowWrap: 'break-word',
        hyphens: 'none',
        pointerEvents: 'none',
      }}>
        {label}
      </span>
    </div>
  )
}
