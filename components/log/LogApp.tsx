'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import type { LogNote } from '@/lib/log'
import { ui } from '@/components/aeroApp'
import Markdown from '@/components/log/Markdown'
import { pageStickers, type Sticker } from '@/content/stickers'

const NOTES_FONT = "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', 'Inter', system-ui, sans-serif"
const COMPACT_BELOW = 620
const TITLE_BAR = 32
const HIGHLIGHT = 'rgba(255, 200, 40, 0.22)'

type Offset = { dx: number; dy: number }
type Box = { x: number; y: number; w: number; h: number }

// Sticker positions are written for a wide window, where the cover picture is this size.
const REF_W = 698
const REF_H = 349
// ...and the space beside it, on the window Hryday placed them on.
const REF_GUTTER = 276

export default function LogApp({ notes, titleBar = TITLE_BAR }: { notes: LogNote[]; titleBar?: number }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const articleRef = useRef<HTMLElement>(null)
  const coverRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const drag = useRef<{ key: string; startX: number; startY: number; origin: Offset } | null>(null)
  const [width, setWidth] = useState(1000)
  const [query, setQuery] = useState('')
  const [searching, setSearching] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [offsets, setOffsets] = useState<Record<string, Offset>>({})
  const [lifted, setLifted] = useState<string | null>(null)
  // Where the things stickers are placed against actually are on the page.
  const [page, setPage] = useState<{ h: number; cover: Box | null; title: Box | null; img: Box | null }>({ h: 0, cover: null, title: null, img: null })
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

  const fallback = notes.find(n => n.pinned) ?? notes[0]
  const current = notes.find(n => n.id === selectedId) ?? fallback
  const stickers = current ? pageStickers[current.id] ?? [] : []
  const currentId = current?.id
  // A `{{cover}}` line in a note puts the cover picture there instead of above the text.
  const split = current?.body.split(/^\{\{cover\}\}\r?$/m) ?? ['']
  const intro = split.length > 1 ? split[0] : null
  const rest = split.length > 1 ? split.slice(1).join('') : split[0]

  useEffect(() => {
    const art = articleRef.current
    if (!art) return
    const box = (el: HTMLElement | null | undefined): Box | null =>
      el ? { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight } : null
    const ro = new ResizeObserver(() => {
      setPage({
        h: art.offsetHeight,
        cover: box(coverRef.current),
        title: box(titleRef.current),
        img: box(bodyRef.current?.querySelector('img')),
      })
    })
    ro.observe(art)
    return () => ro.disconnect()
    // The window width moves the picture without resizing it, so measure again then too.
  }, [currentId, width])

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

  const scale = compact ? 0.58 : width < 900 ? 0.8 : 1

  // Turns a sticker's hand-placed spot into a position on this page. Inside its picture it
  // scales with the picture; beyond the picture's edges it keeps its distance from them.
  // Nothing is dropped on a desktop window: a sticker that would run off the window's edge
  // shrinks a little and moves in, and one past the end of the page moves up. On a phone
  // only the stickers on the cover picture are kept, tucked inside its edges.
  const position = (s: Sticker) => {
    const anchor = s.anchor === 'cover' ? page.cover : s.anchor === 'img' ? page.img : page.title
    if (!anchor || page.h === 0) return null
    let w = s.w * scale
    const onPicture = s.anchor === 'cover' && s.cy >= 0 && s.cy <= REF_H
    if (compact && !onPicture) return null
    // Beside the picture, the gap to it shrinks with the margin, so a narrower window keeps
    // the same look instead of pushing stickers against its edge. Small gaps stay as they are,
    // so nothing creeps onto the text.
    const side = Math.min(1, anchor.x / REF_GUTTER)
    const gap = (g: number) => (g <= 30 ? g : Math.max(30, g * side))
    let x = s.cx < 0 ? anchor.x - gap(-s.cx - w / 2) - w / 2
      : s.cx > REF_W ? anchor.x + anchor.w + gap(s.cx - REF_W - w / 2) + w / 2
      : anchor.x + (s.cx * anchor.w) / REF_W
    const y = s.anchor === 'cover'
      ? s.cy <= REF_H ? anchor.y + (s.cy * anchor.h) / REF_H : anchor.y + anchor.h + (s.cy - REF_H)
      : anchor.y + s.cy
    if (compact) x = Math.min(Math.max(x, anchor.x + w * 0.3), anchor.x + anchor.w - w * 0.3)
    let left = x - w / 2
    const edge = 4
    if (left < edge) {
      // Keep the side nearest the page where it was, and give up width at the window edge.
      const keep = left + w
      w = Math.max(w * 0.6, keep - edge)
      left = Math.max(edge, keep - w)
    } else if (left + w > width - edge) {
      w = Math.max(w * 0.6, width - edge - left)
      left = Math.min(left, width - edge - w)
    }
    const h = s.text ? (stickerFont(s) * 1.25 * w) / (s.w * scale) : w * s.a
    const top = Math.min(y - h / 2, page.h - 8 - h)
    return { left, top, w }
  }

  const stickerFont = (s: Sticker, w = s.w * scale) => Math.round((w / Math.max(5, [...(s.text ?? '')].length)) * 1.6)

  const renderStickers = () => {
    if (!current) return null
    return stickers.map((s, i) => {
      const p = position(s)
      if (!p) return null
      const key = `${current.id}:${i}`
      const o = offsets[key] ?? { dx: 0, dy: 0 }
      const held = lifted === key
      const common = {
        onPointerDown: (e: React.PointerEvent) => startDrag(e, key),
        onPointerMove: moveDrag,
        onPointerUp: endDrag,
        onPointerCancel: endDrag,
        className: 'journal-sticker',
      }
      const style: React.CSSProperties = {
        position: 'absolute', left: p.left, top: p.top,
        transform: `translate(${o.dx}px, ${o.dy}px) rotate(${s.rot}deg) scale(${held ? 1.08 : 1})`,
        zIndex: held ? 30 : 5,
        cursor: held ? 'grabbing' : 'grab', touchAction: 'none', userSelect: 'none',
        transition: held ? 'none' : 'transform 0.15s, filter 0.15s',
      }
      if (s.text) {
        return (
          <span
            key={key}
            {...common}
            style={{
              ...style, whiteSpace: 'nowrap', color: ui.textDim,
              fontSize: stickerFont(s, p.w), fontWeight: 600, letterSpacing: '0.02em',
            }}
          >
            {s.text}
          </span>
        )
      }
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={key}
          {...common}
          src={s.src}
          alt=""
          draggable={false}
          style={{
            ...style, width: p.w, height: 'auto',
            filter: `drop-shadow(0 ${held ? 8 : 3}px ${held ? 10 : 5}px rgba(0,0,0,0.35))`,
          }}
        />
      )
    })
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
              <div ref={titleRef} style={{ position: 'relative', marginBottom: 20 }}>
                <div
                  role="heading" aria-level={1}
                  style={{ fontSize: compact ? 27 : 34, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.15 }}
                >
                  {current.title}
                </div>
              </div>
              {intro !== null && (
                <div style={{ fontSize: 17, lineHeight: 1.7, color: ui.text, marginBottom: 8 }}>
                  <Markdown source={intro} />
                </div>
              )}
              {current.cover && (
                <div ref={coverRef} style={{ position: 'relative', marginBottom: 22 }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={current.cover} alt=""
                    style={{ display: 'block', width: '100%', aspectRatio: '2 / 1', maxHeight: 350, objectFit: 'cover', borderRadius: 14, boxShadow: '0 3px 14px rgba(0,0,0,0.22)' }}
                  />
                </div>
              )}
              <div ref={bodyRef} style={{ fontSize: 17, lineHeight: 1.7, color: ui.text }}>
                <Markdown source={rest} />
              </div>
            </article>
            {renderStickers()}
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
