import {
  Priority,
  PriorityRating,
  Option,
  Risk,
  ConstraintCheck,
  ScoreResult,
  ScoreBreakdown,
  RecommendationResult,
  Reversibility,
  RiskSeverityPoints,
  ReversibilityMultiplier,
  CLOSE_SCORE_THRESHOLD,
  Constraint,
} from './types'

/**
 * Calculate base score for an option
 * Formula: Sum of (priorityWeight × optionRating) for all priorities
 */
export function calculateBaseScore(
  option: Option,
  priorities: Priority[],
  ratings: PriorityRating[]
): number {
  let baseScore = 0

  for (const priority of priorities) {
    const rating = ratings.find(
      (r) => r.priorityId === priority.id && r.optionId === option.id
    )

    if (rating) {
      baseScore += priority.weight * rating.rating
    }
  }

  return baseScore
}

/**
 * Calculate risk penalty for an option
 * Formula: Sum(severityPoints) × reversibilityMultiplier × 2
 */
export function calculateRiskPenalty(
  option: Option,
  allRisks: Risk[],
  reversibility: Reversibility
): number {
  // Get option-specific risks + decision-level risks (optionId is null)
  const relevantRisks = allRisks.filter(
    (risk) => risk.optionId === option.id || risk.optionId === null
  )

  // Calculate total risk points
  let riskPoints = 0
  for (const risk of relevantRisks) {
    const severity = risk.severity || 'Medium' // Default to Medium if not specified
    const points = RiskSeverityPoints[severity as keyof typeof RiskSeverityPoints]
    riskPoints += points
  }

  // Apply reversibility multiplier
  const multiplier = ReversibilityMultiplier[reversibility]
  const penalty = riskPoints * multiplier * 2

  return penalty
}

/**
 * Calculate final score
 * Formula: max(0, baseScore - riskPenalty)
 */
export function calculateFinalScore(baseScore: number, riskPenalty: number): number {
  return Math.max(0, baseScore - riskPenalty)
}

/**
 * Check if an option violates any constraints
 */
export function getViolatedConstraints(
  option: Option,
  constraints: Constraint[],
  constraintChecks: ConstraintCheck[]
): string[] {
  const violated: string[] = []

  for (const constraint of constraints) {
    const check = constraintChecks.find(
      (c) => c.constraintId === constraint.id && c.optionId === option.id
    )

    if (check && check.isViolated) {
      violated.push(constraint.text)
    }
  }

  return violated
}

/**
 * Calculate scores for all options
 */
export function calculateAllScores(
  options: Option[],
  priorities: Priority[],
  ratings: PriorityRating[],
  risks: Risk[],
  constraints: Constraint[],
  constraintChecks: ConstraintCheck[],
  reversibility: Reversibility
): ScoreResult[] {
  const results: ScoreResult[] = []

  for (const option of options) {
    const baseScore = calculateBaseScore(option, priorities, ratings)
    const riskPenalty = calculateRiskPenalty(option, risks, reversibility)
    const finalScore = calculateFinalScore(baseScore, riskPenalty)
    const violatedConstraints = getViolatedConstraints(option, constraints, constraintChecks)
    const isViolated = violatedConstraints.length > 0

    results.push({
      optionId: option.id,
      optionName: option.name,
      baseScore,
      riskPenalty,
      finalScore,
      isViolated,
      violatedConstraints,
    })
  }

  return results
}

/**
 * Generate recommendation based on scores
 * Excludes options that violate constraints
 * Detects close calls when top two valid scores are within threshold
 */
export function getRecommendation(
  scores: ScoreResult[],
  confidence: number, // 1-5
  unknownsCount: number
): RecommendationResult {
  // Filter out options that violate constraints
  const validOptions = scores.filter((s) => !s.isViolated)

  // If no valid options, return null
  if (validOptions.length === 0) {
    return {
      recommendedOptionId: null,
      recommendedOptionName: null,
      isCloseCall: false,
      message: 'No options meet all stated constraints. Consider revisiting your constraints or exploring alternative options.',
      caveats: [],
    }
  }

  // Sort by final score descending
  const sorted = [...validOptions].sort((a, b) => b.finalScore - a.finalScore)

  const topOption = sorted[0]
  const isCloseCall = sorted.length > 1 && (topOption.finalScore - sorted[1].finalScore) <= CLOSE_SCORE_THRESHOLD

  // Build recommendation message
  let message = `Based on your stated priorities and constraints, "${topOption.optionName}" appears to be the best next step.`

  if (isCloseCall) {
    message += ` However, this is a close decision - "${sorted[1].optionName}" scores only ${(topOption.finalScore - sorted[1].finalScore).toFixed(1)} points lower. Consider quick experiments or further research to differentiate between these options.`
  }

  // Build caveats
  const caveats: string[] = []

  if (confidence <= 2) {
    caveats.push(`Your confidence level is low (${confidence}/5). Consider gathering more information before committing.`)
  }

  if (unknownsCount >= 3) {
    caveats.push(`You have ${unknownsCount} significant unknowns that could affect this decision. Prioritize resolving the most critical ones.`)
  }

  if (isCloseCall) {
    caveats.push('The top options are very close in score. Small changes in priorities or new information could shift the recommendation.')
  }

  const hasHighRiskPenalty = topOption.riskPenalty > topOption.baseScore * 0.3
  if (hasHighRiskPenalty) {
    caveats.push('The recommended option has significant risk factors. Develop mitigation strategies before proceeding.')
  }

  return {
    recommendedOptionId: topOption.optionId,
    recommendedOptionName: topOption.optionName,
    isCloseCall,
    message,
    caveats,
  }
}

/**
 * Generate score breakdown showing top contributors and risk drivers
 */
export function generateScoreBreakdown(
  option: Option,
  priorities: Priority[],
  ratings: PriorityRating[],
  risks: Risk[],
  constraints: Constraint[],
  constraintChecks: ConstraintCheck[]
): ScoreBreakdown {
  // Calculate priority contributions
  const contributions: Array<{
    name: string
    weight: number
    rating: number
    contribution: number
  }> = []

  for (const priority of priorities) {
    const rating = ratings.find(
      (r) => r.priorityId === priority.id && r.optionId === option.id
    )

    if (rating) {
      contributions.push({
        name: priority.name,
        weight: priority.weight,
        rating: rating.rating,
        contribution: priority.weight * rating.rating,
      })
    }
  }

  // Sort by contribution descending and take top 3
  const topPriorities = contributions.sort((a, b) => b.contribution - a.contribution).slice(0, 3)

  // Get risk drivers (option-specific + decision-level)
  const relevantRisks = risks.filter(
    (risk) => risk.optionId === option.id || risk.optionId === null
  )

  const riskDrivers = relevantRisks.map((risk) => {
    const severity = risk.severity || 'Medium'
    const points = RiskSeverityPoints[severity as keyof typeof RiskSeverityPoints]
    return {
      text: risk.text,
      severity,
      points,
    }
  }).sort((a, b) => b.points - a.points)

  // Get constraint violations
  const violatedConstraints = getViolatedConstraints(option, constraints, constraintChecks)

  return {
    optionId: option.id,
    topPriorities,
    riskDrivers,
    constraintViolations: violatedConstraints,
  }
}
