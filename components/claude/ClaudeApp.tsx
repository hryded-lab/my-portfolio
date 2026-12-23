'use client'

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useTheme } from '@/lib/themeContext'
import { useWindowManager } from '@/lib/windowManager'
import { playSend, playReceive } from '@/lib/sounds'
import Markdown from '@/components/log/Markdown'
import { ClaudeMark } from '@/components/claude/ClaudeIcon'
import {
  claudePages, memeChats, recruiterQuestions,
  type CannedChat, type ClaudePageCard,
} from '@/content/claude'

const TITLE_BAR = 32
const COMPACT_BELOW = 700
const MODELS = [
  { name: 'Mythos', note: 'Our most capable model, for ambitious work' },
  { name: 'Opus 5.5', note: 'Great for complex tasks' },
  { name: 'Sonnet 5.5', note: 'Fast and balanced' },
  { name: 'Haiku 5.5', note: 'Quick answers' },
]
const MODES = ['Auto', 'Fast', 'Max']

const PALETTE = {
  dark: {
    bg: '#1c1c1c', side: '#191919', border: '#2f2f2f', input: '#2a2a2a', inputBorder: '#3a3a3a',
    hover: '#2a2a2a', active: '#303030', text: '#ececec', mute: '#9b9b9b', bubble: '#2d2d2d',
    menu: '#262626', card: '#232323',
  },
  light: {
    bg: '#faf9f5', side: '#f4f3ee', border: '#e6e4da', input: '#ffffff', inputBorder: '#dedbd0',
    hover: '#ebe9e0', active: '#e7e5db', text: '#1f1e1d', mute: '#75736b', bubble: '#eeece3',
    menu: '#ffffff', card: '#ffffff',
  },
} as const
const ACCENT = '#d97757'

const ICONS = {
  plus: 'M12 5v14M5 12h14',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  projects: 'M5 9h14v10H5zM7 6h10M9 3.5h6',
  library: 'M5 4v16M10 4v16M14.5 5.5l4 14',
  design: 'M12 3a9 9 0 1 0 0 18c1.4 0 2-1 1.5-2s0-2 1.5-2h2a3 3 0 0 0 3-3c0-5-4-11-8-11zM7.5 11.5h.01M10 7.5h.01M14.5 7.5h.01',
  research: 'M9 3h6M10 3v6l-5.2 9.1A2 2 0 0 0 6.5 21h11a2 2 0 0 0 1.7-2.9L14 9V3M7.5 15h9',
  plugins: 'M9 3v5M15 3v5M6 8h12v4a6 6 0 0 1-12 0zM12 18v3',
  panel: 'M4 5h16v14H4zM9 5v14',
  chevron: 'M6 9l6 6 6-6',
  mic: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4',
  wave: 'M5 10v4M9 7v10M13 4v16M17 8v8M21 11v2',
  up: 'M12 19V5M5 12l7-7 7 7',
  chat: 'M4 5h16v11H9l-5 4z',
  code: 'M9 7l-5 5 5 5M15 7l5 5-5 5',
  check: 'M5 12l4.5 4.5L19 7',
  menu: 'M4 7h16M4 12h16M4 17h16',
} as const

function Icon({ name, size = 18, stroke = 1.8 }: { name: keyof typeof ICONS; size?: number; stroke?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ flexShrink: 0 }}>
      <path d={ICONS[name]} />
    </svg>
  )
}

type Msg = { role: 'user' | 'assistant'; content: string; canned?: boolean }
type Session = { id: string; title: string; messages: Msg[] }
type View = { kind: 'home' } | { kind: 'chat'; id: string } | { kind: 'page'; id: string } | { kind: 'search' }

function nextMonthStart() {
  const d = new Date()
  return new Date(d.getFullYear(), d.getMonth() + 1, 1).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

const USAGE = [
  { label: 'Current session', used: 87, reset: 'Resets in 2 hr 14 min' },
  { label: 'Monthly usage', used: 98, reset: `Resets ${nextMonthStart()}` },
]

function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
}

type Pal = (typeof PALETTE)[keyof typeof PALETTE]

function NavItem({ p, icon, label, onClick, isActive, badge, lead }: {
  p: Pal; icon?: keyof typeof ICONS; label: string; onClick: () => void; isActive?: boolean; badge?: string; lead?: ReactNode
}) {
  return (
  <button
    onClick={onClick}
    style={{
      display: 'flex', alignItems: 'center', gap: 12, width: '100%', textAlign: 'left',
      padding: '8px 12px', borderRadius: 8, border: 'none', cursor: 'pointer',
      background: isActive ? p.active : 'transparent', color: p.text, fontSize: 15,
    }}
    onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = p.hover }}
    onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent' }}
  >
    {lead ?? (icon && <Icon name={icon} size={19} />)}
    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{label}</span>
    {badge && <span style={{ fontSize: 11, color: p.mute, background: p.hover, borderRadius: 6, padding: '1px 7px' }}>{badge}</span>}
  </button>
  )
}

function SectionLabel({ p, label, open, onToggle }: { p: Pal; label: string; open: boolean; onToggle: () => void }) {
  return (
  <button
    onClick={onToggle}
    style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '14px 12px 6px', border: 'none', background: 'transparent', color: p.mute, fontSize: 13.5, cursor: 'pointer' }}
  >
    {label}
    <span style={{ display: 'flex', transform: open ? 'none' : 'rotate(-90deg)', transition: 'transform 0.15s' }}><Icon name="chevron" size={14} /></span>
  </button>
  )
}

function Dropdown({ p, menu, id, onClose, children, align = 'left' }: { p: Pal; menu: string | null; id: string; onClose: () => void; children: ReactNode; align?: 'left' | 'right' }) {
  return (
  menu === id ? (
    <>
      <div style={{ position: 'fixed', inset: 0, zIndex: 40 }} onClick={onClose} />
      <div
        style={{
          position: 'absolute', bottom: 'calc(100% + 8px)', [align]: 0, zIndex: 41, minWidth: 250,
          background: p.menu, border: `1px solid ${p.inputBorder}`, borderRadius: 12, padding: 6,
          boxShadow: '0 12px 32px rgba(0,0,0,0.35)',
        }}
      >
        {children}
      </div>
    </>
  ) : null
  )
}

function MenuRow({ p, label, note, checked, onClick }: { p: Pal; label: string; note?: string; checked?: boolean; onClick: () => void }) {
  return (
  <button
    onClick={onClick}
    style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', textAlign: 'left', padding: '8px 10px', border: 'none', borderRadius: 8, background: 'transparent', color: p.text, cursor: 'pointer', fontSize: 14.5 }}
    onMouseEnter={e => (e.currentTarget.style.background = p.hover)}
    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
  >
    <span style={{ flex: 1 }}>
      <span style={{ display: 'block' }}>{label}</span>
      {note && <span style={{ display: 'block', fontSize: 12, color: p.mute, marginTop: 1 }}>{note}</span>}
    </span>
    {checked && <span style={{ color: '#4d8dff', display: 'flex' }}><Icon name="check" size={16} /></span>}
  </button>
  )
}


export default function ClaudeApp() {
  const { openWindow } = useWindowManager()
  return <ClaudeView onOpen={openWindow} />
}

// The phone has no window manager, so it passes its own app opener and no title bar.
export function ClaudeView({ onOpen, titleBar = TITLE_BAR }: {
  onOpen: (id: NonNullable<ClaudePageCard['openWindow']>) => void
  titleBar?: number
}) {
  const { t } = useTheme()
  const p = PALETTE[t.mode]

  const rootRef = useRef<HTMLDivElement>(null)
  const [compact, setCompact] = useState(false)
  const [sideOpen, setSideOpen] = useState(true)
  const [view, setView] = useState<View>({ kind: 'home' })
  const [sessions, setSessions] = useState<Session[]>([])
  const [recentsOpen, setRecentsOpen] = useState(true)
  const [model, setModel] = useState(MODELS[0].name)
  const [mode, setMode] = useState(MODES[0])
  const [project, setProject] = useState('Project')
  const [menu, setMenu] = useState<null | 'model' | 'project' | 'plus' | 'usage'>(null)
  const [toast, setToast] = useState('')
  const [input, setInput] = useState('')
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const loadingRef = useRef(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const sessionsRef = useRef<Session[]>([])
  useEffect(() => { sessionsRef.current = sessions }, [sessions])

  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    let first = true
    const ro = new ResizeObserver(([entry]) => {
      const small = entry.contentRect.width < COMPACT_BELOW
      setCompact(small)
      if (first) { setSideOpen(!small); first = false }
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(''), 1800)
    return () => clearTimeout(id)
  }, [toast])

  const allChats: (Session | CannedChat)[] = useMemo(() => [...sessions, ...memeChats], [sessions])
  const active = view.kind === 'chat' ? allChats.find(c => c.id === view.id) : undefined

  useEffect(() => {
    const el = scrollRef.current
    if (el && view.kind === 'chat') el.scrollTop = el.scrollHeight
  }, [active?.messages, view])

  const show = (m: string) => setToast(m)
  const go = (v: View) => { setView(v); setMenu(null); if (compact) setSideOpen(false) }

  const stream = useCallback(async (id: string, history: Msg[]) => {
    loadingRef.current = true
    setLoading(true)
    const patch = (content: string) =>
      setSessions(prev => prev.map(s => s.id === id
        ? { ...s, messages: s.messages.map((m, i) => i === s.messages.length - 1 ? { ...m, content } : m) }
        : s))
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history.filter(m => !m.canned).map(m => ({ role: m.role, content: m.content })) }),
      })
      if (res.status === 429) throw new Error('rate_limited')
      if (!res.ok || !res.body) throw new Error('Request failed')
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let acc = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done) { playReceive(); break }
        acc += decoder.decode(value, { stream: true })
        patch(acc)
      }
    } catch (err) {
      patch(err instanceof Error && err.message === 'rate_limited'
        ? 'Lots of people are asking right now. Please wait a moment and try again.'
        : 'Sorry, something went wrong. Please try again in a moment.')
    } finally {
      loadingRef.current = false
      setLoading(false)
    }
  }, [])

  const ask = useCallback((text: string) => {
    const q = text.trim()
    if (!q || loadingRef.current) return
    playSend()
    setInput('')
    setMenu(null)

    const userMsg: Msg = { role: 'user', content: q }
    const existing = view.kind === 'chat' ? sessionsRef.current.find(s => s.id === view.id) : undefined

    if (existing) {
      const history = [...existing.messages, userMsg]
      setSessions(prev => prev.map(s => s.id === existing.id ? { ...s, messages: [...history, { role: 'assistant', content: '' }] } : s))
      stream(existing.id, history)
      return
    }
    // Home, a page, or a canned chat: start a fresh session, carrying nothing from the canned replies.
    const id = `s${Date.now()}`
    const title = q.length > 36 ? `${q.slice(0, 36)}…` : q
    const history = [userMsg]
    setSessions(prev => [{ id, title, messages: [...history, { role: 'assistant', content: '' }] }, ...prev])
    setView({ kind: 'chat', id })
    stream(id, history)
  }, [view, stream])

  const runCard = (c: ClaudePageCard) => {
    if (c.prompt) ask(c.prompt)
    else if (c.openWindow) onOpen(c.openWindow)
    else if (c.href) window.open(c.href, '_blank', 'noopener,noreferrer')
  }

  // ── UI pieces ──────────────────────────────────────────────────────────────
  const iconBtn = (name: keyof typeof ICONS, label: string, onClick: () => void) => (
    <button
      aria-label={label} title={label} onClick={onClick}
      style={{ width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', borderRadius: 8, background: 'transparent', color: p.mute, cursor: 'pointer' }}
      onMouseEnter={e => (e.currentTarget.style.background = p.hover)}
      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
    >
      <Icon name={name} size={19} />
    </button>
  )

  const composer = (placeholder: string, footer: ReactNode) => (
    <div style={{ width: '100%' }}>
      <div style={{ background: p.input, border: `1px solid ${p.inputBorder}`, borderRadius: 18, padding: '14px 14px 10px', boxShadow: '0 2px 10px rgba(0,0,0,0.12)' }}>
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(input) } }}
          placeholder={placeholder}
          rows={2}
          style={{ display: 'block', width: '100%', resize: 'none', border: 'none', outline: 'none', background: 'transparent', color: p.text, fontSize: 16, lineHeight: 1.5, padding: '0 4px', userSelect: 'text' }}
        />
        <div style={{ display: 'flex', alignItems: 'center', marginTop: 6, position: 'relative' }}>
          <div style={{ position: 'relative' }}>
            {iconBtn('plus', 'Add', () => setMenu(menu === 'plus' ? null : 'plus'))}
            <Dropdown p={p} menu={menu} id="plus" onClose={() => setMenu(null)}>
              <MenuRow p={p} label="Add files or photos" onClick={() => { setMenu(null); show('Uploads are not part of this demo.') }} />
              <MenuRow p={p} label="Take a screenshot" onClick={() => { setMenu(null); show('Screenshots are not part of this demo.') }} />
              <MenuRow p={p} label="Add from GitHub" onClick={() => { setMenu(null); window.open('https://github.com/hryded-lab', '_blank', 'noopener,noreferrer') }} />
            </Dropdown>
          </div>
          <div style={{ flex: 1 }} />
          {iconBtn('mic', 'Dictate', () => show('Voice is not part of this demo.'))}
          {input.trim() ? (
            <button
              aria-label="Send" onClick={() => ask(input)}
              style={{ width: 32, height: 32, borderRadius: 9, border: 'none', background: ACCENT, color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', marginLeft: 4 }}
            >
              <Icon name="up" size={18} stroke={2.2} />
            </button>
          ) : iconBtn('wave', 'Voice mode', () => show('Voice is not part of this demo.'))}
        </div>
      </div>
      {footer}
    </div>
  )

  const modelRow = (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 8px 0', color: p.text, fontSize: 15 }}>
      <div style={{ position: 'relative' }}>
        <button
          onClick={() => setMenu(menu === 'project' ? null : 'project')}
          style={{ display: 'flex', alignItems: 'center', gap: 6, border: 'none', background: 'transparent', color: p.text, fontSize: 15, cursor: 'pointer', padding: 0 }}
        >
          {project}<Icon name="chevron" size={15} />
        </button>
        <Dropdown p={p} menu={menu} id="project" onClose={() => setMenu(null)}>
          <MenuRow p={p} label="No project" checked={project === 'Project'} onClick={() => { setProject('Project'); setMenu(null) }} />
          <MenuRow p={p} label="Hryday's Portfolio" checked={project === "Hryday's Portfolio"} onClick={() => { setProject("Hryday's Portfolio"); setMenu(null) }} />
        </Dropdown>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setMenu(menu === 'model' ? null : 'model')}
            style={{ display: 'flex', alignItems: 'baseline', gap: 8, border: 'none', background: 'transparent', color: p.text, fontSize: 15, cursor: 'pointer', padding: 0 }}
          >
            {model}<span style={{ color: p.mute }}>Medium</span>
          </button>
          <Dropdown p={p} menu={menu} id="model" onClose={() => setMenu(null)} align="right">
            {MODELS.map(m => (
              <MenuRow p={p} key={m.name} label={m.name} note={m.note} checked={model === m.name} onClick={() => { setModel(m.name); setMenu(null) }} />
            ))}
          </Dropdown>
        </div>
        <button
          onClick={() => setMode(MODES[(MODES.indexOf(mode) + 1) % MODES.length])}
          style={{ border: 'none', background: 'transparent', color: p.text, fontSize: 15, cursor: 'pointer', padding: 0 }}
        >
          {mode}
        </button>
      </div>
    </div>
  )

  // ── Sidebar ────────────────────────────────────────────────────────────────
  const recents = allChats
  const sidebar = (
    <aside
      style={{
        width: compact ? '100%' : 270, flexShrink: 0, display: 'flex', flexDirection: 'column',
        background: p.side, borderRight: compact ? 'none' : `1px solid ${p.border}`,
        paddingTop: titleBar, minHeight: 0,
        ...(compact ? { position: 'absolute', inset: 0, zIndex: 30 } : {}),
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 14px 10px' }}>
        <button
          aria-label="Close sidebar" onClick={() => setSideOpen(false)}
          style={{ border: 'none', background: 'transparent', color: p.mute, cursor: 'pointer', display: 'flex', padding: 2 }}
        >
          <Icon name="panel" size={22} />
        </button>
        <div className="claude-serif" style={{ fontSize: 25, color: p.text, letterSpacing: '-0.01em' }}>Claude</div>
        <div style={{ marginLeft: 'auto', display: 'flex', background: p.hover, borderRadius: 10, padding: 2 }}>
          <button aria-label="Chat" style={{ width: 36, height: 30, border: 'none', borderRadius: 8, background: p.active, color: p.text, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
            <Icon name="chat" size={17} />
          </button>
          <button aria-label="Code" onClick={() => show('Claude Code is not part of this demo.')} style={{ width: 36, height: 30, border: 'none', borderRadius: 8, background: 'transparent', color: p.mute, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
            <Icon name="code" size={17} />
          </button>
        </div>
      </div>

      <div className="journal-scroll" style={{ flex: 1, overflowY: 'auto', padding: '0 8px' }}>
        <NavItem p={p} icon="plus" label="New" isActive={view.kind === 'home'} onClick={() => go({ kind: 'home' })} />
        <NavItem p={p} icon="search" label="Search" isActive={view.kind === 'search'} onClick={() => { setQuery(''); go({ kind: 'search' }) }} />
        <NavItem p={p} icon="projects" label="Projects" isActive={view.kind === 'page' && view.id === 'projects'} onClick={() => go({ kind: 'page', id: 'projects' })} />
        <NavItem p={p} icon="library" label="Your library" isActive={view.kind === 'page' && view.id === 'library'} onClick={() => go({ kind: 'page', id: 'library' })} />
        <NavItem p={p} icon="design" label="Design" isActive={view.kind === 'page' && view.id === 'design'} onClick={() => go({ kind: 'page', id: 'design' })} />
        <NavItem p={p} icon="research" label="Research" badge="Beta" isActive={view.kind === 'page' && view.id === 'research'} onClick={() => go({ kind: 'page', id: 'research' })} />
        <NavItem p={p} icon="plugins" label="Plugins" isActive={view.kind === 'page' && view.id === 'plugins'} onClick={() => go({ kind: 'page', id: 'plugins' })} />

        <SectionLabel p={p} label="Recents" open={recentsOpen} onToggle={() => setRecentsOpen(o => !o)} />
        {recentsOpen && recents.map(c => (
          <NavItem p={p} key={c.id} label={c.title} isActive={view.kind === 'chat' && view.id === c.id} onClick={() => go({ kind: 'chat', id: c.id })} />
        ))}
        <div style={{ height: 12 }} />
      </div>

      <div style={{ position: 'relative', padding: '8px', borderTop: `1px solid ${p.border}` }}>
        <button
          onClick={() => setMenu(menu === 'usage' ? null : 'usage')}
          style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '6px', border: 'none', borderRadius: 8, background: menu === 'usage' ? p.hover : 'transparent', color: p.text, cursor: 'pointer', textAlign: 'left' }}
          onMouseEnter={e => (e.currentTarget.style.background = p.hover)}
          onMouseLeave={e => { if (menu !== 'usage') e.currentTarget.style.background = 'transparent' }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/favicon_io/android-chrome-192x192.png" alt="" width={28} height={28} style={{ borderRadius: '50%', flexShrink: 0 }} />
          <span style={{ fontSize: 15 }}>Hryday <span style={{ color: p.mute }}>· Pro</span></span>
        </button>
        <Dropdown p={p} menu={menu} id="usage" onClose={() => setMenu(null)}>
          <div style={{ padding: '8px 10px 6px', width: 236 }}>
            <div style={{ fontSize: 14.5, fontWeight: 600, marginBottom: 12 }}>Plan usage limits</div>
            {USAGE.map(u => (
              <div key={u.label} style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5 }}>
                  <span>{u.label}</span><span style={{ color: p.mute }}>{u.used}% used</span>
                </div>
                <div style={{ height: 6, borderRadius: 3, background: p.hover, margin: '6px 0 4px', overflow: 'hidden' }}>
                  <div style={{ width: `${u.used}%`, height: '100%', borderRadius: 3, background: u.used >= 95 ? ACCENT : '#4d8dff' }} />
                </div>
                <div style={{ fontSize: 12, color: p.mute }}>{u.reset}</div>
              </div>
            ))}
            <div style={{ fontSize: 12.5, color: ACCENT, marginBottom: 8 }}>You&apos;re almost out of usage for this month.</div>
          </div>
          <MenuRow p={p} label="Upgrade plan" onClick={() => { setMenu(null); show('Upgrades are not part of this demo.') }} />
        </Dropdown>
      </div>
    </aside>
  )

  // ── Main views ─────────────────────────────────────────────────────────────
  const home = (
    <div style={{ width: '100%', maxWidth: 800, margin: '0 auto', padding: compact ? '40px 20px 40px' : '90px 32px 40px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, marginBottom: 28 }}>
        <ClaudeMark size={compact ? 32 : 44} />
        <div className="claude-serif" role="heading" aria-level={1} style={{ fontSize: compact ? 30 : 42, color: p.text, letterSpacing: '-0.015em' }}>
          {greeting()}, Hryday
        </div>
      </div>
      {composer('How can I help you today?', modelRow)}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 22, justifyContent: 'center' }}>
        {recruiterQuestions.map(q => (
          <button
            key={q} onClick={() => ask(q)}
            style={{ border: `1px solid ${p.inputBorder}`, background: 'transparent', color: p.text, borderRadius: 999, padding: '7px 14px', fontSize: 14, cursor: 'pointer' }}
            onMouseEnter={e => (e.currentTarget.style.background = p.hover)}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
          >
            {q}
          </button>
        ))}
      </div>

    </div>
  )

  const chat = active && (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      <div style={{ textAlign: 'center', fontSize: 14.5, color: p.text, padding: '8px 60px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {active.title}
      </div>
      <div ref={scrollRef} className="journal-scroll" style={{ flex: 1, overflowY: 'auto' }}>
        <div style={{ maxWidth: 740, margin: '0 auto', padding: '14px 24px 24px', display: 'flex', flexDirection: 'column', gap: 22 }}>
          {active.messages.map((m, i) => m.role === 'user' ? (
            <div key={i} style={{ alignSelf: 'flex-end', maxWidth: '85%', background: p.bubble, color: p.text, borderRadius: 16, padding: '10px 16px', fontSize: 16, lineHeight: 1.55, whiteSpace: 'pre-wrap', userSelect: 'text' }}>
              {m.content}
            </div>
          ) : (
            <div key={i} style={{ color: p.text, fontSize: 16.5, lineHeight: 1.65, userSelect: 'text' }}>
              {m.content ? <Markdown source={m.content} /> : (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: p.mute }}>
                  <span style={{ display: 'flex', animation: 'claudeSpin 1.6s linear infinite' }}><ClaudeMark size={22} /></span> Thinking…
                </div>
              )}
              {m.content && i === active.messages.length - 1 && !loading && (
                <div style={{ marginTop: 8 }}><ClaudeMark size={20} /></div>
              )}
            </div>
          ))}
        </div>
      </div>
      <div style={{ maxWidth: 740, width: '100%', margin: '0 auto', padding: '0 24px 14px' }}>
        {composer('Reply to Mythos…', (
          <div style={{ textAlign: 'center', fontSize: 12, color: p.mute, paddingTop: 8 }}>
            Mythos is an AI and can make mistakes. Please double-check responses.
          </div>
        ))}
      </div>
    </div>
  )

  const pageView = view.kind === 'page' ? claudePages[view.id] : undefined
  const page = pageView && (
    <div style={{ maxWidth: 780, margin: '0 auto', padding: compact ? '30px 20px' : '70px 32px' }}>
      <div className="claude-serif" role="heading" aria-level={1} style={{ fontSize: 38, color: p.text, marginBottom: 6 }}>{pageView.title}</div>
      <div style={{ color: p.mute, fontSize: 16, marginBottom: 26 }}>{pageView.subtitle}</div>
      {pageView.cards.length > 0 && <div style={{ display: 'grid', gridTemplateColumns: compact ? '1fr' : 'repeat(2, 1fr)', gap: 14 }}>
        {pageView.cards.map(c => (
          <button
            key={c.title} onClick={() => runCard(c)}
            style={{ textAlign: 'left', border: `1px solid ${p.border}`, borderRadius: 14, background: p.card, color: p.text, padding: '16px 18px', cursor: 'pointer' }}
            onMouseEnter={e => (e.currentTarget.style.background = p.hover)}
            onMouseLeave={e => (e.currentTarget.style.background = p.card)}
          >
            <div style={{ fontSize: 16.5, marginBottom: 4 }}>{c.title}</div>
            <div style={{ fontSize: 14, color: p.mute }}>{c.body}</div>
          </button>
        ))}
      </div>}
    </div>
  )

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return allChats.filter(c => !q || c.title.toLowerCase().includes(q) || c.messages.some(m => m.content.toLowerCase().includes(q)))
  }, [allChats, query])

  const searchView = (
    <div style={{ maxWidth: 680, margin: '0 auto', padding: compact ? '30px 20px' : '70px 32px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: p.input, border: `1px solid ${p.inputBorder}`, borderRadius: 14, padding: '10px 14px', color: p.mute }}>
        <Icon name="search" size={19} />
        <input
          autoFocus value={query} onChange={e => setQuery(e.target.value)} placeholder="Search chats"
          style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent', color: p.text, fontSize: 16, userSelect: 'text' }}
        />
      </div>
      <div style={{ marginTop: 14 }}>
        {results.length === 0 && <div style={{ color: p.mute, padding: 16 }}>No chats found.</div>}
        {results.map(c => (
          <button
            key={c.id} onClick={() => go({ kind: 'chat', id: c.id })}
            style={{ display: 'block', width: '100%', textAlign: 'left', border: 'none', background: 'transparent', color: p.text, padding: '10px 12px', borderRadius: 10, cursor: 'pointer', fontSize: 15.5 }}
            onMouseEnter={e => (e.currentTarget.style.background = p.hover)}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
          >
            {c.title}
          </button>
        ))}
      </div>
    </div>
  )

  return (
    <div
      ref={rootRef}
      className="claude-app"
      style={{ height: '100%', display: 'flex', position: 'relative', background: p.bg, color: p.text, fontSize: 15, overflow: 'hidden' }}
    >
      {sideOpen && sidebar}
      <main style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', paddingTop: titleBar, position: 'relative' }}>
        {!sideOpen && (
          <div style={{ padding: '4px 12px', display: 'flex', alignItems: 'center', gap: 8, color: p.mute }}>
            <button aria-label="Open sidebar" onClick={() => setSideOpen(true)} style={{ border: 'none', background: 'transparent', color: p.mute, cursor: 'pointer', display: 'flex', padding: 2 }}>
              <Icon name={compact ? 'menu' : 'panel'} size={22} />
            </button>
            <span className="claude-serif" style={{ fontSize: 22, color: p.text }}>Claude</span>
          </div>
        )}
        {view.kind === 'chat' && chat ? chat : (
          <div className="journal-scroll" style={{ flex: 1, overflowY: 'auto' }}>
            {view.kind === 'home' && home}
            {view.kind === 'page' && page}
            {view.kind === 'search' && searchView}
            {view.kind === 'chat' && !chat && home}
          </div>
        )}
        {toast && (
          <div style={{ position: 'absolute', bottom: 28, left: '50%', transform: 'translateX(-50%)', background: p.menu, color: p.text, border: `1px solid ${p.inputBorder}`, borderRadius: 10, padding: '8px 14px', fontSize: 14, boxShadow: '0 8px 24px rgba(0,0,0,0.3)', zIndex: 50 }}>
            {toast}
          </div>
        )}
      </main>
      <style>{`@keyframes claudeSpin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
