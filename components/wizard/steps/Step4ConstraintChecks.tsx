'use client'

import { useWizard } from '@/lib/wizard/context'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useState, useEffect } from 'react'

export default function Step4ConstraintChecks() {
  const { data, updateData, nextStep, prevStep } = useWizard()

  // Initialize constraint checks: constraintIndex -> optionIndex -> isViolated
  const [checks, setChecks] = useState<boolean[][]>(() => {
    // If we have existing data, use it
    if (Object.keys(data.constraintChecks).length > 0) {
      return data.constraints.map((_, cIndex) =>
        data.options.map((_, oIndex) => data.constraintChecks[cIndex]?.[oIndex] || false)
      )
    }
    // Otherwise initialize all to false
    return data.constraints.map(() => data.options.map(() => false))
  })

  useEffect(() => {
    if (data.constraints.length === 0) {
      // Skip this step if no constraints
      nextStep()
    }
  }, [])

  const toggleCheck = (constraintIndex: number, optionIndex: number) => {
    const newChecks = [...checks]
    newChecks[constraintIndex][optionIndex] = !newChecks[constraintIndex][optionIndex]
    setChecks(newChecks)
  }

  const handleNext = () => {
    // Convert checks array to object format for storage
    const checksObject: Record<string, boolean[]> = {}
    checks.forEach((optionChecks, cIndex) => {
      checksObject[cIndex] = optionChecks
    })

    updateData({ constraintChecks: checksObject })
    nextStep()
  }

  if (data.constraints.length === 0) {
    return null // Will auto-skip in useEffect
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Constraint Checks</h2>
        <p className="text-muted-foreground">
          For each constraint, indicate which options violate it. Options that violate any constraint will be excluded from the final recommendation.
        </p>
      </div>

      <div className="space-y-6">
        {data.constraints.map((constraint, cIndex) => (
          <Card key={cIndex} className="p-4">
            <div className="space-y-4">
              <div>
                <Label className="text-base font-semibold">
                  Constraint {cIndex + 1}
                </Label>
                <p className="text-sm text-muted-foreground mt-1">{constraint}</p>
              </div>

              <div>
                <Label className="text-sm text-muted-foreground mb-2 block">
                  Which options violate this constraint? (Click to toggle)
                </Label>
                <div className="flex flex-wrap gap-2">
                  {data.options.map((option, oIndex) => (
                    <button
                      key={oIndex}
                      onClick={() => toggleCheck(cIndex, oIndex)}
                      className="transition-all"
                    >
                      <Badge
                        variant={checks[cIndex][oIndex] ? 'destructive' : 'secondary'}
                        className="cursor-pointer hover:opacity-80"
                      >
                        {option.name}
                        {checks[cIndex][oIndex] && ' ✗'}
                      </Badge>
                    </button>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  {checks[cIndex].filter(Boolean).length === 0 ? (
                    'All options satisfy this constraint'
                  ) : (
                    `${checks[cIndex].filter(Boolean).length} option(s) violate this constraint`
                  )}
                </p>
              </div>
            </div>
          </Card>
        ))}

        <div className="bg-muted/50 rounded-lg p-4">
          <p className="text-sm text-muted-foreground">
            <strong>Tip:</strong> If an option violates any constraint, it will be automatically excluded from the final recommendation, even if it scores well otherwise.
          </p>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between pt-6">
        <Button variant="outline" onClick={prevStep}>
          Back
        </Button>
        <Button onClick={handleNext} size="lg">
          Continue to Values
        </Button>
      </div>
    </div>
  )
}
