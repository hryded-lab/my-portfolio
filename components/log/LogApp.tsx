'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import type { LogNote } from '@/lib/log'
import { ui } from '@/components/aeroApp'
import Markdown, { plainPreview } from '@/components/log/Markdown'

const NOTES_FONT = "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', 'Inter', system-ui, sans-serif"
const COMPACT_BELOW = 620
const TITLE_BAR = 32
const SIDEBAR_WIDTH = 280
const HIGHLIGHT = 'rgba(255, 200, 40, 0.22)'

const DAY = 86_400_000

function parseLocal(iso: string): Date {
  const [d, t = '00:00'] = iso.split('T')
  const [y, mo, da] = d.split('-').map(Number)
  const [h, mi] = t.split(':').map(Number)
  return new Date(y, mo - 1, da, h, mi)
}

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
}

function groupOf(note: LogNote, now: Date): string {
  if (note.pinned) return 'Pinned'
  const age = Math.round((startOfDay(now) - startOfDay(parseLocal(note.date))) / DAY)
  if (age <= 0) return 'Today'
  if (age <= 7) return 'Previous 7 Days'
  if (age <= 30) return 'Previous 30 Days'
  return 'Older'
}

const GROUP_ORDER = ['Pinned', 'Today', 'Previous 7 Days', 'Previous 30 Days', 'Older']

function shortDate(iso: string) {
  const d = parseLocal(iso)
  return `${d.getMonth() + 1}/${d.getDate()}/${String(d.getFullYear()).slice(2)}`
}

function longDate(iso: string) {
  return parseLocal(iso).toLocaleString('en-US', {
    month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit',
  }).replace(/(\d{4}),/, '$1 at')
}

export default function LogApp({ notes }: { notes: LogNote[] }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [compact, setCompact] = useState(false)
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [now] = useState(() => new Date())

  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setCompact(entry.contentRect.width < COMPACT_BELOW))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return notes
    return notes.filter(n => `${n.title} ${n.body}`.toLowerCase().includes(q))
  }, [notes, query])

  const groups = useMemo(() => {
    const map = new Map<string, LogNote[]>()
    for (const n of filtered) {
      const g = groupOf(n, now)
      map.set(g, [...(map.get(g) ?? []), n])
    }
    return GROUP_ORDER.filter(g => map.has(g)).map(g => ({ name: g, notes: map.get(g)! }))
  }, [filtered, now])

  // Wide: the first pinned (or newest) note is open until the visitor picks another.
  const fallback = notes.find(n => n.pinned) ?? notes[0]
  const current = notes.find(n => n.id === selectedId) ?? (compact ? null : fallback)

  const showList = !compact || !current
  const showNote = !compact || !!current

  return (
    <div
      ref={rootRef}
      className="aero-app"
      style={{
        height: '100%', display: 'flex',
        background: ui.pane, color: ui.text, fontFamily: NOTES_FONT,
        fontSize: 14,
      }}
    >
      {showNote && (
        <main style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', paddingTop: TITLE_BAR }}>
          <div className="journal-scroll" style={{ flex: 1, overflowY: 'auto' }}>
            {current ? (
              <article key={current.id} style={{ maxWidth: 700, margin: '0 auto', padding: compact ? '8px 20px 40px' : '22px 40px 56px' }}>
                {compact && (
                  <button
                    onClick={() => setSelectedId(null)}
                    style={{ border: 'none', background: 'transparent', color: '#c98a00', fontFamily: NOTES_FONT, fontSize: 14, cursor: 'pointer', padding: '0 0 12px' }}
                  >
                    ‹ Notes
                  </button>
                )}
                <div style={{ textAlign: 'center', fontSize: 12, color: ui.textMute, marginBottom: 20 }}>
                  {longDate(current.date)}
                </div>
                <div
                  role="heading" aria-level={1}
                  style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: compact ? 24 : 30, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.15, marginBottom: 18 }}
                >
                  <span aria-hidden>{current.emoji}</span>
                  <span>{current.title}</span>
                </div>
                {current.cover && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={current.cover} alt=""
                    style={{ display: 'block', width: '100%', aspectRatio: '2 / 1', maxHeight: 300, objectFit: 'cover', borderRadius: 12, marginBottom: 18, boxShadow: '0 3px 14px rgba(0,0,0,0.22)' }}
                  />
                )}
                <div style={{ fontSize: 15, lineHeight: 1.7, color: ui.text }}>
                  <Markdown source={current.body} />
                </div>
              </article>
            ) : (
              <div style={{ padding: 40, color: ui.textMute, textAlign: 'center' }}>No notes yet.</div>
            )}
          </div>
        </main>
      )}

      {showList && (
        <aside
          style={{
            width: compact ? '100%' : SIDEBAR_WIDTH, flexShrink: 0,
            display: 'flex', flexDirection: 'column',
            background: 'rgba(127,127,127,0.07)',
            borderLeft: compact ? 'none' : `1px solid ${ui.border}`,
            paddingTop: TITLE_BAR,
            minHeight: 0,
          }}
        >
          <div style={{ padding: '10px 12px 6px' }}>
            <label
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                height: 32, padding: '0 11px', borderRadius: 9,
                background: 'rgba(127,127,127,0.16)',
                color: ui.textMute,
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
                <circle cx="10.5" cy="10.5" r="6.5" /><line x1="15.5" y1="15.5" x2="21" y2="21" />
              </svg>
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search"
                aria-label="Search notes"
                style={{
                  flex: 1, minWidth: 0, border: 'none', outline: 'none', background: 'transparent',
                  color: ui.text, fontFamily: NOTES_FONT, fontSize: 14, padding: 0,
                }}
              />
            </label>
          </div>

          <div className="journal-scroll" style={{ flex: 1, overflowY: 'auto', padding: '2px 0 14px' }}>
            {groups.length === 0 && (
              <div style={{ padding: '20px 16px', color: ui.textMute, fontSize: 13 }}>No notes found.</div>
            )}
            {groups.map(g => (
              <section key={g.name}>
                <div role="heading" aria-level={3} style={{ padding: '12px 14px 5px', fontSize: 12, fontWeight: 700, color: ui.textDim }}>
                  {g.name}
                </div>
                {g.notes.map(n => {
                  const active = current?.id === n.id
                  return (
                    <button
                      key={n.id}
                      onClick={() => setSelectedId(n.id)}
                      style={{
                        display: 'block', width: '100%', textAlign: 'left',
                        padding: '7px 14px', border: 'none', cursor: 'pointer',
                        background: active ? HIGHLIGHT : 'transparent',
                        color: ui.text, fontFamily: NOTES_FONT,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 600 }}>
                        <span aria-hidden style={{ fontSize: 13 }}>{n.emoji}</span>
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{n.title}</span>
                      </div>
                      <div style={{ display: 'flex', gap: 7, marginTop: 2, fontSize: 12, color: ui.textMute, minWidth: 0 }}>
                        <span style={{ flexShrink: 0 }}>{shortDate(n.date)}</span>
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{plainPreview(n.body)}</span>
                      </div>
                    </button>
                  )
                })}
              </section>
            ))}
          </div>
        </aside>
      )}
    </div>
  )
}
