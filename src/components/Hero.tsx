'use client'

import { useReducedMotion } from 'framer-motion'
import dynamic from 'next/dynamic'

const HeroThreads = dynamic(() => import('./HeroThreads').then((module) => module.HeroThreads), {
  ssr: false,
  loading: () => <div className="h-full w-full" />,
})

export function Hero() {
  const shouldReduceMotion = useReducedMotion() ?? false

  return (
    <section
      id="hero"
      className="relative overflow-hidden bg-brand-teal-deep px-4 pb-8 pt-16 sm:px-6 lg:px-8"
      aria-label="Jyoti Chataut portfolio hero"
    >
      <div className="relative mx-auto flex min-h-[calc(100dvh-6rem)] max-w-[1280px] items-center justify-center overflow-hidden">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <HeroThreads reduceMotion={shouldReduceMotion} />
        </div>
        <div
          className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_at_top,rgba(0,237,100,0.08),transparent_60%)]"
          aria-hidden="true"
        />

        <div className="relative z-10 flex min-h-[52dvh] w-full max-w-2xl flex-col justify-center border border-hairline-dark bg-brand-teal-mid p-8 sm:p-10 lg:min-h-[440px] lg:p-14">
          <p className="text-[11px] font-semibold uppercase tracking-[1px] text-brand-green">
            Frontend &amp; design
          </p>
          <h1 className="mt-4 max-w-[10ch] text-5xl font-medium leading-[1.05] tracking-[-1.5px] text-on-dark sm:text-6xl lg:max-w-[13ch] lg:text-7xl">
            Jyoti Chataut
          </h1>
          <p className="mt-6 max-w-[32ch] text-lg leading-[1.5] text-on-dark-muted">
            I weave code the way I crochet: stitch by stitch, with care for how each thread connects.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#work"
              className="rounded-full bg-brand-green px-6 py-2.5 text-sm font-semibold leading-[1.3] text-on-primary transition-colors hover:bg-brand-green-mid focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
            >
              View work
            </a>
            <a
              href="#contact"
              className="rounded-full border border-hairline-dark px-6 py-2.5 text-sm font-semibold leading-[1.3] text-on-dark transition-colors hover:border-brand-green hover:text-brand-green focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
            >
              Start a thread
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
