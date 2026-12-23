'use client'

import { motion } from 'framer-motion'
import dynamic from 'next/dynamic'
import type { AppId } from './mobileApps'
import type { LogNote } from '@/lib/log'
import { mobileTheme as t } from './mobileTheme'

const JournalApp     = dynamic(() => import('./apps/JournalApp'),     { ssr: false })
const ExperienceApp  = dynamic(() => import('./apps/ExperienceApp'),  { ssr: false })
const ProjectsApp    = dynamic(() => import('./apps/ProjectsApp'),    { ssr: false })
const SkillsApp      = dynamic(() => import('./apps/SkillsApp'),      { ssr: false })
const ResumeApp      = dynamic(() => import('./apps/ResumeApp'),      { ssr: false })
const ContactApp     = dynamic(() => import('./apps/ContactApp'),     { ssr: false })
const ClockApp       = dynamic(() => import('./apps/ClockApp'),       { ssr: false })
const NotesApp       = dynamic(() => import('./apps/NotesApp'),       { ssr: false })
const TerminalApp    = dynamic(() => import('./apps/TerminalApp'),    { ssr: false })
const BrowserApp     = dynamic(() => import('./apps/BrowserApp'),     { ssr: false })
const MediaApp       = dynamic(() => import('./apps/MediaApp'),       { ssr: false })
const PaintApp       = dynamic(() => import('./apps/PaintApp'),       { ssr: false })
const MinesweeperApp = dynamic(() => import('./apps/MinesweeperApp'), { ssr: false })
const SolitaireApp   = dynamic(() => import('./apps/SolitaireApp'),   { ssr: false })
const SettingsApp    = dynamic(() => import('./apps/SettingsApp'),    { ssr: false })
const MessagesApp    = dynamic(() => import('./apps/MessagesApp'),    { ssr: false })
const ClaudeApp      = dynamic(() => import('./apps/ClaudeApp'),      { ssr: false })

function renderApp(id: AppId, notes: LogNote[], onOpenApp: (id: AppId) => void) {
  switch (id) {
    case 'about':       return <JournalApp notes={notes} />
    case 'experience':  return <ExperienceApp />
    case 'projects':    return <ProjectsApp />
    case 'skills':      return <SkillsApp />
    case 'resume':      return <ResumeApp />
    case 'contact':     return <ContactApp />
    case 'clock':       return <ClockApp />
    case 'notes':       return <NotesApp />
    case 'terminal':    return <TerminalApp />
    case 'browser':     return <BrowserApp />
    case 'media':       return <MediaApp />
    case 'paint':       return <PaintApp />
    case 'minesweeper': return <MinesweeperApp />
    case 'solitaire':   return <SolitaireApp />
    case 'settings':    return <SettingsApp />
    case 'messages':    return <MessagesApp />
    case 'claude':      return <ClaudeApp onOpenApp={onOpenApp} />
    case 'restart':     return null  // intercepted in MobileShell.openApp before reaching here
  }
}

type Props = {
  openApps: AppId[]
  activeApp: AppId | null
  notes: LogNote[]
  onOpenApp: (id: AppId) => void
}

export default function MobileAppHost({ openApps, activeApp, notes, onOpenApp }: Props) {
  if (openApps.length === 0) return null

  return (
    <div
      style={{
        position: 'fixed',
        top: 0, left: 0, right: 0,
        bottom: `calc(${t.navHeight}px + env(safe-area-inset-bottom, 0px))`,
        pointerEvents: 'none',
        zIndex: 60,
      }}
    >
      {openApps.map(id => {
        const isActive = id === activeApp
        return (
          <motion.div
            key={id}
            initial={{ opacity: 0, scale: 0.94, y: 14, filter: 'blur(8px)' }}
            animate={{
              opacity: isActive ? 1 : 0,
              scale:   isActive ? 1 : 0.96,
              y:       isActive ? 0 : 8,
              filter:  isActive ? 'blur(0px)' : 'blur(6px)',
            }}
            transition={{ duration: 0.32, ease: 'easeOut' }}
            style={{
              position: 'absolute', inset: 0,
              pointerEvents: isActive ? 'auto' : 'none',
              transformOrigin: 'center 65%',
              willChange: 'transform, opacity, filter',
            }}
          >
            {renderApp(id, notes, onOpenApp)}
          </motion.div>
        )
      })}
    </div>
  )
}
