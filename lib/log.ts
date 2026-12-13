import fs from 'node:fs'
import path from 'node:path'

export type LogNote = {
  id: string
  title: string
  emoji: string
  /** Local date-time as `YYYY-MM-DDTHH:mm`, no timezone, so it displays the same everywhere. */
  date: string
  pinned: boolean
  cover?: string
  body: string
}

const LOG_DIR = path.join(process.cwd(), 'content', 'log')

function parseFrontmatter(raw: string): { meta: Record<string, string>; body: string } {
  const text = raw.replace(/^﻿/, '').replace(/\r\n/g, '\n')
  const match = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  if (!match) return { meta: {}, body: text.trim() }
  const meta: Record<string, string> = {}
  for (const line of match[1].split('\n')) {
    const i = line.indexOf(':')
    if (i > 0) meta[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim()
  }
  return { meta, body: match[2].trim() }
}

// Accepts `2026-07-01` or `2026-07-01 12:46`.
function normaliseDate(value: string | undefined, fallback: Date): string {
  const m = value?.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{1,2}):(\d{2}))?$/)
  if (!m) {
    const p = (n: number) => String(n).padStart(2, '0')
    return `${fallback.getFullYear()}-${p(fallback.getMonth() + 1)}-${p(fallback.getDate())}T${p(fallback.getHours())}:${p(fallback.getMinutes())}`
  }
  return `${m[1]}-${m[2]}-${m[3]}T${(m[4] ?? '12').padStart(2, '0')}:${m[5] ?? '00'}`
}

export function getLogNotes(): LogNote[] {
  let files: string[] = []
  try {
    files = fs.readdirSync(LOG_DIR)
  } catch {
    return []
  }

  const notes = files
    .filter(f => f.toLowerCase().endsWith('.md') && !f.startsWith('_'))
    .map((file): LogNote => {
      const full = path.join(LOG_DIR, file)
      const { meta, body } = parseFrontmatter(fs.readFileSync(full, 'utf8'))
      const id = file.replace(/\.md$/i, '')
      return {
        id,
        title: meta.title || id.replace(/^\d+[-_]?/, '').replace(/[-_]/g, ' '),
        emoji: meta.emoji || '📝',
        date: normaliseDate(meta.date, fs.statSync(full).mtime),
        pinned: /^(true|yes)$/i.test(meta.pinned ?? ''),
        cover: meta.cover || undefined,
        body,
      }
    })

  return notes.sort((a, b) => b.date.localeCompare(a.date))
}
