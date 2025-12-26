'use client'

import { useWizard } from '@/lib/wizard/context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { Plus, Trash2 } from 'lucide-react'
import { useState, useEffect } from 'react'

export default function Step2Options() {
  const { data, updateData, nextStep, prevStep } = useWizard()

  const [options, setOptions] = useState(data.options)

  useEffect(() => {
    setOptions(data.options)
  }, [data.options])

  const addOption = () => {
    if (options.length < 5) {
      setOptions([...options, { name: '', description: '' }])
    }
  }

  const removeOption = (index: number) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index))
    }
  }

  const updateOption = (index: number, field: 'name' | 'description', value: string) => {
    const newOptions = [...options]
    newOptions[index][field] = value
    setOptions(newOptions)
  }

  const handleNext = () => {
    // Validate that all options have names
    const filledOptions = options.filter((opt) => opt.name.trim())
    if (filledOptions.length < 2) {
      alert('Please provide at least 2 options with names')
      return
    }

    // Update data with only filled options
    updateData({ options: filledOptions })
    nextStep()
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Your Options</h2>
        <p className="text-muted-foreground">
          List the options you're considering (2-5 options). Be specific and descriptive.
        </p>
      </div>

      <div className="space-y-4">
        {options.map((option, index) => (
          <Card key={index} className="p-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor={`option-${index}-name`}>
                  Option {index + 1}
                </Label>
                {options.length > 2 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeOption(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
              <Input
                id={`option-${index}-name`}
                placeholder="e.g., Accept the job at Company X"
                value={option.name}
                onChange={(e) => updateOption(index, 'name', e.target.value)}
                maxLength={100}
              />
              <Textarea
                id={`option-${index}-desc`}
                placeholder="Optional: Add details about this option..."
                value={option.description}
                onChange={(e) => updateOption(index, 'description', e.target.value)}
                maxLength={500}
                rows={3}
              />
            </div>
          </Card>
        ))}

        {options.length < 5 && (
          <Button
            variant="outline"
            onClick={addOption}
            className="w-full"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Another Option
          </Button>
        )}

        <p className="text-xs text-muted-foreground">
          Tip: Make options mutually exclusive and specific. "Do nothing" or "Status quo" can be a valid option.
        </p>
      </div>

      {/* Navigation */}
      <div className="flex justify-between pt-6">
        <Button variant="outline" onClick={prevStep}>
          Back
        </Button>
        <Button onClick={handleNext} size="lg">
          Continue to Constraints
        </Button>
      </div>
    </div>
  )
}
