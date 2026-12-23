'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { siteConfig } from '@/content/siteConfig'
import { useTheme } from '@/lib/themeContext'
import { getMasterVolume, setMasterVolume, playClick } from '@/lib/sounds'
import { FONT, ui } from '@/components/aeroApp'

const ACCENT = '#0067c0'
const COMPACT_BELOW = 560

type PageId = 'system' | 'profile' | 'personalization' | 'sound' | 'credits'

const PROFILE_NAME = 'Hryday Lath'

const SPECS: [string, string][] = [
  ['Device name', 'HRYDAY-PC'],
  ['Processor', 'Hryday Core i-Dream @ 4.20 GHz'],
  ['Installed RAM', '16.0 GB'],
  ['System type', '64-bit operating system, x64-based processor'],
  ['Edition', 'Windows XP Hryday Edition'],
  ['Version', 'Service Pack 3'],
  ['OS build', '2600'],
  ['Registered to', siteConfig.name],
]

// ── Glyphs ──────────────────────────────────────────────────────────────────
const GLYPHS: Record<PageId | 'search' | 'back', string> = {
  system: 'M3 5h18v11H3zM8 20h8M12 16v4',
  profile: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.6-7 8-7s8 3 8 7',
  personalization: 'M4 20l6-6M14 4l6 6-8 8-6-6zM4 20h4',
  sound: 'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11',
  credits: 'M12 20s-7-4.4-7-9.6A4 4 0 0 1 12 8a4 4 0 0 1 7 2.4C19 15.6 12 20 12 20z',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  back: 'M15 5l-7 7 7 7',
}

function Glyph({ name, size = 18 }: { name: keyof typeof GLYPHS; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={GLYPHS[name]} />
    </svg>
  )
}

const NAV: { id: PageId; label: string; keywords: string; desktopOnly?: boolean }[] = [
  { id: 'system', label: 'System', keywords: 'about specs device windows processor ram' },
  { id: 'profile', label: 'Your profile', keywords: 'account email links linkedin github name' },
  { id: 'personalization', label: 'Personalization', keywords: 'theme dark light mode colors', desktopOnly: true },
  { id: 'sound', label: 'Sound', keywords: 'volume audio mute' },
  { id: 'credits', label: 'Credits', keywords: 'credits thanks attribution music icons fonts stickers wallpaper' },
]

const CREDITS: [string, ReactNode][] = [
  ['Music', 'Every song and album cover in Spotify belongs to its artist and label. It is my playlist, shared for fun, not for sale.'],
  ['Wallpaper & stickers', 'Found around the internet. If one of them is yours, email me and I will credit you or take it down.'],
  ['Icons', <>Glossy app icons from a retro icon set, some of them generated with ChatGPT. Skill logos from <Ext href="https://simpleicons.org">Simple Icons</Ext>.</>],
  ['Fonts', <><Ext href="https://fonts.google.com">Google Fonts</Ext>: Inter, DM Sans, Space Mono, VT323, Cormorant Garamond and Archivo Black.</>],
  ['Look & feel', 'Windows XP and Frutiger Aero. The Claude, Spotify and Messages apps are fan remakes, not affiliated with Anthropic, Spotify or Apple.'],
  ['Messages', 'The chats are parody. None of these people actually texted me (yet).'],
  ['Journal', <>The idea of a journal with stickers came from <Ext href="https://ishaangoel.in">Ishaan Goel&apos;s site</Ext>.</>],
  ['Assistant', 'Answers come from gpt-oss-120b, served by Groq.'],
  ['Built with', 'Claude Code, Next.js, Tailwind CSS and Framer Motion, hosted on Vercel. Sounds are made in the browser.'],
]

// ── Root ────────────────────────────────────────────────────────────────────
export default function SettingsApp({ showTheme = true }: { showTheme?: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [compact, setCompact] = useState(false)
  const [page, setPage] = useState<PageId | null>(null)
  const [query, setQuery] = useState('')

  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setCompact(e.contentRect.width < COMPACT_BELOW))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const q = query.trim().toLowerCase()
  const items = NAV.filter(n => (showTheme || !n.desktopOnly) && (!q || `${n.label} ${n.keywords}`.toLowerCase().includes(q)))

  // On a narrow screen the sidebar is its own page until one is picked; a wide
  // window always shows a page, System by default.
  const current = page ?? (compact ? null : 'system')
  const showList = !compact || current === null

  return (
    <div
      ref={rootRef}
      style={{
        position: 'absolute', inset: 0, display: 'flex',
        background: ui.body, color: ui.text, fontFamily: FONT, fontSize: 14, overflow: 'hidden',
      }}
    >
      {showList && (
        <nav
          aria-label="Settings"
          style={{
            width: compact ? '100%' : 250, flexShrink: 0, overflowY: 'auto',
            padding: 12, borderRight: compact ? 'none' : `1px solid ${ui.border}`,
            background: ui.pane,
          }}
        >
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', borderRadius: 6, background: ui.field, border: `1px solid ${ui.border}`, color: ui.textMute }}>
            <Glyph name="search" size={16} />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Find a setting"
              aria-label="Find a setting"
              style={{ flex: 1, minWidth: 0, background: 'none', border: 'none', outline: 'none', color: ui.text, fontFamily: FONT, fontSize: 13.5 }}
            />
          </label>

          <button
            type="button"
            onClick={() => setPage('profile')}
            style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', margin: '14px 0 8px', padding: '8px 10px', background: 'none', border: 'none', borderRadius: 6, color: ui.text, cursor: 'pointer', textAlign: 'left', fontFamily: FONT }}
          >
            <Avatar size={48} />
            <span style={{ minWidth: 0 }}>
              <span style={{ display: 'block', fontWeight: 600, fontSize: 15 }}>{PROFILE_NAME}</span>
              <span style={{ display: 'block', color: ui.textMute, fontSize: 12 }}>Local account</span>
            </span>
          </button>

          <div role="list">
            {items.map(n => (
              <NavItem key={n.id} label={n.label} id={n.id} active={!compact && current === n.id} onClick={() => setPage(n.id)} />
            ))}
            {items.length === 0 && <div style={{ padding: 12, color: ui.textMute, fontSize: 13 }}>No settings match &ldquo;{query}&rdquo;.</div>}
          </div>
        </nav>
      )}

      {current && (
        <main style={{ flex: 1, minWidth: 0, overflowY: 'auto', padding: compact ? '12px 14px 24px' : '22px 32px 32px' }}>
          {compact && (
            <button
              type="button" onClick={() => setPage(null)} aria-label="Back to settings"
              style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', color: ACCENT, cursor: 'pointer', fontFamily: FONT, fontSize: 14, padding: '4px 0 10px' }}
            >
              <Glyph name="back" size={18} /> Settings
            </button>
          )}
          {current === 'system' && <SystemPage compact={compact} />}
          {current === 'profile' && <ProfilePage />}
          {current === 'personalization' && showTheme && <PersonalizationPage />}
          {current === 'sound' && <SoundPage />}
          {current === 'credits' && <CreditsPage />}
        </main>
      )}
    </div>
  )
}

function NavItem({ id, label, active, onClick }: { id: PageId; label: string; active: boolean; onClick: () => void }) {
  const [hover, setHover] = useState(false)
  return (
    <button
      type="button" role="listitem" onClick={onClick}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      aria-current={active ? 'page' : undefined}
      style={{
        position: 'relative', display: 'flex', alignItems: 'center', gap: 12, width: '100%',
        padding: '10px 12px', margin: '2px 0', border: 'none', borderRadius: 6, cursor: 'pointer',
        background: active ? ui.selBg : hover ? ui.rowAlt : 'transparent',
        color: ui.text, fontFamily: FONT, fontSize: 14, textAlign: 'left',
      }}
    >
      {active && <span style={{ position: 'absolute', left: 0, top: 10, bottom: 10, width: 3, borderRadius: 2, background: ACCENT }} />}
      <Glyph name={id} />
      {label}
    </button>
  )
}

// ── Building blocks ─────────────────────────────────────────────────────────
function Avatar({ size }: { size: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/me.jpg" alt="" style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover', flexShrink: 0, border: `1px solid ${ui.border}` }} />
  )
}

function PageTitle({ children }: { children: ReactNode }) {
  return <div role="heading" aria-level={1} style={{ fontFamily: FONT, fontSize: 26, fontWeight: 600, margin: '0 0 18px' }}>{children}</div>
}

function Card({ children, style }: { children: ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={{ background: ui.pane, border: `1px solid ${ui.border}`, borderRadius: 8, marginBottom: 14, overflow: 'hidden', ...style }}>
      {children}
    </div>
  )
}

function Row({ label, children, last }: { label: string; children: ReactNode; last?: boolean }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 16px', alignItems: 'baseline', padding: '12px 16px', borderBottom: last ? 'none' : `1px solid ${ui.borderSoft}` }}>
      <span style={{ width: 130, flexShrink: 0, color: ui.textMute, fontSize: 13 }}>{label}</span>
      <span style={{ flex: 1, minWidth: 0, color: ui.text, wordBreak: 'break-word' }}>{children}</span>
    </div>
  )
}

function Ext({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" style={{ color: ACCENT, textDecoration: 'none' }}>{children}</a>
}

// ── Pages ───────────────────────────────────────────────────────────────────
function SystemPage({ compact }: { compact: boolean }) {
  return (
    <>
      <PageTitle>System</PageTitle>
      <Card style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 16, flexDirection: compact ? 'column' : 'row', textAlign: compact ? 'center' : 'left' }}>
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke={ACCENT} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d={GLYPHS.system} />
        </svg>
        <div>
          <div style={{ fontSize: 20, fontWeight: 600 }}>HRYDAY-PC</div>
          <div style={{ color: ui.textMute, fontSize: 13 }}>Hryday Portfolio OS</div>
        </div>
      </Card>

      <div role="heading" aria-level={2} style={{ fontSize: 15, fontWeight: 600, margin: '18px 0 8px' }}>Device specifications</div>
      <Card>
        {SPECS.map(([k, v], i) => <Row key={k} label={k} last={i === SPECS.length - 1}>{v}</Row>)}
      </Card>
      <div style={{ color: ui.textMute, fontSize: 12 }}>These specs are made up, just for fun.</div>
    </>
  )
}

function ProfilePage() {
  return (
    <>
      <PageTitle>Your profile</PageTitle>
      <Card style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 16 }}>
        <Avatar size={72} />
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 20, fontWeight: 600 }}>{PROFILE_NAME}</div>
        </div>
      </Card>
      <Card>
        <Row label="Email"><Ext href={`mailto:${siteConfig.email}`}>{siteConfig.email}</Ext></Row>
        <Row label="LinkedIn"><Ext href={siteConfig.linkedin}>hryday-lath</Ext></Row>
        <Row label="GitHub"><Ext href={siteConfig.github}>hryded-lab</Ext></Row>
        <Row label="Location" last>{siteConfig.location}</Row>
      </Card>
    </>
  )
}

function Segment({ options, value, onChange }: {
  options: { id: string; label: string }[]; value: string; onChange: (id: string) => void
}) {
  return (
    <div role="radiogroup" style={{ display: 'inline-flex', border: `1px solid ${ui.border}`, borderRadius: 6, overflow: 'hidden' }}>
      {options.map(o => (
        <button
          key={o.id} type="button" role="radio" aria-checked={value === o.id} onClick={() => onChange(o.id)}
          style={{
            padding: '8px 20px', border: 'none', cursor: 'pointer', fontFamily: FONT, fontSize: 13.5,
            background: value === o.id ? ACCENT : ui.field, color: value === o.id ? '#fff' : ui.text,
          }}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

function PersonalizationPage() {
  const { t, toggle } = useTheme()
  return (
    <>
      <PageTitle>Personalization</PageTitle>
      <Card style={{ padding: 16 }}>
        <div style={{ marginBottom: 10 }}>App mode</div>
        <Segment
          value={t.mode}
          onChange={id => { if (id !== t.mode) toggle() }}
          options={[{ id: 'dark', label: 'Dark' }, { id: 'light', label: 'Light' }]}
        />
      </Card>
    </>
  )
}

function CreditsPage() {
  return (
    <>
      <PageTitle>Credits</PageTitle>
      <Card>
        {CREDITS.map(([k, v], i) => <Row key={k} label={k} last={i === CREDITS.length - 1}>{v}</Row>)}
      </Card>
    </>
  )
}

function SoundPage() {
  const [vol, setVol] = useState(() => Math.round(getMasterVolume() * 100))
  return (
    <>
      <PageTitle>Sound</PageTitle>
      <Card style={{ padding: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
          <label htmlFor="sys-vol">System volume</label>
          <span style={{ color: ui.textMute }}>{vol}</span>
        </div>
        <input
          id="sys-vol" type="range" min={0} max={100} value={vol}
          onChange={e => { const v = parseInt(e.target.value, 10); setVol(v); setMasterVolume(v / 100) }}
          onPointerUp={playClick}
          style={{ width: '100%', accentColor: ACCENT, cursor: 'pointer' }}
        />
        <div style={{ color: ui.textMute, fontSize: 12, marginTop: 10 }}>
          Controls the click and window sounds. Spotify has its own volume.
        </div>
      </Card>
    </>
  )
}
