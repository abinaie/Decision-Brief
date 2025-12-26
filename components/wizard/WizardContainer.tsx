'use client'

import { useWizard } from '@/lib/wizard/context'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ChevronLeft } from 'lucide-react'
import Link from 'next/link'

// Step components
import Step1Basics from './steps/Step1Basics'
import Step2Options from './steps/Step2Options'
import Step3Constraints from './steps/Step3Constraints'
import Step4ConstraintChecks from './steps/Step4ConstraintChecks'
import Step5Values from './steps/Step5Values'
import Step6Priorities from './steps/Step6Priorities'
import Step7Risks from './steps/Step7Risks'
import Step8Review from './steps/Step8Review'

const steps = [
  { number: 1, title: 'Decision Basics', component: Step1Basics },
  { number: 2, title: 'Options', component: Step2Options },
  { number: 3, title: 'Constraints', component: Step3Constraints },
  { number: 4, title: 'Constraint Checks', component: Step4ConstraintChecks },
  { number: 5, title: 'Values', component: Step5Values },
  { number: 6, title: 'Priorities', component: Step6Priorities },
  { number: 7, title: 'Risks', component: Step7Risks },
  { number: 8, title: 'Review & Submit', component: Step8Review },
]

export default function WizardContainer() {
  const { currentStep, data } = useWizard()
  const CurrentStepComponent = steps[currentStep - 1].component

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/app">
            <Button variant="outline" size="sm">
              <ChevronLeft className="h-4 w-4 mr-1" />
              Back to Dashboard
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold">New Decision</h1>
            {data.title && (
              <p className="text-muted-foreground mt-1">{data.title}</p>
            )}
          </div>
        </div>
      </div>

      {/* Progress Indicator */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {steps.map((step, index) => (
          <div key={step.number} className="flex items-center">
            <Badge
              variant={
                step.number === currentStep
                  ? 'default'
                  : step.number < currentStep
                  ? 'secondary'
                  : 'outline'
              }
              className="whitespace-nowrap"
            >
              {step.number}. {step.title}
            </Badge>
            {index < steps.length - 1 && (
              <div className="w-8 h-px bg-border mx-1" />
            )}
          </div>
        ))}
      </div>

      {/* Step Content */}
      <Card>
        <CardContent className="pt-6">
          <CurrentStepComponent />
        </CardContent>
      </Card>
    </div>
  )
}
