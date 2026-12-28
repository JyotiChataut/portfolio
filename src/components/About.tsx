import { SectionReveal } from './SectionReveal'

export function About() {
  return (
    <section id="about" className="scroll-mt-16 px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <SectionReveal className="mx-auto grid max-w-[1280px] gap-10 border-t border-hairline pt-10 lg:grid-cols-12 lg:pt-14">
        <div className="lg:col-span-4">
          <p className="font-mono text-xs uppercase tracking-[0.12em] text-brand-green-dark">Who I am</p>
          <h2 className="mt-3 font-display text-4xl font-medium leading-[1.1] tracking-[-0.5px] text-ink sm:text-5xl">
            About me
          </h2>
        </div>
        <div className="max-w-[64ch] space-y-5 text-base leading-[1.55] text-slate lg:col-span-7 lg:col-start-6">
          <p>
            I am an Information Technology Engineering graduate from NCIT. I build web interfaces and the backends behind them, with close attention to readability, rhythm, and how each piece connects.
          </p>
          <p>
            My work spans commerce, inventory, travel, recipe, and content platforms, built with responsive layouts, accessible components, and performance in mind.
          </p>
          <p>
            Outside code, I run Chrochet, a handcrafted crochet store and gallery, and this portfolio. Both are built around clear structure, careful details, and interfaces that are easy to use.
          </p>
        </div>
      </SectionReveal>
    </section>
  )
}
