'use client'

import { useWizard } from '@/lib/wizard/context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card } from '@/components/ui/card'
import { Plus, Trash2 } from 'lucide-react'
import { useState, useEffect } from 'react'

export default function Step3Constraints() {
  const { data, updateData, nextStep, prevStep } = useWizard()

  const [constraints, setConstraints] = useState<string[]>(data.constraints.length > 0 ? data.constraints : [])

  useEffect(() => {
    setConstraints(data.constraints.length > 0 ? data.constraints : [])
  }, [data.constraints])

  const addConstraint = () => {
    if (constraints.length < 10) {
      setConstraints([...constraints, ''])
    }
  }

  const removeConstraint = (index: number) => {
    setConstraints(constraints.filter((_, i) => i !== index))
  }

  const updateConstraint = (index: number, value: string) => {
    const newConstraints = [...constraints]
    newConstraints[index] = value
    setConstraints(newConstraints)
  }

  const handleNext = () => {
    // Filter out empty constraints
    const filledConstraints = constraints.filter((c) => c.trim())

    updateData({ constraints: filledConstraints })
    nextStep()
  }

  const handleSkip = () => {
    updateData({ constraints: [] })
    nextStep()
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Hard Constraints</h2>
        <p className="text-muted-foreground">
          List any non-negotiable requirements or deal-breakers. These are must-haves that eliminate options if violated.
        </p>
      </div>

      <div className="space-y-4">
        {constraints.length === 0 ? (
          <div className="text-center py-8 border-2 border-dashed rounded-lg">
            <p className="text-muted-foreground mb-4">No constraints added yet</p>
            <Button variant="outline" onClick={addConstraint}>
              <Plus className="h-4 w-4 mr-2" />
              Add First Constraint
            </Button>
          </div>
        ) : (
          <>
            {constraints.map((constraint, index) => (
              <Card key={index} className="p-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor={`constraint-${index}`}>
                      Constraint {index + 1}
                    </Label>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeConstraint(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <Input
                    id={`constraint-${index}`}
                    placeholder="e.g., Must allow remote work at least 3 days/week"
                    value={constraint}
                    onChange={(e) => updateConstraint(index, e.target.value)}
                    maxLength={200}
                  />
                </div>
              </Card>
            ))}

            {constraints.length < 10 && (
              <Button
                variant="outline"
                onClick={addConstraint}
                className="w-full"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Another Constraint
              </Button>
            )}
          </>
        )}

        <p className="text-xs text-muted-foreground">
          Optional: Skip this step if you don't have hard constraints. Constraints are binary - an option either meets them or doesn't.
        </p>
      </div>

      {/* Navigation */}
      <div className="flex justify-between pt-6">
        <Button variant="outline" onClick={prevStep}>
          Back
        </Button>
        <div className="flex gap-2">
          {constraints.length === 0 && (
            <Button variant="outline" onClick={handleSkip}>
              Skip
            </Button>
          )}
          <Button onClick={handleNext} size="lg">
            {constraints.filter(c => c.trim()).length > 0 ? 'Continue to Constraint Checks' : 'Continue to Values'}
          </Button>
        </div>
      </div>
    </div>
  )
}
