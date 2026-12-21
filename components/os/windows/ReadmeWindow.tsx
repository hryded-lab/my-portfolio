'use client'

import { readmeText } from '@/content/readme'

const STICKER = { src: '/stickers/snorlax.webp', w: 96, rot: 8 }
// 16.5px text at 1.75 line height.
const LINE = 16.5 * 1.75

export default function ReadmeWindow() {
  return (
    <div
      className="journal-scroll"
      style={{ height: '100%', overflowY: 'auto', background: 'var(--aa-pane)', color: 'var(--aa-text)', padding: '26px 32px 28px', userSelect: 'text' }}
    >
      <div role="heading" aria-level={1} style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 16 }}>read.md</div>
      <div style={{ fontSize: 16.5, lineHeight: 1.75, color: 'var(--aa-text)' }}>
        {/* An empty float pushes the sticker down a line, so the first line runs full width
            and the rest wrap around the sticker's own outline. */}
        <div style={{ float: 'right', width: 0, height: LINE }} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={STICKER.src}
          alt=""
          draggable={false}
          style={{
            float: 'right', clear: 'right', width: STICKER.w, height: 'auto', margin: '4px -6px 0 6px',
            shapeOutside: `url(${STICKER.src})`, shapeMargin: 10, shapeImageThreshold: 0.3,
            transform: `rotate(${STICKER.rot}deg)`, userSelect: 'none', pointerEvents: 'none',
            filter: 'drop-shadow(0 3px 5px rgba(0,0,0,0.35))',
          }}
        />
        <p style={{ margin: 0 }}>{readmeText}</p>
      </div>
    </div>
  )
}
