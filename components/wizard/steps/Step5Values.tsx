'use client'

import { useWizard } from '@/lib/wizard/context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Plus, Trash2, GripVertical } from 'lucide-react'
import { useState, useEffect } from 'react'

const PRESET_VALUES = [
  'Financial Security',
  'Work-Life Balance',
  'Career Growth',
  'Family Time',
  'Personal Freedom',
  'Learning & Development',
  'Health & Wellness',
  'Social Impact',
  'Creativity',
  'Stability',
]

export default function Step5Values() {
  const { data, updateData, nextStep, prevStep } = useWizard()

  const [values, setValues] = useState<Array<{ name: string; rank: number; isCustom: boolean }>>(
    data.values.length > 0 ? data.values : []
  )
  const [customValue, setCustomValue] = useState('')
  const [showCustomInput, setShowCustomInput] = useState(false)

  useEffect(() => {
    setValues(data.values.length > 0 ? data.values : [])
  }, [data.values])

  const addPresetValue = (valueName: string) => {
    if (values.length >= 5) return
    if (values.some((v) => v.name === valueName)) return

    setValues([...values, { name: valueName, rank: values.length + 1, isCustom: false }])
  }

  const addCustomValue = () => {
    if (!customValue.trim() || values.length >= 5) return
    if (values.some((v) => v.name.toLowerCase() === customValue.trim().toLowerCase())) {
      alert('This value already exists')
      return
    }

    setValues([...values, { name: customValue.trim(), rank: values.length + 1, isCustom: true }])
    setCustomValue('')
    setShowCustomInput(false)
  }

  const removeValue = (index: number) => {
    const newValues = values.filter((_, i) => i !== index)
    // Re-rank remaining values
    setValues(newValues.map((v, i) => ({ ...v, rank: i + 1 })))
  }

  const moveValue = (index: number, direction: 'up' | 'down') => {
    const newValues = [...values]
    const targetIndex = direction === 'up' ? index - 1 : index + 1

    if (targetIndex < 0 || targetIndex >= newValues.length) return

    // Swap
    const temp = newValues[index]
    newValues[index] = newValues[targetIndex]
    newValues[targetIndex] = temp

    // Update ranks
    setValues(newValues.map((v, i) => ({ ...v, rank: i + 1 })))
  }

  const handleNext = () => {
    updateData({ values })
    nextStep()
  }

  const handleSkip = () => {
    updateData({ values: [] })
    nextStep()
  }

  const availablePresets = PRESET_VALUES.filter((p) => !values.some((v) => v.name === p))

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Your Values</h2>
        <p className="text-muted-foreground">
          Select and rank up to 5 values that matter most in this decision. Rank 1 is most important.
        </p>
      </div>

      <div className="space-y-4">
        {/* Selected Values */}
        {values.length > 0 && (
          <div className="space-y-2">
            <Label>Your Ranked Values</Label>
            {values.map((value, index) => (
              <Card key={index} className="p-3">
                <div className="flex items-center gap-3">
                  <div className="flex flex-col gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => moveValue(index, 'up')}
                      disabled={index === 0}
                      className="h-4 w-6 p-0"
                    >
                      ▲
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => moveValue(index, 'down')}
                      disabled={index === values.length - 1}
                      className="h-4 w-6 p-0"
                    >
                      ▼
                    </Button>
                  </div>
                  <Badge variant="default" className="shrink-0">
                    #{value.rank}
                  </Badge>
                  <span className="flex-1 font-medium">{value.name}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeValue(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Add Values */}
        {values.length < 5 && (
          <>
            <div className="space-y-2">
              <Label>Choose from Common Values</Label>
              <div className="flex flex-wrap gap-2">
                {availablePresets.map((preset) => (
                  <Button
                    key={preset}
                    variant="outline"
                    size="sm"
                    onClick={() => addPresetValue(preset)}
                  >
                    <Plus className="h-3 w-3 mr-1" />
                    {preset}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              {!showCustomInput ? (
                <Button
                  variant="outline"
                  onClick={() => setShowCustomInput(true)}
                  className="w-full"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Custom Value
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter custom value..."
                    value={customValue}
                    onChange={(e) => setCustomValue(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addCustomValue()}
                    maxLength={50}
                  />
                  <Button onClick={addCustomValue}>Add</Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowCustomInput(false)
                      setCustomValue('')
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              )}
            </div>
          </>
        )}

        <p className="text-xs text-muted-foreground">
          Optional: Values provide narrative context in your brief. They don't affect scoring - priorities do that in the next step.
        </p>
      </div>

      {/* Navigation */}
      <div className="flex justify-between pt-6">
        <Button variant="outline" onClick={prevStep}>
          Back
        </Button>
        <div className="flex gap-2">
          {values.length === 0 && (
            <Button variant="outline" onClick={handleSkip}>
              Skip
            </Button>
          )}
          <Button onClick={handleNext} size="lg">
            Continue to Priorities
          </Button>
        </div>
      </div>
    </div>
  )
}
