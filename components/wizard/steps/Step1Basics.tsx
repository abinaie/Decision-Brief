'use client'

import { useWizard } from '@/lib/wizard/context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { useState, useEffect } from 'react'

export default function Step1Basics() {
  const { data, updateData, nextStep } = useWizard()

  const [title, setTitle] = useState(data.title)
  const [type, setType] = useState(data.type)
  const [timeline, setTimeline] = useState(data.timeline)
  const [reversibility, setReversibility] = useState(data.reversibility)
  const [confidence, setConfidence] = useState([data.confidence])

  useEffect(() => {
    setTitle(data.title)
    setType(data.type)
    setTimeline(data.timeline)
    setReversibility(data.reversibility)
    setConfidence([data.confidence])
  }, [data])

  const handleNext = () => {
    if (!title.trim()) {
      alert('Please enter a decision title')
      return
    }

    updateData({
      title: title.trim(),
      type,
      timeline,
      reversibility,
      confidence: confidence[0],
    })
    nextStep()
  }

  const confidenceLabels = ['Very Low', 'Low', 'Medium', 'High', 'Very High']

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Decision Basics</h2>
        <p className="text-muted-foreground">
          Let's start with the fundamentals of your decision.
        </p>
      </div>

      <div className="space-y-4">
        {/* Title */}
        <div className="space-y-2">
          <Label htmlFor="title">What decision are you making?</Label>
          <Input
            id="title"
            placeholder="e.g., Should I accept the job offer at Company X?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={200}
          />
          <p className="text-xs text-muted-foreground">
            Be specific and clear. This will be the title of your decision brief.
          </p>
        </div>

        {/* Type */}
        <div className="space-y-2">
          <Label htmlFor="type">Decision Type</Label>
          <Select value={type} onValueChange={setType}>
            <SelectTrigger id="type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Career">Career</SelectItem>
              <SelectItem value="Relocation">Relocation</SelectItem>
              <SelectItem value="Investment">Investment</SelectItem>
              <SelectItem value="Relationship">Relationship</SelectItem>
              <SelectItem value="Business">Business</SelectItem>
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Timeline */}
        <div className="space-y-2">
          <Label htmlFor="timeline">Decision Timeline</Label>
          <Select value={timeline} onValueChange={setTimeline}>
            <SelectTrigger id="timeline">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Days">Days (Urgent)</SelectItem>
              <SelectItem value="Weeks">Weeks</SelectItem>
              <SelectItem value="Months">Months</SelectItem>
              <SelectItem value="Years">Years (Long-term)</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            How soon do you need to make this decision?
          </p>
        </div>

        {/* Reversibility */}
        <div className="space-y-2">
          <Label htmlFor="reversibility">How reversible is this decision?</Label>
          <Select value={reversibility} onValueChange={setReversibility}>
            <SelectTrigger id="reversibility">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="High">High - Easy to undo or change</SelectItem>
              <SelectItem value="Medium">Medium - Moderate effort to reverse</SelectItem>
              <SelectItem value="Low">Low - Very difficult or impossible to reverse</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            Can you easily change your mind later?
          </p>
        </div>

        {/* Confidence */}
        <div className="space-y-3">
          <Label>Current Confidence Level</Label>
          <div className="flex items-center gap-4">
            <Slider
              value={confidence}
              onValueChange={setConfidence}
              min={1}
              max={5}
              step={1}
              className="flex-1"
            />
            <span className="text-sm font-medium w-24 text-right">
              {confidenceLabels[confidence[0] - 1]}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            How confident do you feel about the information you have right now? (1 = Very Low, 5 = Very High)
          </p>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-end pt-6">
        <Button onClick={handleNext} size="lg">
          Continue to Options
        </Button>
      </div>
    </div>
  )
}
