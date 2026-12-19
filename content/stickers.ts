export type Sticker = {
  src: string
  /** Width in px on a wide window. Height follows the image. */
  w: number
  /** Height divided by width. */
  a: number
  /** Tilt in degrees. */
  rot: number
}

export type Edge = 'top' | 'bottom' | 'left' | 'right'

/** Where a sticker sits: on one of the cover picture's edges (at = how far along it, 0-1), or in the margin. */
export type Spot =
  | { kind: 'cover'; edge: Edge; at: number }
  | { kind: 'margin'; side: 'l' | 'r'; gap: number; clear: number }

export type PlacedSticker = Sticker & { spot: Spot }

// Every sticker is used once. To add one: drop the image in public/stickers/ and add a
// line here (a = height / width of the image). It gets the next free spot automatically.
// Order matters: neighbours in this list land on different pages, so it's mixed on purpose.
export const stickerPool: Sticker[] = [
  { src: '/stickers/pikachu.png', w: 150, a: 0.63, rot: -9 },
  { src: '/stickers/wallet-cat.png', w: 170, a: 1.0, rot: 7 },
  { src: '/stickers/computer.png', w: 84, a: 1.02, rot: -4 },
  { src: '/stickers/stonks.png', w: 120, a: 1.0, rot: 10 },
  { src: '/stickers/justshipit.png', w: 200, a: 0.41, rot: -7 },
  { src: '/stickers/box-cat.png', w: 96, a: 1.08, rot: 5 },
  { src: '/stickers/sloth.png', w: 150, a: 0.97, rot: -11 },
  { src: '/stickers/noregrets.png', w: 190, a: 0.79, rot: 8 },
  { src: '/stickers/job-cat.png', w: 110, a: 1.13, rot: -3 },
  { src: '/stickers/charmander.png', w: 88, a: 0.94, rot: 6 },
  { src: '/stickers/cat.png', w: 130, a: 1.03, rot: -8 },
  { src: '/stickers/start.png', w: 170, a: 0.46, rot: 4 },
  { src: '/stickers/wizard.png', w: 78, a: 1.2, rot: 11 },
  { src: '/stickers/mail.png', w: 120, a: 0.77, rot: -5 },
  { src: '/stickers/suit-cat.png', w: 160, a: 0.85, rot: 9 },
  { src: '/stickers/cj.png', w: 100, a: 0.96, rot: -10 },
  { src: '/stickers/trash.png', w: 64, a: 1.14, rot: 3 },
  { src: '/stickers/nokia-hands.png', w: 180, a: 0.7, rot: -6 },
  { src: '/stickers/lock-in.png', w: 92, a: 0.99, rot: 7 },
  { src: '/stickers/jpeg.png', w: 70, a: 1.0, rot: -2 },
  { src: '/stickers/meadow.png', w: 150, a: 1.0, rot: -9 },
  { src: '/stickers/moai.png', w: 60, a: 1.28, rot: 7 },
  { src: '/stickers/icon-09.png', w: 58, a: 0.93, rot: -4 },
  { src: '/stickers/burning-book.png', w: 140, a: 1.0, rot: 10 },
  { src: '/stickers/camera.png', w: 76, a: 0.84, rot: -7 },
  { src: '/stickers/robot.png', w: 200, a: 0.34, rot: 5 },
  { src: '/stickers/cd.png', w: 130, a: 1.0, rot: -11 },
  { src: '/stickers/to-online.png', w: 108, a: 0.99, rot: 8 },
  { src: '/stickers/folder.png', w: 100, a: 0.81, rot: -3 },
  { src: '/stickers/recycle.png', w: 70, a: 1.08, rot: 6 },
  { src: '/stickers/nihao-cat.png', w: 96, a: 1.11, rot: -8 },
  { src: '/stickers/icon-01.png', w: 72, a: 1.29, rot: 4 },
  { src: '/stickers/icon-02.png', w: 54, a: 1.84, rot: 11 },
  { src: '/stickers/icon-03.png', w: 96, a: 0.85, rot: -5 },
  { src: '/stickers/icon-04.png', w: 64, a: 0.97, rot: 9 },
  { src: '/stickers/icon-05.png', w: 110, a: 1.01, rot: -10 },
  { src: '/stickers/icon-06.png', w: 80, a: 0.9, rot: 3 },
  { src: '/stickers/icon-07.png', w: 50, a: 1.66, rot: -6 },
  { src: '/stickers/icon-08.png', w: 88, a: 1.14, rot: 7 },
  { src: '/stickers/icon-10.png', w: 58, a: 1.67, rot: -2 },
  { src: '/stickers/icon-11.png', w: 92, a: 1.01, rot: -9 },
  { src: '/stickers/icon-12.png', w: 70, a: 1.0, rot: 7 },
  { src: '/stickers/icon-13.png', w: 104, a: 0.9, rot: -4 },
  { src: '/stickers/icon-14.png', w: 84, a: 0.89, rot: 10 },
  { src: '/stickers/icon-15.png', w: 76, a: 0.92, rot: -7 },
  { src: '/stickers/icon-16.png', w: 120, a: 1.51, rot: 5 },
  { src: '/stickers/icon-17.png', w: 66, a: 0.99, rot: -11 },
  { src: '/stickers/icon-18.png', w: 90, a: 1.0, rot: 8 },
]

// Four spots around the cover picture for each page, chosen so no two stickers on a page
// touch and no two pages match. Top-edge spots stay on the right half, away from the title.
const COVER_SETS: { edge: Edge; at: number }[][] = [
  [{ edge: 'top', at: 0.82 }, { edge: 'left', at: 0.2 }, { edge: 'bottom', at: 0.55 }, { edge: 'right', at: 0.7 }],
  [{ edge: 'top', at: 0.6 }, { edge: 'right', at: 0.2 }, { edge: 'bottom', at: 0.12 }, { edge: 'left', at: 0.45 }],
  [{ edge: 'top', at: 0.92 }, { edge: 'left', at: 0.45 }, { edge: 'bottom', at: 0.8 }, { edge: 'right', at: 0.5 }],
  [{ edge: 'top', at: 0.7 }, { edge: 'left', at: 0.3 }, { edge: 'bottom', at: 0.35 }, { edge: 'right', at: 0.8 }],
  [{ edge: 'top', at: 0.55 }, { edge: 'right', at: 0.12 }, { edge: 'bottom', at: 0.9 }, { edge: 'left', at: 0.3 }],
  [{ edge: 'left', at: 0.2 }, { edge: 'left', at: 0.75 }, { edge: 'top', at: 0.8 }, { edge: 'bottom', at: 0.45 }],
  [{ edge: 'right', at: 0.25 }, { edge: 'right', at: 0.8 }, { edge: 'bottom', at: 0.15 }, { edge: 'top', at: 0.65 }],
]

// Small repeatable "random" so the layout looks loose but never changes between loads.
function rand(seed: number): number {
  const x = Math.sin(seed * 12.9898) * 43758.5453
  return x - Math.floor(x)
}

/**
 * Deals the pool out to the notes one sticker at a time so each page gets a similar
 * number. On a page, the first four go on the cover picture's edges and the rest in the
 * margins; the Journal only shows margin stickers that fit beside the actual text.
 */
export function placeStickers(noteIds: string[]): Record<string, PlacedSticker[]> {
  const picked = noteIds.map(() => [] as Sticker[])
  if (noteIds.length > 0) stickerPool.forEach((s, k) => picked[k % noteIds.length].push(s))
  const out: Record<string, PlacedSticker[]> = {}
  noteIds.forEach((id, ni) => {
    out[id] = picked[ni].map((s, i) => {
      const seed = ni * 31 + i * 7 + 3
      if (i < 4) {
        const base = COVER_SETS[ni % COVER_SETS.length][i]
        const at = Math.min(0.96, Math.max(0.04, base.at + (rand(seed) - 0.5) * 0.1))
        return { ...s, rot: s.rot + Math.round((rand(seed + 1) - 0.5) * 6), spot: { kind: 'cover', edge: base.edge, at } }
      }
      return {
        ...s,
        spot: {
          kind: 'margin',
          side: rand(seed + 2) < 0.55 ? (i % 2 === 0 ? 'l' : 'r') : (i % 2 === 0 ? 'r' : 'l'),
          gap: 36 + Math.round(rand(seed + 3) * 110),
          clear: 18 + Math.round(rand(seed + 4) * 34),
        },
      }
    })
  })
  return out
}
