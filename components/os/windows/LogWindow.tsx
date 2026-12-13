'use client'

import LogApp from '@/components/log/LogApp'
import type { LogNote } from '@/lib/log'

export default function LogWindow({ notes }: { notes: LogNote[] }) {
  return <LogApp notes={notes} />
}
