'use client'

import { forwardRef, useEffect, useRef, type ComponentPropsWithoutRef } from 'react'
import { registerBand, unregisterBand } from './lightloom/scrollState'

export const DarkBand = forwardRef<HTMLElement, ComponentPropsWithoutRef<'section'>>(
  function DarkBand({ children, ...props }, forwardedRef) {
    const localRef = useRef<HTMLElement | null>(null)

    useEffect(() => {
      const el = localRef.current
      if (!el) return
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) registerBand(el)
          else unregisterBand(el)
        },
        { threshold: 0 },
      )
      observer.observe(el)
      return () => {
        observer.disconnect()
        unregisterBand(el)
      }
    }, [])

    return (
      <section
        {...props}
        ref={(node) => {
          localRef.current = node
          if (typeof forwardedRef === 'function') forwardedRef(node)
          else if (forwardedRef) forwardedRef.current = node
        }}
      >
        {children}
      </section>
    )
  },
)
