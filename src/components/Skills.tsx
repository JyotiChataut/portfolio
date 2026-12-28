import { SectionReveal } from './SectionReveal'

const skillGroups = [
  {
    group: 'Frontend & UI',
    lead: 'Client-side architecture & component systems',
    skills: ['TypeScript', 'Next.js 14 / 15', 'React 18 / 19', 'Tailwind CSS', 'Radix UI'],
    tags: ['TanStack Table', 'Design Systems', 'Semantic HTML5'],
  },
  {
    group: 'Motion & Craft',
    lead: 'Choreographed interaction & responsive layouts',
    skills: ['Framer Motion', 'CSS Grid & Flexbox', 'Modal & Lightbox UI', 'Responsive UX', 'Micro-interactions'],
    tags: ['Reel Viewers', 'Hover Polish', 'Fluid Reflow'],
  },
  {
    group: 'Backend & Data',
    lead: 'High-throughput APIs & transaction pipelines',
    skills: ['Fastify 5 & Node.js', 'PostgreSQL', 'Drizzle ORM', 'BullMQ & Redis', 'REST APIs & RBAC'],
    tags: ['Multi-tenant SaaS', 'Ledgers', 'Async Queues'],
  },
  {
    group: 'Engineering & Delivery',
    lead: 'Containerization, SEO & production standards',
    skills: ['Docker & Nginx', 'Git & Version Control', 'Static Site Export', 'SEO & JSON-LD', 'Web Performance'],
    tags: ['Next Export', 'Cache Rules', 'Healthchecks'],
  },
]

export function Skills() {
  return (
    <section id="skills" className="scroll-mt-16 px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <SectionReveal className="mx-auto max-w-[1280px]">
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-brand-green-dark">What I work with</p>
        <h2 className="mt-3 max-w-2xl font-display text-4xl font-medium leading-[1.1] tracking-[-0.5px] text-ink sm:text-5xl">
          Skills and toolchains
        </h2>
        <p className="mt-3 max-w-2xl text-base leading-[1.55] text-slate">
          Skills and toolchains used across real projects, from multi-tenant SaaS and decoupled commerce to interactive web interfaces.
        </p>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {skillGroups.map((group) => (
            <div
              key={group.group}
              className="flex flex-col justify-between rounded-lg border border-hairline bg-canvas p-6 transition-colors hover:border-hairline-strong sm:p-7"
            >
              <div>
                <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-brand-green-dark">
                  {group.group}
                </h3>
                <p className="mt-1.5 text-xs text-slate">{group.lead}</p>

                <div className="mt-6 space-y-2.5">
                  {group.skills.map((skill) => (
                    <p
                      key={skill}
                      className="font-display text-xl font-medium leading-[1.2] text-ink transition-colors sm:text-2xl"
                    >
                      {skill}
                    </p>
                  ))}
                </div>
              </div>

              <div className="mt-6 border-t border-hairline-soft pt-4">
                <div className="flex flex-wrap gap-1.5">
                  {group.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded border border-hairline bg-surface-soft px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-slate"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </SectionReveal>
    </section>
  )
}
