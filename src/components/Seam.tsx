type SeamProps = {
  from: 'dark' | 'light'
}

export function Seam({ from }: SeamProps) {
  const background =
    from === 'dark'
      ? 'linear-gradient(to bottom, #001E2B, #FFFFFF)'
      : 'linear-gradient(to bottom, #FFFFFF, #001E2B)'

  return (
    <div
      aria-hidden="true"
      className="h-[140px] w-full"
      style={{ background }}
    />
  )
}
