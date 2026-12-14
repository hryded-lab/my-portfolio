'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useTheme } from '@/lib/themeContext'
import { playSend, playReceive } from '@/lib/sounds'
import { conversations as seed, type ChatMessage } from '@/content/messages'

const TITLE_BAR = 32
const COMPACT_BELOW = 640

const PALETTE = {
  dark: {
    bg: '#0b141a', panel: '#111b21', header: '#202c33', border: '#222d34', incoming: '#202c33',
    outgoing: '#005c4b', text: '#e9edef', mute: '#8696a0', accent: '#00a884', hover: '#1a252c',
    active: '#2a3942', input: '#2a3942', doodle: 'rgba(255,255,255,0.025)',
  },
  light: {
    bg: '#efeae2', panel: '#ffffff', header: '#f0f2f5', border: '#e9edef', incoming: '#ffffff',
    outgoing: '#d9fdd3', text: '#111b21', mute: '#667781', accent: '#00a884', hover: '#f5f6f6',
    active: '#e9edef', input: '#ffffff', doodle: 'rgba(0,0,0,0.03)',
  },
} as const

type Thread = { id: string; messages: ChatMessage[]; unread: number; typing: boolean; replyIdx: number }

function nowLabel() {
  return new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

export default function MessagesApp() {
  const { t } = useTheme()
  const p = PALETTE[t.mode]

  const rootRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const [compact, setCompact] = useState(false)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [draft, setDraft] = useState('')
  const [toast, setToast] = useState('')
  const [threads, setThreads] = useState<Thread[]>(() =>
    seed.map(c => ({ id: c.id, messages: c.messages, unread: c.unread ?? 0, typing: false, replyIdx: 0 })),
  )

  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setCompact(entry.contentRect.width < COMPACT_BELOW))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(''), 1800)
    return () => clearTimeout(id)
  }, [toast])

  // Wide windows open the first chat; narrow ones start on the list.
  const current = activeId ?? (compact ? null : seed[0].id)
  const conv = seed.find(c => c.id === current)
  const thread = threads.find(th => th.id === current)

  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [thread?.messages.length, thread?.typing, current])

  const open = (id: string) => {
    setActiveId(id)
    setThreads(prev => prev.map(th => th.id === id ? { ...th, unread: 0 } : th))
  }

  const send = () => {
    const text = draft.trim()
    if (!text || !conv) return
    playSend()
    setDraft('')
    const id = conv.id
    setThreads(prev => prev.map(th => th.id === id
      ? { ...th, messages: [...th.messages, { from: 'me', text, time: nowLabel() }], typing: true }
      : th))
    const wait = 900 + Math.random() * 900
    setTimeout(() => {
      setThreads(prev => prev.map(th => {
        if (th.id !== id) return th
        const reply = conv.replies[th.replyIdx % conv.replies.length]
        return { ...th, typing: false, replyIdx: th.replyIdx + 1, messages: [...th.messages, { from: 'them', text: reply, time: nowLabel() }] }
      }))
      playReceive()
    }, wait)
  }

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    return seed.filter(c => !q || c.name.toLowerCase().includes(q) || threads.find(th => th.id === c.id)?.messages.some(m => m.text.toLowerCase().includes(q)))
  }, [query, threads])

  const showList = !compact || !current
  const showChat = !compact || !!current

  const iconBtn = (label: string, glyph: string, onClick: () => void) => (
    <button
      aria-label={label} title={label} onClick={onClick}
      style={{ width: 34, height: 34, border: 'none', borderRadius: 8, background: 'transparent', color: p.mute, cursor: 'pointer', fontSize: 18 }}
      onMouseEnter={e => (e.currentTarget.style.background = p.hover)}
      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
    >
      {glyph}
    </button>
  )

  return (
    <div
      ref={rootRef}
      className="messages-app"
      style={{ height: '100%', display: 'flex', position: 'relative', background: p.bg, color: p.text, fontSize: 15, overflow: 'hidden' }}
    >
      {showList && (
        <aside style={{ width: compact ? '100%' : 340, flexShrink: 0, background: p.panel, borderRight: compact ? 'none' : `1px solid ${p.border}`, display: 'flex', flexDirection: 'column', paddingTop: TITLE_BAR, minHeight: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', padding: '8px 16px 6px' }}>
            <div style={{ fontSize: 22, fontWeight: 700, flex: 1 }}>Chats</div>
            {iconBtn('New chat', '✎', () => setToast('Everyone you know is already here.'))}
          </div>
          <div style={{ padding: '4px 12px 8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, height: 36, background: p.header, borderRadius: 10, padding: '0 12px', color: p.mute }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
                <circle cx="10.5" cy="10.5" r="6.5" /><line x1="15.5" y1="15.5" x2="21" y2="21" />
              </svg>
              <input
                value={query} onChange={e => setQuery(e.target.value)} placeholder="Search or start a new chat" aria-label="Search chats"
                style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent', color: p.text, fontSize: 14.5, minWidth: 0, userSelect: 'text' }}
              />
            </div>
          </div>
          <div className="journal-scroll" style={{ flex: 1, overflowY: 'auto' }}>
            {list.length === 0 && <div style={{ padding: 24, color: p.mute, fontSize: 14 }}>No chats found.</div>}
            {list.map(c => {
              const th = threads.find(x => x.id === c.id)!
              const last = th.messages[th.messages.length - 1]
              const isActive = c.id === current
              const unread = isActive ? 0 : th.unread
              return (
                <button
                  key={c.id} onClick={() => open(c.id)}
                  style={{ display: 'flex', alignItems: 'center', gap: 13, width: '100%', textAlign: 'left', padding: '10px 16px', border: 'none', cursor: 'pointer', background: isActive ? p.active : 'transparent', color: p.text }}
                  onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = p.hover }}
                  onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent' }}
                >
                  <span style={{ width: 46, height: 46, borderRadius: '50%', background: c.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, color: '#fff', flexShrink: 0 }}>{c.avatar}</span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                      <span style={{ flex: 1, fontSize: 16, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.name}</span>
                      <span style={{ fontSize: 12, color: unread ? p.accent : p.mute, flexShrink: 0 }}>{last.time}</span>
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
                      <span style={{ flex: 1, fontSize: 14, color: p.mute, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {th.typing ? 'typing…' : `${last.from === 'me' ? 'You: ' : ''}${last.text}`}
                      </span>
                      {unread > 0 && (
                        <span style={{ minWidth: 20, height: 20, padding: '0 6px', borderRadius: 10, background: p.accent, color: '#0b141a', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{unread}</span>
                      )}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        </aside>
      )}

      {showChat && conv && thread && (
        <section style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', paddingTop: TITLE_BAR, minHeight: 0 }}>
          <header style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 16px', background: p.header, borderBottom: `1px solid ${p.border}` }}>
            {compact && (
              <button aria-label="Back" onClick={() => setActiveId(null)} style={{ border: 'none', background: 'transparent', color: p.mute, fontSize: 22, cursor: 'pointer', padding: '0 4px' }}>‹</button>
            )}
            <span style={{ width: 40, height: 40, borderRadius: '50%', background: conv.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, color: '#fff' }}>{conv.avatar}</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 16, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{conv.name}</div>
              <div style={{ fontSize: 12.5, color: p.mute }}>{thread.typing ? 'typing…' : conv.status}</div>
            </div>
            {iconBtn('Video call', '📹', () => setToast('Nobody picks up video calls here.'))}
            {iconBtn('Voice call', '📞', () => setToast('Nobody picks up calls here either.'))}
          </header>

          <div
            ref={scrollRef} className="journal-scroll"
            style={{ flex: 1, overflowY: 'auto', padding: '14px 7%', display: 'flex', flexDirection: 'column', gap: 4, backgroundImage: `radial-gradient(${p.doodle} 1.2px, transparent 1.2px)`, backgroundSize: '22px 22px' }}
          >
            {thread.messages.map((m, i) => {
              const mine = m.from === 'me'
              const grouped = i > 0 && thread.messages[i - 1].from === m.from
              return (
                <div
                  key={i}
                  style={{
                    alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '72%', marginTop: grouped ? 0 : 8,
                    background: mine ? p.outgoing : p.incoming, color: p.text,
                    borderRadius: 10, padding: '7px 10px 5px 12px', fontSize: 15, lineHeight: 1.4,
                    boxShadow: '0 1px 0.5px rgba(0,0,0,0.18)', userSelect: 'text',
                  }}
                >
                  <span>{m.text}</span>
                  <span style={{ marginLeft: 10, fontSize: 11, color: p.mute, float: 'right', marginTop: 6 }}>
                    {m.time}{mine ? ' ✓✓' : ''}
                  </span>
                </div>
              )
            })}
            {thread.typing && (
              <div style={{ alignSelf: 'flex-start', background: p.incoming, borderRadius: 10, padding: '8px 14px', color: p.mute, fontSize: 14, marginTop: 8 }}>typing…</div>
            )}
          </div>

          <footer style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 14px', background: p.header }}>
            {iconBtn('Emoji', '😊', () => setDraft(d => `${d}😂`))}
            {iconBtn('Attach', '📎', () => setToast('Attachments are not part of this demo.'))}
            <input
              value={draft} onChange={e => setDraft(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); send() } }}
              placeholder="Type a message" aria-label="Type a message"
              style={{ flex: 1, height: 40, border: 'none', outline: 'none', borderRadius: 10, background: p.input, color: p.text, padding: '0 14px', fontSize: 15, userSelect: 'text' }}
            />
            {draft.trim()
              ? iconBtn('Send', '➤', send)
              : iconBtn('Voice message', '🎤', () => setToast('Voice messages are not part of this demo.'))}
          </footer>
        </section>
      )}

      {toast && (
        <div style={{ position: 'absolute', bottom: 72, left: '50%', transform: 'translateX(-50%)', background: p.header, color: p.text, border: `1px solid ${p.border}`, borderRadius: 10, padding: '8px 14px', fontSize: 14, boxShadow: '0 8px 24px rgba(0,0,0,0.3)', zIndex: 50 }}>
          {toast}
        </div>
      )}
    </div>
  )
}
