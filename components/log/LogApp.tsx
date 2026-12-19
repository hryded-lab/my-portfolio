'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import type { LogNote } from '@/lib/log'
import { ui } from '@/components/aeroApp'
import Markdown from '@/components/log/Markdown'
import { placeStickers, type PlacedSticker } from '@/content/stickers'

const NOTES_FONT = "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', 'Inter', system-ui, sans-serif"
const COMPACT_BELOW = 620
const STICKERS_FROM = 700
const TITLE_BAR = 32
const HIGHLIGHT = 'rgba(255, 200, 40, 0.22)'

type Offset = { dx: number; dy: number }
type Anchor = { block: number; side: 'l' | 'r' }

export default function LogApp({ notes }: { notes: LogNote[] }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const drag = useRef<{ key: string; startX: number; startY: number; origin: Offset } | null>(null)
  const [width, setWidth] = useState(1000)
  const [query, setQuery] = useState('')
  const [searching, setSearching] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [offsets, setOffsets] = useState<Record<string, Offset>>({})
  const [anchors, setAnchors] = useState<Record<string, Anchor>>({})
  const [lifted, setLifted] = useState<string | null>(null)
  const compact = width < COMPACT_BELOW

  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const tabs = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = q ? notes.filter(n => `${n.title} ${n.body}`.toLowerCase().includes(q)) : notes
    return [...list].sort((a, b) => Number(b.pinned) - Number(a.pinned))
  }, [notes, query])

  const placed = useMemo(() => placeStickers(notes), [notes])
  const fallback = notes.find(n => n.pinned) ?? notes[0]
  const current = notes.find(n => n.id === selectedId) ?? fallback
  const pageStickers = current ? placed[current.id] ?? [] : []

  const openSearch = () => {
    setSearching(true)
    setTimeout(() => searchRef.current?.focus(), 0)
  }
  const closeSearch = () => {
    setSearching(false)
    setQuery('')
  }

  const startDrag = (e: React.PointerEvent, key: string) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { key, startX: e.clientX, startY: e.clientY, origin: offsets[key] ?? { dx: 0, dy: 0 } }
    setLifted(key)
  }
  const moveDrag = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d) return
    setOffsets(prev => ({
      ...prev,
      [d.key]: { dx: d.origin.dx + e.clientX - d.startX, dy: d.origin.dy + e.clientY - d.startY },
    }))
  }
  const endDrag = (e: React.PointerEvent) => {
    const d = drag.current
    drag.current = null
    setLifted(null)
    const body = bodyRef.current
    if (!d || !body) return
    // Drop it beside the nearest paragraph, on whichever side of the page it landed.
    const blocks = Array.from(body.children).filter(c => !c.hasAttribute('data-sticker'))
    const at = blocks.findIndex(c => {
      const r = c.getBoundingClientRect()
      return e.clientY < r.top + r.height / 2
    })
    const rect = body.getBoundingClientRect()
    setAnchors(prev => ({
      ...prev,
      [d.key]: { block: at === -1 ? blocks.length : at, side: e.clientX < rect.left + rect.width / 2 ? 'l' : 'r' },
    }))
    setOffsets(prev => ({ ...prev, [d.key]: { dx: 0, dy: 0 } }))
  }

  const stickerNode = (s: PlacedSticker, key: string) => {
    const o = offsets[key] ?? { dx: 0, dy: 0 }
    const held = lifted === key
    const w = s.w * (width < 900 ? 0.8 : 1)
    const side = (anchors[key] ?? s).side
    const hang = Math.round(w * 0.42)
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        key={key}
        data-sticker=""
        src={s.src}
        alt=""
        draggable={false}
        onPointerDown={e => startDrag(e, key)}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        className="journal-sticker"
        style={{
          float: side === 'l' ? 'left' : 'right',
          position: 'relative',
          width: w, height: 'auto',
          margin: side === 'l' ? `6px 18px 10px -${hang}px` : `6px -${hang}px 10px 18px`,
          shapeOutside: `url(${s.src})`, shapeImageThreshold: 0.25, shapeMargin: '10px',
          transform: `translate(${o.dx}px, ${o.dy}px) rotate(${s.rot}deg) scale(${held ? 1.08 : 1})`,
          zIndex: held ? 20 : 5,
          cursor: held ? 'grabbing' : 'grab', touchAction: 'none', userSelect: 'none',
          filter: `drop-shadow(0 ${held ? 8 : 3}px ${held ? 10 : 5}px rgba(0,0,0,0.35))`,
          transition: held ? 'none' : 'transform 0.15s, filter 0.15s',
        }}
      />
    )
  }

  const between = (index: number, atEnd: boolean) => {
    if (width < STICKERS_FROM || !current) return null
    return pageStickers.map((s, i) => {
      const key = `${current.id}:${i}`
      const block = (anchors[key] ?? s).block
      const here = atEnd ? block >= index : block === index
      return here ? stickerNode(s, key) : null
    })
  }

  return (
    <div
      ref={rootRef}
      className="aero-app"
      style={{
        height: '100%', display: 'flex', flexDirection: 'column',
        background: ui.pane, color: ui.text, fontFamily: NOTES_FONT,
        fontSize: 15.5, paddingTop: TITLE_BAR,
      }}
    >
      <nav
        aria-label="Notes"
        style={{
          flexShrink: 0, display: 'flex', alignItems: 'center', gap: 8,
          height: 50, padding: '0 14px',
          borderBottom: `1px solid ${ui.border}`,
          background: 'rgba(127,127,127,0.07)',
        }}
      >
        {searching ? (
          <label
            style={{
              display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0,
              width: compact ? 150 : 230, height: 34, padding: '0 12px', borderRadius: 999,
              background: 'rgba(127,127,127,0.16)', color: ui.textMute,
            }}
          >
            <SearchIcon />
            <input
              ref={searchRef}
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => { if (e.key === 'Escape') closeSearch() }}
              onBlur={() => { if (!query) setSearching(false) }}
              placeholder="Search"
              aria-label="Search notes"
              style={{
                flex: 1, minWidth: 0, border: 'none', outline: 'none', background: 'transparent',
                color: ui.text, fontFamily: NOTES_FONT, fontSize: 15, padding: 0,
              }}
            />
          </label>
        ) : (
          <button
            onClick={openSearch}
            aria-label="Search notes"
            style={{
              width: 34, height: 34, flexShrink: 0, borderRadius: 999, border: 'none', cursor: 'pointer',
              background: 'rgba(127,127,127,0.16)', color: ui.textMute,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <SearchIcon />
          </button>
        )}

        <div className="journal-tabs" style={{ flex: 1, minWidth: 0, display: 'flex', gap: 6, overflowX: 'auto', padding: '6px 2px' }}>
          {tabs.length === 0 && (
            <span style={{ color: ui.textMute, fontSize: 14.5, alignSelf: 'center' }}>No notes found.</span>
          )}
          {tabs.map(n => {
            const active = current?.id === n.id
            return (
              <button
                key={n.id}
                onClick={() => setSelectedId(n.id)}
                aria-current={active ? 'page' : undefined}
                style={{
                  flexShrink: 0, display: 'flex', alignItems: 'center', gap: 8,
                  padding: '6px 14px', borderRadius: 999, cursor: 'pointer',
                  border: `1px solid ${active ? 'rgba(255,200,40,0.5)' : 'transparent'}`,
                  background: active ? HIGHLIGHT : 'transparent',
                  color: ui.text, fontFamily: NOTES_FONT, fontSize: 15, fontWeight: active ? 700 : 600,
                  whiteSpace: 'nowrap',
                }}
              >
                <span aria-hidden style={{ fontSize: 15 }}>{n.emoji}</span>
                <span>{n.title}</span>
              </button>
            )
          })}
        </div>
      </nav>

      <main className="journal-scroll" style={{ flex: 1, minHeight: 0, overflowY: 'auto', overflowX: 'hidden' }}>
        {current ? (
          <div key={current.id} style={{ position: 'relative', minHeight: '100%' }}>
            <article style={{ maxWidth: 790, margin: '0 auto', padding: compact ? '22px 22px 44px' : '34px 46px 64px' }}>
              <div
                role="heading" aria-level={1}
                style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: compact ? 27 : 34, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.15, marginBottom: 20 }}
              >
                <span aria-hidden>{current.emoji}</span>
                <span>{current.title}</span>
              </div>
              {current.cover && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={current.cover} alt=""
                  style={{ display: 'block', width: '100%', aspectRatio: '2 / 1', maxHeight: 350, objectFit: 'cover', borderRadius: 14, marginBottom: 20, boxShadow: '0 3px 14px rgba(0,0,0,0.22)' }}
                />
              )}
              <div ref={bodyRef} style={{ fontSize: 17, lineHeight: 1.7, color: ui.text, display: 'flow-root' }}>
                <Markdown source={current.body} between={between} />
              </div>
            </article>

          </div>
        ) : (
          <div style={{ padding: 40, color: ui.textMute, textAlign: 'center' }}>No notes yet.</div>
        )}
      </main>
    </div>
  )
}

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
      <circle cx="10.5" cy="10.5" r="6.5" /><line x1="15.5" y1="15.5" x2="21" y2="21" />
    </svg>
  )
}
