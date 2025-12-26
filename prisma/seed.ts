import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting seed...')

  // Create demo user
  const user = await prisma.user.upsert({
    where: { email: 'demo@decisionbrief.com' },
    update: {},
    create: {
      email: 'demo@decisionbrief.com',
    },
  })
  console.log('✅ Created user:', user.email)

  // Decision 1: Career Move - Software Engineer at Startup vs Big Tech
  const decision1 = await prisma.decision.create({
    data: {
      userId: user.id,
      title: 'Accept Senior Engineer role at TechCorp vs Stay at StartupCo',
      type: 'Career',
      timeline: 'Weeks',
      reversibility: 'Medium',
      confidence: 3,
      status: 'Draft',
      notes: 'Need to decide by end of month. Current role has equity vesting in 6 months.',
      options: {
        create: [
          {
            name: 'Join TechCorp (Big Tech)',
            description: 'Senior Software Engineer at established tech company. $180k base + stock + bonus.',
            order: 0,
          },
          {
            name: 'Stay at StartupCo',
            description: 'Current role as founding engineer. $140k + significant equity. Product launching soon.',
            order: 1,
          },
          {
            name: 'Take time to explore freelancing',
            description: 'Build client base, work on side projects, more flexibility but less stability.',
            order: 2,
          },
        ],
      },
      constraints: {
        create: [
          {
            text: 'Must maintain current salary level or higher',
            order: 0,
          },
          {
            text: 'Cannot require relocation outside Bay Area',
            order: 1,
          },
        ],
      },
      values: {
        create: [
          { name: 'Career Growth', rank: 1, isCustom: false },
          { name: 'Financial Compensation', rank: 2, isCustom: false },
          { name: 'Work-Life Balance', rank: 3, isCustom: false },
          { name: 'Learning & Skill Development', rank: 4, isCustom: false },
          { name: 'Long-Term Optionality', rank: 5, isCustom: false },
        ],
      },
      priorities: {
        create: [
          { name: 'Total Compensation (5 years)', weight: 5, order: 0 },
          { name: 'Career Growth & Learning', weight: 5, order: 1 },
          { name: 'Work-Life Balance', weight: 4, order: 2 },
          { name: 'Team & Culture Fit', weight: 4, order: 3 },
          { name: 'Product Impact', weight: 3, order: 4 },
          { name: 'Commute Time', weight: 2, order: 5 },
        ],
      },
      risks: {
        create: [
          {
            text: 'TechCorp might have slower promotion timeline due to size',
            severity: 'Medium',
          },
          {
            text: 'StartupCo equity could be worthless if product fails',
            severity: 'High',
          },
          {
            text: 'Freelancing income highly variable first year',
            severity: 'High',
          },
          {
            text: 'Leaving before equity vest means losing $80k+ in value',
            severity: 'Medium',
          },
        ],
      },
      unknowns: {
        create: [
          { text: 'Will TechCorp team be as collaborative as current team?' },
          { text: 'Is StartupCo runway actually 18 months as claimed?' },
          { text: 'Can I realistically get freelance clients quickly?' },
        ],
      },
    },
  })
  console.log('✅ Created decision 1:', decision1.title)

  // Get created options and priorities for decision 1
  const d1Options = await prisma.option.findMany({
    where: { decisionId: decision1.id },
    orderBy: { order: 'asc' },
  })

  const d1Constraints = await prisma.constraint.findMany({
    where: { decisionId: decision1.id },
    orderBy: { order: 'asc' },
  })

  const d1Priorities = await prisma.priority.findMany({
    where: { decisionId: decision1.id },
    orderBy: { order: 'asc' },
  })

  // Create constraint checks for decision 1
  // Constraint 0: "Must maintain current salary level or higher"
  await prisma.constraintCheck.create({
    data: {
      constraintId: d1Constraints[0].id,
      optionId: d1Options[0].id,
      isViolated: false, // TechCorp meets salary
    },
  })
  await prisma.constraintCheck.create({
    data: {
      constraintId: d1Constraints[0].id,
      optionId: d1Options[1].id,
      isViolated: false, // StartupCo meets salary
    },
  })
  await prisma.constraintCheck.create({
    data: {
      constraintId: d1Constraints[0].id,
      optionId: d1Options[2].id,
      isViolated: true, // Freelancing violates (uncertain income)
    },
  })

  // Constraint 1: "Cannot require relocation"
  await prisma.constraintCheck.create({
    data: {
      constraintId: d1Constraints[1].id,
      optionId: d1Options[0].id,
      isViolated: false,
    },
  })
  await prisma.constraintCheck.create({
    data: {
      constraintId: d1Constraints[1].id,
      optionId: d1Options[1].id,
      isViolated: false,
    },
  })
  await prisma.constraintCheck.create({
    data: {
      constraintId: d1Constraints[1].id,
      optionId: d1Options[2].id,
      isViolated: false,
    },
  })

  // Create priority ratings for decision 1
  // Option 0: TechCorp - Total Comp=3, Growth=2, WLB=3, Team=2, Impact=2, Commute=2
  await prisma.priorityRating.create({
    data: { priorityId: d1Priorities[0].id, optionId: d1Options[0].id, rating: 3 },
  })
  await prisma.priorityRating.create({
    data: { priorityId: d1Priorities[1].id, optionId: d1Options[0].id, rating: 2 },
  })
  await prisma.priorityRating.create({
    data: { priorityId: d1Priorities[2].id, optionId: d1Options[0].id, rating: 3 },
  })
  await prisma.priorityRating.create({
    data: { priorityId: d1Priorities[3].id, optionId: d1Options[0].id, rating: 2 },
  })
  await prisma.priorityRating.create({
    data: { priorityId: d1Priorities[4].id, optionId: d1Options[0].id, rating: 2 },
  })
  await prisma.priorityRating.create({
    data: { priorityId: d1Priorities[5].id, optionId: d1Options[0].id, rating: 2 },
  })

  // Option 1: StartupCo - Total Comp=2, Growth=3, WLB=1, Team=3, Impact=3, Commute=3
  await prisma.priorityRating.create({
    data: { priorityId: d1Priorities[0].id, optionId: d1Options[1].id, rating: 2 },
  })
  await prisma.priorityRating.create({
    data: { priorityId: d1Priorities[1].id, optionId: d1Options[1].id, rating: 3 },
  })
  await prisma.priorityRating.create({
    data: { priorityId: d1Priorities[2].id, optionId: d1Options[1].id, rating: 1 },
  })
  await prisma.priorityRating.create({
    data: { priorityId: d1Priorities[3].id, optionId: d1Options[1].id, rating: 3 },
  })
  await prisma.priorityRating.create({
    data: { priorityId: d1Priorities[4].id, optionId: d1Options[1].id, rating: 3 },
  })
  await prisma.priorityRating.create({
    data: { priorityId: d1Priorities[5].id, optionId: d1Options[1].id, rating: 3 },
  })

  // Option 2: Freelancing - Total Comp=1, Growth=2, WLB=3, Team=1, Impact=1, Commute=3
  await prisma.priorityRating.create({
    data: { priorityId: d1Priorities[0].id, optionId: d1Options[2].id, rating: 1 },
  })
  await prisma.priorityRating.create({
    data: { priorityId: d1Priorities[1].id, optionId: d1Options[2].id, rating: 2 },
  })
  await prisma.priorityRating.create({
    data: { priorityId: d1Priorities[2].id, optionId: d1Options[2].id, rating: 3 },
  })
  await prisma.priorityRating.create({
    data: { priorityId: d1Priorities[3].id, optionId: d1Options[2].id, rating: 1 },
  })
  await prisma.priorityRating.create({
    data: { priorityId: d1Priorities[4].id, optionId: d1Options[2].id, rating: 1 },
  })
  await prisma.priorityRating.create({
    data: { priorityId: d1Priorities[5].id, optionId: d1Options[2].id, rating: 3 },
  })

  console.log('✅ Created ratings and constraints for decision 1')

  // Decision 2: Relocation - Stay in NYC vs Move to Austin
  const decision2 = await prisma.decision.create({
    data: {
      userId: user.id,
      title: 'Relocate from NYC to Austin for lower cost of living',
      type: 'Relocation',
      timeline: 'Months',
      reversibility: 'Low',
      confidence: 2,
      status: 'Draft',
      notes: 'Lease ends in 3 months. Partner is supportive but has concerns about leaving family.',
      options: {
        create: [
          {
            name: 'Stay in NYC',
            description: 'Renew lease, keep current job and social network. High COL but familiar.',
            order: 0,
          },
          {
            name: 'Move to Austin, TX',
            description: 'Lower COL, better weather, tech scene growing. Far from family/friends.',
            order: 1,
          },
        ],
      },
      constraints: {
        create: [
          {
            text: 'Partner must be able to find comparable job',
            order: 0,
          },
          {
            text: 'Must have access to good healthcare',
            order: 1,
          },
        ],
      },
      values: {
        create: [
          { name: 'Financial Compensation', rank: 1, isCustom: false },
          { name: 'Relationships/Family', rank: 2, isCustom: false },
          { name: 'Health & Well-being', rank: 3, isCustom: false },
          { name: 'Location', rank: 4, isCustom: false },
        ],
      },
      priorities: {
        create: [
          { name: 'Cost of Living Savings', weight: 5, order: 0 },
          { name: 'Proximity to Family', weight: 5, order: 1 },
          { name: 'Career Opportunities', weight: 4, order: 2 },
          { name: 'Quality of Life', weight: 4, order: 3 },
          { name: 'Weather & Climate', weight: 2, order: 4 },
        ],
      },
      risks: {
        create: [
          {
            text: 'May feel isolated in Austin without established network',
            severity: 'High',
          },
          {
            text: 'NYC rent continues to increase, harder to return later',
            severity: 'Medium',
          },
          {
            text: 'Partner may not find job as quickly as expected',
            severity: 'Medium',
          },
        ],
      },
      unknowns: {
        create: [
          { text: 'How long would it take to build social network in Austin?' },
          { text: 'Will remote work policy change, requiring office presence?' },
          { text: 'What is actual cost of living difference after taxes?' },
        ],
      },
    },
  })
  console.log('✅ Created decision 2:', decision2.title)

  const d2Options = await prisma.option.findMany({
    where: { decisionId: decision2.id },
    orderBy: { order: 'asc' },
  })

  const d2Constraints = await prisma.constraint.findMany({
    where: { decisionId: decision2.id },
    orderBy: { order: 'asc' },
  })

  const d2Priorities = await prisma.priority.findMany({
    where: { decisionId: decision2.id },
    orderBy: { order: 'asc' },
  })

  // Constraint checks for decision 2
  await prisma.constraintCheck.create({
    data: { constraintId: d2Constraints[0].id, optionId: d2Options[0].id, isViolated: false },
  })
  await prisma.constraintCheck.create({
    data: { constraintId: d2Constraints[0].id, optionId: d2Options[1].id, isViolated: false },
  })
  await prisma.constraintCheck.create({
    data: { constraintId: d2Constraints[1].id, optionId: d2Options[0].id, isViolated: false },
  })
  await prisma.constraintCheck.create({
    data: { constraintId: d2Constraints[1].id, optionId: d2Options[1].id, isViolated: false },
  })

  // Priority ratings for decision 2
  // Option 0: Stay NYC - COL=0, Family=3, Career=3, QOL=2, Weather=1
  await prisma.priorityRating.create({
    data: { priorityId: d2Priorities[0].id, optionId: d2Options[0].id, rating: 0 },
  })
  await prisma.priorityRating.create({
    data: { priorityId: d2Priorities[1].id, optionId: d2Options[0].id, rating: 3 },
  })
  await prisma.priorityRating.create({
    data: { priorityId: d2Priorities[2].id, optionId: d2Options[0].id, rating: 3 },
  })
  await prisma.priorityRating.create({
    data: { priorityId: d2Priorities[3].id, optionId: d2Options[0].id, rating: 2 },
  })
  await prisma.priorityRating.create({
    data: { priorityId: d2Priorities[4].id, optionId: d2Options[0].id, rating: 1 },
  })

  // Option 1: Austin - COL=3, Family=0, Career=2, QOL=3, Weather=3
  await prisma.priorityRating.create({
    data: { priorityId: d2Priorities[0].id, optionId: d2Options[1].id, rating: 3 },
  })
  await prisma.priorityRating.create({
    data: { priorityId: d2Priorities[1].id, optionId: d2Options[1].id, rating: 0 },
  })
  await prisma.priorityRating.create({
    data: { priorityId: d2Priorities[2].id, optionId: d2Options[1].id, rating: 2 },
  })
  await prisma.priorityRating.create({
    data: { priorityId: d2Priorities[3].id, optionId: d2Options[1].id, rating: 3 },
  })
  await prisma.priorityRating.create({
    data: { priorityId: d2Priorities[4].id, optionId: d2Options[1].id, rating: 3 },
  })

  console.log('✅ Created ratings and constraints for decision 2')

  // Create a simple generated brief for decision 1
  const brief1Content = {
    title: decision1.title,
    type: decision1.type,
    date: decision1.createdAt.toISOString(),
    context: {
      timeline: decision1.timeline,
      reversibility: decision1.reversibility,
      confidence: decision1.confidence,
      notes: decision1.notes,
    },
    options: d1Options.map((o) => ({ name: o.name, description: o.description })),
    values: ['Career Growth', 'Financial Compensation', 'Work-Life Balance', 'Learning & Skill Development', 'Long-Term Optionality'],
    recommendation: 'Based on your stated priorities and constraints, joining TechCorp appears to be the best next step. This option scores highest on total compensation and work-life balance, both heavily weighted priorities. However, this is a close decision - staying at StartupCo scores only slightly lower and offers stronger career growth and product impact.',
    caveats: [
      'Your confidence level is moderate (3/5). Consider gathering more information before committing.',
      'You have 3 significant unknowns that could affect this decision.',
      'The equity vesting at StartupCo in 6 months represents substantial value at risk.',
    ],
    scores: {
      'Join TechCorp (Big Tech)': 67,
      'Stay at StartupCo': 62,
      'Take time to explore freelancing': 0, // Excluded due to constraint violation
    },
  }

  await prisma.briefVersion.create({
    data: {
      decisionId: decision1.id,
      contentJson: JSON.stringify(brief1Content),
      source: 'generated',
    },
  })
  console.log('✅ Created brief version for decision 1')

  console.log('🎉 Seed completed successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
