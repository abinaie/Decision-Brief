'use client'

import React, { createContext, useContext, useState, ReactNode } from 'react'

export interface WizardData {
  // Step 1: Decision Basics
  title: string
  type: string
  timeline: string
  reversibility: string
  confidence: number

  // Step 2: Options
  options: Array<{
    name: string
    description: string
  }>

  // Step 3: Constraints
  constraints: string[]

  // Step 4: Constraint Checks
  constraintChecks: Record<string, boolean[]> // constraintIndex -> optionIndex -> isViolated

  // Step 5: Values
  values: Array<{
    name: string
    rank: number
    isCustom: boolean
  }>

  // Step 6: Priorities
  priorities: Array<{
    name: string
    weight: number
    ratings: number[] // optionIndex -> rating (0-3)
  }>

  // Step 7: Risks
  risks: Array<{
    text: string
    severity: string
    optionId: number | null // -1 for general risks, option index for specific
  }>

  // Step 8: Unknowns
  unknowns: string[]
  notes: string
}

interface WizardContextType {
  currentStep: number
  data: WizardData
  setCurrentStep: (step: number) => void
  updateData: (updates: Partial<WizardData>) => void
  nextStep: () => void
  prevStep: () => void
  resetWizard: () => void
}

const initialData: WizardData = {
  title: '',
  type: 'Career',
  timeline: 'Weeks',
  reversibility: 'Medium',
  confidence: 3,
  options: [
    { name: '', description: '' },
    { name: '', description: '' },
  ],
  constraints: [],
  constraintChecks: {},
  values: [],
  priorities: [],
  risks: [],
  unknowns: [],
  notes: '',
}

const WizardContext = createContext<WizardContextType | undefined>(undefined)

export function WizardProvider({ children }: { children: ReactNode }) {
  const [currentStep, setCurrentStep] = useState(1)
  const [data, setData] = useState<WizardData>(initialData)

  const updateData = (updates: Partial<WizardData>) => {
    setData((prev) => ({ ...prev, ...updates }))
  }

  const nextStep = () => {
    setCurrentStep((prev) => Math.min(prev + 1, 8))
  }

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1))
  }

  const resetWizard = () => {
    setCurrentStep(1)
    setData(initialData)
  }

  return (
    <WizardContext.Provider
      value={{
        currentStep,
        data,
        setCurrentStep,
        updateData,
        nextStep,
        prevStep,
        resetWizard,
      }}
    >
      {children}
    </WizardContext.Provider>
  )
}

export function useWizard() {
  const context = useContext(WizardContext)
  if (!context) {
    throw new Error('useWizard must be used within WizardProvider')
  }
  return context
}
