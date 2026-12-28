'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { LightLoomFallback } from './LightLoomFallback'

const LightLoomCanvas = dynamic(() => import('./LightLoomCanvas'), {
  ssr: false,
  loading: () => null,
})

export function LightLoom() {
  const [reducedMotion, setReducedMotion] = useState(true)

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReducedMotion(query.matches)
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  return (
    <>
      <LightLoomFallback />
      {!reducedMotion ? <LightLoomCanvas /> : null}
    </>
  )
}
