'use client'

import MobileAppShell from '../MobileAppShell'
import MusicPlayer from '@/components/music/MusicPlayer'

const COLOR = '#4674c7'

export default function MediaApp() {
  return (
    <MobileAppShell title="Spotify" color={COLOR} bare>
      <MusicPlayer />
    </MobileAppShell>
  )
}
