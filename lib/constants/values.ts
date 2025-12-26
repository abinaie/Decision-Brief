/**
 * Predefined values list for the Decision Wizard
 * Users can select up to 5 values and rank them 1-5
 * Users can also add 1-2 custom values
 */

export const PREDEFINED_VALUES = [
  'Career Growth',
  'Financial Compensation',
  'Work-Life Balance',
  'Learning & Skill Development',
  'Location',
  'Stability & Security',
  'Autonomy',
  'Impact/Meaning',
  'Health & Well-being',
  'Relationships/Family',
  'Flexibility',
  'Status/Prestige',
  'Long-Term Optionality',
  'Stress Level',
  'Enjoyment/Interest',
] as const

export type PredefinedValue = typeof PREDEFINED_VALUES[number]

export const MAX_VALUES_SELECTED = 5
export const MAX_CUSTOM_VALUES = 2
export const MIN_VALUE_RANK = 1
export const MAX_VALUE_RANK = 5
