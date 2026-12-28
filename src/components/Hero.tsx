'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { DarkBand } from './DarkBand'

const ease = [0.16, 1, 0.3, 1] as const

export function Hero() {
  const reduceMotion = useReducedMotion()
  const sectionRef = useRef<HTMLElement>(null)
  const frameRef = useRef(0)

  useEffect(() => {
    const section = sectionRef.current
    if (!section || reduceMotion || !window.matchMedia('(pointer: fine)').matches) return

    const onPointerMove = (event: PointerEvent) => {
      if (frameRef.current) return
      const rect = section.getBoundingClientRect()
      const x = ((event.clientX - rect.left) / rect.width) * 100
      const y = ((event.clientY - rect.top) / rect.height) * 100
      frameRef.current = requestAnimationFrame(() => {
        frameRef.current = 0
        section.style.setProperty('--mx', `${x}%`)
        section.style.setProperty('--my', `${y}%`)
      })
    }

    const onPointerLeave = () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current)
        frameRef.current = 0
      }
      section.style.setProperty('--mx', '50%')
      section.style.setProperty('--my', '40%')
    }

    section.addEventListener('pointermove', onPointerMove)
    section.addEventListener('pointerleave', onPointerLeave)
    return () => {
      section.removeEventListener('pointermove', onPointerMove)
      section.removeEventListener('pointerleave', onPointerLeave)
      if (frameRef.current) cancelAnimationFrame(frameRef.current)
    }
  }, [reduceMotion])

  const item = {
    hidden: { opacity: 0, y: reduceMotion ? 0 : 24 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: reduceMotion ? 0 : 0.6, ease },
    },
  }

  const focusRing =
    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green'

  return (
    <DarkBand
      ref={sectionRef}
      id="hero"
      className="relative flex min-h-[100svh] pt-28"
      aria-label="Jyoti Chataut portfolio hero"
    >
      <motion.div
        className="mx-auto flex w-full flex-1 flex-col items-center justify-center gap-6 px-4 text-center sm:px-6 lg:px-8"
        initial={reduceMotion ? false : 'hidden'}
        animate="show"
        variants={{ show: { transition: { staggerChildren: reduceMotion ? 0 : 0.08 } } }}
      >
        <motion.p
          variants={item}
          className="font-mono text-xs uppercase tracking-[0.12em] text-on-dark"
        >
          Jyoti Chataut — Frontend / Fullstack developer &amp; UI engineer
        </motion.p>
        <motion.h1
          variants={item}
          className="hero-title font-display font-medium tracking-[-0.03em] leading-[0.95] text-[clamp(3.5rem,9vw,8rem)]"
        >
          Frontend interfaces, built end to end.
        </motion.h1>
        <motion.p variants={item} className="mx-auto max-w-xl text-lg text-on-dark">
          I design and build responsive web products with Next.js, TypeScript, Fastify, and PostgreSQL.
        </motion.p>
        <motion.div variants={item} className="flex flex-wrap items-center justify-center gap-3">
          <a
            href="#projects"
            className={`rounded-full bg-brand-green px-6 py-3 text-sm font-semibold text-on-primary hover:bg-brand-green-mid ${focusRing}`}
          >
            View projects
          </a>
          <a
            href="#contact"
            className={`rounded-full border border-hairline-dark px-6 py-3 text-sm font-semibold text-on-dark hover:border-brand-green ${focusRing}`}
          >
            Get in touch
          </a>
        </motion.div>
      </motion.div>
    </DarkBand>
  )
}
