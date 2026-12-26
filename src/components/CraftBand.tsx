import ResponsiveImage from './ResponsiveImage'

const craftItems = [
  {
    src: '/images/art2.jpg',
    alt: 'Painting of a cat on a ledge facing a bright green field under a dark teal sky',
  },
  {
    src: '/images/art3.jpg',
    alt: 'Diwali rangoli with lit diyas on steps',
  },
]

export function CraftBand() {
  return (
    <div className="mt-20 border-t border-hairline-dark pt-16 lg:mt-28 lg:pt-20">
      <div className="max-w-2xl">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-brand-green">
          Beyond code
        </p>
        <h3 className="mt-3 font-display text-3xl font-medium leading-[1.15] tracking-[-0.02em] text-on-dark sm:text-4xl">
          Craft &amp; art
        </h3>
        <p className="mt-3 text-base leading-[1.6] text-on-dark-muted">
          Selected art and documentary photography.
        </p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {craftItems.map((item) => (
          <figure
            key={item.src}
            className="overflow-hidden rounded-xl border border-hairline-dark bg-canvas-dark/60"
          >
            <div className="aspect-[4/3] w-full overflow-hidden">
              <ResponsiveImage
                src={item.src}
                alt={item.alt}
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="h-full w-full object-cover object-center"
              />
            </div>
          </figure>
        ))}
      </div>
    </div>
  )
}
