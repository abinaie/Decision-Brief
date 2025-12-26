'use client'

import { useWizard } from '@/lib/wizard/context'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Plus, Trash2 } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function Step8Review() {
  const { data, updateData, prevStep } = useWizard()
  const router = useRouter()

  const [unknowns, setUnknowns] = useState<string[]>(data.unknowns.length > 0 ? data.unknowns : [])
  const [newUnknown, setNewUnknown] = useState('')
  const [notes, setNotes] = useState(data.notes || '')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    setUnknowns(data.unknowns.length > 0 ? data.unknowns : [])
    setNotes(data.notes || '')
  }, [data.unknowns, data.notes])

  const addUnknown = () => {
    if (!newUnknown.trim() || unknowns.length >= 10) return
    setUnknowns([...unknowns, newUnknown.trim()])
    setNewUnknown('')
  }

  const removeUnknown = (index: number) => {
    setUnknowns(unknowns.filter((_, i) => i !== index))
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)

    // Update final data
    updateData({ unknowns, notes })

    try {
      // Prepare payload for API
      const payload = {
        ...data,
        unknowns,
        notes,
      }

      const response = await fetch('/api/decisions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const result = await response.json()

      if (result.success) {
        // Redirect to the decision detail page
        router.push(`/app/decisions/${result.decisionId}`)
      } else {
        alert(result.error || 'Failed to create decision')
        setIsSubmitting(false)
      }
    } catch (error) {
      console.error('Error creating decision:', error)
      alert('Something went wrong. Please try again.')
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Review & Submit</h2>
        <p className="text-muted-foreground">
          Add any key unknowns and optional notes, then review your decision before submitting.
        </p>
      </div>

      <div className="space-y-6">
        {/* Unknowns */}
        <div className="space-y-4">
          <div>
            <Label className="text-base font-semibold">Key Unknowns</Label>
            <p className="text-sm text-muted-foreground mt-1">
              What critical information do you still need? (up to 10)
            </p>
          </div>

          {unknowns.length < 10 && (
            <div className="flex gap-2">
              <Input
                placeholder="e.g., Will the team culture be a good fit?"
                value={newUnknown}
                onChange={(e) => setNewUnknown(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addUnknown()}
                maxLength={200}
              />
              <Button onClick={addUnknown}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          )}

          {unknowns.length > 0 && (
            <div className="space-y-2">
              {unknowns.map((unknown, index) => (
                <Card key={index} className="p-3">
                  <div className="flex items-start gap-2">
                    <span className="flex-1 text-sm">{unknown}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeUnknown(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Additional Notes */}
        <div className="space-y-2">
          <Label htmlFor="notes" className="text-base font-semibold">
            Additional Notes (Optional)
          </Label>
          <Textarea
            id="notes"
            placeholder="Add any context, assumptions, or considerations..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={1000}
            rows={5}
          />
          <p className="text-xs text-muted-foreground">
            {notes.length}/1000 characters
          </p>
        </div>

        {/* Summary */}
        <Card className="p-4 bg-muted/50">
          <h3 className="font-semibold mb-3">Decision Summary</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Title:</span>
              <span className="font-medium">{data.title}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Type:</span>
              <Badge variant="secondary">{data.type}</Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Options:</span>
              <span className="font-medium">{data.options.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Constraints:</span>
              <span className="font-medium">{data.constraints.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Values:</span>
              <span className="font-medium">{data.values.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Priorities:</span>
              <span className="font-medium">{data.priorities.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Risks:</span>
              <span className="font-medium">{data.risks.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Unknowns:</span>
              <span className="font-medium">{unknowns.length}</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Navigation */}
      <div className="flex justify-between pt-6">
        <Button variant="outline" onClick={prevStep} disabled={isSubmitting}>
          Back
        </Button>
        <Button onClick={handleSubmit} size="lg" disabled={isSubmitting}>
          {isSubmitting ? 'Creating Decision...' : 'Create Decision & Generate Brief'}
        </Button>
      </div>
    </div>
  )
}
