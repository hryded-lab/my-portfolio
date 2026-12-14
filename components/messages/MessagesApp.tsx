'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useTheme } from '@/lib/themeContext'
import { playSend, playReceive } from '@/lib/sounds'
import { conversations as seed, type ChatMessage } from '@/content/messages'

const TITLE_BAR = 32
const COMPACT_BELOW = 640
const BLUE = '#0a84ff'

const PALETTE = {
  dark: {
    bg: '#1c1c1e', side: '#1c1c1e', border: '#2c2c2e', field: '#2c2c2e', incoming: '#3a3a3c',
    text: '#f2f2f7', mute: '#8e8e93', avatar: '#8e8e93', avatarText: '#f2f2f7', hover: '#262628', inputBorder: '#3a3a3c',
  },
  light: {
    bg: '#ffffff', side: '#f6f6f8', border: '#e5e5ea', field: '#e9e9ee', incoming: '#e9e9eb',
    text: '#111111', mute: '#8a8a8e', avatar: '#b8b8bd', avatarText: '#ffffff', hover: '#ececf0', inputBorder: '#d1d1d6',
  },
} as const

type Thread = { id: string; messages: ChatMessage[]; unread: boolean; typing: boolean; replyIdx: number }

function initials(name: string) {
  const parts = name.trim().split(/\s+/)
  return (parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : parts[0]?.[1] ?? '')
}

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
  const [threads, setThreads] = useState<Thread[]>(() =>
    seed.map(c => ({ id: c.id, messages: c.messages, unread: !!c.unread, typing: false, replyIdx: 0 })),
  )

  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setCompact(entry.contentRect.width < COMPACT_BELOW))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const current = activeId ?? (compact ? null : seed[0]?.id ?? null)
  const conv = seed.find(c => c.id === current)
  const thread = threads.find(th => th.id === current)

  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [thread?.messages.length, thread?.typing, current])

  const open = (id: string) => {
    setActiveId(id)
    setThreads(prev => prev.map(th => th.id === id ? { ...th, unread: false } : th))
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
    setTimeout(() => {
      setThreads(prev => prev.map(th => {
        if (th.id !== id) return th
        const reply = conv.replies.length ? conv.replies[th.replyIdx % conv.replies.length] : '…'
        return { ...th, typing: false, replyIdx: th.replyIdx + 1, messages: [...th.messages, { from: 'them', text: reply, time: nowLabel() }] }
      }))
      playReceive()
    }, 900 + Math.random() * 900)
  }

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return seed.filter(c => !q || c.name.toLowerCase().includes(q) || threads.find(th => th.id === c.id)?.messages.some(m => m.text.toLowerCase().includes(q)))
  }, [query, threads])
  const pinned = visible.filter(c => c.pinned)
  const rest = visible.filter(c => !c.pinned)

  const showList = !compact || !current
  const showChat = !compact || !!current
  const lastOf = (id: string) => threads.find(th => th.id === id)?.messages.at(-1)

  const Avatar = ({ name, size }: { name: string; size: number }) => (
    <span style={{ width: size, height: size, borderRadius: '50%', background: p.avatar, color: p.avatarText, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.34, fontWeight: 500, flexShrink: 0, textTransform: 'uppercase' }}>
      {initials(name)}
    </span>
  )

  return (
    <div
      ref={rootRef}
      className="messages-app"
      style={{ height: '100%', display: 'flex', position: 'relative', background: p.bg, color: p.text, fontSize: 16, overflow: 'hidden' }}
    >
      {showList && (
        <aside style={{ width: compact ? '100%' : 360, flexShrink: 0, background: p.side, borderRight: compact ? 'none' : `1px solid ${p.border}`, display: 'flex', flexDirection: 'column', paddingTop: TITLE_BAR, minHeight: 0 }}>
          <div style={{ padding: '10px 14px 8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, height: 42, background: p.field, borderRadius: 12, padding: '0 14px', color: p.mute }}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
                <circle cx="10.5" cy="10.5" r="6.5" /><line x1="15.5" y1="15.5" x2="21" y2="21" />
              </svg>
              <input
                value={query} onChange={e => setQuery(e.target.value)} placeholder="Search" aria-label="Search messages"
                style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', background: 'transparent', color: p.text, fontSize: 16, userSelect: 'text' }}
              />
            </div>
          </div>

          <div className="journal-scroll" style={{ flex: 1, overflowY: 'auto' }}>
            {pinned.length > 0 && (
              <div style={{ display: 'flex', gap: 10, padding: '30px 12px 12px', overflowX: 'auto' }}>
                {pinned.map(c => {
                  const last = lastOf(c.id)
                  const isActive = c.id === current
                  return (
                    <button
                      key={c.id} onClick={() => open(c.id)}
                      style={{ position: 'relative', width: 100, flexShrink: 0, border: 'none', borderRadius: 18, padding: '10px 4px 8px', background: isActive ? BLUE : 'transparent', color: isActive ? '#fff' : p.text, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}
                    >
                      {last && (
                        <span style={{ position: 'absolute', top: -26, left: '50%', transform: 'translateX(-50%)', maxWidth: 92, background: p.incoming, color: p.text, borderRadius: 10, padding: '3px 7px', fontSize: 10.5, lineHeight: 1.2, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                          {last.text}
                        </span>
                      )}
                      <Avatar name={c.name} size={76} />
                      <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 14.5, maxWidth: '100%' }}>
                        {threads.find(th => th.id === c.id)?.unread && !isActive && <span style={{ width: 8, height: 8, borderRadius: '50%', background: BLUE, flexShrink: 0 }} />}
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.name}</span>
                      </span>
                    </button>
                  )
                })}
              </div>
            )}

            {rest.map(c => {
              const th = threads.find(x => x.id === c.id)!
              const last = th.messages.at(-1)
              const isActive = c.id === current
              return (
                <button
                  key={c.id} onClick={() => open(c.id)}
                  style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 12, width: '100%', textAlign: 'left', padding: '10px 14px 10px 24px', border: 'none', cursor: 'pointer', background: isActive ? p.hover : 'transparent', color: p.text }}
                  onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = p.hover }}
                  onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent' }}
                >
                  {th.unread && !isActive && <span style={{ position: 'absolute', left: 9, top: '50%', width: 10, height: 10, borderRadius: '50%', background: BLUE, transform: 'translateY(-50%)' }} />}
                  <Avatar name={c.name} size={50} />
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                      <span style={{ flex: 1, fontSize: 17, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.name}</span>
                      <span style={{ fontSize: 14, color: p.mute, flexShrink: 0 }}>{last?.time}</span>
                    </span>
                    <span style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', fontSize: 15, color: p.mute, lineHeight: 1.3, marginTop: 2 }}>
                      {th.typing ? 'typing…' : last?.text}
                    </span>
                  </span>
                </button>
              )
            })}

            {seed.length === 0 && (
              <div style={{ padding: '60px 24px', textAlign: 'center', color: p.mute, fontSize: 15 }}>No messages yet.</div>
            )}
            {seed.length > 0 && visible.length === 0 && (
              <div style={{ padding: '40px 24px', textAlign: 'center', color: p.mute, fontSize: 15 }}>No results.</div>
            )}
          </div>
        </aside>
      )}

      {showChat && (
        <section style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', paddingTop: TITLE_BAR, minHeight: 0 }}>
          {conv && thread ? (
            <>
              <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '8px 16px', borderBottom: `1px solid ${p.border}`, fontSize: 15, position: 'relative' }}>
                {compact && (
                  <button aria-label="Back" onClick={() => setActiveId(null)} style={{ position: 'absolute', left: 12, border: 'none', background: 'transparent', color: BLUE, fontSize: 24, cursor: 'pointer' }}>‹</button>
                )}
                <span style={{ fontWeight: 600 }}>{conv.name}</span>
                {thread.typing && <span style={{ color: p.mute, fontSize: 13 }}>typing…</span>}
              </header>

              <div ref={scrollRef} className="journal-scroll" style={{ flex: 1, overflowY: 'auto', padding: '22px 22px 12px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                {thread.messages.map((m, i) => {
                  const mine = m.from === 'me'
                  return (
                    <div
                      key={i}
                      style={{
                        position: 'relative', alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '72%',
                        background: mine ? BLUE : p.incoming, color: mine ? '#fff' : p.text,
                        borderRadius: 22, padding: '11px 18px', fontSize: 17, lineHeight: 1.4, userSelect: 'text',
                      }}
                    >
                      {m.text}
                      {m.reaction && (
                        <span style={{ position: 'absolute', top: -12, [mine ? 'left' : 'right']: -8, width: 28, height: 28, borderRadius: '50%', background: p.bg, border: `2px solid ${p.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>
                          {m.reaction}
                        </span>
                      )}
                    </div>
                  )
                })}
                {thread.typing && (
                  <div style={{ alignSelf: 'flex-start', background: p.incoming, borderRadius: 22, padding: '11px 18px', color: p.mute, fontSize: 17 }}>…</div>
                )}
              </div>

              <footer style={{ padding: '10px 16px 14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', border: `1px solid ${p.inputBorder}`, borderRadius: 24, padding: '0 14px 0 18px', height: 46 }}>
                  <input
                    value={draft} onChange={e => setDraft(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); send() } }}
                    placeholder="Type a message..." aria-label="Type a message"
                    style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', background: 'transparent', color: p.text, fontSize: 17, userSelect: 'text' }}
                  />
                  {draft.trim()
                    ? <button aria-label="Send" onClick={send} style={{ width: 30, height: 30, borderRadius: '50%', border: 'none', background: BLUE, color: '#fff', cursor: 'pointer', fontSize: 16 }}>↑</button>
                    : <button aria-label="Emoji" onClick={() => setDraft(d => `${d}😂`)} style={{ border: 'none', background: 'transparent', color: p.mute, fontSize: 22, cursor: 'pointer' }}>☺</button>}
                </div>
              </footer>
            </>
          ) : (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: p.mute, fontSize: 15 }}>
              No conversation selected
            </div>
          )}
        </section>
      )}
    </div>
  )
}
