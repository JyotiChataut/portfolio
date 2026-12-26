export function LightLoomFallback() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 h-[100lvh] overflow-hidden"
      style={{ background: '#001E2B' }}
      aria-hidden="true"
    >
      <div
        className="absolute -left-[15%] top-[8%] h-[70lvh] w-[70vw] rounded-full blur-[100px]"
        style={{ background: 'radial-gradient(circle, rgba(23,90,80,0.45) 0%, transparent 70%)' }}
      />
      <div
        className="absolute -right-[10%] bottom-[5%] h-[60lvh] w-[60vw] rounded-full blur-[120px]"
        style={{ background: 'radial-gradient(circle, rgba(0,237,100,0.06) 0%, transparent 70%)' }}
      />
    </div>
  )
}
