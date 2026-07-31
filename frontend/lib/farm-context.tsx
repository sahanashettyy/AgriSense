'use client'

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { REGION_LABELS } from '@/lib/api'

type FarmContextValue = {
  regionId: string
  regionLabel: string
  setRegionId: (id: string) => void
  cropId: string
  setCropId: (id: string) => void
}

const FarmContext = createContext<FarmContextValue | null>(null)

export function FarmProvider({ children }: { children: ReactNode }) {
  const [regionId, setRegionId] = useState('maharashtra')
  const [cropId, setCropId] = useState('tomato')

  const value = useMemo(
    () => ({
      regionId,
      regionLabel: REGION_LABELS[regionId] || regionId,
      setRegionId,
      cropId,
      setCropId,
    }),
    [regionId, cropId],
  )

  return <FarmContext.Provider value={value}>{children}</FarmContext.Provider>
}

export function useFarm() {
  const ctx = useContext(FarmContext)
  if (!ctx) throw new Error('useFarm must be used within FarmProvider')
  return ctx
}
