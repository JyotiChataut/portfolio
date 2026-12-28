type ArchitectureFlowProps = {
  tiers?: string[][]
}

export function ArchitectureFlow({ tiers }: ArchitectureFlowProps) {
  if (!tiers || tiers.length === 0) return null

  return (
    <ol aria-label="System architecture" className="mt-5 space-y-2">
      {tiers.map((tier, index) => (
        <li key={tier.join('|')}>
          <div className="flex flex-col gap-2 sm:flex-row">
            {tier.map((node) => (
              <div
                key={node}
                className="flex-1 rounded-md border border-hairline-dark bg-canvas-dark/70 px-3 py-2 text-center text-xs font-medium text-on-dark"
              >
                {node}
              </div>
            ))}
          </div>
          {index < tiers.length - 1 ? (
            <div className="mx-auto my-2 h-4 w-px bg-hairline-dark" aria-hidden="true" />
          ) : null}
        </li>
      ))}
    </ol>
  )
}
