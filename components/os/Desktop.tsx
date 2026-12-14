'use client'

import { useState, useCallback } from 'react'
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
  id: WindowId | null
  label: string
  Icon: React.ComponentType<{ size?: number }>
}

const icons: DesktopIcon[] = [
  { id: 'about',      label: 'Journal',     Icon: IconUser },
  { id: 'projects',   label: 'My Projects', Icon: IconFolder },
  { id: 'skills',     label: 'Skills',      Icon: IconLaptop },
  { id: 'experience', label: 'Experience',  Icon: IconGradCap },
  { id: 'contact',    label: 'Contact Me',  Icon: IconEnvelope },
  { id: 'resume',     label: 'Resume',      Icon: IconResume },
  { id: 'notepad',    label: 'Notepad',     Icon: IconNotepad },
]

export default function Desktop() {
  const { openWindow, windows } = useWindowManager()
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null)

  const handleDoubleClick = (id: WindowId) => {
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

      {/* Desktop icons — 2-column grid on the left */}
      <div
        className="desktop-icon-grid"
        role="grid"
        aria-label="Desktop shortcuts"
        style={{
          position: 'absolute',
          top: 10,
          left: 10,
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 110px)',
          gridAutoRows: 'auto',
          gap: 4,
          zIndex: 1,
        }}
      >
        {icons.map(icon => icon.id && (
          <DesktopIconItem
            key={icon.id}
            label={icon.label}
            Icon={icon.Icon}
            onDoubleClick={() => handleDoubleClick(icon.id as WindowId)}
          />
        ))}
      </div>

      {/* read.md — top right */}
      <div style={{ position: 'absolute', top: 14, right: 16, zIndex: 1 }}>
        <DesktopIconItem label="read.md" Icon={IconReadme} onDoubleClick={() => openWindow('readme')} />
      </div>

      {/* Recycle bin — bottom right */}
      <div style={{ position: 'absolute', bottom: 86, right: 10, zIndex: 1 }}>
        <DesktopIconItem
          label="Recycle Bin"
          Icon={IconRecycleBin}
          onDoubleClick={() => openWindow('recyclebin')}
        />
      </div>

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

function DesktopIconItem({ label, Icon, onDoubleClick }: {
  label: string
  Icon: React.ComponentType<{ size?: number }>
  onDoubleClick: () => void
}) {
  const [selected, setSelected] = useState(false)

  // Arrow keys walk the 2-column grid; Enter/Space stands in for the double-click a
  // keyboard can't perform.
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      setSelected(false)
      onDoubleClick()
      return
    }

    const STEP: Record<string, number> = {
      ArrowRight: 1, ArrowDown: 2, ArrowLeft: -1, ArrowUp: -2,
    }
    const step = STEP[e.key]
    if (step === undefined) return

    const grid = e.currentTarget.parentElement
    if (!grid) return
    const items = Array.from(grid.querySelectorAll<HTMLElement>('.desktop-icon'))
    const next = items.indexOf(e.currentTarget) + step
    if (next < 0 || next >= items.length) return
    e.preventDefault()
    items[next].focus()
  }

  return (
    <div
      className={`desktop-icon${selected ? ' selected' : ''}`}
      role="gridcell"
      aria-label={`${label}, press Enter to open`}
      onClick={(e) => { e.stopPropagation(); setSelected(true) }}
      onDoubleClick={(e) => { e.stopPropagation(); setSelected(false); onDoubleClick() }}
      onKeyDown={handleKeyDown}
      onBlur={() => setSelected(false)}
      tabIndex={0}
    >
      {/* Icon with selection highlight */}
      <div style={{
        padding: 2,
        borderRadius: 2,
        background: selected ? 'rgba(49,106,197,0.5)' : 'transparent',
        border: selected ? '1px dotted rgba(255,255,255,0.8)' : '1px solid transparent',
        display: 'inline-block',
        lineHeight: 0,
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
      }}>
        {label}
      </span>
    </div>
  )
}
