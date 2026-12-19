'use client'

import MobileAppShell from '../MobileAppShell'
import LogApp from '@/components/log/LogApp'
import type { LogNote } from '@/lib/log'

export default function JournalApp({ notes }: { notes: LogNote[] }) {
  return (
    <MobileAppShell title="Journal" color="#4ab8ff" bare>
      <LogApp notes={notes} titleBar={0} />
    </MobileAppShell>
  )
}
