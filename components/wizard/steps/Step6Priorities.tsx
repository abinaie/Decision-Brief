'use client'

import { useWizard } from '@/lib/wizard/context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Plus, Trash2 } from 'lucide-react'
import { useState, useEffect } from 'react'

const RATING_LABELS = ['Bad (0)', 'OK (1)', 'Good (2)', 'Great (3)']
const WEIGHT_LABELS = ['Low', 'Medium-Low', 'Medium', 'Medium-High', 'High']

export default function Step6Priorities() {
  const { data, updateData, nextStep, prevStep } = useWizard()

  const [priorities, setPriorities] = useState<
    Array<{ name: string; weight: number; ratings: number[] }>
  >(
    data.priorities.length > 0
      ? data.priorities
      : []
  )

  const [newPriorityName, setNewPriorityName] = useState('')

  useEffect(() => {
    setPriorities(
      data.priorities.length > 0
        ? data.priorities
        : []
    )
  }, [data.priorities])

  const addPriority = () => {
    if (!newPriorityName.trim() || priorities.length >= 8) return

    if (priorities.some((p) => p.name.toLowerCase() === newPriorityName.trim().toLowerCase())) {
      alert('This priority already exists')
      return
    }

    setPriorities([
      ...priorities,
      {
        name: newPriorityName.trim(),
        weight: 3, // Default to medium
        ratings: data.options.map(() => 1), // Default to "OK"
      },
    ])
    setNewPriorityName('')
  }

  const removePriority = (index: number) => {
    setPriorities(priorities.filter((_, i) => i !== index))
  }

  const updateWeight = (index: number, weight: number) => {
    const newPriorities = [...priorities]
    newPriorities[index].weight = weight
    setPriorities(newPriorities)
  }

  const updateRating = (priorityIndex: number, optionIndex: number, rating: number) => {
    const newPriorities = [...priorities]
    newPriorities[priorityIndex].ratings[optionIndex] = rating
    setPriorities(newPriorities)
  }

  const handleNext = () => {
    if (priorities.length === 0) {
      alert('Please add at least one priority to continue')
      return
    }

    updateData({ priorities })
    nextStep()
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Priorities & Ratings</h2>
        <p className="text-muted-foreground">
          Define priorities (up to 8), set their importance (weight 1-5), and rate how well each option performs on each priority (0-3).
        </p>
      </div>

      <div className="space-y-6">
        {/* Add Priority */}
        {priorities.length < 8 && (
          <Card className="p-4 bg-muted/50">
            <div className="space-y-3">
              <Label>Add a Priority</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="e.g., Salary & Compensation"
                  value={newPriorityName}
                  onChange={(e) => setNewPriorityName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addPriority()}
                  maxLength={100}
                />
                <Button onClick={addPriority}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* Priority List */}
        {priorities.length > 0 ? (
          <div className="space-y-6">
            {priorities.map((priority, pIndex) => (
              <Card key={pIndex} className="p-4">
                <div className="space-y-4">
                  {/* Priority Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <Label className="text-base font-semibold">
                        {priority.name}
                      </Label>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removePriority(pIndex)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  {/* Weight Slider */}
                  <div className="space-y-2">
                    <Label className="text-sm text-muted-foreground">
                      Importance Weight
                    </Label>
                    <div className="flex items-center gap-4">
                      <Slider
                        value={[priority.weight]}
                        onValueChange={([value]) => updateWeight(pIndex, value)}
                        min={1}
                        max={5}
                        step={1}
                        className="flex-1"
                      />
                      <span className="text-sm font-medium w-32 text-right">
                        {WEIGHT_LABELS[priority.weight - 1]} ({priority.weight})
                      </span>
                    </div>
                  </div>

                  {/* Option Ratings */}
                  <div className="space-y-3 pt-2 border-t">
                    <Label className="text-sm text-muted-foreground">
                      Rate Each Option (0 = Bad, 3 = Great)
                    </Label>
                    {data.options.map((option, oIndex) => (
                      <div key={oIndex} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">{option.name}</span>
                          <Badge variant="secondary">
                            {RATING_LABELS[priority.ratings[oIndex]]}
                          </Badge>
                        </div>
                        <Slider
                          value={[priority.ratings[oIndex]]}
                          onValueChange={([value]) => updateRating(pIndex, oIndex, value)}
                          min={0}
                          max={3}
                          step={1}
                          className="flex-1"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 border-2 border-dashed rounded-lg">
            <p className="text-muted-foreground">
              No priorities added yet. Add your first priority above.
            </p>
          </div>
        )}

        <div className="bg-muted/50 rounded-lg p-4">
          <p className="text-sm text-muted-foreground">
            <strong>How scoring works:</strong> Each option's score = Σ(priority weight × your rating). Higher weights = more impact on final score.
          </p>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between pt-6">
        <Button variant="outline" onClick={prevStep}>
          Back
        </Button>
        <Button onClick={handleNext} size="lg" disabled={priorities.length === 0}>
          Continue to Risks
        </Button>
      </div>
    </div>
  )
}
