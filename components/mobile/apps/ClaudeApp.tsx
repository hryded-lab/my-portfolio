'use client'

import MobileAppShell from '../MobileAppShell'
import { ClaudeView } from '@/components/claude/ClaudeApp'
import type { AppId } from '../mobileApps'

export default function ClaudeApp({ onOpenApp }: { onOpenApp: (id: AppId) => void }) {
  return (
    <MobileAppShell title="Claude" color="#d97757" bare>
      <ClaudeView onOpen={onOpenApp} titleBar={0} />
    </MobileAppShell>
  )
}
