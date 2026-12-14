'use client'

import { readmeText } from '@/content/readme'

export default function ReadmeWindow() {
  return (
    <div
      className="journal-scroll"
      style={{ height: '100%', overflowY: 'auto', background: 'var(--aa-pane)', color: 'var(--aa-text)', padding: '26px 32px 32px', userSelect: 'text' }}
    >
      <div role="heading" aria-level={1} style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 16 }}>read.md</div>
      <p style={{ margin: 0, fontSize: 16.5, lineHeight: 1.75, color: 'var(--aa-text)' }}>{readmeText}</p>
    </div>
  )
}
