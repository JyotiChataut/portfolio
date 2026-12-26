'use client'

import dynamic from 'next/dynamic'

const WovenSculpture = dynamic(() => import('./hero/WovenSculpture'), {
  ssr: false,
})

export function Hero() {
  return (
    <section
      id="hero"
      className="relative flex min-h-[calc(100dvh-6rem)] items-center overflow-hidden bg-brand-teal-deep pb-12 pt-24 lg:pb-16 lg:pt-24"
      aria-label="Jyoti Chataut portfolio hero"
    >
      <div className="mx-auto grid w-full max-w-[1280px] grid-cols-1 items-center gap-8 px-6 lg:grid-cols-12 lg:px-10">
        <div className="relative z-10 lg:col-span-6">
          <p className="text-[11px] font-semibold uppercase tracking-[1px] text-brand-green">
            Frontend &amp; design
          </p>
          <h1 className="mt-4 text-5xl font-semibold leading-[1.05] tracking-tight text-white lg:text-7xl">
            Jyoti Chataut
          </h1>
          <p className="mt-6 max-w-[36ch] text-lg leading-[1.55] text-on-dark-muted">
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

        <div className="relative h-[360px] lg:col-span-6 lg:h-[540px]">
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_55%_50%,rgba(0,237,100,0.10),transparent_62%)]"
            aria-hidden="true"
          />
          <WovenSculpture />
        </div>
      </div>
    </section>
  )
}
