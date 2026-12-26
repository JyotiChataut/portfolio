'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import type { Project } from '@/data/projects'

type CaseStudyProps = {
  id: string
  open: boolean
  caseStudy: Project['caseStudy']
}

export function CaseStudy({ id, open, caseStudy }: CaseStudyProps) {
  const reduceMotion = useReducedMotion()

  return (
    <AnimatePresence initial={false}>
      {open ? (
        <motion.div
          key="case-study"
          id={id}
          className="mt-6 overflow-hidden border-t border-hairline-dark pt-6"
          initial={reduceMotion ? false : { height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={reduceMotion ? undefined : { height: 0, opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.45, ease: [0.16, 1, 0.3, 1] }}
        >
          <dl className="grid gap-5 text-sm leading-[1.55] text-on-dark-muted lg:grid-cols-3">
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[1px] text-on-dark">Problem</dt>
              <dd className="mt-2">{caseStudy.problem}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[1px] text-on-dark">Approach</dt>
              <dd className="mt-2">{caseStudy.approach}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[1px] text-on-dark">Outcome</dt>
              <dd className="mt-2">{caseStudy.outcome}</dd>
            </div>
          </dl>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
