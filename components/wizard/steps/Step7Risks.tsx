'use client'

import { useWizard } from '@/lib/wizard/context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Plus, Trash2 } from 'lucide-react'
import { useState, useEffect } from 'react'

export default function Step7Risks() {
  const { data, updateData, nextStep, prevStep } = useWizard()

  const [risks, setRisks] = useState<
    Array<{ text: string; severity: string; optionId: number | null }>
  >(data.risks.length > 0 ? data.risks : [])

  const [newRiskText, setNewRiskText] = useState('')
  const [newRiskSeverity, setNewRiskSeverity] = useState('Medium')
  const [newRiskOption, setNewRiskOption] = useState<number | null>(null)

  useEffect(() => {
    setRisks(data.risks.length > 0 ? data.risks : [])
  }, [data.risks])

  const addRisk = () => {
    if (!newRiskText.trim() || risks.length >= 15) return

    setRisks([
      ...risks,
      {
        text: newRiskText.trim(),
        severity: newRiskSeverity,
        optionId: newRiskOption,
      },
    ])
    setNewRiskText('')
    setNewRiskSeverity('Medium')
    setNewRiskOption(null)
  }

  const removeRisk = (index: number) => {
    setRisks(risks.filter((_, i) => i !== index))
  }

  const handleNext = () => {
    updateData({ risks })
    nextStep()
  }

  const handleSkip = () => {
    updateData({ risks: [] })
    nextStep()
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'Low':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'Medium':
        return 'bg-orange-100 text-orange-800 border-orange-200'
      case 'High':
        return 'bg-red-100 text-red-800 border-red-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Risks</h2>
        <p className="text-muted-foreground">
          Identify potential risks (up to 15). Risks can be specific to an option or general to the decision. Higher severity = larger penalty in scoring.
        </p>
      </div>

      <div className="space-y-6">
        {/* Add Risk Form */}
        {risks.length < 15 && (
          <Card className="p-4 bg-muted/50">
            <div className="space-y-3">
              <Label>Add a Risk</Label>
              <Input
                placeholder="e.g., Might not enjoy the new role after 6 months"
                value={newRiskText}
                onChange={(e) => setNewRiskText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addRisk()}
                maxLength={200}
              />

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label className="text-sm">Severity</Label>
                  <Select value={newRiskSeverity} onValueChange={setNewRiskSeverity}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Low">Low</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="High">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm">Associated Option</Label>
                  <Select
                    value={newRiskOption === null ? 'general' : String(newRiskOption)}
                    onValueChange={(val) =>
                      setNewRiskOption(val === 'general' ? null : parseInt(val))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">General Risk</SelectItem>
                      {data.options.map((option, index) => (
                        <SelectItem key={index} value={String(index)}>
                          {option.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button onClick={addRisk} className="w-full">
                <Plus className="h-4 w-4 mr-2" />
                Add Risk
              </Button>
            </div>
          </Card>
        )}

        {/* Risks List */}
        {risks.length > 0 ? (
          <div className="space-y-3">
            <Label>Identified Risks ({risks.length}/15)</Label>
            {risks.map((risk, index) => (
              <Card key={index} className="p-4">
                <div className="flex items-start gap-3">
                  <div className="flex-1 space-y-2">
                    <p className="font-medium">{risk.text}</p>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant="outline"
                        className={getSeverityColor(risk.severity)}
                      >
                        {risk.severity} Severity
                      </Badge>
                      {risk.optionId !== null && (
                        <Badge variant="secondary">
                          {data.options[risk.optionId]?.name || 'Unknown Option'}
                        </Badge>
                      )}
                      {risk.optionId === null && (
                        <Badge variant="outline">General Risk</Badge>
                      )}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeRisk(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 border-2 border-dashed rounded-lg">
            <p className="text-muted-foreground">
              No risks added yet. Add your first risk above.
            </p>
          </div>
        )}

        <div className="bg-muted/50 rounded-lg p-4">
          <p className="text-sm text-muted-foreground">
            <strong>Risk penalty:</strong> Each risk reduces an option's score based on severity. Option-specific risks only affect that option. General risks affect all options equally.
          </p>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between pt-6">
        <Button variant="outline" onClick={prevStep}>
          Back
        </Button>
        <div className="flex gap-2">
          {risks.length === 0 && (
            <Button variant="outline" onClick={handleSkip}>
              Skip
            </Button>
          )}
          <Button onClick={handleNext} size="lg">
            Continue to Review
          </Button>
        </div>
      </div>
    </div>
  )
}
