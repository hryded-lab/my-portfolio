'use client'

import { useEffect, useRef } from 'react'
import { useWindowManager, WINDOW_BOTTOM_RESERVE, type WindowId } from '@/lib/windowManager'

// Opens one window large as soon as the desktop mounts, sized to the screen.
export default function OpenOnLoad({ id }: { id: WindowId }) {
  const { openWindow, setSize, setPosition } = useWindowManager()
  const done = useRef(false)

  useEffect(() => {
    if (done.current) return
    done.current = true
    const width = Math.min(1200, window.innerWidth - 140)
    const height = Math.min(700, window.innerHeight - WINDOW_BOTTOM_RESERVE - 40)
    openWindow(id)
    setSize(id, { width, height })
    const centred = Math.round((window.innerWidth - width) / 2)
    setPosition(id, { x: Math.min(centred + 50, window.innerWidth - width - 16), y: 24 })
  }, [id, openWindow, setSize, setPosition])

  return null
}
