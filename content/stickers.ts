export type Anchor = 'cover' | 'title' | 'img'

export type Sticker = {
  /** An image in public/stickers/, or a short text face like heyclicky's. */
  src?: string
  text?: string
  /** Width in px on a wide window. Images keep their own proportions. */
  w: number
  /** Height divided by width. */
  a: number
  /** Tilt in degrees. */
  rot: number
  /**
   * What the position is measured from: the cover picture, the title, or the first
   * picture inside the note. cx/cy are the sticker's centre in px from that thing's
   * top-left corner, on a wide window (the cover picture is 698px wide there).
   */
  anchor: Anchor
  cx: number
  cy: number
}

// Hand-placed by Hryday. Keyed by the note's file name without `.md`.
// Each sticker is used once across all pages.
export const pageStickers: Record<string, Sticker[]> = {
  'about-me': [
    { src: '/stickers/pikachu.webp', w: 150, a: 0.63, rot: -8, anchor: 'cover', cx: -79, cy: 68 },
    { src: '/stickers/moai.webp', w: 54, a: 1.28, rot: 8, anchor: 'cover', cx: 709, cy: 32 },
    { src: '/stickers/folder.webp', w: 100, a: 0.81, rot: -3, anchor: 'cover', cx: -138, cy: 310 },
    { src: '/stickers/suit-cat.webp', w: 143, a: 0.85, rot: 8, anchor: 'cover', cx: 843, cy: 261 },
    { src: '/stickers/noregrets.webp', w: 167, a: 0.79, rot: 6, anchor: 'cover', cx: 854, cy: 496 },
    { src: '/stickers/icon-05.webp', w: 74, a: 1.01, rot: -5, anchor: 'cover', cx: -76, cy: 533 },
    { text: '( ¬_¬ )', w: 96, a: 0.4, rot: -6, anchor: 'cover', cx: -140, cy: 420 },
  ],
  'experience': [
    { src: '/stickers/icon-06.webp', w: 73, a: 0.9, rot: -5, anchor: 'cover', cx: -8, cy: 23 },
    { src: '/stickers/job-cat.webp', w: 100, a: 1.13, rot: 5, anchor: 'cover', cx: 708, cy: 83 },
    { src: '/stickers/cj.webp', w: 100, a: 0.96, rot: -10, anchor: 'cover', cx: -112, cy: 268 },
    { src: '/stickers/icon-09.webp', w: 57, a: 0.93, rot: 3, anchor: 'cover', cx: 676, cy: 334 },
    { src: '/stickers/icon-12.webp', w: 70, a: 1.0, rot: 6, anchor: 'cover', cx: -120, cy: 470 },
    { src: '/stickers/wallet-cat.webp', w: 160, a: 1.0, rot: 8, anchor: 'img', cx: 729, cy: 5 },
    { src: '/stickers/icon-14.webp', w: 77, a: 0.89, rot: 10, anchor: 'img', cx: -33, cy: 293 },
    { src: '/stickers/recycle.webp', w: 63, a: 1.08, rot: -8, anchor: 'img', cx: 871, cy: 327 },
    { src: '/stickers/icon-13.webp', w: 72, a: 0.9, rot: -6, anchor: 'img', cx: 800, cy: 160 },
    { src: '/stickers/icon-04.webp', w: 66, a: 0.97, rot: 5, anchor: 'img', cx: -125, cy: 140 },
    { src: '/stickers/icon-15.webp', w: 70, a: 0.92, rot: -4, anchor: 'img', cx: -95, cy: 470 },
  ],
  'community': [
    { src: '/stickers/charmander.webp', w: 84, a: 0.94, rot: 4, anchor: 'cover', cx: -31, cy: 39 },
    { src: '/stickers/computer.webp', w: 76, a: 1.02, rot: 5, anchor: 'cover', cx: 692, cy: -1 },
    { src: '/stickers/burning-book.webp', w: 142, a: 1.0, rot: 8, anchor: 'cover', cx: 753, cy: 316 },
    { src: '/stickers/trash.webp', w: 62, a: 1.14, rot: 0, anchor: 'cover', cx: -116, cy: 332 },
    { src: '/stickers/nihao-cat.webp', w: 98, a: 1.11, rot: -8, anchor: 'cover', cx: 853, cy: 563 },
    { src: '/stickers/icon-07.webp', w: 49, a: 1.66, rot: 0, anchor: 'cover', cx: -123, cy: 671 },
  ],
  'hackathons': [
    { src: '/stickers/cat.webp', w: 120, a: 1.03, rot: -6, anchor: 'cover', cx: -41, cy: 61 },
    { src: '/stickers/stonks.webp', w: 120, a: 1.0, rot: 6, anchor: 'cover', cx: 729, cy: 12 },
    { src: '/stickers/icon-01.webp', w: 67, a: 1.29, rot: -4, anchor: 'cover', cx: -28, cy: 301 },
    { src: '/stickers/camera.webp', w: 76, a: 0.84, rot: 4, anchor: 'cover', cx: 700, cy: 343 },
    { src: '/stickers/icon-08.webp', w: 84, a: 1.14, rot: 5, anchor: 'cover', cx: 852, cy: 501 },
    { src: '/stickers/icon-16.webp', w: 107, a: 1.51, rot: -8, anchor: 'cover', cx: -116, cy: 584 },
    { src: '/stickers/nokia-hands.webp', w: 160, a: 0.7, rot: -4, anchor: 'cover', cx: 835, cy: 700 },
  ],
  'writing': [
    { src: '/stickers/lock-in.webp', w: 93, a: 0.99, rot: 6, anchor: 'cover', cx: -30, cy: 52 },
    { src: '/stickers/justshipit.webp', w: 187, a: 0.41, rot: -6, anchor: 'cover', cx: 364, cy: 11 },
    { src: '/stickers/start.webp', w: 169, a: 0.46, rot: 3, anchor: 'cover', cx: 715, cy: 44 },
    { src: '/stickers/robot.webp', w: 191, a: 0.34, rot: 4, anchor: 'cover', cx: -4, cy: 320 },
    { src: '/stickers/icon-02.webp', w: 60, a: 1.84, rot: 15, anchor: 'cover', cx: 741, cy: 295 },
    { src: '/stickers/icon-10.webp', w: 58, a: 1.67, rot: -10, anchor: 'cover', cx: 764, cy: 519 },
    { src: '/stickers/icon-17.webp', w: 67, a: 0.99, rot: 0, anchor: 'cover', cx: -76, cy: 636 },
    { text: '¯\\_(ツ)_/¯', w: 150, a: 0.4, rot: 0, anchor: 'cover', cx: 805, cy: 175 },
  ],
  'how-i-think': [
    { src: '/stickers/box-cat.webp', w: 89, a: 1.08, rot: -4, anchor: 'cover', cx: -12, cy: 31 },
    { src: '/stickers/jpeg.webp', w: 53, a: 1.0, rot: 0, anchor: 'cover', cx: 704, cy: 10 },
    { src: '/stickers/wizard.webp', w: 80, a: 1.2, rot: 10, anchor: 'cover', cx: 1, cy: 272 },
    { src: '/stickers/cd.webp', w: 129, a: 1.0, rot: -8, anchor: 'cover', cx: 703, cy: 356 },
    { src: '/stickers/icon-11.webp', w: 84, a: 1.01, rot: 0, anchor: 'cover', cx: -92, cy: 459 },
    { src: '/stickers/icon-03.webp', w: 89, a: 0.85, rot: 8, anchor: 'cover', cx: 792, cy: 621 },
    { src: '/stickers/icon-18.webp', w: 80, a: 1.0, rot: 0, anchor: 'cover', cx: -86, cy: 701 },
  ],
  'hit-me-up': [
    { src: '/stickers/to-online.webp', w: 109, a: 0.99, rot: 5, anchor: 'title', cx: -106, cy: 73 },
    { src: '/stickers/meadow.webp', w: 146, a: 1.0, rot: -8, anchor: 'title', cx: 716, cy: 101 },
    { src: '/stickers/sloth.webp', w: 153, a: 0.97, rot: -10, anchor: 'title', cx: -105, cy: 332 },
    { src: '/stickers/mail.webp', w: 116, a: 0.77, rot: -4, anchor: 'title', cx: 795, cy: 321 },
    { text: '{ ^-^ }', w: 90, a: 0.4, rot: 4, anchor: 'title', cx: -110, cy: 200 },
  ],
}
