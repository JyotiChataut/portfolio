'use client'

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { projects, type Project } from '@/data/projects'
import { CraftBand } from './CraftBand'
import { DarkBand } from './DarkBand'
import { MoreProjects } from './MoreProjects'
import { ScrollThread } from './ScrollThread'
import { WorkFrame } from './WorkFrame'

type StackItemProps = {
  project: Project
  index: number
  total: number
  scrollYProgress: MotionValue<number>
  enableScale: boolean
}

function StackItem({ project, index, total, scrollYProgress, enableScale }: StackItemProps) {
  const scale = useTransform(
    scrollYProgress,
    [index / total, 1],
    [1, 1 - 0.03 * (total - 1 - index)],
  )

  return (
    <motion.div
      className="mb-10 origin-top lg:sticky lg:top-24 lg:mb-[18vh]"
      style={{
        scale: enableScale ? scale : 1,
        transformOrigin: 'top center',
      }}
    >
      <div className="lg:max-h-[calc(100svh-7rem)]">
        <WorkFrame project={project} index={index} />
      </div>
    </motion.div>
  )
}

export function Work() {
  const listRef = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()
  const [isDesktop, setIsDesktop] = useState(false)

  useEffect(() => {
    const query = window.matchMedia('(min-width: 1024px)')
    const update = () => setIsDesktop(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ['start start', 'end end'],
  })

  const frameProjects = projects.filter((project) => project.variant === 'frame')
  const enableScale = isDesktop && !reduceMotion

  return (
    <DarkBand id="work" className="relative overflow-visible px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className="pointer-events-none absolute inset-y-0 right-0 z-0 hidden w-[18vw] lg:block">
        <ScrollThread
          viewBox="0 0 100 1000"
          d="M 92 0 C 60 120, 98 220, 70 340 S 30 560, 62 700 S 95 880, 50 1000"
          className="h-full w-full"
        />
      </div>
      <div className="relative z-10 mx-auto max-w-[1280px]">
        <div className="mb-10 max-w-3xl">
          <p className="text-[11px] font-semibold uppercase tracking-[1px] text-brand-green">
            Selected work
          </p>
          <h2 className="mt-3 font-display text-4xl font-medium leading-[1.1] tracking-[-0.5px] text-on-dark sm:text-5xl">
            Project patches in the weave
          </h2>
          <p className="mt-4 max-w-[58ch] text-lg leading-[1.5] text-on-dark-muted">
            Each project is a patch: a piece of the weave with its own texture, thread, and story.
          </p>
        </div>

        <div ref={listRef}>
          {frameProjects.map((project, index) => (
            <StackItem
              key={project.id}
              project={project}
              index={index}
              total={frameProjects.length}
              scrollYProgress={scrollYProgress}
              enableScale={enableScale}
            />
          ))}
        </div>

        <CraftBand />
        <MoreProjects />
      </div>
    </DarkBand>
  )
}
