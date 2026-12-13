'use client'

import MobileAppShell from '../MobileAppShell'
import SettingsApp from '@/components/settings/SettingsApp'

export default function MobileSettingsApp() {
  return (
    <MobileAppShell title="Settings" color="#6b7a90" bare>
      <SettingsApp showTheme={false} />
    </MobileAppShell>
  )
}
