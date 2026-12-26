'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type TouchEvent as ReactTouchEvent,
} from 'react'
import type { Project } from '@/data/projects'
import manifest from '../../public/images/optimized/manifest.json'
import ResponsiveImage from './ResponsiveImage'

type ProjectPatchProps = {
  project: Project
  index: number
}

const focusRing = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green'
const pictureFill = '[&>picture]:flex [&>picture]:h-full [&>picture]:w-full [&>picture]:items-center [&>picture]:justify-center'
const imageDimensions = manifest as Record<string, { width: number; height: number }>

function aspectRatioOf(src: string): number {
  const file = src.split('/').pop() ?? ''
  const dot = file.lastIndexOf('.')
  const basename = dot === -1 ? file : file.slice(0, dot)
  const entry = imageDimensions[basename]
  return entry ? entry.width / entry.height : 4 / 3
}

export function ProjectPatch({ project, index }: ProjectPatchProps) {
  const [open, setOpen] = useState(false)
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [imageStatus, setImageStatus] = useState<'loading' | 'loaded' | 'error'>('loading')
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const reduceMotion = useReducedMotion()
  const leftHeavy = index % 2 === 0

  const gallery = project.gallery && project.gallery.length > 0
    ? project.gallery
    : [{ src: project.image, label: project.title }]

  const currentImage = gallery[activeImageIndex] || gallery[0]
  const aspectRatio = aspectRatioOf(currentImage.src)

  const nextImage = useCallback(() => setActiveImageIndex((prev) => (prev + 1) % gallery.length), [gallery.length])
  const prevImage = useCallback(() => setActiveImageIndex((prev) => (prev - 1 + gallery.length) % gallery.length), [gallery.length])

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

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setLightboxOpen(false)
      } else if (e.key === 'ArrowRight') {
        nextImage()
      } else if (e.key === 'ArrowLeft') {
        prevImage()
      }
    }
    if (lightboxOpen) {
      window.addEventListener('keydown', handleKeyDown)
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [lightboxOpen, nextImage, prevImage])

  return (
    <>
      <motion.article
        className={`grid overflow-hidden rounded-lg border border-hairline bg-canvas shadow-elev-2 lg:grid-cols-12 ${
          leftHeavy ? '' : 'lg:[&>div:first-child]:order-2'
        }`}
        initial={reduceMotion ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: reduceMotion ? 0 : 0.6, ease: [0.16, 1, 0.3, 1] }}
        layout
      >
        <div
          className={`${leftHeavy ? 'lg:col-span-7' : 'lg:col-span-5'} flex flex-col overflow-hidden border-b border-hairline bg-surface-soft lg:border-b-0 lg:border-r`}
          onKeyDown={handleGalleryKeyDown}
        >
          <div className="flex w-full items-center justify-center p-2.5 sm:p-4">
            <div
              className="relative w-[min(100%,calc(360px*var(--aspect)))] sm:w-[min(100%,calc(460px*var(--aspect)))] lg:w-[min(100%,calc(560px*var(--aspect)))]"
              style={{ '--aspect': aspectRatio, aspectRatio: String(aspectRatio) } as CSSProperties}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className={`group block h-full w-full cursor-zoom-in overflow-hidden rounded-md ${pictureFill} ${focusRing} focus-visible:outline-offset-[-2px]`}
                aria-label={`Enlarge image for ${project.title}`}
              >
                <ResponsiveImage
                  key={currentImage.src}
                  src={currentImage.src}
                  alt={`${project.title} - ${currentImage.label}`}
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="h-full w-full object-contain object-center motion-safe:transition-opacity motion-safe:duration-500 motion-safe:group-hover:opacity-95"
                  onLoad={() => setImageStatus('loaded')}
                  onError={() => setImageStatus('error')}
                />
                {imageStatus === 'loading' ? (
                  <span
                    className="pointer-events-none absolute inset-0 flex items-center justify-center bg-surface-soft text-xs font-medium text-slate motion-safe:animate-pulse"
                    role="status"
                  >
                    Loading image…
                  </span>
                ) : null}
                {imageStatus === 'error' ? (
                  <span
                    className="pointer-events-none absolute inset-0 flex items-center justify-center bg-surface-soft px-4 text-center text-xs font-medium text-slate"
                    role="status"
                  >
                    Image unavailable
                  </span>
                ) : null}
              </button>

              {gallery.length > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      prevImage()
                    }}
                    className={`absolute left-2 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-hairline bg-canvas/80 text-ink backdrop-blur-sm motion-safe:transition-all motion-safe:duration-200 hover:border-brand-green hover:text-brand-green-dark ${focusRing}`}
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
                    className={`absolute right-2 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-hairline bg-canvas/80 text-ink backdrop-blur-sm motion-safe:transition-all motion-safe:duration-200 hover:border-brand-green hover:text-brand-green-dark ${focusRing}`}
                    aria-label="Next image"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                  <span
                    className="pointer-events-none absolute bottom-2 right-2 rounded-full border border-hairline bg-canvas/85 px-2.5 py-0.5 text-[11px] font-medium tabular-nums text-slate backdrop-blur-sm"
                    aria-live="polite"
                  >
                    {activeImageIndex + 1} / {gallery.length}
                  </span>
                </>
              ) : null}
            </div>
          </div>

          {gallery.length > 1 ? (
            <div className="border-t border-hairline bg-canvas px-3 py-2.5 sm:px-4">
              <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
                {gallery.map((item, i) => (
                  <button
                    key={`${item.src}-${i}`}
                    type="button"
                    onClick={() => setActiveImageIndex(i)}
                    aria-label={item.label}
                    aria-pressed={activeImageIndex === i}
                    className={`relative h-14 w-14 shrink-0 overflow-hidden rounded-md border bg-surface-soft ${pictureFill} ${focusRing} motion-safe:transition-all motion-safe:duration-200 sm:h-16 sm:w-16 ${
                      activeImageIndex === i
                        ? 'border-brand-green-dark ring-1 ring-brand-green-dark ring-offset-1'
                        : 'border-hairline opacity-75 hover:opacity-100'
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
            </div>
          ) : null}
        </div>

        <div className={`${leftHeavy ? 'lg:col-span-5' : 'lg:col-span-7'} flex flex-col justify-between p-6 sm:p-8 lg:p-10`}>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[1px] text-brand-green">Patch 0{index + 1}</p>
            <h3 className="mt-4 font-display text-2xl font-medium leading-[1.2] text-ink sm:text-3xl">
              {project.title}
            </h3>
            <p className="mt-5 max-w-[48ch] text-base leading-[1.55] text-slate">{project.description}</p>
          </div>
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <p className="text-sm leading-6 text-slate">{project.tags.join(' / ')}</p>
            <div className="flex flex-wrap gap-3">
              {project.url ? (
                <a
                  href={project.url}
                  target="_blank"
                  rel="noreferrer"
                  className={`rounded-full bg-brand-green px-5 py-2.5 text-sm font-semibold leading-[1.3] text-on-primary transition-colors hover:bg-brand-green-mid ${focusRing}`}
                >
                  Live site
                </a>
              ) : null}
              <a
                href={project.repo}
                target="_blank"
                rel="noreferrer"
                className={`rounded-full border border-hairline-strong px-5 py-2.5 text-sm font-semibold leading-[1.3] text-ink transition-colors hover:border-brand-green hover:text-brand-green-dark ${focusRing}`}
              >
                Repo
              </a>
              <button
                type="button"
                onClick={() => setOpen((value) => !value)}
                className={`rounded-full border border-hairline-strong px-5 py-2.5 text-sm font-semibold leading-[1.3] text-ink transition-colors hover:border-brand-green hover:text-brand-green-dark ${focusRing}`}
                aria-expanded={open}
              >
                {open ? 'Close weave' : 'Unfold case'}
              </button>
            </div>
          </div>
          <AnimatePresence initial={false}>
            {open ? (
              <motion.div
                key="case-study"
                className="mt-8 overflow-hidden border-t border-hairline pt-6"
                initial={reduceMotion ? false : { height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={reduceMotion ? undefined : { height: 0, opacity: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.45, ease: [0.16, 1, 0.3, 1] }}
              >
                <dl className="grid gap-5 text-sm leading-[1.5] text-slate sm:grid-cols-3">
                  <div>
                    <dt className="text-[11px] font-semibold uppercase tracking-[1px] text-brand-green-dark">Problem</dt>
                    <dd className="mt-2">{project.caseStudy.problem}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-semibold uppercase tracking-[1px] text-brand-green-dark">Approach</dt>
                    <dd className="mt-2">{project.caseStudy.approach}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-semibold uppercase tracking-[1px] text-brand-green-dark">Outcome</dt>
                    <dd className="mt-2">{project.caseStudy.outcome}</dd>
                  </div>
                </dl>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </motion.article>

      <AnimatePresence>
        {lightboxOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/90 p-4 backdrop-blur-sm sm:p-6 lg:p-10"
            role="dialog"
            aria-modal="true"
            aria-label={`${project.title} image gallery`}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[92vh] max-w-[96vw] overflow-hidden rounded-lg border border-hairline-dark bg-canvas-dark p-2 shadow-elev-4"
            >
              <div className="flex items-center justify-between border-b border-hairline-dark px-4 py-2 text-on-dark">
                <p className="text-sm font-medium text-on-dark">
                  {project.title}: <span className="text-brand-green">{currentImage.label}</span>
                  {gallery.length > 1 ? (
                    <span className="ml-2 text-on-dark-muted">
                      ({activeImageIndex + 1}/{gallery.length})
                    </span>
                  ) : null}
                </p>
                <div className="flex items-center gap-2">
                  {gallery.length > 1 ? (
                    <div className="mr-2 hidden items-center gap-1 text-xs text-on-dark-muted sm:flex">
                      <span>Use ← → keys</span>
                    </div>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(false)}
                    className={`rounded-full border border-hairline-dark px-3 py-1 text-xs font-semibold text-on-dark transition-colors hover:border-brand-green hover:text-brand-green ${focusRing}`}
                  >
                    Esc / Close
                  </button>
                </div>
              </div>
              <div
                className="relative mt-2 flex max-h-[82vh] items-center justify-center overflow-auto"
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
              >
                <ResponsiveImage
                  src={currentImage.src}
                  alt={`${project.title} - ${currentImage.label}`}
                  loading="eager"
                  className="max-h-[82vh] max-w-full rounded-md object-contain object-center"
                  onLoad={() => setImageStatus('loaded')}
                  onError={() => setImageStatus('error')}
                />
                {imageStatus === 'loading' ? (
                  <span
                    className="pointer-events-none absolute inset-0 flex items-center justify-center bg-canvas-dark text-xs font-medium text-on-dark-muted motion-safe:animate-pulse"
                    role="status"
                  >
                    Loading image…
                  </span>
                ) : null}
                {imageStatus === 'error' ? (
                  <span
                    className="pointer-events-none absolute inset-0 flex items-center justify-center bg-canvas-dark text-xs font-medium text-on-dark-muted"
                    role="status"
                  >
                    Image unavailable
                  </span>
                ) : null}

                {gallery.length > 1 ? (
                  <>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        prevImage()
                      }}
                      className={`absolute left-4 top-1/2 z-10 -translate-y-1/2 rounded-full border border-hairline-dark bg-canvas-dark p-3 text-on-dark transition-colors hover:border-brand-green hover:text-brand-green ${focusRing}`}
                      aria-label="Previous image"
                    >
                      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        nextImage()
                      }}
                      className={`absolute right-4 top-1/2 z-10 -translate-y-1/2 rounded-full border border-hairline-dark bg-canvas-dark p-3 text-on-dark transition-colors hover:border-brand-green hover:text-brand-green ${focusRing}`}
                      aria-label="Next image"
                    >
                      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </>
                ) : null}
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  )
}
