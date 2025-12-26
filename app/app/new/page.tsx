'use client'

import { WizardProvider } from '@/lib/wizard/context'
import WizardContainer from '@/components/wizard/WizardContainer'

export default function NewDecisionPage() {
  return (
    <WizardProvider>
      <WizardContainer />
    </WizardProvider>
  )
}
