import { getCurrentUser } from '@/lib/auth/session'
import prisma from '@/lib/db'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { notFound } from 'next/navigation'

export default async function DecisionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const user = await getCurrentUser()

  if (!user) {
    return null
  }

  const decision = await prisma.decision.findUnique({
    where: { id },
    include: {
      options: { orderBy: { order: 'asc' } },
      constraints: { orderBy: { order: 'asc' } },
      values: { orderBy: { rank: 'asc' } },
      priorities: {
        orderBy: { order: 'asc' },
        include: {
          priorityRatings: {
            include: { option: true },
          },
        },
      },
      risks: true,
      unknowns: true,
    },
  })

  if (!decision || decision.userId !== user.userId) {
    notFound()
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold">{decision.title}</h1>
            <Badge variant={decision.status === 'Finalized' ? 'default' : 'secondary'}>
              {decision.status}
            </Badge>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span>{decision.type}</span>
            <span>•</span>
            <span>Timeline: {decision.timeline}</span>
            <span>•</span>
            <span>Reversibility: {decision.reversibility}</span>
            <span>•</span>
            <span>Confidence: {decision.confidence}/5</span>
          </div>
        </div>
        <Link href="/app">
          <Button variant="outline">Back to Dashboard</Button>
        </Link>
      </div>

      {/* Success Message */}
      <Card className="border-green-500 bg-green-50 dark:bg-green-950">
        <CardHeader>
          <CardTitle className="text-green-900 dark:text-green-100">
            Decision Created Successfully!
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-green-800 dark:text-green-200">
            Your decision has been saved. The decision brief generation and scoring features will be available soon.
          </p>
        </CardContent>
      </Card>

      {/* Options */}
      <Card>
        <CardHeader>
          <CardTitle>Options ({decision.options.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {decision.options.map((option, index) => (
              <div key={option.id} className="border rounded-lg p-4">
                <h3 className="font-semibold mb-1">
                  {index + 1}. {option.name}
                </h3>
                {option.description && (
                  <p className="text-sm text-muted-foreground">{option.description}</p>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Constraints */}
      {decision.constraints.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Constraints ({decision.constraints.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc list-inside space-y-1">
              {decision.constraints.map((constraint) => (
                <li key={constraint.id} className="text-sm">
                  {constraint.text}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Values */}
      {decision.values.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Values ({decision.values.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {decision.values.map((value) => (
                <div key={value.id} className="flex items-center gap-2">
                  <Badge variant="default">#{value.rank}</Badge>
                  <span className="text-sm font-medium">{value.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Priorities */}
      {decision.priorities.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Priorities ({decision.priorities.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {decision.priorities.map((priority) => (
                <div key={priority.id} className="border rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">{priority.name}</span>
                    <Badge variant="secondary">Weight: {priority.weight}/5</Badge>
                  </div>
                  {priority.priorityRatings.length > 0 && (
                    <div className="text-xs text-muted-foreground space-y-1">
                      {priority.priorityRatings.map((rating) => (
                        <div key={rating.id} className="flex justify-between">
                          <span>{rating.option.name}:</span>
                          <span>{rating.rating}/3</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Risks */}
      {decision.risks.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Risks ({decision.risks.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {decision.risks.map((risk) => (
                <div key={risk.id} className="border rounded-lg p-3">
                  <p className="text-sm mb-1">{risk.text}</p>
                  {risk.severity && (
                    <Badge variant="outline" className="text-xs">
                      {risk.severity} Severity
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Unknowns */}
      {decision.unknowns.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Key Unknowns ({decision.unknowns.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc list-inside space-y-1">
              {decision.unknowns.map((unknown) => (
                <li key={unknown.id} className="text-sm">
                  {unknown.text}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Notes */}
      {decision.notes && (
        <Card>
          <CardHeader>
            <CardTitle>Additional Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm whitespace-pre-wrap">{decision.notes}</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
