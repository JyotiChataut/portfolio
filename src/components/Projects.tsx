import { projects } from '@/data/projects'
import { DarkBand } from './DarkBand'
import { MoreProjects } from './MoreProjects'
import { WorkFrame } from './WorkFrame'

export function Projects() {
  const frameProjects = projects
    .map((project, index) => ({ project, index }))
    .filter(({ project }) => project.variant === 'frame')

  return (
    <DarkBand
      id="projects"
      className="scroll-mt-16 relative bg-[#001E2B]/90 px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
    >
      <div className="relative z-10 mx-auto max-w-[1280px]">
        <div className="mb-10 max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-[0.12em] text-brand-green">
            Selected projects
          </p>
          <h2 className="mt-3 font-display text-4xl font-medium leading-[1.1] tracking-[-0.5px] text-on-dark sm:text-5xl">
            Projects I designed and shipped
          </h2>
          <p className="mt-4 max-w-[58ch] text-lg leading-[1.5] text-on-dark-muted">
            Commerce, inventory, and content platforms built end to end, with the interface, stack, and system shape included.
          </p>
        </div>

        <div className="flex flex-col gap-24">
          {frameProjects.map(({ project, index }) => (
            <WorkFrame
              key={project.id}
              project={project}
              index={index}
              total={projects.length}
            />
          ))}
        </div>

        <MoreProjects />
      </div>
    </DarkBand>
  )
}
