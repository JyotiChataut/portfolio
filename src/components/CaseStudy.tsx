import type { Project } from '@/data/projects'

type CaseStudyProps = {
  caseStudy: Project['caseStudy']
}

export function CaseStudy({ caseStudy }: CaseStudyProps) {
  return (
    <dl className="grid gap-5 text-sm leading-[1.55] text-on-dark-muted lg:grid-cols-3">
      <div>
        <dt className="font-mono text-xs uppercase tracking-[0.12em] text-brand-green">Problem</dt>
        <dd className="mt-2">{caseStudy.problem}</dd>
      </div>
      <div>
        <dt className="font-mono text-xs uppercase tracking-[0.12em] text-brand-green">Approach</dt>
        <dd className="mt-2">{caseStudy.approach}</dd>
      </div>
      <div>
        <dt className="font-mono text-xs uppercase tracking-[0.12em] text-brand-green">Outcome</dt>
        <dd className="mt-2">{caseStudy.outcome}</dd>
      </div>
    </dl>
  )
}
