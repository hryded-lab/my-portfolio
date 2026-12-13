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

export const playlists: Playlist[] = [
  { id: 'late-night', name: 'Late Night', description: 'placeholder playlist', cover: '/music/covers/late-night.jpg', trackIds: ['t1', 't2', 't6'] },
  { id: 'focus', name: 'Focus', description: 'placeholder playlist', cover: '/music/covers/focus.jpg', trackIds: ['t3', 't2'] },
  { id: 'gym', name: 'Gym', description: 'placeholder playlist', cover: '/music/covers/gym.jpg', trackIds: ['t4', 't5', 't1'] },
  { id: 'road-trip', name: 'Road Trip', description: 'placeholder playlist', cover: '/music/covers/road.jpg', trackIds: ['t5', 't6', 't4'] },
]
