'use client'

import { motion, useReducedMotion } from 'framer-motion'
import Image from 'next/image'
import { useCallback, useEffect, useRef, useState, type TouchEvent as ReactTouchEvent } from 'react'
import { createPortal } from 'react-dom'

export type LightboxImage = {
  src: string
  label: string
}

type LightboxProps = {
  images: LightboxImage[]
  index: number
  onIndexChange: (i: number) => void
  onClose: () => void
}

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green'

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function Lightbox({ images, index, onIndexChange, onClose }: LightboxProps) {
  const reduceMotion = useReducedMotion()
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const [imageStatus, setImageStatus] = useState<'loading' | 'loaded' | 'error'>('loading')

  const count = images.length
  const safeIndex = count > 0 ? ((index % count) + count) % count : 0
  const currentImage = images[safeIndex]

  const nextImage = useCallback(() => {
    if (count < 2) return
    onIndexChange((safeIndex + 1) % count)
  }, [count, onIndexChange, safeIndex])

  const prevImage = useCallback(() => {
    if (count < 2) return
    onIndexChange((safeIndex - 1 + count) % count)
  }, [count, onIndexChange, safeIndex])

  useEffect(() => {
    setImageStatus('loading')
  }, [currentImage?.src])

  useEffect(() => {
    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const mainEl = document.querySelector('main')
    if (mainEl) {
      mainEl.setAttribute('inert', '')
    }

    closeButtonRef.current?.focus()

    return () => {
      document.body.style.overflow = previousOverflow
      if (mainEl) {
        mainEl.removeAttribute('inert')
      }
      previousFocusRef.current?.focus()
    }
  }, [])

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
        return
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        nextImage()
        return
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        prevImage()
        return
      }
      if (e.key === 'Tab') {
        const dialog = dialogRef.current
        if (!dialog) return
        const focusables = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
        if (focusables.length === 0) {
          e.preventDefault()
          return
        }
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        const active = document.activeElement

        if (e.shiftKey) {
          if (active === first || !dialog.contains(active)) {
            e.preventDefault()
            last.focus()
          }
        } else {
          if (active === last || !dialog.contains(active)) {
            e.preventDefault()
            first.focus()
          }
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [nextImage, onClose, prevImage])

  function handleTouchStart(e: ReactTouchEvent<HTMLDivElement>) {
    const touch = e.changedTouches[0]
    touchStart.current = { x: touch.clientX, y: touch.clientY }
  }

  function handleTouchEnd(e: ReactTouchEvent<HTMLDivElement>) {
    const start = touchStart.current
    touchStart.current = null
    if (!start || count < 2) return
    const touch = e.changedTouches[0]
    const dx = touch.clientX - start.x
    const dy = touch.clientY - start.y
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) nextImage()
      else prevImage()
    }
  }

  if (typeof document === 'undefined' || !currentImage) return null

  return createPortal(
    <motion.div
      ref={dialogRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.2 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/90 p-4 backdrop-blur-sm sm:p-6 lg:p-10"
      role="dialog"
      aria-modal="true"
      aria-label={currentImage.label}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[92vh] w-full max-w-[96vw] overflow-hidden rounded-lg border border-hairline-dark bg-canvas-dark p-2 shadow-elev-4"
      >
        <div className="flex items-center justify-between gap-4 border-b border-hairline-dark px-4 py-2 text-on-dark">
          <p className="truncate text-sm font-medium text-on-dark">
            <span className="text-brand-green">{currentImage.label}</span>
            {count > 1 ? (
              <span className="ml-2 text-on-dark-muted">
                ({safeIndex + 1}/{count})
              </span>
            ) : null}
          </p>
          <div className="flex shrink-0 items-center gap-2">
            {count > 1 ? (
              <div className="mr-2 hidden items-center gap-1 text-xs text-on-dark-muted sm:flex">
                <span>Use ← → keys</span>
              </div>
            ) : null}
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              className={`rounded-full border border-hairline-dark px-3 py-1 text-xs font-semibold text-on-dark transition-colors hover:border-brand-green hover:text-brand-green ${focusRing}`}
            >
              Esc / Close
            </button>
          </div>
        </div>

        <div
          className="relative mt-2 flex max-h-[82vh] min-h-[240px] items-center justify-center overflow-auto"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <Image
            key={currentImage.src}
            src={currentImage.src}
            alt={currentImage.label}
            width={1600}
            height={1000}
            unoptimized
            priority
            className="max-h-[82vh] h-auto w-auto max-w-full rounded-md object-contain object-center"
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

          {count > 1 ? (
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
    </motion.div>,
    document.body,
  )
}
