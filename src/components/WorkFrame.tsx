'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type TouchEvent as ReactTouchEvent,
} from 'react'
import type { Project } from '@/data/projects'
import { CaseStudy } from './CaseStudy'
import { Lightbox } from './Lightbox'
import ResponsiveImage from './ResponsiveImage'

type WorkFrameProps = {
  project: Project
  index: number
}

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green'
const pictureFill =
  '[&>picture]:flex [&>picture]:h-full [&>picture]:w-full [&>picture]:items-center [&>picture]:justify-center'

export function WorkFrame({ project, index }: WorkFrameProps) {
  const [open, setOpen] = useState(false)
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [imageStatus, setImageStatus] = useState<'loading' | 'loaded' | 'error'>('loading')
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const reduceMotion = useReducedMotion()

  const hasGallery = Boolean(project.gallery && project.gallery.length > 0)
  const gallery = hasGallery
    ? project.gallery!
    : project.image
      ? [{ src: project.image, label: `${project.title} preview` }]
      : [{ src: '', label: `${project.title} preview` }]

  const currentImage = gallery[activeImageIndex] || gallery[0]
  const frameStyle = project.frameStyle ?? 'device'
  const caseStudyId = `case-study-${project.id}`

  const nextImage = useCallback(
    () => setActiveImageIndex((prev) => (prev + 1) % gallery.length),
    [gallery.length],
  )
  const prevImage = useCallback(
    () => setActiveImageIndex((prev) => (prev - 1 + gallery.length) % gallery.length),
    [gallery.length],
  )

  useEffect(() => {
    setImageStatus('loading')
  }, [currentImage.src])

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
        <div
          className="relative w-full overflow-hidden border-b border-hairline-dark"
          style={{
            background: 'radial-gradient(ellipse at center, #0a4a3f 0%, #023430 42%, #001e2b 100%)',
          }}
          onKeyDown={handleGalleryKeyDown}
        >
          <div
            className={`relative aspect-[16/9] max-h-[60svh] w-full ${
              frameStyle === 'device' ? 'flex items-center justify-center p-4 sm:p-8 lg:p-10' : ''
            }`}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {frameStyle === 'device' ? (
              <div className="flex h-full w-full max-w-4xl flex-col overflow-hidden rounded-lg border border-hairline-dark bg-brand-teal-deep shadow-elev-4">
                <div
                  className="flex shrink-0 items-center gap-1.5 border-b border-hairline-dark bg-canvas-dark px-3 py-2"
                  aria-hidden="true"
                >
                  <span className="h-2 w-2 rounded-full bg-hairline-dark" />
                  <span className="h-2 w-2 rounded-full bg-hairline-dark" />
                  <span className="h-2 w-2 rounded-full bg-hairline-dark" />
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className={`group relative flex min-h-0 flex-1 cursor-zoom-in items-center justify-center overflow-hidden bg-brand-teal-deep ${pictureFill} ${focusRing} focus-visible:outline-offset-[-2px]`}
                  aria-label={`Enlarge image for ${project.title}`}
                >
                  <ResponsiveImage
                    key={currentImage.src}
                    src={currentImage.src}
                    alt={imageAlt}
                    sizes="(max-width: 1024px) 100vw, 896px"
                    className="h-full w-full object-contain object-center motion-safe:transition-opacity motion-safe:duration-300 motion-safe:group-hover:opacity-95"
                    onLoad={() => setImageStatus('loaded')}
                    onError={() => setImageStatus('error')}
                  />
                  {imageStatus === 'loading' ? (
                    <span
                      className="pointer-events-none absolute inset-0 flex items-center justify-center bg-brand-teal-deep text-xs font-medium text-on-dark-muted motion-safe:animate-pulse"
                      role="status"
                    >
                      Loading image…
                    </span>
                  ) : null}
                  {imageStatus === 'error' ? (
                    <span
                      className="pointer-events-none absolute inset-0 flex items-center justify-center bg-brand-teal-deep px-4 text-center text-xs font-medium text-on-dark-muted"
                      role="status"
                    >
                      Image unavailable
                    </span>
                  ) : null}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className={`group relative block h-full w-full cursor-zoom-in overflow-hidden ${pictureFill} ${focusRing} focus-visible:outline-offset-[-2px]`}
                aria-label={`Enlarge image for ${project.title}`}
              >
                <ResponsiveImage
                  key={currentImage.src}
                  src={currentImage.src}
                  alt={imageAlt}
                  sizes="100vw"
                  className="h-full w-full object-cover object-center motion-safe:transition-opacity motion-safe:duration-300 motion-safe:group-hover:opacity-95"
                  onLoad={() => setImageStatus('loaded')}
                  onError={() => setImageStatus('error')}
                />
                {imageStatus === 'loading' ? (
                  <span
                    className="pointer-events-none absolute inset-0 flex items-center justify-center bg-brand-teal-deep text-xs font-medium text-on-dark-muted motion-safe:animate-pulse"
                    role="status"
                  >
                    Loading image…
                  </span>
                ) : null}
                {imageStatus === 'error' ? (
                  <span
                    className="pointer-events-none absolute inset-0 flex items-center justify-center bg-brand-teal-deep px-4 text-center text-xs font-medium text-on-dark-muted"
                    role="status"
                  >
                    Image unavailable
                  </span>
                ) : null}
              </button>
            )}

            {gallery.length > 1 ? (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    prevImage()
                  }}
                  className={`absolute left-3 top-1/2 z-10 inline-flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-full border border-hairline-dark bg-canvas-dark/85 text-on-dark backdrop-blur-sm motion-safe:transition-colors motion-safe:duration-200 hover:border-brand-green hover:text-brand-green lg:flex lg:h-9 lg:w-9 lg:min-h-0 lg:min-w-0 ${focusRing}`}
                  aria-label="Previous image"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    nextImage()
                  }}
                  className={`absolute right-3 top-1/2 z-10 inline-flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-full border border-hairline-dark bg-canvas-dark/85 text-on-dark backdrop-blur-sm motion-safe:transition-colors motion-safe:duration-200 hover:border-brand-green hover:text-brand-green lg:flex lg:h-9 lg:w-9 lg:min-h-0 lg:min-w-0 ${focusRing}`}
                  aria-label="Next image"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </button>
                <span
                  className="pointer-events-none absolute bottom-3 right-3 rounded-full border border-hairline-dark bg-canvas-dark/85 px-2.5 py-0.5 text-xs font-medium tabular-nums text-on-dark-muted backdrop-blur-sm"
                  aria-live="polite"
                >
                  {activeImageIndex + 1} / {gallery.length}
                </span>
              </>
            ) : null}
          </div>

          {gallery.length > 1 ? (
            <div className="border-t border-hairline-dark bg-canvas-dark/90 px-4 py-2.5">
              <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
                {gallery.map((item, i) => (
                  <button
                    key={`${item.src}-${i}`}
                    type="button"
                    onClick={() => setActiveImageIndex(i)}
                    aria-label={item.label}
                    aria-pressed={activeImageIndex === i}
                    className={`relative inline-flex min-h-11 min-w-11 h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-brand-teal-deep lg:block ${pictureFill} ${focusRing} motion-safe:transition-all motion-safe:duration-200 sm:h-14 sm:w-14 ${
                      activeImageIndex === i
                        ? 'border-brand-green ring-1 ring-brand-green ring-offset-1 ring-offset-canvas-dark'
                        : 'border-hairline-dark opacity-70 hover:opacity-100'
                    }`}
                  >
                    <ResponsiveImage
                      src={item.src}
                      alt=""
                      sizes="56px"
                      className="h-full w-full object-cover object-center"
                    />
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <div className="p-6 sm:p-8">
          <p className="font-mono text-xs uppercase tracking-[0.12em] text-brand-green">
            Project 0{index + 1}
          </p>
          <h3 className="mt-3 font-display text-3xl font-medium leading-[1.15] text-on-dark">
            {project.title}
          </h3>
          <p className="mt-4 truncate text-base leading-[1.6] text-on-dark-muted">
            {project.description.split('. ')[0]}
          </p>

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
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              className={`rounded-full border border-hairline-dark px-5 py-2.5 text-sm font-semibold leading-[1.3] text-on-dark transition-colors hover:border-brand-green hover:text-brand-green ${focusRing}`}
              aria-expanded={open}
              aria-controls={caseStudyId}
            >
              {open ? 'Close' : 'Unfold case study'}
            </button>
          </div>

          <CaseStudy id={caseStudyId} open={open} caseStudy={project.caseStudy} />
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
