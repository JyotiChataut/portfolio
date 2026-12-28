import { SectionReveal } from './SectionReveal'

const experiences = [
  {
    title: 'Web and Digital Marketing Officer',
    period: '09/2026 – Present',
    company: 'Property Nepal (Property in Nepal Pvt. Ltd.), Lalitpur, Nepal',
    points: [
      'Analyze website and social media metrics with platform analytics and Python to improve visibility and SEO.',
      'Manage the company website, online listings, and social channels (Facebook, Instagram, TikTok, YouTube).',
    ],
  },
  {
    title: 'Software Developer (Internship)',
    period: '01/2026 – 06/2026',
    company: 'Block Labs AI, Kathmandu, Nepal',
    points: [
      'Build frontend interfaces, administration panels, and backend services with JavaScript, Next.js, and Node.js.',
      'Deliver across the full cycle in a cross-functional team with hands-on application architecture and system integration.',
    ],
  },
]

const professionalSkills = [
  'Problem Solving',
  'Fluent Communication',
  'Analytical Thinking',
  'Cross-Functional Teamwork & Collaboration',
  'Independent Technical Research',
  'Agile Adaptability & Continuous Learning',
]

export function Experience() {
  return (
    <section id="experience" className="scroll-mt-16 px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <SectionReveal className="mx-auto max-w-[1280px]">
        <div className="grid gap-10 rounded-lg border border-hairline bg-canvas lg:grid-cols-12">
          <div className="py-8 sm:py-10 lg:col-span-4 lg:py-14">
            <p className="font-mono text-xs uppercase tracking-[0.12em] text-brand-green-dark">Experience</p>
            <h2 className="mt-3 font-display text-4xl font-medium leading-[1.1] tracking-[-0.5px] text-ink sm:text-5xl">
              Work and practice
            </h2>
          </div>
          <div className="p-8 sm:p-10 lg:col-span-8 lg:p-14">
            <ol className="space-y-8">
              {experiences.map((experience) => (
                <li key={experience.title} className="border-l border-hairline-strong pl-5 sm:pl-6">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
                    <h3 className="font-display text-2xl font-medium leading-[1.2] text-ink">{experience.title}</h3>
                    <p className="shrink-0 font-mono text-xs tracking-[0.08em] text-brand-green-dark">{experience.period}</p>
                  </div>
                  <p className="mt-2 text-sm italic leading-[1.5] text-slate">{experience.company}</p>
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-[1.55] text-slate marker:text-brand-green">
                    {experience.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>

            <div className="mt-10 border-t border-hairline pt-8">
              <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-brand-green-dark">
                Professional Skills
              </h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {professionalSkills.map((skill) => (
                  <li
                    key={skill}
                    className="rounded-full border border-hairline bg-surface-soft px-3.5 py-1.5 text-sm font-medium text-ink"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </SectionReveal>
    </section>
  )
}
