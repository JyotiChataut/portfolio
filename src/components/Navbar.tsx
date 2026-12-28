'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

const navLinks = [
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
]

const contactLink = { id: 'contact', label: 'Contact' }
const observedIds = ['hero', ...navLinks.map((link) => link.id), contactLink.id]

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green'

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function Navbar() {
  const [active, setActive] = useState('')
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const reduceMotion = useReducedMotion()
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const menuPanelRef = useRef<HTMLDivElement>(null)
  const wasMenuOpenRef = useRef(false)
  const scrolledRef = useRef(false)

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 24
      if (next !== scrolledRef.current) {
        scrolledRef.current = next
        setScrolled(next)
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const sections = observedIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null)

    if (sections.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(entry.target.id === 'hero' ? '' : entry.target.id)
          }
        }
      },
      { rootMargin: '-40% 0px -55% 0px' },
    )

    for (const section of sections) observer.observe(section)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setMenuOpen(false)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    if (!menuOpen) {
      if (wasMenuOpenRef.current) {
        wasMenuOpenRef.current = false
        menuButtonRef.current?.focus()
      }
      return
    }

    wasMenuOpenRef.current = true
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const raf = requestAnimationFrame(() => {
      menuPanelRef.current?.querySelector<HTMLAnchorElement>('a')?.focus()
    })

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        setMenuOpen(false)
        return
      }
      if (e.key === 'Tab') {
        const panel = menuPanelRef.current
        if (!panel) return
        const focusables = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
        if (focusables.length === 0) {
          e.preventDefault()
          return
        }
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        const current = document.activeElement

        if (e.shiftKey) {
          if (current === first || !panel.contains(current)) {
            e.preventDefault()
            last.focus()
          }
        } else {
          if (current === last || !panel.contains(current)) {
            e.preventDefault()
            first.focus()
          }
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      cancelAnimationFrame(raf)
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  const renderNavLink = (
    link: { id: string; label: string },
    onClick?: () => void,
    layoutId = 'nav-underline-desktop',
  ) => {
    const isActive = active === link.id
    return (
      <li key={link.id} className="relative">
        <a
          href={`#${link.id}`}
          onClick={onClick}
          aria-current={isActive ? 'location' : undefined}
          className={`block px-3 py-1.5 text-sm transition-colors ${focusRing} rounded-full ${
            isActive ? 'font-semibold text-on-dark' : 'font-medium text-[#e7f2ed] hover:text-on-dark'
          }`}
        >
          {link.label}
        </a>
        {isActive ? (
          <motion.span
            className="absolute bottom-0 left-3 right-3 h-0.5 rounded-full bg-brand-green"
            layoutId={layoutId}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
          />
        ) : null}
      </li>
    )
  }

  return (
    <>
      <motion.nav
        className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 lg:px-8"
        initial={reduceMotion ? false : { y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: reduceMotion ? 0 : 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <div
          className={`mx-auto flex h-14 max-w-[1280px] items-center justify-between px-4 transition-colors sm:px-5 ${
            scrolled
              ? 'rounded-full border border-hairline-dark bg-[#001E2B]/85 backdrop-blur-md'
              : 'rounded-full border border-transparent bg-transparent'
          }`}
        >
          <a
            href="#hero"
            className={`flex items-center gap-2 rounded-full font-display text-lg font-medium tracking-[-0.02em] text-on-dark ${focusRing}`}
          >
            <span className="h-3.5 w-3.5 rounded-full bg-brand-green" aria-hidden="true" />
            Jyoti Chataut
          </a>

          <div className="flex items-center gap-3">
            <ul className="hidden items-center gap-1 lg:flex">
              {navLinks.map((link) => renderNavLink(link, undefined, 'nav-underline-desktop'))}
            </ul>

            <a
              href={`#${contactLink.id}`}
              aria-current={active === contactLink.id ? 'location' : undefined}
              className={`hidden rounded-full bg-brand-green px-4 py-1.5 text-sm font-semibold text-on-primary transition-colors hover:bg-brand-green-mid lg:inline-flex ${focusRing}`}
            >
              {contactLink.label}
            </a>

            <button
              ref={menuButtonRef}
              type="button"
              className={`inline-flex min-h-11 min-w-11 flex-col items-center justify-center gap-[5px] rounded-full lg:hidden ${focusRing}`}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen((v) => !v)}
            >
              <span
                className={`block h-0.5 w-5 bg-on-dark motion-safe:transition-transform motion-safe:duration-300 ${
                  menuOpen ? 'translate-y-[7px] rotate-45' : ''
                }`}
              />
              <span
                className={`block h-0.5 w-5 bg-on-dark motion-safe:transition-opacity motion-safe:duration-300 ${
                  menuOpen ? 'opacity-0' : ''
                }`}
              />
              <span
                className={`block h-0.5 w-5 bg-on-dark motion-safe:transition-transform motion-safe:duration-300 ${
                  menuOpen ? '-translate-y-[7px] -rotate-45' : ''
                }`}
              />
            </button>
          </div>
        </div>
      </motion.nav>

      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            key="mobile-menu"
            ref={menuPanelRef}
            id="mobile-menu"
            className="fixed inset-x-3 top-20 z-40 rounded-2xl border border-hairline-dark bg-[#001E2B]/90 p-3 backdrop-blur-md lg:hidden"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
          >
            <ul className="space-y-1">
              {navLinks.map((link) =>
                renderNavLink(link, () => setMenuOpen(false), 'nav-underline-mobile'),
              )}
            </ul>
            <a
              href={`#${contactLink.id}`}
              onClick={() => setMenuOpen(false)}
              aria-current={active === contactLink.id ? 'location' : undefined}
              className={`mt-3 flex w-full items-center justify-center rounded-full bg-brand-green px-4 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-brand-green-mid ${focusRing}`}
            >
              {contactLink.label}
            </a>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  )
}
