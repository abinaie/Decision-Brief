import Link from 'next/link'
import { getCurrentUser } from '@/lib/auth/session'
import prisma from '@/lib/db'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default async function DashboardPage() {
  const user = await getCurrentUser()

  if (!user) {
    return null // Will be redirected by layout
  }

  // Fetch user's decisions
  const decisions = await prisma.decision.findMany({
    where: { userId: user.userId },
    orderBy: { updatedAt: 'desc' },
    select: {
      id: true,
      title: true,
      type: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  })

  const decisionCount = decisions.length
  const hasReachedLimit = decisionCount >= 3

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Your Decisions</h2>
          <p className="text-muted-foreground">
            {decisionCount} of 3 decisions created
          </p>
        </div>
        <Link href="/app/new">
          <Button disabled={hasReachedLimit}>
            {hasReachedLimit ? 'Limit Reached (3/3)' : 'Create New Decision'}
          </Button>
        </Link>
      </div>

      {/* Limit Warning */}
      {hasReachedLimit && (
        <Card className="border-yellow-500 bg-yellow-50 dark:bg-yellow-950">
          <CardHeader>
            <CardTitle className="text-yellow-900 dark:text-yellow-100">
              Decision Limit Reached
            </CardTitle>
            <CardDescription className="text-yellow-800 dark:text-yellow-200">
              You've reached the MVP limit of 3 decisions. Delete a decision to create a new one.
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      {/* Decisions List */}
      {decisions.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center space-y-4 py-12">
              <h3 className="text-xl font-semibold">No decisions yet</h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                Get started by creating your first decision. The wizard will guide you through
                capturing options, priorities, constraints, and risks.
              </p>
              <Link href="/app/new">
                <Button className="mt-4">Create Your First Decision</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {decisions.map((decision) => (
            <Link key={decision.id} href={`/app/decisions/${decision.id}`}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="line-clamp-2">{decision.title}</CardTitle>
                  </div>
                  <CardDescription>
                    {decision.type} • {decision.status}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Updated {new Date(decision.updatedAt).toLocaleDateString()}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
