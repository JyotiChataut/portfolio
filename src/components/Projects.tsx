'use client'

import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion'
import { useEffect, useRef, useState, type RefObject } from 'react'
import { projects, type Project } from '@/data/projects'
import { DarkBand } from './DarkBand'
import { MoreProjects } from './MoreProjects'
import { ScrollThread } from './ScrollThread'
import { WorkFrame } from './WorkFrame'

type FeaturedLabelProps = {
  index: number
  total: number
}

type StackItemProps = {
  project: Project
  index: number
  total: number
  scrollYProgress: MotionValue<number>
}

type AnimatedStackProps = {
  listRef: RefObject<HTMLDivElement>
  frameProjects: Project[]
}

function FeaturedLabel({ index, total }: FeaturedLabelProps) {
  return (
    <p className="font-mono text-xs uppercase tracking-[0.12em] text-brand-green">
      Featured 0{index + 1} / 0{total}
    </p>
  )
}

function StackItem({ project, index, total, scrollYProgress }: StackItemProps) {
  const scale = useTransform(
    scrollYProgress,
    [index / total, 1],
    [1, 1 - 0.015 * (total - 1 - index)],
  )

  return (
    <div>
      <motion.div
        className="origin-top lg:sticky lg:top-24"
        style={{
          scale,
          transformOrigin: 'top center',
        }}
      >
        <FeaturedLabel index={index} total={total} />
        <div className="mt-3 lg:max-h-[calc(100svh-7rem)]">
          <WorkFrame project={project} index={index} />
        </div>
      </motion.div>
      <div className="hidden lg:block lg:min-h-[100svh]" aria-hidden="true" />
    </div>
  )
}

function AnimatedStack({ listRef, frameProjects }: AnimatedStackProps) {
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ['start start', 'end end'],
  })
  const smoothed = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  })

  return (
    <div ref={listRef}>
      {frameProjects.map((project, index) => (
        <StackItem
          key={project.id}
          project={project}
          index={index}
          total={frameProjects.length}
          scrollYProgress={smoothed}
        />
      ))}
    </div>
  )
}

export function Projects() {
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

  const frameProjects = projects.filter((project) => project.variant === 'frame')
  const enableScale = isDesktop && !reduceMotion

  return (
    <DarkBand id="projects" className="scroll-mt-16 relative overflow-visible px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className="pointer-events-none absolute inset-y-0 right-0 z-0 hidden w-[18vw] lg:block">
        <ScrollThread
          viewBox="0 0 100 1000"
          d="M 92 0 C 60 120, 98 220, 70 340 S 30 560, 62 700 S 95 880, 50 1000"
          className="h-full w-full"
        />
      </div>
      <div className="relative z-10 mx-auto max-w-[1280px]">
        <div className="mb-10 max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-[0.12em] text-brand-green">
            Selected projects
          </p>
          <h2 className="mt-3 font-display text-4xl font-medium leading-[1.1] tracking-[-0.5px] text-on-dark sm:text-5xl">
            Project patches in the weave
          </h2>
          <p className="mt-4 max-w-[58ch] text-lg leading-[1.5] text-on-dark-muted">
            Each project is a patch: a piece of the weave with its own texture, thread, and story.
          </p>
        </div>

        {enableScale ? (
          <AnimatedStack listRef={listRef} frameProjects={frameProjects} />
        ) : (
          <div ref={listRef}>
            {frameProjects.map((project, index) => (
              <div key={project.id} className="mb-10">
                <FeaturedLabel index={index} total={frameProjects.length} />
                <div className="mt-3">
                  <WorkFrame project={project} index={index} />
                </div>
              </div>
            ))}
          </div>
        )}

        <MoreProjects />
      </div>
    </DarkBand>
  )
}
