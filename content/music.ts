// Music player library. Drop mp3 files in /public/music and cover images in
// /public/music/covers, then list them here. `cover` is optional; a coloured
// placeholder is drawn when it is missing.

export type Track = {
  id: string
  title: string
  artist: string
  src: string
  cover?: string
}

export type Playlist = {
  id: string
  name: string
  description: string
  cover?: string
  trackIds: string[]
}

export const tracks: Track[] = [
  { id: 'sample-a', title: 'Sample Tone A', artist: 'Placeholder', src: '/music/sample-a.wav' },
  { id: 'sample-b', title: 'Sample Tone B', artist: 'Placeholder', src: '/music/sample-b.wav' },
  { id: 'sample-c', title: 'Sample Tone C', artist: 'Placeholder', src: '/music/sample-c.wav' },
]

export const playlists: Playlist[] = [
  {
    id: 'sample-one',
    name: 'Sample Playlist',
    description: 'Replace with a real playlist',
    trackIds: ['sample-a', 'sample-b'],
  },
  {
    id: 'sample-two',
    name: 'Another Playlist',
    description: 'Replace with a real playlist',
    trackIds: ['sample-c', 'sample-a'],
  },
]
