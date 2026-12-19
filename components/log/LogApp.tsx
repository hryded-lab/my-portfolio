'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import type { LogNote } from '@/lib/log'
import { ui } from '@/components/aeroApp'
import Markdown from '@/components/log/Markdown'
import { placeStickers, type PlacedSticker } from '@/content/stickers'

const NOTES_FONT = "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', 'Inter', system-ui, sans-serif"
const COMPACT_BELOW = 620
const TITLE_BAR = 32
const HIGHLIGHT = 'rgba(255, 200, 40, 0.22)'

type Offset = { dx: number; dy: number }

export default function LogApp({ notes, titleBar = TITLE_BAR }: { notes: LogNote[]; titleBar?: number }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const articleRef = useRef<HTMLElement>(null)
  const coverRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const drag = useRef<{ key: string; startX: number; startY: number; origin: Offset } | null>(null)
  const [width, setWidth] = useState(1000)
  const [query, setQuery] = useState('')
  const [searching, setSearching] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [offsets, setOffsets] = useState<Record<string, Offset>>({})
  const [lifted, setLifted] = useState<string | null>(null)
  // Measured from the page itself, so margin stickers only go where there is text.
  const [page, setPage] = useState({ h: 0, coverBottom: 0 })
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

  const placed = useMemo(() => placeStickers(notes.map(n => n.id)), [notes])
  const fallback = notes.find(n => n.pinned) ?? notes[0]
  const current = notes.find(n => n.id === selectedId) ?? fallback
  const pageStickers = current ? placed[current.id] ?? [] : []
  // Pages without a cover picture have no border to sit on, so those go to the margins.
  const onCover = current?.cover ? pageStickers.filter(s => s.spot.kind === 'cover') : []
  const inMargin = pageStickers.filter(s => !onCover.includes(s))
  const currentId = current?.id

  useEffect(() => {
    const art = articleRef.current
    if (!art) return
    const ro = new ResizeObserver(() => {
      const c = coverRef.current
      setPage({ h: art.offsetHeight, coverBottom: c ? c.offsetTop + c.offsetHeight : 0 })
    })
    ro.observe(art)
    return () => ro.disconnect()
  }, [currentId])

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
  const endDrag = () => {
    drag.current = null
    setLifted(null)
  }

  const scale = width < 480 ? 0.58 : width < 900 ? 0.8 : 1
  const pad = compact ? 22 : 46
  const contentW = Math.min(790, width) - 2 * pad
  const gutter = (width - contentW) / 2
  const useMargins = gutter >= 150

  const stickerImg = (s: PlacedSticker, key: string, w: number, place: React.CSSProperties) => {
    const o = offsets[key] ?? { dx: 0, dy: 0 }
    const held = lifted === key
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        key={key}
        src={s.src}
        alt=""
        draggable={false}
        onPointerDown={e => startDrag(e, key)}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        className="journal-sticker"
        style={{
          ...place,
          width: w, height: 'auto',
          transform: `translate(${o.dx}px, ${o.dy}px) rotate(${s.rot}deg) scale(${held ? 1.08 : 1})`,
          zIndex: held ? 30 : 5,
          cursor: held ? 'grabbing' : 'grab', touchAction: 'none', userSelect: 'none',
          filter: `drop-shadow(0 ${held ? 8 : 3}px ${held ? 10 : 5}px rgba(0,0,0,0.35))`,
          transition: held ? 'none' : 'transform 0.15s, filter 0.15s',
        }}
      />
    )
  }

  // Cover stickers sit on the picture's edges. They hang a little over the border, never
  // down onto the text: with room beside the page they sit mostly outside the picture,
  // without it they sit on the picture itself.
  const coverSticker = (s: PlacedSticker, key: string) => {
    if (s.spot.kind !== 'cover') return null
    const { edge, at } = s.spot
    const w = s.w * scale
    const h = w * s.a
    const roomy = gutter >= w * 0.7 + 24
    const out = roomy ? -w * 0.6 : -w * 0.12
    const along = (size: number) => `calc(${at * 100}% - ${size / 2}px)`
    const pos: React.CSSProperties =
      edge === 'top' ? { top: -Math.min(h * 0.45, 30), left: along(w) }
      : edge === 'bottom' ? { bottom: -6, left: along(w) }
      : edge === 'left' ? { left: out, top: along(h) }
      : { right: out, top: along(h) }
    return stickerImg(s, key, w, { position: 'absolute', ...pos })
  }

  // Margin stickers go down each side in turn, each with its own gap, and only where the
  // text actually reaches: whatever would hang past the end of the page is left out.
  const marginStickers = () => {
    if (!useMargins || page.h === 0) return []
    const start = (page.coverBottom || 110) + 24
    const cursor = { l: start, r: start + 48 }
    const out: React.ReactNode[] = []
    inMargin.forEach((s, i) => {
      const side = s.spot.kind === 'margin' ? s.spot.side : i % 2 === 0 ? 'l' : 'r'
      const gap = s.spot.kind === 'margin' ? s.spot.gap : 60
      const clear = s.spot.kind === 'margin' ? s.spot.clear : 24
      const w = Math.min(s.w * scale, gutter - clear - 10)
      const h = w * s.a
      const top = cursor[side]
      if (w < 40 || top + h + 40 > page.h) return
      cursor[side] = top + h + gap
      const left = side === 'l' ? width / 2 - contentW / 2 - w - clear : width / 2 + contentW / 2 + clear
      out.push(stickerImg(s, `${current?.id}:${s.src}`, w, { position: 'absolute', top, left }))
    })
    return out
  }

  return (
    <div
      ref={rootRef}
      className="aero-app"
      style={{
        height: '100%', display: 'flex', flexDirection: 'column',
        background: ui.pane, color: ui.text, fontFamily: NOTES_FONT,
        fontSize: 15.5, paddingTop: titleBar,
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
                  flexShrink: 0, display: 'flex', alignItems: 'center',
                  padding: '6px 16px', borderRadius: 999, cursor: 'pointer',
                  border: `1px solid ${active ? 'rgba(255,200,40,0.5)' : 'transparent'}`,
                  background: active ? HIGHLIGHT : 'transparent',
                  color: ui.text, fontFamily: NOTES_FONT, fontSize: 15, fontWeight: active ? 700 : 600,
                  whiteSpace: 'nowrap',
                }}
              >
                <span>{n.title}</span>
              </button>
            )
          })}
        </div>
      </nav>

      <main className="journal-scroll" style={{ flex: 1, minHeight: 0, overflowY: 'auto', overflowX: 'hidden' }}>
        {current ? (
          <div key={current.id} style={{ position: 'relative', minHeight: '100%' }}>
            <article ref={articleRef} style={{ maxWidth: 790, margin: '0 auto', padding: compact ? '22px 22px 44px' : '34px 46px 64px' }}>
              <div style={{ position: 'relative', marginBottom: 20 }}>
                <div
                  role="heading" aria-level={1}
                  style={{ fontSize: compact ? 27 : 34, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.15 }}
                >
                  {current.title}
                </div>
              </div>
              {current.cover && (
                <div ref={coverRef} style={{ position: 'relative', marginBottom: 22 }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={current.cover} alt=""
                    style={{ display: 'block', width: '100%', aspectRatio: '2 / 1', maxHeight: 350, objectFit: 'cover', borderRadius: 14, boxShadow: '0 3px 14px rgba(0,0,0,0.22)' }}
                  />
                  {onCover.map(s => coverSticker(s, `${current.id}:${s.src}`))}
                </div>
              )}
              <div style={{ fontSize: 17, lineHeight: 1.7, color: ui.text }}>
                <Markdown source={current.body} />
              </div>
            </article>
            {marginStickers()}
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
