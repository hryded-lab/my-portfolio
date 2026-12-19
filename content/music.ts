// Music player library. Drop mp3 files in /public/music and cover images in
// /public/music/covers, then list them here. `cover` is optional; a coloured
// placeholder is drawn when it is missing.
// PLACEHOLDER content: every title, artist and cover below is a stand-in.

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
  { id: 't1', title: 'Midnight Drive', artist: 'Placeholder Artist', src: '/music/sample-a.wav', cover: '/music/covers/late-night.jpg' },
  { id: 't2', title: 'Slow Morning', artist: 'Placeholder Artist', src: '/music/sample-b.wav', cover: '/music/covers/chill.jpg' },
  { id: 't3', title: 'Deep Focus', artist: 'Sample Band', src: '/music/sample-c.wav', cover: '/music/covers/focus.jpg' },
  { id: 't4', title: 'Last Set', artist: 'Sample Band', src: '/music/sample-a.wav', cover: '/music/covers/gym.jpg' },
  { id: 't5', title: 'Open Road', artist: 'Another Artist', src: '/music/sample-b.wav', cover: '/music/covers/road.jpg' },
  { id: 't6', title: 'Old Favourite', artist: 'Another Artist', src: '/music/sample-c.wav', cover: '/music/covers/throwbacks.jpg' },
]

// Hryday's six playlists, day to night. The tracks are still placeholders until the real songs arrive.
export const playlists: Playlist[] = [
  { id: 'touch-grass', name: 'touch grass', description: 'offline, outside, slowing down', cover: '/music/covers/touch-grass.webp', trackIds: ['t2', 't5'] },
  { id: 'chrome-sky', name: 'chrome sky', description: 'bright, shiny, main character', cover: '/music/covers/chrome-sky.webp', trackIds: ['t5', 't4'] },
  { id: 'golden-hour', name: 'golden hour', description: 'warm, nostalgic, sunset songs', cover: '/music/covers/golden-hour.webp', trackIds: ['t6', 't2'] },
  { id: 'aero-dreams', name: 'aero dreams', description: 'early-2000s, frutiger aero era', cover: '/music/covers/aero-dreams.webp', trackIds: ['t1', 't6'] },
  { id: 'lost-signal', name: 'lost signal', description: 'headphones on, rainy day', cover: '/music/covers/lost-signal.webp', trackIds: ['t3', 't1'] },
  { id: '3am-orbit', name: '3am orbit', description: 'deep focus for late-night builds', cover: '/music/covers/3am-orbit.webp', trackIds: ['t3', 't4'] },
]
