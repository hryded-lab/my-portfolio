export type Sticker = {
  src: string
  /** Width in px on a wide window. Height follows the image. */
  w: number
  /** Tilt in degrees. */
  rot: number
}

export type Zone = 'cover-tr' | 'cover-bl' | 'cover-tl' | 'cover-br' | 'margin'

export type PlacedSticker = Sticker & { zone: Zone }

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
  { src: '/stickers/icon-09.png', w: 74, rot: 4 },
  { src: '/stickers/burning-book.png', w: 122, rot: -7 },
  { src: '/stickers/camera.png', w: 90, rot: 7 },
  { src: '/stickers/robot.png', w: 150, rot: -3 },
  { src: '/stickers/cd.png', w: 118, rot: 6 },
  { src: '/stickers/to-online.png', w: 122, rot: -6 },
  { src: '/stickers/folder.png', w: 84, rot: -5 },
  { src: '/stickers/recycle.png', w: 92, rot: 5 },
  { src: '/stickers/nihao-cat.png', w: 116, rot: -4 },
  { src: '/stickers/icon-01.png', w: 64, rot: -8 },
  { src: '/stickers/icon-02.png', w: 58, rot: 9 },
  { src: '/stickers/icon-03.png', w: 76, rot: -5 },
  { src: '/stickers/icon-04.png', w: 78, rot: 6 },
  { src: '/stickers/icon-05.png', w: 84, rot: -7 },
  { src: '/stickers/icon-06.png', w: 74, rot: 8 },
  { src: '/stickers/icon-07.png', w: 56, rot: -4 },
  { src: '/stickers/icon-08.png', w: 78, rot: 5 },
  { src: '/stickers/icon-10.png', w: 66, rot: -9 },
  { src: '/stickers/icon-11.png', w: 78, rot: 4 },
  { src: '/stickers/icon-12.png', w: 78, rot: -6 },
  { src: '/stickers/icon-13.png', w: 80, rot: 7 },
  { src: '/stickers/icon-14.png', w: 76, rot: -3 },
  { src: '/stickers/icon-15.png', w: 80, rot: 6 },
  { src: '/stickers/icon-16.png', w: 62, rot: -8 },
  { src: '/stickers/icon-17.png', w: 72, rot: 5 },
  { src: '/stickers/icon-18.png', w: 72, rot: -5 },
]

const COVER_ZONES: Zone[] = ['cover-tr', 'cover-bl', 'cover-tl', 'cover-br']

/**
 * Deals the pool out to the notes one sticker at a time so each page gets a similar
 * number. On a page, the first four sit on the corners of the cover picture and the
 * rest go in the margins (the Journal spaces those out).
 */
export function placeStickers(noteIds: string[]): Record<string, PlacedSticker[]> {
  const picked = noteIds.map(() => [] as Sticker[])
  if (noteIds.length > 0) stickerPool.forEach((s, k) => picked[k % noteIds.length].push(s))
  const out: Record<string, PlacedSticker[]> = {}
  noteIds.forEach((id, ni) => {
    out[id] = picked[ni].map((s, i) => ({ ...s, zone: i < COVER_ZONES.length ? COVER_ZONES[i] : 'margin' }))
  })
  return out
}
