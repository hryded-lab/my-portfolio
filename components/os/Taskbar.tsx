'use client'

import { useState, useEffect, useRef, type ComponentType } from 'react'
import { useWindowManager, type WindowId, WINDOWS } from '@/lib/windowManager'
import StartMenu from './StartMenu'
import SysTrayBalloon from './SysTrayBalloon'
import { ClaudeAppIcon } from '@/components/claude/ClaudeIcon'
import { MessagesAppIcon } from '@/components/messages/MessagesIcon'
import {
  IconUser, IconFolder, IconLaptop, IconGradCap, IconEnvelope, IconResume, IconNotepad,
  IconPaint, IconMine, IconMusicPlayer, IconCmdPrompt, IconIE, IconMyComputer,
  IconRecycleBin, IconMinecraft,
} from './XPIcons'
import { setSoundsEnabled, getSoundsEnabled, playClick } from '@/lib/sounds'
import { useTheme } from '@/lib/themeContext'

const FONT = "'DM Sans', system-ui, sans-serif"
export const TASKBAR_HEIGHT = 58
const ICON_SIZE = 35

type IconComp = ComponentType<{ size?: number }>

// Icon per window; anything missing falls back to the window's emoji.
const APP_ICONS: Partial<Record<WindowId, IconComp>> = {
  about: IconUser,
  projects: IconFolder,
  skills: IconLaptop,
  experience: IconGradCap,
  contact: IconEnvelope,
  resume: IconResume,
  notepad: IconNotepad,
  paint: IconPaint,
  minesweeper: IconMine,
  mediaplayer: IconMusicPlayer,
  cmdprompt: IconCmdPrompt,
  browser: IconIE,
  settings: IconMyComputer,
  recyclebin: IconRecycleBin,
  minecraft: IconMinecraft,
  assistant: ClaudeAppIcon,
  messages: MessagesAppIcon,
}

const PINNED: WindowId[] = [
  'about', 'projects', 'skills', 'experience', 'contact', 'resume', 'mediaplayer', 'assistant', 'messages', 'notepad', 'minesweeper',
]

const MENU_LABELS: Partial<Record<WindowId, string>> = { browser: 'My Tools' }

function appLabel(id: WindowId) {
  return MENU_LABELS[id] ?? WINDOWS[id].title.split('·')[0].trim()
}

export default function Taskbar({ onShutdown }: { onShutdown?: () => void }) {
  const { windows, openWindow, focusWindow, restoreWindow, minimizeWindow, activeWindowId } = useWindowManager()
  const { t, toggle: toggleTheme } = useTheme()
  const [startOpen, setStartOpen] = useState(false)
  const [soundsOn, setSoundsOn] = useState(getSoundsEnabled())
  const [showVolTooltip, setShowVolTooltip] = useState(false)
  const [battery, setBattery] = useState<{ level: number; charging: boolean } | null>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)

  useEffect(() => {
    const onChange = () => setIsFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {})
    } else {
      document.exitFullscreen().catch(() => {})
    }
  }

  useEffect(() => {
    if (typeof navigator === 'undefined') return
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const nav = navigator as any
    if (!nav.getBattery) return
    nav.getBattery().then((b: { level: number; charging: boolean; addEventListener(t: string, fn: () => void): void }) => {
      const update = () => setBattery({ level: Math.round(b.level * 100), charging: b.charging })
      update()
      b.addEventListener('levelchange', update)
      b.addEventListener('chargingchange', update)
    })
  }, [])

  const openWindows = (Object.values(windows) as Array<typeof windows[WindowId]>).filter(w => w.isOpen)
  const extraOpen = openWindows.map(w => w.id).filter(id => !PINNED.includes(id))
  const apps = [...PINNED, ...extraOpen]

  const handleAppClick = (id: WindowId) => {
    playClick()
    const w = windows[id]
    if (!w.isOpen) openWindow(id)
    else if (w.isMinimized) restoreWindow(id)
    else if (activeWindowId === id) minimizeWindow(id)
    else focusWindow(id)
  }

  const openSettings = () => {
    playClick()
    if (!windows.settings.isOpen) openWindow('settings')
    else if (windows.settings.isMinimized) restoreWindow('settings')
    else focusWindow('settings')
  }

  const toggleSounds = () => {
    const next = !soundsOn
    setSoundsOn(next)
    setSoundsEnabled(next)
    if (next) playClick()
  }

  return (
    <>
      {startOpen && <StartMenu onClose={() => setStartOpen(false)} onShutdown={onShutdown} />}
      <SysTrayBalloon />

      <div
        className="xp-taskbar"
        style={{
          position: 'fixed',
          bottom: 10, left: 14, right: 14,
          height: TASKBAR_HEIGHT,
          background: 'var(--tb-bg)',
          backdropFilter: 'blur(26px) saturate(1.9) brightness(1.06)',
          WebkitBackdropFilter: 'blur(26px) saturate(1.9) brightness(1.06)',
          border: '1px solid var(--tb-border)',
          borderRadius: 24,
          boxShadow: 'var(--tb-shadow)',
          color: 'var(--tb-fg)',
          fontFamily: FONT,
          display: 'flex',
          alignItems: 'center',
          zIndex: 99999,
          userSelect: 'none',
          transition: 'background 0.25s, border-color 0.25s',
        }}
      >
        {/* Balances the tray so the app row sits in the true centre */}
        <div style={{ flex: 1, minWidth: 0 }} />

        {/* ── Start + pinned and running apps ── */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 2, flexShrink: 0 }}>
          <StartButton
            onClick={() => { playClick(); setStartOpen(!startOpen) }}
            active={startOpen}
          />
          {apps.map(id => {
            const w = windows[id]
            return (
              <AppButton
                key={id}
                id={id}
                label={appLabel(id)}
                running={w.isOpen}
                active={w.isOpen && !w.isMinimized && activeWindowId === id}
                onClick={() => handleAppClick(id)}
              />
            )
          })}
        </div>

        {/* ── System tray ── */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 2, padding: '0 6px 0 0' }}>
            {battery !== null && (
              <SysTrayIcon title={`Battery: ${battery.level}%${battery.charging ? ' (charging)' : ''}`} wide>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <div style={{
                    width: 16, height: 9, border: '1.2px solid currentColor', borderRadius: 2.5,
                    position: 'relative', display: 'flex', alignItems: 'center', padding: 1,
                  }}>
                    <div style={{
                      position: 'absolute', right: -3.5, top: '50%', transform: 'translateY(-50%)',
                      width: 2, height: 4, background: 'currentColor', borderRadius: '0 1px 1px 0',
                    }} />
                    <div style={{
                      height: '100%',
                      width: `${battery.level}%`,
                      background: battery.level > 20 ? (battery.charging ? '#22c55e' : 'currentColor') : '#ef4444',
                      borderRadius: 1,
                      transition: 'width 0.3s',
                    }} />
                  </div>
                  <span style={{ fontSize: 10.5, lineHeight: 1 }}>{battery.level}%</span>
                </div>
              </SysTrayIcon>
            )}

            <SysTrayIcon title="Network: Connected">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <rect x="1" y="9" width="2" height="5" rx="0.6" />
                <rect x="4" y="7" width="2" height="7" rx="0.6" />
                <rect x="7" y="5" width="2" height="9" rx="0.6" />
                <rect x="10" y="3" width="2" height="11" rx="0.6" />
                <rect x="13" y="1" width="2" height="13" rx="0.6" />
              </svg>
            </SysTrayIcon>

            <div style={{ position: 'relative' }}>
              <SysTrayIcon
                title={soundsOn ? 'Volume, click to mute' : 'Volume muted, click to unmute'}
                onClick={toggleSounds}
                onMouseEnter={() => setShowVolTooltip(true)}
                onMouseLeave={() => setShowVolTooltip(false)}
              >
                {soundsOn ? (
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <polygon points="2,5 2,11 5,11 9,14 9,2 5,5" fill="currentColor" />
                    <path d="M10.5 5.5 Q13 8 10.5 10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    <path d="M12 3.5 Q16 8 12 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <polygon points="2,5 2,11 5,11 9,14 9,2 5,5" fill="currentColor" opacity="0.5" />
                    <line x1="11" y1="6" x2="15" y2="10" stroke="#ef4444" strokeWidth="1.5" strokeLinecap="round" />
                    <line x1="15" y1="6" x2="11" y2="10" stroke="#ef4444" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                )}
              </SysTrayIcon>
              {showVolTooltip && (
                <Popover style={{ bottom: 56, right: -6, padding: '4px 9px', fontSize: 11.5, whiteSpace: 'nowrap', pointerEvents: 'none' }}>
                  {soundsOn ? 'Click to mute' : 'Click to unmute'}
                </Popover>
              )}
            </div>

            <CalendarWidget />

            <SysTrayIcon title={t.mode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'} onClick={toggleTheme}>
              {t.mode === 'dark' ? (
                <svg width="15" height="15" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
                  <circle cx="7" cy="7" r="2.8" fill="currentColor" />
                  <path d="M7 0.8v1.4M7 11.8v1.4M0.8 7h1.4M11.8 7h1.4M2.6 2.6l1 1M10.4 10.4l1 1M11.4 2.6l-1 1M3.6 10.4l-1 1" />
                </svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
                  <path d="M11.5 8.5A5 5 0 0 1 5.5 2.5a5 5 0 1 0 6 6z" />
                </svg>
              )}
            </SysTrayIcon>

            <SysTrayIcon title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'} onClick={toggleFullscreen}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                {isFullscreen ? (
                  <>
                    <polyline points="5,1 5,5 1,5" /><polyline points="9,1 9,5 13,5" />
                    <polyline points="5,13 5,9 1,9" /><polyline points="9,13 9,9 13,9" />
                  </>
                ) : (
                  <>
                    <polyline points="1,5 1,1 5,1" /><polyline points="13,5 13,1 9,1" />
                    <polyline points="1,9 1,13 5,13" /><polyline points="13,9 13,13 9,13" />
                  </>
                )}
              </svg>
            </SysTrayIcon>

            <SysTrayIcon title="Settings" onClick={openSettings}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
              </svg>
            </SysTrayIcon>

            <ClockDisplay />
          </div>

          {/* Show desktop sliver, like the far-right edge of Windows */}
          <ShowDesktop onClick={() => openWindows.forEach(w => minimizeWindow(w.id))} />
        </div>
      </div>
    </>
  )
}

// ── Sub-components ─────────────────────────────────────────────────────────────

function Popover({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div
      style={{
        position: 'absolute',
        background: 'var(--tb-pop)',
        backdropFilter: 'blur(24px) saturate(1.6)',
        WebkitBackdropFilter: 'blur(24px) saturate(1.6)',
        border: '1px solid var(--tb-pop-border)',
        borderRadius: 10,
        boxShadow: '0 8px 28px rgba(0,0,0,0.28)',
        color: 'var(--tb-fg)',
        fontFamily: FONT,
        zIndex: 100000,
        ...style,
      }}
    >
      {children}
    </div>
  )
}

function StartButton({ onClick, active }: { onClick: () => void; active: boolean }) {
  const [hovered, setHovered] = useState(false)
  return (
    <button
      aria-label="Start"
      title="Start"
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        width: 50, height: 46,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: active ? 'var(--tb-press)' : hovered ? 'var(--tb-hover)' : 'transparent',
        border: 'none', borderRadius: 8, cursor: 'pointer', padding: 0,
        transition: 'background 0.12s, transform 0.12s',
        transform: active ? 'scale(0.94)' : 'none',
      }}
    >
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, width: 25, height: 25 }}>
        <div style={{ background: 'linear-gradient(135deg, #ff6a5c, #e0322a)', borderRadius: '4px 1px 1px 1px' }} />
        <div style={{ background: 'linear-gradient(135deg, #6fe07a, #2ea83c)', borderRadius: '1px 4px 1px 1px' }} />
        <div style={{ background: 'linear-gradient(135deg, #5aa9ff, #1f6fe0)', borderRadius: '1px 1px 1px 4px' }} />
        <div style={{ background: 'linear-gradient(135deg, #ffd45a, #f0a216)', borderRadius: '1px 1px 4px 1px' }} />
      </div>
    </button>
  )
}

function AppButton({ id, label, running, active, onClick }: {
  id: WindowId
  label: string
  running: boolean
  active: boolean
  onClick: () => void
}) {
  const [hovered, setHovered] = useState(false)
  const Icon = APP_ICONS[id]
  return (
    <button
      title={label}
      aria-label={label}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'relative',
        width: 50, height: 46,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: active ? 'var(--tb-active)' : hovered ? 'var(--tb-hover)' : 'transparent',
        border: 'none', borderRadius: 8, cursor: 'pointer', padding: 0,
        transition: 'background 0.12s',
        animation: 'taskbarBtnIn 0.18s ease-out both',
      }}
    >
      <span
        style={{
          display: 'flex', lineHeight: 0,
          transform: hovered && !active ? 'translateY(-1px)' : 'none',
          transition: 'transform 0.12s',
          opacity: running || hovered ? 1 : 0.92,
        }}
      >
        {Icon ? <Icon size={ICON_SIZE} /> : <span style={{ fontSize: 22, lineHeight: 1 }}>{WINDOWS[id].icon}</span>}
      </span>
      {running && (
        <span
          aria-hidden
          style={{
            position: 'absolute', bottom: 2, left: '50%',
            width: active ? 16 : 6, height: 3, borderRadius: 2,
            transform: 'translateX(-50%)',
            background: active ? 'var(--tb-accent)' : 'var(--tb-dot)',
            transition: 'width 0.18s, background 0.18s',
          }}
        />
      )}
    </button>
  )
}

function SysTrayIcon({ title, onClick, onMouseEnter, onMouseLeave, wide, children }: {
  title?: string
  onClick?: () => void
  onMouseEnter?: () => void
  onMouseLeave?: () => void
  wide?: boolean
  children: React.ReactNode
}) {
  const [hovered, setHovered] = useState(false)
  return (
    <div
      title={title}
      onClick={onClick}
      onMouseEnter={() => { setHovered(true); onMouseEnter?.() }}
      onMouseLeave={() => { setHovered(false); onMouseLeave?.() }}
      style={{
        minWidth: 30, height: 34, padding: wide ? '0 8px' : 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: hovered && onClick ? 'var(--tb-hover)' : 'transparent',
        color: 'var(--tb-fg)',
        borderRadius: 7,
        cursor: onClick ? 'pointer' : 'default',
        transition: 'background 0.12s',
      }}
    >
      {children}
    </div>
  )
}

function ShowDesktop({ onClick }: { onClick: () => void }) {
  const [hovered, setHovered] = useState(false)
  return (
    <div
      title="Show desktop"
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        width: 10, height: '100%', marginLeft: 4, flexShrink: 0, borderRadius: '0 23px 23px 0',
        borderLeft: '1px solid var(--tb-border)',
        background: hovered ? 'var(--tb-press)' : 'transparent',
        cursor: 'pointer',
        transition: 'background 0.12s',
      }}
    />
  )
}

// ── Calendar Widget ───────────────────────────────────────────────────────────
const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December']
const DAY_NAMES   = ['Su','Mo','Tu','We','Th','Fr','Sa']

function CalendarWidget() {
  const [open, setOpen]   = useState(false)
  const now               = new Date()
  const [year,  setYear]  = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth())
  const ref               = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const id = setTimeout(() => document.addEventListener('mousedown', handler), 10)
    return () => { clearTimeout(id); document.removeEventListener('mousedown', handler) }
  }, [open])

  const prevMonth = () => { if (month === 0) { setMonth(11); setYear(y => y - 1) } else setMonth(m => m - 1) }
  const nextMonth = () => { if (month === 11) { setMonth(0); setYear(y => y + 1) } else setMonth(m => m + 1) }

  const firstDow    = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const isToday     = (d: number) => d === now.getDate() && month === now.getMonth() && year === now.getFullYear()

  const cells: (number | null)[] = [...Array(firstDow).fill(null), ...Array.from({length: daysInMonth}, (_, i) => i + 1)]
  while (cells.length % 7 !== 0) cells.push(null)

  const navBtn = { background: 'none', border: 'none', color: 'var(--tb-fg)', cursor: 'pointer', fontSize: 16, padding: '0 8px', lineHeight: 1 } as const

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <SysTrayIcon title="Calendar" onClick={() => setOpen(o => !o)}>
        <svg width="15" height="15" viewBox="0 0 14 14" fill="none" stroke="currentColor">
          <rect x="0.7" y="1.7" width="12.6" height="11.6" rx="1.8" strokeWidth="1.1" />
          <line x1="4" y1="0.6" x2="4" y2="3" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="10" y1="0.6" x2="10" y2="3" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="0.7" y1="5.2" x2="13.3" y2="5.2" strokeWidth="1" />
          <circle cx="4.2" cy="8.2" r="0.7" fill="currentColor" stroke="none" />
          <circle cx="7" cy="8.2" r="0.7" fill="currentColor" stroke="none" />
          <circle cx="9.8" cy="8.2" r="0.7" fill="currentColor" stroke="none" />
          <circle cx="4.2" cy="10.7" r="0.7" fill="currentColor" stroke="none" />
          <circle cx="7" cy="10.7" r="0.7" fill="currentColor" stroke="none" />
        </svg>
      </SysTrayIcon>

      {open && (
        <Popover style={{ bottom: 56, right: -40, width: 252, padding: '12px 12px 10px', userSelect: 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <button onClick={prevMonth} style={navBtn} aria-label="Previous month">‹</button>
            <span style={{ fontSize: 13, fontWeight: 600 }}>{MONTH_NAMES[month]} {year}</span>
            <button onClick={nextMonth} style={navBtn} aria-label="Next month">›</button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2, marginBottom: 4 }}>
            {DAY_NAMES.map(d => (
              <div key={d} style={{ textAlign: 'center', fontSize: 10.5, color: 'var(--tb-fg-dim)', padding: '2px 0' }}>{d}</div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2 }}>
            {cells.map((d, i) => (
              <div key={i} style={{
                textAlign: 'center', fontSize: 12,
                padding: '6px 0',
                borderRadius: '50%',
                color: d && isToday(d) ? '#fff' : 'var(--tb-fg)',
                background: d && isToday(d) ? 'var(--tb-accent)' : 'transparent',
                fontWeight: d && isToday(d) ? 700 : 400,
              }}>
                {d ?? ''}
              </div>
            ))}
          </div>

          <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid var(--tb-pop-border)', fontSize: 11, color: 'var(--tb-fg-dim)', textAlign: 'center' }}>
            {now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          </div>
        </Popover>
      )}
    </div>
  )
}

// Owns its own interval so the rest of the Taskbar never re-renders every tick.
function ClockDisplay() {
  const [time, setTime] = useState('')
  const [shortDate, setShortDate] = useState('')
  const [fullDate, setFullDate] = useState('')

  useEffect(() => {
    const update = () => {
      const now = new Date()
      setTime(now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }))
      setShortDate(now.toLocaleDateString('en-GB').replace(/\//g, '-'))
      setFullDate(now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }))
    }
    update()
    const id = setInterval(update, 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <div
      title={fullDate}
      style={{
        textAlign: 'right', lineHeight: 1.3, padding: '0 10px', minWidth: 78,
        fontSize: 13, color: 'var(--tb-fg)',
        cursor: 'var(--cursor-point)',
      }}
    >
      <div>{time}</div>
      <div style={{ color: 'var(--tb-fg-dim)', fontSize: 12 }}>{shortDate}</div>
    </div>
  )
}
