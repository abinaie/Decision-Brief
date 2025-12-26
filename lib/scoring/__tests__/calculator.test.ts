import { describe, it, expect } from 'vitest'
import {
  calculateBaseScore,
  calculateRiskPenalty,
  calculateFinalScore,
  getViolatedConstraints,
  calculateAllScores,
  getRecommendation,
  generateScoreBreakdown,
} from '../calculator'
import type { Option, Priority, PriorityRating, Risk, Constraint, ConstraintCheck } from '../types'

describe('Scoring Calculator', () => {
  // Test data
  const mockOptions: Option[] = [
    { id: 'opt1', name: 'Option A', description: 'First option', order: 0 },
    { id: 'opt2', name: 'Option B', description: 'Second option', order: 1 },
    { id: 'opt3', name: 'Option C', description: 'Third option', order: 2 },
  ]

  const mockPriorities: Priority[] = [
    { id: 'pri1', name: 'Compensation', weight: 5, order: 0 },
    { id: 'pri2', name: 'Work-Life Balance', weight: 4, order: 1 },
    { id: 'pri3', name: 'Learning', weight: 3, order: 2 },
  ]

  describe('calculateBaseScore', () => {
    it('should calculate correct base score with multiple priorities', () => {
      const ratings: PriorityRating[] = [
        { priorityId: 'pri1', optionId: 'opt1', rating: 3 }, // 5 * 3 = 15
        { priorityId: 'pri2', optionId: 'opt1', rating: 2 }, // 4 * 2 = 8
        { priorityId: 'pri3', optionId: 'opt1', rating: 1 }, // 3 * 1 = 3
      ]

      const score = calculateBaseScore(mockOptions[0], mockPriorities, ratings)
      expect(score).toBe(26) // 15 + 8 + 3
    })

    it('should handle zero ratings', () => {
      const ratings: PriorityRating[] = [
        { priorityId: 'pri1', optionId: 'opt1', rating: 0 }, // 5 * 0 = 0
        { priorityId: 'pri2', optionId: 'opt1', rating: 0 }, // 4 * 0 = 0
        { priorityId: 'pri3', optionId: 'opt1', rating: 0 }, // 3 * 0 = 0
      ]

      const score = calculateBaseScore(mockOptions[0], mockPriorities, ratings)
      expect(score).toBe(0)
    })

    it('should handle maximum ratings (3)', () => {
      const ratings: PriorityRating[] = [
        { priorityId: 'pri1', optionId: 'opt1', rating: 3 }, // 5 * 3 = 15
        { priorityId: 'pri2', optionId: 'opt1', rating: 3 }, // 4 * 3 = 12
        { priorityId: 'pri3', optionId: 'opt1', rating: 3 }, // 3 * 3 = 9
      ]

      const score = calculateBaseScore(mockOptions[0], mockPriorities, ratings)
      expect(score).toBe(36) // 15 + 12 + 9
    })

    it('should handle missing ratings gracefully', () => {
      const ratings: PriorityRating[] = [
        { priorityId: 'pri1', optionId: 'opt1', rating: 3 }, // 5 * 3 = 15
        // pri2 missing
        { priorityId: 'pri3', optionId: 'opt1', rating: 2 }, // 3 * 2 = 6
      ]

      const score = calculateBaseScore(mockOptions[0], mockPriorities, ratings)
      expect(score).toBe(21) // 15 + 0 + 6
    })
  })

  describe('calculateRiskPenalty', () => {
    it('should calculate penalty with option-specific risks', () => {
      const risks: Risk[] = [
        { id: 'r1', text: 'Risk 1', severity: 'High', optionId: 'opt1', decisionId: 'd1' }, // 3 points
        { id: 'r2', text: 'Risk 2', severity: 'Medium', optionId: 'opt1', decisionId: 'd1' }, // 2 points
      ]

      // High reversibility: multiplier = 0.75
      const penalty = calculateRiskPenalty(mockOptions[0], risks, 'High')
      expect(penalty).toBe((3 + 2) * 0.75 * 2) // 7.5
    })

    it('should include decision-level risks (optionId null)', () => {
      const risks: Risk[] = [
        { id: 'r1', text: 'Option risk', severity: 'Medium', optionId: 'opt1', decisionId: 'd1' }, // 2 points
        { id: 'r2', text: 'Decision risk', severity: 'High', optionId: null, decisionId: 'd1' }, // 3 points
      ]

      // Medium reversibility: multiplier = 1.0
      const penalty = calculateRiskPenalty(mockOptions[0], risks, 'Medium')
      expect(penalty).toBe((2 + 3) * 1.0 * 2) // 10
    })

    it('should apply different reversibility multipliers', () => {
      const risks: Risk[] = [
        { id: 'r1', text: 'Risk', severity: 'Medium', optionId: 'opt1', decisionId: 'd1' }, // 2 points
      ]

      const highPenalty = calculateRiskPenalty(mockOptions[0], risks, 'High')
      expect(highPenalty).toBe(2 * 0.75 * 2) // 3

      const mediumPenalty = calculateRiskPenalty(mockOptions[0], risks, 'Medium')
      expect(mediumPenalty).toBe(2 * 1.0 * 2) // 4

      const lowPenalty = calculateRiskPenalty(mockOptions[0], risks, 'Low')
      expect(lowPenalty).toBe(2 * 1.5 * 2) // 6
    })

    it('should default to Medium severity if not specified', () => {
      const risks: Risk[] = [
        { id: 'r1', text: 'Risk', severity: null, optionId: 'opt1', decisionId: 'd1' },
      ]

      const penalty = calculateRiskPenalty(mockOptions[0], risks, 'Medium')
      expect(penalty).toBe(2 * 1.0 * 2) // 4 (Medium = 2 points)
    })

    it('should return zero penalty when no risks', () => {
      const risks: Risk[] = []
      const penalty = calculateRiskPenalty(mockOptions[0], risks, 'Medium')
      expect(penalty).toBe(0)
    })

    it('should exclude risks for other options', () => {
      const risks: Risk[] = [
        { id: 'r1', text: 'Risk for opt1', severity: 'High', optionId: 'opt1', decisionId: 'd1' },
        { id: 'r2', text: 'Risk for opt2', severity: 'High', optionId: 'opt2', decisionId: 'd1' },
      ]

      const penalty = calculateRiskPenalty(mockOptions[0], risks, 'Medium')
      expect(penalty).toBe(3 * 1.0 * 2) // Only opt1 risk: 6
    })
  })

  describe('calculateFinalScore', () => {
    it('should subtract penalty from base score', () => {
      const final = calculateFinalScore(50, 10)
      expect(final).toBe(40)
    })

    it('should not go below zero', () => {
      const final = calculateFinalScore(20, 30)
      expect(final).toBe(0)
    })

    it('should handle zero penalty', () => {
      const final = calculateFinalScore(50, 0)
      expect(final).toBe(50)
    })
  })

  describe('getViolatedConstraints', () => {
    const mockConstraints: Constraint[] = [
      { id: 'c1', text: 'Must have benefits' },
      { id: 'c2', text: 'No relocation required' },
    ]

    it('should return violated constraint texts', () => {
      const checks: ConstraintCheck[] = [
        { constraintId: 'c1', optionId: 'opt1', isViolated: false },
        { constraintId: 'c2', optionId: 'opt1', isViolated: true },
      ]

      const violated = getViolatedConstraints(mockOptions[0], mockConstraints, checks)
      expect(violated).toEqual(['No relocation required'])
    })

    it('should return empty array when no violations', () => {
      const checks: ConstraintCheck[] = [
        { constraintId: 'c1', optionId: 'opt1', isViolated: false },
        { constraintId: 'c2', optionId: 'opt1', isViolated: false },
      ]

      const violated = getViolatedConstraints(mockOptions[0], mockConstraints, checks)
      expect(violated).toEqual([])
    })

    it('should return multiple violations', () => {
      const checks: ConstraintCheck[] = [
        { constraintId: 'c1', optionId: 'opt1', isViolated: true },
        { constraintId: 'c2', optionId: 'opt1', isViolated: true },
      ]

      const violated = getViolatedConstraints(mockOptions[0], mockConstraints, checks)
      expect(violated).toHaveLength(2)
      expect(violated).toContain('Must have benefits')
      expect(violated).toContain('No relocation required')
    })
  })

  describe('calculateAllScores', () => {
    it('should calculate scores for all options', () => {
      const ratings: PriorityRating[] = [
        // Option 1: high scores
        { priorityId: 'pri1', optionId: 'opt1', rating: 3 },
        { priorityId: 'pri2', optionId: 'opt1', rating: 3 },
        { priorityId: 'pri3', optionId: 'opt1', rating: 3 },
        // Option 2: medium scores
        { priorityId: 'pri1', optionId: 'opt2', rating: 2 },
        { priorityId: 'pri2', optionId: 'opt2', rating: 2 },
        { priorityId: 'pri3', optionId: 'opt2', rating: 2 },
        // Option 3: low scores
        { priorityId: 'pri1', optionId: 'opt3', rating: 1 },
        { priorityId: 'pri2', optionId: 'opt3', rating: 1 },
        { priorityId: 'pri3', optionId: 'opt3', rating: 1 },
      ]

      const risks: Risk[] = []
      const constraints: Constraint[] = []
      const checks: ConstraintCheck[] = []

      const results = calculateAllScores(
        mockOptions,
        mockPriorities,
        ratings,
        risks,
        constraints,
        checks,
        'Medium'
      )

      expect(results).toHaveLength(3)
      expect(results[0].finalScore).toBeGreaterThan(results[1].finalScore)
      expect(results[1].finalScore).toBeGreaterThan(results[2].finalScore)
    })

    it('should mark options with constraint violations', () => {
      const ratings: PriorityRating[] = [
        { priorityId: 'pri1', optionId: 'opt1', rating: 3 },
      ]

      const constraints: Constraint[] = [
        { id: 'c1', text: 'Must have X' },
      ]

      const checks: ConstraintCheck[] = [
        { constraintId: 'c1', optionId: 'opt1', isViolated: true },
      ]

      const results = calculateAllScores(
        [mockOptions[0]],
        mockPriorities,
        ratings,
        [],
        constraints,
        checks,
        'Medium'
      )

      expect(results[0].isViolated).toBe(true)
      expect(results[0].violatedConstraints).toContain('Must have X')
    })
  })

  describe('getRecommendation', () => {
    it('should recommend highest scoring valid option', () => {
      const scores = [
        {
          optionId: 'opt1',
          optionName: 'Option A',
          baseScore: 50,
          riskPenalty: 10,
          finalScore: 40,
          isViolated: false,
          violatedConstraints: [],
        },
        {
          optionId: 'opt2',
          optionName: 'Option B',
          baseScore: 45,
          riskPenalty: 15,
          finalScore: 30,
          isViolated: false,
          violatedConstraints: [],
        },
      ]

      const rec = getRecommendation(scores, 4, 1)
      expect(rec.recommendedOptionId).toBe('opt1')
      expect(rec.recommendedOptionName).toBe('Option A')
      expect(rec.isCloseCall).toBe(false)
    })

    it('should detect close calls (diff <= 5)', () => {
      const scores = [
        {
          optionId: 'opt1',
          optionName: 'Option A',
          baseScore: 50,
          riskPenalty: 10,
          finalScore: 40,
          isViolated: false,
          violatedConstraints: [],
        },
        {
          optionId: 'opt2',
          optionName: 'Option B',
          baseScore: 48,
          riskPenalty: 10,
          finalScore: 38,
          isViolated: false,
          violatedConstraints: [],
        },
      ]

      const rec = getRecommendation(scores, 4, 1)
      expect(rec.isCloseCall).toBe(true)
      expect(rec.message).toContain('close decision')
      expect(rec.message).toContain('Option B')
    })

    it('should exclude options with constraint violations', () => {
      const scores = [
        {
          optionId: 'opt1',
          optionName: 'Option A',
          baseScore: 50,
          riskPenalty: 10,
          finalScore: 40,
          isViolated: true,
          violatedConstraints: ['Must have X'],
        },
        {
          optionId: 'opt2',
          optionName: 'Option B',
          baseScore: 30,
          riskPenalty: 5,
          finalScore: 25,
          isViolated: false,
          violatedConstraints: [],
        },
      ]

      const rec = getRecommendation(scores, 4, 1)
      expect(rec.recommendedOptionId).toBe('opt2') // Lower score but valid
      expect(rec.recommendedOptionName).toBe('Option B')
    })

    it('should return null when no valid options', () => {
      const scores = [
        {
          optionId: 'opt1',
          optionName: 'Option A',
          baseScore: 50,
          riskPenalty: 10,
          finalScore: 40,
          isViolated: true,
          violatedConstraints: ['Violation'],
        },
      ]

      const rec = getRecommendation(scores, 4, 1)
      expect(rec.recommendedOptionId).toBeNull()
      expect(rec.message).toContain('No options meet all stated constraints')
    })

    it('should add caveat for low confidence (<=2)', () => {
      const scores = [
        {
          optionId: 'opt1',
          optionName: 'Option A',
          baseScore: 40,
          riskPenalty: 0,
          finalScore: 40,
          isViolated: false,
          violatedConstraints: [],
        },
      ]

      const rec = getRecommendation(scores, 2, 1)
      expect(rec.caveats.some((c) => c.includes('confidence level is low'))).toBe(true)
    })

    it('should add caveat for high unknowns (>=3)', () => {
      const scores = [
        {
          optionId: 'opt1',
          optionName: 'Option A',
          baseScore: 40,
          riskPenalty: 0,
          finalScore: 40,
          isViolated: false,
          violatedConstraints: [],
        },
      ]

      const rec = getRecommendation(scores, 4, 3)
      expect(rec.caveats.some((c) => c.includes('3 significant unknowns'))).toBe(true)
    })

    it('should add caveat for high risk penalty', () => {
      const scores = [
        {
          optionId: 'opt1',
          optionName: 'Option A',
          baseScore: 40,
          riskPenalty: 20, // 50% of base score
          finalScore: 20,
          isViolated: false,
          violatedConstraints: [],
        },
      ]

      const rec = getRecommendation(scores, 4, 1)
      expect(rec.caveats.some((c) => c.includes('significant risk factors'))).toBe(true)
    })

    it('should add caveat for close call', () => {
      const scores = [
        {
          optionId: 'opt1',
          optionName: 'Option A',
          baseScore: 40,
          riskPenalty: 0,
          finalScore: 40,
          isViolated: false,
          violatedConstraints: [],
        },
        {
          optionId: 'opt2',
          optionName: 'Option B',
          baseScore: 38,
          riskPenalty: 0,
          finalScore: 38,
          isViolated: false,
          violatedConstraints: [],
        },
      ]

      const rec = getRecommendation(scores, 4, 1)
      expect(rec.caveats.some((c) => c.includes('very close in score'))).toBe(true)
    })
  })

  describe('generateScoreBreakdown', () => {
    it('should return top 3 priority contributions', () => {
      const ratings: PriorityRating[] = [
        { priorityId: 'pri1', optionId: 'opt1', rating: 3 }, // 5 * 3 = 15
        { priorityId: 'pri2', optionId: 'opt1', rating: 2 }, // 4 * 2 = 8
        { priorityId: 'pri3', optionId: 'opt1', rating: 1 }, // 3 * 1 = 3
      ]

      const breakdown = generateScoreBreakdown(
        mockOptions[0],
        mockPriorities,
        ratings,
        [],
        [],
        []
      )

      expect(breakdown.topPriorities).toHaveLength(3)
      expect(breakdown.topPriorities[0].contribution).toBe(15)
      expect(breakdown.topPriorities[1].contribution).toBe(8)
      expect(breakdown.topPriorities[2].contribution).toBe(3)
    })

    it('should include risk drivers sorted by severity', () => {
      const risks: Risk[] = [
        { id: 'r1', text: 'Low risk', severity: 'Low', optionId: 'opt1', decisionId: 'd1' },
        { id: 'r2', text: 'High risk', severity: 'High', optionId: 'opt1', decisionId: 'd1' },
        { id: 'r3', text: 'Medium risk', severity: 'Medium', optionId: 'opt1', decisionId: 'd1' },
      ]

      const breakdown = generateScoreBreakdown(
        mockOptions[0],
        mockPriorities,
        [],
        risks,
        [],
        []
      )

      expect(breakdown.riskDrivers).toHaveLength(3)
      expect(breakdown.riskDrivers[0].severity).toBe('High')
      expect(breakdown.riskDrivers[1].severity).toBe('Medium')
      expect(breakdown.riskDrivers[2].severity).toBe('Low')
    })

    it('should include constraint violations', () => {
      const constraints: Constraint[] = [
        { id: 'c1', text: 'Constraint 1' },
        { id: 'c2', text: 'Constraint 2' },
      ]

      const checks: ConstraintCheck[] = [
        { constraintId: 'c1', optionId: 'opt1', isViolated: true },
        { constraintId: 'c2', optionId: 'opt1', isViolated: false },
      ]

      const breakdown = generateScoreBreakdown(
        mockOptions[0],
        mockPriorities,
        [],
        [],
        constraints,
        checks
      )

      expect(breakdown.constraintViolations).toHaveLength(1)
      expect(breakdown.constraintViolations[0]).toBe('Constraint 1')
    })

    it('should include decision-level risks', () => {
      const risks: Risk[] = [
        { id: 'r1', text: 'Option risk', severity: 'High', optionId: 'opt1', decisionId: 'd1' },
        { id: 'r2', text: 'Decision risk', severity: 'Medium', optionId: null, decisionId: 'd1' },
      ]

      const breakdown = generateScoreBreakdown(
        mockOptions[0],
        mockPriorities,
        [],
        risks,
        [],
        []
      )

      expect(breakdown.riskDrivers).toHaveLength(2)
      expect(breakdown.riskDrivers.some((r) => r.text === 'Decision risk')).toBe(true)
    })
  })
})
