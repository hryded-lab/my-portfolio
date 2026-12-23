'use client'

import MobileAppShell from '../MobileAppShell'
import Messages from '@/components/messages/MessagesApp'

export default function MessagesApp() {
  return (
    <MobileAppShell title="Messages" color="#3ad16b" bare>
      <Messages titleBar={0} />
    </MobileAppShell>
  )
}
