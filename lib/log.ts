import fs from 'node:fs'
import path from 'node:path'

export type LogNote = {
  id: string
  title: string
  emoji: string
  /** Position in the tab bar, lowest first. */
  order: number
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
        order: Number.isFinite(Number(meta.order)) && meta.order ? Number(meta.order) : 999,
        pinned: /^(true|yes)$/i.test(meta.pinned ?? ''),
        cover: meta.cover || undefined,
        body,
      }
    })

  return notes.sort((a, b) => a.order - b.order || a.id.localeCompare(b.id))
}
