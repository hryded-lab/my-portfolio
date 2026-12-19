'use client'

import { useCallback, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import MobileLock from './MobileLock'
import MobileHome from './MobileHome'
import MobileNavBar from './MobileNavBar'
import MobileAppHost from './MobileAppHost'
import MobileRecents from './MobileRecents'
import MobileAssistantSheet from './MobileAssistantSheet'
import type { AppId } from './mobileApps'
import type { LogNote } from '@/lib/log'
import { mobileTheme as t } from './mobileTheme'
import { playAppOpen } from '@/lib/sounds'

type Phase = 'lock' | 'home'

export default function MobileShell({ notes }: { notes: LogNote[] }) {
  const [phase, setPhase]                 = useState<Phase>('lock')
  const [openApps, setOpenApps]           = useState<AppId[]>([])
  const [activeApp, setActiveApp]         = useState<AppId | null>(null)
  const [showRecents, setShowRecents]     = useState(false)
  const [showAssistant, setShowAssistant] = useState(false)

  const handleUnlock    = useCallback(() => setPhase('home'), [])

  const openApp = useCallback((id: AppId) => {
    if (id !== 'restart') playAppOpen()
    if (id === 'restart') {
      if (typeof window !== 'undefined') window.location.reload()
      return
    }
    setShowRecents(false)
    setShowAssistant(false)
    setOpenApps(prev => (prev.includes(id) ? [...prev.filter(x => x !== id), id] : [...prev, id]))
    setActiveApp(id)
  }, [])

  const goHome = useCallback(() => {
    setShowRecents(false)
    setShowAssistant(false)
    setActiveApp(null)
  }, [])

  const goBack = useCallback(() => {
    if (showAssistant)        setShowAssistant(false)
    else if (showRecents)     setShowRecents(false)
    else if (activeApp)       setActiveApp(null)
  }, [activeApp, showRecents, showAssistant])

  const openRecents = useCallback(() => {
    setActiveApp(null)
    setShowAssistant(false)
    setShowRecents(true)
  }, [])

  const closeAppFromRecents = useCallback((id: AppId) => {
    setOpenApps(prev => prev.filter(x => x !== id))
    setActiveApp(prev => (prev === id ? null : prev))
  }, [])

  const resumeFromRecents = useCallback((id: AppId) => {
    setShowRecents(false)
    setOpenApps(prev => (prev.includes(id) ? [...prev.filter(x => x !== id), id] : [...prev, id]))
    setActiveApp(id)
  }, [])

  const clearAllRecents = useCallback(() => {
    setOpenApps([])
    setActiveApp(null)
  }, [])

  const showNavBar = phase === 'home'
  const canGoBack  = activeApp !== null || showRecents || showAssistant

  return (
    <div
      className="mobile-shell"
      style={{
        position: 'fixed', inset: 0,
        background: t.bg,
        overflow: 'hidden',
        fontFamily: t.fontUi,
        color: t.text,
      }}
    >
      <AnimatePresence mode="wait">
        {phase === 'lock' && <MobileLock key="lock" onUnlock={handleUnlock} />}
        {phase === 'home' && <MobileHome key="home" onOpenApp={openApp} onSearchTap={() => setShowAssistant(true)} onOpenSettings={() => openApp('settings')} />}
      </AnimatePresence>

      {/* Open apps live above the home — state preserved when hidden */}
      {phase === 'home' && (
        <MobileAppHost openApps={openApps} activeApp={activeApp} notes={notes} />
      )}

      {/* Recents card stack */}
      <AnimatePresence>
        {phase === 'home' && showRecents && (
          <MobileRecents
            key="recents"
            openApps={openApps}
            onClose={closeAppFromRecents}
            onResume={resumeFromRecents}
            onDismiss={() => setShowRecents(false)}
            onClearAll={clearAllRecents}
          />
        )}
      </AnimatePresence>

      {/* Assistant chat sheet */}
      <AnimatePresence>
        {phase === 'home' && showAssistant && (
          <MobileAssistantSheet key="assistant" onClose={() => setShowAssistant(false)} />
        )}
      </AnimatePresence>

      {showNavBar && (
        <MobileNavBar
          onBack={goBack}
          onHome={goHome}
          onRecents={openRecents}
          canGoBack={canGoBack}
        />
      )}
    </div>
  )
}
