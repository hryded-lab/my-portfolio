'use client'

import { useState, useCallback, useEffect, useRef, useSyncExternalStore } from 'react'
import dynamic from 'next/dynamic'
import { WindowManagerProvider } from '@/lib/windowManager'
import { AssistantProvider } from '@/lib/assistantContext'
import { ThemeProvider } from '@/lib/themeContext'
import Desktop from '@/components/os/Desktop'
import Taskbar from '@/components/os/Taskbar'
import Window from '@/components/os/Window'
import OpenOnLoad from '@/components/os/OpenOnLoad'
import type { LogNote } from '@/lib/log'

// Only needed on a phone, or after Restart, so they stay out of the first download.
const MobileShell      = dynamic(() => import('@/components/mobile/MobileShell'),        { ssr: false })
const BiosScreen       = dynamic(() => import('@/components/os/BiosScreen'),             { ssr: false })
const BootScreen       = dynamic(() => import('@/components/os/BootScreen'),             { ssr: false })
const LogWindow        = dynamic(() => import('@/components/os/windows/LogWindow'),        { ssr: false })
const ProjectsWindow   = dynamic(() => import('@/components/os/windows/ProjectsWindow'),   { ssr: false })
const SkillsWindow     = dynamic(() => import('@/components/os/windows/SkillsWindow'),     { ssr: false })
const ExperienceWindow = dynamic(() => import('@/components/os/windows/ExperienceWindow'), { ssr: false })
const ContactWindow    = dynamic(() => import('@/components/os/windows/ContactWindow'),    { ssr: false })
const ResumeWindow     = dynamic(() => import('@/components/os/windows/ResumeWindow'),     { ssr: false })
const MinesweeperWindow = dynamic(() => import('@/components/os/windows/MinesweeperWindow'), { ssr: false })
const NotepadWindow    = dynamic(() => import('@/components/os/windows/NotepadWindow'),    { ssr: false })
const PaintWindow      = dynamic(() => import('@/components/os/windows/PaintWindow'),      { ssr: false })
const RecycleBinWindow = dynamic(() => import('@/components/os/windows/RecycleBinWindow'), { ssr: false })
const AssistantWindow  = dynamic(() => import('@/components/os/windows/AssistantWindow'),  { ssr: false })
const MediaPlayerWindow = dynamic(() => import('@/components/os/windows/MediaPlayerWindow'), { ssr: false })
const CmdPromptWindow  = dynamic(() => import('@/components/os/windows/CmdPromptWindow'),  { ssr: false })
const BrowserWindow    = dynamic(() => import('@/components/os/windows/BrowserWindow'),    { ssr: false })
const MinecraftWindow  = dynamic(() => import('@/components/os/windows/MinecraftWindow'),  { ssr: false })
const MessagesWindow   = dynamic(() => import('@/components/os/windows/MessagesWindow'),   { ssr: false })
const ReadmeWindow     = dynamic(() => import('@/components/os/windows/ReadmeWindow'),     { ssr: false })
const SettingsWindow   = dynamic(() => import('@/components/os/windows/SettingsWindow'),   { ssr: false })

type Phase = 'bios' | 'boot' | 'desktop'

const MOBILE_QUERY = '(max-width: 767px)'

function subscribeMobile(cb: () => void) {
  if (typeof window === 'undefined') return () => {}
  const mq = window.matchMedia(MOBILE_QUERY)
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}

function getMobileSnapshot() {
  return window.matchMedia(MOBILE_QUERY).matches
}

function getMobileServerSnapshot() {
  return false
}

export default function OsShell({ logNotes }: { logNotes: LogNote[] }) {
  // Visitors land straight on the desktop. BIOS and boot only play when the
  // Start menu's Restart (or Log Off / Shut Down) sends the machine back through them.
  const [phase, setPhase] = useState<Phase>('desktop')
  const [bootFading, setBootFading] = useState(false)
  const [showBoot, setShowBoot] = useState(false)
  const isMobile = useSyncExternalStore(subscribeMobile, getMobileSnapshot, getMobileServerSnapshot)
  const bootTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => { if (bootTimerRef.current) clearTimeout(bootTimerRef.current) }, [])

  const handleRestart  = useCallback(() => {
    if (bootTimerRef.current) clearTimeout(bootTimerRef.current)
    setBootFading(false)
    setShowBoot(false)
    setPhase('bios')
  }, [])
  const handleBiosDone = useCallback(() => { setShowBoot(true); setPhase('boot') }, [])
  const handleBootDone = useCallback(() => {
    setBootFading(true)
    setPhase('desktop')
    bootTimerRef.current = setTimeout(() => { setShowBoot(false); setBootFading(false) }, 600)
  }, [])

  if (isMobile) return <MobileShell notes={logNotes} />

  return (
    <>
      {phase === 'bios' && <BiosScreen onDone={handleBiosDone} />}
      {showBoot && <BootScreen onDone={handleBootDone} fading={bootFading} />}

      {/* Unmounted during BIOS and boot so a restart also resets open windows */}
      {phase === 'desktop' && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 0 }}>
          <ThemeProvider><AssistantProvider><WindowManagerProvider>
            <Desktop />
            <Window id="about" seamless><LogWindow notes={logNotes} /></Window>
            <Window id="projects"><ProjectsWindow /></Window>
            <Window id="skills"><SkillsWindow /></Window>
            <Window id="experience"><ExperienceWindow /></Window>
            <Window id="contact"><ContactWindow /></Window>
            <Window id="resume"><ResumeWindow /></Window>
            <Window id="minesweeper"><MinesweeperWindow /></Window>
            <Window id="notepad"><NotepadWindow /></Window>
            <Window id="paint"><PaintWindow /></Window>
            <Window id="recyclebin"><RecycleBinWindow /></Window>
            <Window id="assistant" seamless hideTitle><AssistantWindow /></Window>
            <Window id="mediaplayer"><MediaPlayerWindow /></Window>
            <Window id="cmdprompt"><CmdPromptWindow /></Window>
            <Window id="browser"><BrowserWindow /></Window>
            <Window id="minecraft"><MinecraftWindow /></Window>
            <Window id="messages" seamless hideTitle><MessagesWindow /></Window>
            <Window id="readme"><ReadmeWindow /></Window>
            <Window id="settings"><SettingsWindow /></Window>
            <Taskbar onShutdown={handleRestart} />
            <OpenOnLoad id="about" />
          </WindowManagerProvider></AssistantProvider></ThemeProvider>
        </div>
      )}
    </>
  )
}
