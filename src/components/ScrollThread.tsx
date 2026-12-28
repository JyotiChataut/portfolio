'use client'

import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion'
import { useRef } from 'react'

type ScrollThreadProps = {
  d: string
  viewBox: string
  className?: string
}

export function ScrollThread({ d, viewBox, className }: ScrollThreadProps) {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ['start end', 'end center'],
  })

  const pathLength = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 24,
  })

  return (
    <div ref={wrapperRef} className={className}>
      <svg
        aria-hidden="true"
        className="h-full w-full"
        viewBox={viewBox}
        preserveAspectRatio="none"
      >
        <motion.path
          d={d}
          fill="none"
          stroke="#00ED64"
          strokeWidth={1.5}
          strokeOpacity={0.6}
          vectorEffect="non-scaling-stroke"
          strokeLinecap="round"
          style={{ pathLength: reduceMotion ? 1 : pathLength }}
        />
      </svg>
    </div>
  )
}
