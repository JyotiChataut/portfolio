import Image from 'next/image'
import { SectionReveal } from './SectionReveal'

const hobbies = [
  {
    title: 'Crochet',
    description:
      'I crochet bags, granny squares, and small accessories from cotton and wool yarn. Following a pattern and adjusting tension teaches patience and shows how small details change the finished piece.',
  },
  {
    title: 'Painting',
    description:
      'Watercolour and ink let me think about colour, composition, and negative space without a screen. Many layout ideas start as thumbnail sketches on paper.',
  },
  {
    title: 'Art & design research',
    description:
      'I read about typography and design systems, and study how textile traditions shape pattern, color, and structure. I bring those ideas back into interface layouts.',
  },
]

export function Hobbies() {
  return (
    <section id="hobbies" className="px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <SectionReveal className="mx-auto max-w-[1280px]">
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-brand-green-dark">Beyond code</p>
        <h2 className="mt-3 max-w-3xl font-display text-4xl font-medium leading-[1.1] tracking-[-0.5px] text-ink sm:text-5xl">
          Making outside the browser
        </h2>
        <div className="mt-10 grid overflow-hidden rounded-lg border border-hairline bg-canvas lg:grid-cols-5">
          <div className="relative min-h-[320px] lg:col-span-2">
            <Image
              src="/images/crochet_2.jpg"
              alt="Crochet textile detail showing woven yarn texture"
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover"
            />
          </div>
          <div className="grid gap-6 p-6 sm:p-8 lg:col-span-3 lg:p-10">
            {hobbies.map((hobby) => (
              <div key={hobby.title}>
                <h3 className="font-display text-2xl font-medium leading-[1.2] text-ink">
                  {hobby.title}
                </h3>
                <p className="mt-3 text-base leading-[1.55] text-slate">{hobby.description}</p>
              </div>
            ))}
          </div>
        </div>
      </SectionReveal>
    </section>
  )
}
