import { Fragment, type ReactNode } from 'react'

// Small markdown subset for Log notes: #/##/### headings, paragraphs, - lists,
// 1. lists, > quotes, --- rules, ![alt](src) images, **bold**, *italic*, `code`, [text](url).

const INLINE = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g

function inline(text: string): ReactNode[] {
  return text.split(INLINE).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) return <strong key={i}>{part.slice(2, -2)}</strong>
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) return <em key={i}>{part.slice(1, -1)}</em>
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return <code key={i} style={{ fontFamily: 'ui-monospace, Consolas, monospace', fontSize: '0.9em', background: 'rgba(127,127,127,0.18)', padding: '1px 5px', borderRadius: 5 }}>{part.slice(1, -1)}</code>
    }
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
    if (link) {
      const external = /^https?:/.test(link[2])
      return (
        <a key={i} href={link[2]} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined} style={{ color: '#c98a00', textDecoration: 'underline', textUnderlineOffset: 3 }}>
          {link[1]}
        </a>
      )
    }
    return <Fragment key={i}>{part}</Fragment>
  })
}

const imgStyle = { display: 'block', width: '100%', borderRadius: 14, margin: '4px 0' } as const

export default function Markdown({ source, between }: {
  source: string
  /** Rendered just before block `index`, and once more after the last block with `atEnd` set. */
  between?: (index: number, atEnd: boolean) => ReactNode
}) {
  const lines = source.replace(/\r\n/g, '\n').split('\n')
  const list: ReactNode[] = []
  let blocks = 0
  const out = {
    push(node: ReactNode) {
      if (between) list.push(<Fragment key={`b${blocks}`}>{between(blocks, false)}</Fragment>)
      list.push(node)
      blocks++
    },
  }
  let i = 0
  let key = 0

  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) { i++; continue }

    const heading = line.match(/^(#{1,3})\s+(.*)$/)
    if (heading) {
      const level = heading[1].length
      out.push(
        <div key={key++} role="heading" aria-level={level + 1} style={{ fontSize: level === 1 ? 25 : level === 2 ? 21 : 18, fontWeight: 700, margin: '22px 0 6px', letterSpacing: '-0.01em' }}>
          {inline(heading[2])}
        </div>,
      )
      i++; continue
    }

    if (/^---+$/.test(line.trim())) {
      out.push(<hr key={key++} style={{ border: 'none', borderTop: '1px solid var(--aa-border-soft)', margin: '22px 0' }} />)
      i++; continue
    }

    const image = line.trim().match(/^!\[([^\]]*)\]\(([^)]+)\)$/)
    if (image) {
      // eslint-disable-next-line @next/next/no-img-element
      out.push(<img key={key++} src={image[2]} alt={image[1]} style={imgStyle} />)
      i++; continue
    }

    if (/^>\s?/.test(line)) {
      const quote: string[] = []
      while (i < lines.length && /^>\s?/.test(lines[i])) quote.push(lines[i++].replace(/^>\s?/, ''))
      out.push(
        <blockquote key={key++} style={{ margin: '14px 0', padding: '2px 0 2px 16px', borderLeft: '3px solid #c98a00', opacity: 0.85 }}>
          {inline(quote.join(' '))}
        </blockquote>,
      )
      continue
    }

    const listKind = /^\s*[-*]\s+/.test(line) ? 'ul' : /^\s*\d+\.\s+/.test(line) ? 'ol' : null
    if (listKind) {
      const re = listKind === 'ul' ? /^\s*[-*]\s+/ : /^\s*\d+\.\s+/
      const items: string[] = []
      while (i < lines.length && re.test(lines[i])) items.push(lines[i++].replace(re, ''))
      const Tag = listKind
      out.push(
        <Tag key={key++} style={{ margin: '10px 0', paddingLeft: 24 }}>
          {items.map((item, n) => <li key={n} style={{ margin: '4px 0' }}>{inline(item)}</li>)}
        </Tag>,
      )
      continue
    }

    const para: string[] = []
    while (i < lines.length && lines[i].trim() && !/^(#{1,3}\s|---+$|>|\s*[-*]\s|\s*\d+\.\s|!\[)/.test(lines[i].trim())) para.push(lines[i++])
    if (!para.length) { para.push(lines[i++]) }
    out.push(<p key={key++} style={{ margin: '0 0 14px' }}>{inline(para.join(' '))}</p>)
  }

  if (between) list.push(<Fragment key="end">{between(blocks, true)}</Fragment>)
  return <>{list}</>
}

export function plainPreview(markdown: string): string {
  return markdown
    .replace(/^---$/gm, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^[#>\-*\d.\s]+/gm, '')
    .replace(/[*`]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}
