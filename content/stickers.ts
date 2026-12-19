export type Sticker = {
  src: string
  /** Width in px. Height follows the image. */
  w: number
  /** Tilt in degrees. */
  rot: number
}

export type PlacedSticker = Sticker & {
  side: 'l' | 'r'
  /** The sticker sits just before this paragraph/block, and the text wraps around it. */
  block: number
}

// Every sticker is used once. To add one: drop the image in public/stickers/ and add a
// line here. It gets the next free spot on the next page automatically.
// Order matters: neighbours in this list land on different pages, so it's mixed on purpose.
export const stickerPool: Sticker[] = [
  { src: '/stickers/pikachu.png', w: 124, rot: -6 },
  { src: '/stickers/wallet-cat.png', w: 126, rot: 5 },
  { src: '/stickers/computer.png', w: 100, rot: 7 },
  { src: '/stickers/stonks.png', w: 128, rot: -5 },
  { src: '/stickers/justshipit.png', w: 150, rot: -4 },
  { src: '/stickers/box-cat.png', w: 112, rot: 6 },
  { src: '/stickers/sloth.png', w: 126, rot: -8 },
  { src: '/stickers/noregrets.png', w: 140, rot: 6 },
  { src: '/stickers/job-cat.png', w: 118, rot: -7 },
  { src: '/stickers/charmander.png', w: 122, rot: 4 },
  { src: '/stickers/cat.png', w: 100, rot: -6 },
  { src: '/stickers/start.png', w: 140, rot: -3 },
  { src: '/stickers/wizard.png', w: 112, rot: 5 },
  { src: '/stickers/mail.png', w: 100, rot: 5 },
  { src: '/stickers/suit-cat.png', w: 124, rot: -5 },
  { src: '/stickers/cj.png', w: 124, rot: 7 },
  { src: '/stickers/trash.png', w: 78, rot: -6 },
  { src: '/stickers/nokia-hands.png', w: 140, rot: -4 },
  { src: '/stickers/lock-in.png', w: 124, rot: 6 },
  { src: '/stickers/jpeg.png', w: 92, rot: -9 },
  { src: '/stickers/meadow.png', w: 130, rot: -5 },
  { src: '/stickers/moai.png', w: 78, rot: 8 },
  { src: '/stickers/icons.png', w: 100, rot: 4 },
  { src: '/stickers/burning-book.png', w: 122, rot: -7 },
  { src: '/stickers/camera.png', w: 90, rot: 7 },
  { src: '/stickers/robot.png', w: 150, rot: -3 },
  { src: '/stickers/cd.png', w: 118, rot: 6 },
  { src: '/stickers/to-online.png', w: 122, rot: -6 },
  { src: '/stickers/folder.png', w: 84, rot: -5 },
  { src: '/stickers/recycle.png', w: 92, rot: 5 },
  { src: '/stickers/nihao-cat.png', w: 116, rot: -4 },
]

// Rough count of the blocks (paragraphs, headings, lists) a note renders to.
function countBlocks(body: string): number {
  return body.split(/\n\s*\n/).reduce((n, chunk) => {
    const lines = chunk.split('\n').filter(l => l.trim())
    return n + (lines.length > 1 && /^#{1,3}\s/.test(lines[0]) ? 2 : lines.length ? 1 : 0)
  }, 0)
}

/**
 * Spreads the pool over the notes one sticker at a time, so each page gets a similar
 * number, then spaces each page's stickers evenly down its text, alternating sides.
 */
export function placeStickers(notes: { id: string; body: string }[]): Record<string, PlacedSticker[]> {
  const out: Record<string, PlacedSticker[]> = {}
  notes.forEach(n => { out[n.id] = [] })
  if (notes.length === 0) return out
  const picked = notes.map(() => [] as Sticker[])
  stickerPool.forEach((s, k) => picked[k % notes.length].push(s))
  notes.forEach((n, ni) => {
    const blocks = Math.max(countBlocks(n.body), 1)
    const total = picked[ni].length
    picked[ni].forEach((s, i) => {
      out[n.id].push({
        ...s,
        side: (ni + i) % 2 === 0 ? 'r' : 'l',
        block: Math.min(blocks - 1, Math.floor((i * blocks) / Math.max(total, 1))),
      })
    })
  })
  return out
}
