'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { tracks as allTracks, playlists, type Track, type Playlist } from '@/content/music'

// ── Tokens ──────────────────────────────────────────────────────────────────
const GREEN = '#1ed760'
const PANEL = '#121212'
const CARD = '#181818'
const CARD_HOVER = '#282828'
const MUTED = '#b3b3b3'
const FONT = "'DM Sans', system-ui, sans-serif"
const COMPACT_BELOW = 640

type Repeat = 'off' | 'all' | 'one'
type View = { kind: 'home' } | { kind: 'playlist'; id: string }

const trackById = new Map(allTracks.map(t => [t.id, t]))
const tracksOf = (p: Playlist): Track[] =>
  p.trackIds.map(id => trackById.get(id)).filter((t): t is Track => !!t)

function fmt(s: number): string {
  if (!isFinite(s) || s < 0) return '0:00'
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
}

function greeting(): string {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
}

// ── Icons ───────────────────────────────────────────────────────────────────
const PATHS = {
  play: 'M8 5v14l11-7z',
  pause: 'M6 5h4v14H6zM14 5h4v14h-4z',
  prev: 'M6 6h2v12H6zM9.5 12l8.5 6V6z',
  next: 'M16 6h2v12h-2zM6 18l8.5-6L6 6z',
  shuffle: 'M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z',
  repeat: 'M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z',
  repeatOne: 'M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4zm-4-2V9h-1l-2 1v1h1.5v4H13z',
  volume: 'M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02z',
  mute: 'M16.5 12A4.5 4.5 0 0 0 14 7.97v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.8 8.8 0 0 0 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 0 0 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z',
  back: 'M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z',
} as const

function Icon({ name, size = 20 }: { name: keyof typeof PATHS; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d={PATHS[name]} />
    </svg>
  )
}

function IconBtn({ name, label, onClick, active = false, size = 20 }: {
  name: keyof typeof PATHS; label: string; onClick: () => void; active?: boolean; size?: number
}) {
  const [hover, setHover] = useState(false)
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        background: 'none', border: 'none', padding: 6, cursor: 'pointer',
        color: active ? GREEN : hover ? '#fff' : MUTED,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      <Icon name={name} size={size} />
    </button>
  )
}

function PlayBtn({ playing, onClick, size = 36, label }: {
  playing: boolean; onClick: () => void; size?: number; label?: string
}) {
  return (
    <button
      type="button"
      aria-label={label ?? (playing ? 'Pause' : 'Play')}
      onClick={onClick}
      style={{
        width: size, height: size, borderRadius: '50%', border: 'none', cursor: 'pointer',
        background: '#fff', color: '#000', flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      <Icon name={playing ? 'pause' : 'play'} size={size * 0.55} />
    </button>
  )
}

// ── Cover art ───────────────────────────────────────────────────────────────
function hueOf(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360
  return h
}

function Cover({ src, name, size, radius = 4 }: {
  src?: string; name: string; size: number | string; radius?: number
}) {
  const [failed, setFailed] = useState(false)
  const box: React.CSSProperties = {
    width: size, height: typeof size === 'number' ? size : 'auto', aspectRatio: '1 / 1', borderRadius: radius,
    flexShrink: 0, objectFit: 'cover', display: 'block',
  }
  if (src && !failed) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" loading="lazy" decoding="async" style={box} onError={() => setFailed(true)} />
  }
  const h = hueOf(name)
  return (
    <div
      aria-hidden
      style={{
        ...box,
        background: `linear-gradient(135deg, hsl(${h} 60% 42%), hsl(${(h + 50) % 360} 70% 24%))`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: 'rgba(255,255,255,0.85)', fontWeight: 800, fontSize: 18,
      }}
    >
      {name.trim().charAt(0).toUpperCase()}
    </div>
  )
}

// ── Slider ──────────────────────────────────────────────────────────────────
function Slider({ value, max, onChange, label }: {
  value: number; max: number; onChange: (v: number) => void; label: string
}) {
  const [hover, setHover] = useState(false)
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0
  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{ position: 'relative', width: '100%', height: 16, display: 'flex', alignItems: 'center' }}
    >
      <div style={{ position: 'absolute', left: 0, right: 0, height: 4, borderRadius: 2, background: '#4d4d4d' }} />
      <div style={{ position: 'absolute', left: 0, width: `${pct}%`, height: 4, borderRadius: 2, background: hover ? GREEN : '#fff' }} />
      {hover && (
        <div style={{ position: 'absolute', left: `calc(${pct}% - 6px)`, width: 12, height: 12, borderRadius: '50%', background: '#fff', pointerEvents: 'none' }} />
      )}
      <input
        type="range" aria-label={label} min={0} max={max || 1} step="any" value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer', margin: 0 }}
      />
    </div>
  )
}

// ── Player ──────────────────────────────────────────────────────────────────
export default function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const [compact, setCompact] = useState(false)
  const [view, setView] = useState<View>({ kind: 'home' })

  const [queue, setQueue] = useState<Track[]>([])
  const [qi, setQi] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [cur, setCur] = useState(0)
  const [dur, setDur] = useState(0)
  const [vol, setVol] = useState(0.8)
  const [shuffle, setShuffle] = useState(false)
  const [repeat, setRepeat] = useState<Repeat>('off')
  const [error, setError] = useState('')
  const [durations, setDurations] = useState<Record<string, number>>({})

  const track: Track | undefined = queue[qi]

  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setCompact(e.contentRect.width < COMPACT_BELOW))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => { if (audioRef.current) audioRef.current.volume = vol }, [vol])

  // Load the track whenever the selection changes; start it if the user wants playback.
  useEffect(() => {
    const a = audioRef.current
    if (!a || !track) return
    setError('')
    setCur(0)
    setDur(0)
    a.src = track.src
    if (playing) a.play().catch(() => setPlaying(false))
    // Only the selected track should reload the source, not play/pause toggles.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track?.id, qi, queue])

  const restart = useCallback(() => {
    const a = audioRef.current
    if (a) { a.currentTime = 0; a.play().then(() => setPlaying(true)).catch(() => setPlaying(false)) }
  }, [])

  const playQueue = useCallback((list: Track[], index: number) => {
    if (!list.length) return
    if (list[index].id === track?.id) {
      const a = audioRef.current
      if (a) a.play().then(() => setPlaying(true)).catch(() => setPlaying(false))
      setQueue(list)
      setQi(index)
      return
    }
    setQueue(list)
    setQi(index)
    setPlaying(true)
  }, [track?.id])

  const toggle = useCallback(() => {
    const a = audioRef.current
    if (!a || !track) return
    if (playing) { a.pause(); setPlaying(false) }
    else { a.play().then(() => setPlaying(true)).catch(() => setPlaying(false)) }
  }, [playing, track])

  const next = useCallback((auto = false) => {
    if (!queue.length) return
    if (auto && repeat === 'one') { restart(); return }
    let n: number
    if (shuffle && queue.length > 1) {
      n = qi
      while (n === qi) n = Math.floor(Math.random() * queue.length)
    } else if (qi + 1 < queue.length) {
      n = qi + 1
    } else if (repeat === 'all' || !auto) {
      n = 0
    } else {
      setPlaying(false)
      return
    }
    if (n === qi) restart()
    else setQi(n)
  }, [queue, qi, repeat, shuffle, restart])

  const prev = useCallback(() => {
    const a = audioRef.current
    if (a && a.currentTime > 3) { a.currentTime = 0; return }
    if (!queue.length) return
    setQi(qi > 0 ? qi - 1 : queue.length - 1)
  }, [queue, qi])

  const seek = useCallback((v: number) => {
    const a = audioRef.current
    if (a) { a.currentTime = v; setCur(v) }
  }, [])

  const cycleRepeat = () => setRepeat(r => (r === 'off' ? 'all' : r === 'all' ? 'one' : 'off'))

  // Durations for the track list, read from file metadata on demand.
  const openPlaylist = view.kind === 'playlist' ? playlists.find(p => p.id === view.id) : undefined
  useEffect(() => {
    if (!openPlaylist) return
    let cancelled = false
    for (const t of tracksOf(openPlaylist)) {
      if (durations[t.id] !== undefined) continue
      const probe = new Audio()
      probe.preload = 'metadata'
      probe.onloadedmetadata = () => { if (!cancelled) setDurations(d => ({ ...d, [t.id]: probe.duration })) }
      probe.src = t.src
    }
    return () => { cancelled = true }
  }, [openPlaylist, durations])

  const playlistTracks = useMemo(() => (openPlaylist ? tracksOf(openPlaylist) : []), [openPlaylist])
  const activeInOpen = !!track && playlistTracks.some(t => t.id === track.id)

  return (
    <div
      ref={rootRef}
      style={{
        position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
        background: '#000', color: '#fff', fontFamily: FONT, overflow: 'hidden',
      }}
    >
      <audio
        ref={audioRef}
        onTimeUpdate={e => setCur(e.currentTarget.currentTime)}
        onLoadedMetadata={e => setDur(e.currentTarget.duration)}
        onEnded={() => next(true)}
        onError={() => { setError("Couldn't load this song"); setPlaying(false) }}
      />

      <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 8, padding: 8 }}>
        <main style={{
          flex: 1, minWidth: 0, overflowY: 'auto', borderRadius: 8,
          background: `linear-gradient(180deg, #2a2a40 0, ${PANEL} 280px)`,
          padding: compact ? '16px 14px' : '20px 24px',
        }}>
          {view.kind === 'home' || !openPlaylist ? (
            <Home compact={compact} track={track} playing={playing} onOpen={id => setView({ kind: 'playlist', id })} onPlay={playQueue} />
          ) : (
            <PlaylistView
              compact={compact}
              playlist={openPlaylist}
              list={playlistTracks}
              durations={durations}
              track={track}
              playing={playing}
              activeInOpen={activeInOpen}
              onBack={() => setView({ kind: 'home' })}
              onPlay={playQueue}
              onToggle={toggle}
              onShuffle={() => { setShuffle(true); playQueue(playlistTracks, Math.floor(Math.random() * playlistTracks.length)) }}
            />
          )}
        </main>

        {!compact && (
          <aside style={{ width: 260, flexShrink: 0, borderRadius: 8, background: PANEL, padding: 16, overflowY: 'auto' }}>
            {track ? (
              <>
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 14 }}>Now playing</div>
                <Cover src={track.cover} name={track.title} size="100%" radius={8} />
                <div style={{ fontSize: 22, fontWeight: 800, marginTop: 16, lineHeight: 1.2 }}>{track.title}</div>
                <div style={{ color: MUTED, marginTop: 4, fontSize: 14 }}>{track.artist}</div>
                {error && <div style={{ color: '#ff6b6b', marginTop: 12, fontSize: 13 }}>{error}</div>}
              </>
            ) : (
              <div style={{ color: MUTED, fontSize: 14, lineHeight: 1.5 }}>
                <div style={{ fontWeight: 700, fontSize: 15, color: '#fff', marginBottom: 8 }}>Now playing</div>
                Pick a song to start listening.
              </div>
            )}
          </aside>
        )}
      </div>

      {/* Bottom bar */}
      <div style={{ flexShrink: 0, padding: compact ? '4px 14px 12px' : '4px 16px 12px' }}>
        {compact && track && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <Cover src={track.cover} name={track.title} size={40} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{track.title}</div>
              <div style={{ color: error ? '#ff6b6b' : MUTED, fontSize: 12 }}>{error || track.artist}</div>
            </div>
          </div>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: compact ? 10 : 14 }}>
              <IconBtn name="shuffle" label="Shuffle" active={shuffle} onClick={() => setShuffle(s => !s)} />
              <IconBtn name="prev" label="Previous" onClick={prev} size={22} />
              <PlayBtn playing={playing} onClick={track ? toggle : () => playQueue(allTracks, 0)} />
              <IconBtn name="next" label="Next" onClick={() => next()} size={22} />
              <IconBtn name={repeat === 'one' ? 'repeatOne' : 'repeat'} label={`Repeat ${repeat}`} active={repeat !== 'off'} onClick={cycleRepeat} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', maxWidth: 560 }}>
              <span style={{ fontSize: 11, color: MUTED, width: 34, textAlign: 'right' }}>{fmt(cur)}</span>
              <Slider value={cur} max={dur} onChange={seek} label="Seek" />
              <span style={{ fontSize: 11, color: MUTED, width: 34 }}>{fmt(dur)}</span>
            </div>
          </div>
          {!compact && (
            <div style={{ width: 150, display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
              <IconBtn name={vol === 0 ? 'mute' : 'volume'} label={vol === 0 ? 'Unmute' : 'Mute'} onClick={() => setVol(v => (v === 0 ? 0.8 : 0))} />
              <Slider value={vol} max={1} onChange={setVol} label="Volume" />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Home ────────────────────────────────────────────────────────────────────
function Home({ compact, track, playing, onOpen, onPlay }: {
  compact: boolean
  track: Track | undefined
  playing: boolean
  onOpen: (id: string) => void
  onPlay: (list: Track[], index: number) => void
}) {
  return (
    <>
      <div role="heading" aria-level={1} style={{ fontFamily: FONT, fontSize: compact ? 22 : 28, fontWeight: 800, margin: '0 0 16px' }}>{greeting()}</div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        {playlists.map(p => (
          <Tile key={p.id} playlist={p} compact={compact} onClick={() => onOpen(p.id)} />
        ))}
      </div>

      <div role="heading" aria-level={2} style={{ fontFamily: FONT, fontSize: 20, fontWeight: 800, margin: '28px 0 12px' }}>All songs</div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fill, minmax(${compact ? 160 : 220}px, 1fr))`, gap: 8 }}>
        {allTracks.map((t, i) => (
          <SongCard key={t.id} t={t} compact={compact} active={track?.id === t.id} playing={playing && track?.id === t.id} onClick={() => onPlay(allTracks, i)} />
        ))}
      </div>
    </>
  )
}

function Tile({ playlist, compact, onClick }: { playlist: Playlist; compact: boolean; onClick: () => void }) {
  const [hover, setHover] = useState(false)
  const h = compact ? 48 : 56
  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 12, height: h, padding: 0, overflow: 'hidden',
        background: hover ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.1)',
        border: 'none', borderRadius: 4, color: '#fff', cursor: 'pointer', textAlign: 'left',
        fontFamily: FONT, fontWeight: 700, fontSize: 14,
      }}
    >
      <Cover src={playlist.cover} name={playlist.name} size={h} radius={0} />
      <span style={{ minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', paddingRight: 8 }}>{playlist.name}</span>
    </button>
  )
}

function SongCard({ t, compact, active, playing, onClick }: { t: Track; compact: boolean; active: boolean; playing: boolean; onClick: () => void }) {
  const [hover, setHover] = useState(false)
  const h = compact ? 48 : 56
  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 10, height: h, padding: 0, overflow: 'hidden',
        background: hover ? CARD_HOVER : CARD, border: 'none', borderRadius: 4,
        textAlign: 'left', cursor: 'pointer', color: '#fff', fontFamily: FONT, minWidth: 0,
        transition: 'background 0.15s',
      }}
    >
      <Cover src={t.cover} name={t.title} size={h} radius={0} />
      <div style={{ minWidth: 0, flex: 1, paddingRight: 8 }}>
        <div style={{ fontWeight: 700, fontSize: 14, color: active ? GREEN : '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {t.title}
        </div>
        <div style={{ color: MUTED, fontSize: 12, marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.artist}</div>
      </div>
      {(hover || playing) && (
        <span style={{ color: active ? GREEN : '#fff', paddingRight: 10, display: 'flex' }}>
          <Icon name={playing ? 'pause' : 'play'} size={18} />
        </span>
      )}
    </button>
  )
}

// ── Playlist ────────────────────────────────────────────────────────────────
function PlaylistView({ compact, playlist, list, durations, track, playing, activeInOpen, onBack, onPlay, onToggle, onShuffle }: {
  compact: boolean
  playlist: Playlist
  list: Track[]
  durations: Record<string, number>
  track: Track | undefined
  playing: boolean
  activeInOpen: boolean
  onBack: () => void
  onPlay: (list: Track[], index: number) => void
  onToggle: () => void
  onShuffle: () => void
}) {
  return (
    <>
      <button
        type="button" onClick={onBack} aria-label="Back to home"
        style={{ background: 'rgba(0,0,0,0.4)', border: 'none', borderRadius: '50%', width: 32, height: 32, color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}
      >
        <Icon name="back" size={22} />
      </button>

      <div style={{ display: 'flex', alignItems: 'flex-end', gap: compact ? 14 : 22 }}>
        <Cover src={playlist.cover} name={playlist.name} size={compact ? 96 : 160} radius={6} />
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 12, fontWeight: 700 }}>Playlist</div>
          <div role="heading" aria-level={1} style={{ fontFamily: FONT, fontSize: compact ? 26 : 44, fontWeight: 900, margin: '4px 0', lineHeight: 1.05 }}>{playlist.name}</div>
          <div style={{ color: MUTED, fontSize: 13 }}>{playlist.description} · {list.length} {list.length === 1 ? 'song' : 'songs'}</div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 16, margin: '22px 0 12px' }}>
        <PlayBtn
          size={52}
          playing={activeInOpen && playing}
          label={activeInOpen && playing ? 'Pause' : 'Play playlist'}
          onClick={() => (activeInOpen ? onToggle() : onPlay(list, 0))}
        />
        <IconBtn name="shuffle" label="Shuffle play" size={26} onClick={onShuffle} />
      </div>

      <div role="list">
        {list.map((t, i) => (
          <TrackRow
            key={t.id} t={t} index={i} compact={compact}
            duration={durations[t.id]}
            active={track?.id === t.id}
            playing={playing && track?.id === t.id}
            onClick={() => onPlay(list, i)}
          />
        ))}
      </div>
    </>
  )
}

function TrackRow({ t, index, compact, duration, active, playing, onClick }: {
  t: Track; index: number; compact: boolean; duration?: number; active: boolean; playing: boolean; onClick: () => void
}) {
  const [hover, setHover] = useState(false)
  return (
    <div
      role="listitem"
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: 'grid', gridTemplateColumns: '32px 1fr 52px', alignItems: 'center', gap: 8,
        padding: '6px 10px', borderRadius: 4, cursor: 'pointer',
        background: hover ? 'rgba(255,255,255,0.1)' : 'transparent',
      }}
    >
      <span style={{ textAlign: 'center', color: active ? GREEN : MUTED, fontSize: 14, display: 'flex', justifyContent: 'center' }}>
        {hover || playing ? <Icon name={playing ? 'pause' : 'play'} size={18} /> : index + 1}
      </span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
        <Cover src={t.cover} name={t.title} size={compact ? 36 : 40} />
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 600, fontSize: 15, color: active ? GREEN : '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.title}</div>
          <div style={{ color: MUTED, fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.artist}</div>
        </div>
      </div>
      <span style={{ color: MUTED, fontSize: 13, textAlign: 'right' }}>{duration ? fmt(duration) : ''}</span>
    </div>
  )
}
