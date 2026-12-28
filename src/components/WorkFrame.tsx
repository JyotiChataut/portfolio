'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  useCallback,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type TouchEvent as ReactTouchEvent,
} from 'react'
import type { Project } from '@/data/projects'
import { ArchitectureFlow } from './ArchitectureFlow'
import { CaseStudy } from './CaseStudy'
import { Lightbox } from './Lightbox'
import ResponsiveImage from './ResponsiveImage'

type WorkFrameProps = {
  project: Project
  index: number
  total: number
}

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green'
const pictureFill =
  '[&>picture]:flex [&>picture]:h-full [&>picture]:w-full [&>picture]:items-center [&>picture]:justify-center'

export function WorkFrame({ project, index, total }: WorkFrameProps) {
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const reduceMotion = useReducedMotion()

  const hasGallery = Boolean(project.gallery && project.gallery.length > 0)
  const gallery = hasGallery
    ? project.gallery!
    : project.image
      ? [{ src: project.image, label: `${project.title} preview` }]
      : [{ src: '', label: `${project.title} preview` }]

  const currentImage = gallery[activeImageIndex] || gallery[0]

  const nextImage = useCallback(
    () => setActiveImageIndex((prev) => (prev + 1) % gallery.length),
    [gallery.length],
  )
  const prevImage = useCallback(
    () => setActiveImageIndex((prev) => (prev - 1 + gallery.length) % gallery.length),
    [gallery.length],
  )

  function handleGalleryKeyDown(e: ReactKeyboardEvent<HTMLDivElement>) {
    if (lightboxOpen || gallery.length < 2) return
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      nextImage()
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      prevImage()
    }
  }

  function handleTouchStart(e: ReactTouchEvent<HTMLDivElement>) {
    const touch = e.changedTouches[0]
    touchStart.current = { x: touch.clientX, y: touch.clientY }
  }

  function handleTouchEnd(e: ReactTouchEvent<HTMLDivElement>) {
    const start = touchStart.current
    touchStart.current = null
    if (!start || gallery.length < 2) return
    const touch = e.changedTouches[0]
    const dx = touch.clientX - start.x
    const dy = touch.clientY - start.y
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) nextImage()
      else prevImage()
    }
  }

  const imageAlt = currentImage.label

  return (
    <>
      <motion.article
        className="overflow-hidden rounded-xl border border-hairline-dark bg-canvas-dark/80 backdrop-blur-sm"
        initial={reduceMotion ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: reduceMotion ? 0 : 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <div
              className="relative aspect-[16/9] w-full overflow-hidden rounded-lg border border-hairline-dark bg-brand-teal-deep"
              onKeyDown={handleGalleryKeyDown}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className={`group relative flex h-full w-full cursor-zoom-in items-center justify-center overflow-hidden ${pictureFill} ${focusRing} focus-visible:outline-offset-[-2px]`}
                aria-label={`Enlarge image for ${project.title}`}
              >
                <ResponsiveImage
                  key={currentImage.src}
                  src={currentImage.src}
                  alt={imageAlt}
                  sizes="(max-width: 1024px) 100vw, 740px"
                  className="h-full w-full object-contain object-center"
                />
              </button>
            </div>

            {gallery.length > 1 ? (
              <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1">
                {gallery.map((item, i) => (
                  <button
                    key={`${item.src}-${i}`}
                    type="button"
                    onClick={() => setActiveImageIndex(i)}
                    aria-label={item.label}
                    aria-pressed={activeImageIndex === i}
                    className={`relative inline-flex h-16 w-16 min-h-11 min-w-11 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-brand-teal-deep ${pictureFill} ${focusRing} motion-safe:transition-colors motion-safe:duration-200 ${
                      activeImageIndex === i
                        ? 'border-brand-green ring-1 ring-brand-green ring-offset-1 ring-offset-canvas-dark'
                        : 'border-hairline-dark hover:border-brand-green'
                    }`}
                  >
                    <ResponsiveImage
                      src={item.src}
                      alt=""
                      sizes="64px"
                      className="h-full w-full object-cover object-center"
                    />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="lg:col-span-5">
            <p className="font-mono text-xs uppercase tracking-[0.12em] text-brand-green">
              {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </p>
            <h3 className="mt-3 font-display text-3xl font-medium leading-[1.15] text-on-dark">
              {project.title}
            </h3>
            <p className="mt-4 text-base leading-[1.6] text-on-dark-muted">
              {project.description}
            </p>

            <ArchitectureFlow tiers={project.architecture} />

            <ul className="mt-5 flex flex-wrap gap-2" aria-label="Technologies used">
              {project.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-full border border-hairline-dark px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-on-dark-muted"
                >
                  {tag}
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {project.url ? (
                <a
                  href={project.url}
                  target="_blank"
                  rel="noreferrer"
                  className={`rounded-full bg-brand-green px-5 py-2.5 text-sm font-semibold leading-[1.3] text-on-primary transition-colors hover:bg-brand-green-mid ${focusRing}`}
                >
                  Live
                </a>
              ) : null}
              {project.repo ? (
                <a
                  href={project.repo}
                  target="_blank"
                  rel="noreferrer"
                  className={`rounded-full border border-hairline-dark px-5 py-2.5 text-sm font-semibold leading-[1.3] text-on-dark transition-colors hover:border-brand-green hover:text-brand-green ${focusRing}`}
                >
                  Repo
                </a>
              ) : null}
            </div>
          </div>
        </div>

        <div className="border-t border-hairline-dark px-6 py-6 sm:px-8 sm:py-8">
          <CaseStudy caseStudy={project.caseStudy} />
        </div>
      </motion.article>

      <AnimatePresence>
        {lightboxOpen ? (
          <Lightbox
            images={gallery}
            index={activeImageIndex}
            onIndexChange={setActiveImageIndex}
            onClose={() => setLightboxOpen(false)}
          />
        ) : null}
      </AnimatePresence>
    </>
  )
}
