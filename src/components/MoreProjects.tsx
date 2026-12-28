import { projects } from '@/data/projects'

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green'

export function MoreProjects() {
  const compactProjects = projects
    .map((project, index) => ({ project, index }))
    .filter(({ project }) => project.variant === 'compact')

  return (
    <div className="mt-20 border-t border-hairline-dark pt-16 lg:mt-28 lg:pt-20">
      <h3 className="font-display text-2xl font-medium leading-[1.15] tracking-[-0.02em] text-on-dark">
        More projects
      </h3>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {compactProjects.map(({ project, index }) => (
          <article
            key={project.id}
            className="flex flex-col justify-between rounded-xl border border-hairline-dark bg-canvas-dark/80 p-6 backdrop-blur-sm transition-colors hover:border-brand-green sm:p-8"
          >
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.12em] text-brand-green">
                {String(index + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
              </p>
              <h4 className="mt-3 font-display text-xl font-medium leading-[1.2] text-on-dark">
                {project.title}
              </h4>
              <p className="mt-3 text-base leading-[1.6] text-on-dark-muted">
                {project.description}
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-4">
              <ul className="flex flex-wrap gap-2" aria-label="Technologies used">
                {project.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-full border border-hairline-dark px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-on-dark-muted"
                  >
                    {tag}
                  </li>
                ))}
              </ul>

              <div>
                <a
                  href={project.repo}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex rounded-full border border-hairline-dark px-5 py-2 text-sm font-semibold leading-[1.3] text-on-dark transition-colors hover:border-brand-green hover:text-brand-green ${focusRing}`}
                >
                  Repo
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
