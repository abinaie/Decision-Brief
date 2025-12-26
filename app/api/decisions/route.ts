import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth/session'
import prisma from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const decisions = await prisma.decision.findMany({
      where: { userId: user.userId },
      orderBy: { updatedAt: 'desc' },
      include: {
        options: true,
        _count: {
          select: {
            constraints: true,
            priorities: true,
            risks: true,
          },
        },
      },
    })

    return NextResponse.json({ decisions })
  } catch (error) {
    console.error('Error fetching decisions:', error)
    return NextResponse.json(
      { error: 'Failed to fetch decisions' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Enforce 3-decision limit
    const decisionCount = await prisma.decision.count({
      where: { userId: user.userId },
    })

    if (decisionCount >= 3) {
      return NextResponse.json(
        { error: 'Decision limit reached. Maximum 3 decisions allowed in MVP.' },
        { status: 403 }
      )
    }

    const body = await request.json()

    // Create decision with all related data in a transaction
    const decision = await prisma.$transaction(async (tx) => {
      // Create the decision
      const newDecision = await tx.decision.create({
        data: {
          userId: user.userId,
          title: body.title,
          type: body.type,
          timeline: body.timeline,
          reversibility: body.reversibility,
          confidence: body.confidence,
          notes: body.notes || null,
        },
      })

      // Create options
      const createdOptions: any[] = []
      if (body.options && body.options.length > 0) {
        for (let i = 0; i < body.options.length; i++) {
          const opt = body.options[i]
          const created = await tx.option.create({
            data: {
              decisionId: newDecision.id,
              name: opt.name,
              description: opt.description || null,
              order: i,
            },
          })
          createdOptions.push(created)
        }
      }

      // Create constraints
      const createdConstraints: any[] = []
      if (body.constraints && body.constraints.length > 0) {
        for (let i = 0; i < body.constraints.length; i++) {
          const c = body.constraints[i]
          const created = await tx.constraint.create({
            data: {
              decisionId: newDecision.id,
              text: typeof c === 'string' ? c : c.text,
              order: i,
            },
          })
          createdConstraints.push(created)
        }
      }

      // Create constraint checks (from wizard format)
      if (body.constraintChecks && Object.keys(body.constraintChecks).length > 0) {
        const checksData: any[] = []
        Object.entries(body.constraintChecks).forEach(([cIndexStr, optionChecks]: [string, any]) => {
          const cIndex = parseInt(cIndexStr)
          if (createdConstraints[cIndex]) {
            optionChecks.forEach((isViolated: boolean, oIndex: number) => {
              if (createdOptions[oIndex]) {
                checksData.push({
                  constraintId: createdConstraints[cIndex].id,
                  optionId: createdOptions[oIndex].id,
                  isViolated,
                })
              }
            })
          }
        })

        if (checksData.length > 0) {
          await tx.constraintCheck.createMany({ data: checksData })
        }
      }

      // Create values
      if (body.values && body.values.length > 0) {
        await tx.value.createMany({
          data: body.values.map((v: any) => ({
            decisionId: newDecision.id,
            name: v.name,
            rank: v.rank,
            isCustom: v.isCustom || false,
          })),
        })
      }

      // Create priorities and priority ratings
      if (body.priorities && body.priorities.length > 0) {
        for (let i = 0; i < body.priorities.length; i++) {
          const p = body.priorities[i]
          const createdPriority = await tx.priority.create({
            data: {
              decisionId: newDecision.id,
              name: p.name,
              weight: p.weight,
              order: i,
            },
          })

          // Create priority ratings for this priority
          if (p.ratings && p.ratings.length > 0) {
            const ratingsData = p.ratings
              .map((rating: number, oIndex: number) => {
                if (createdOptions[oIndex]) {
                  return {
                    priorityId: createdPriority.id,
                    optionId: createdOptions[oIndex].id,
                    rating,
                  }
                }
                return null
              })
              .filter(Boolean)

            if (ratingsData.length > 0) {
              await tx.priorityRating.createMany({ data: ratingsData as any })
            }
          }
        }
      }

      // Create risks
      if (body.risks && body.risks.length > 0) {
        await tx.risk.createMany({
          data: body.risks.map((r: any) => ({
            decisionId: newDecision.id,
            optionId: r.optionId !== null && createdOptions[r.optionId] ? createdOptions[r.optionId].id : null,
            text: r.text,
            severity: r.severity || null,
          })),
        })
      }

      // Create unknowns
      if (body.unknowns && body.unknowns.length > 0) {
        await tx.unknown.createMany({
          data: body.unknowns.map((u: any) => ({
            decisionId: newDecision.id,
            text: typeof u === 'string' ? u : u.text,
          })),
        })
      }

      return newDecision
    })

    return NextResponse.json({ success: true, decisionId: decision.id }, { status: 201 })
  } catch (error) {
    console.error('Error creating decision:', error)
    return NextResponse.json(
      { error: 'Failed to create decision' },
      { status: 500 }
    )
  }
}
