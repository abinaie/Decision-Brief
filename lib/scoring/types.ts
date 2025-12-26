// Scoring types and constants

export enum RiskSeverityPoints {
  Low = 1,
  Medium = 2,
  High = 3,
}

export enum ReversibilityMultiplier {
  High = 0.75,
  Medium = 1.0,
  Low = 1.5,
}

export const CLOSE_SCORE_THRESHOLD = 5

export interface Priority {
  id: string
  name: string
  weight: number // 1-5
  order: number
}

export interface PriorityRating {
  priorityId: string
  optionId: string
  rating: number // 0-3
}

export interface Option {
  id: string
  name: string
  description?: string | null
  order: number
}

export interface Risk {
  id: string
  text: string
  severity?: string | null
  optionId?: string | null
  decisionId: string
}

export interface Constraint {
  id: string
  text: string
}

export interface ConstraintCheck {
  constraintId: string
  optionId: string
  isViolated: boolean
}

export interface ScoreResult {
  optionId: string
  optionName: string
  baseScore: number
  riskPenalty: number
  finalScore: number
  isViolated: boolean
  violatedConstraints: string[]
}

export interface ScoreBreakdown {
  optionId: string
  topPriorities: Array<{
    name: string
    weight: number
    rating: number
    contribution: number
  }>
  riskDrivers: Array<{
    text: string
    severity: string
    points: number
  }>
  constraintViolations: string[]
}

export interface RecommendationResult {
  recommendedOptionId: string | null
  recommendedOptionName: string | null
  isCloseCall: boolean
  message: string
  caveats: string[]
}

export type Reversibility = 'High' | 'Medium' | 'Low'
