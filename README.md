# Jyoti Chataut — Portfolio

## Prerequisites

| Software | Version              |
| -------- | -------------------- |
| Node.js  | 18.x or 20.x         |
| npm      | 9+ (ships with Node) |

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start dev server (http://localhost:3000)
npm run dev

# 3. Optimize images into public/images/optimized/
npm run images

# 4. Build for production (static export → /out)
npm run build

# 5. Serve out/ statically
npm run start
```

The dev server supports hot reload. Open `http://localhost:3000` in a browser.

## Environment Variables

- `NEXT_PUBLIC_SITE_URL` — Canonical site URL used for metadata, Open Graph tags, `robots.txt`, and `sitemap.xml` (defaults to `https://jyotichataut.com.np`).

## Commands

| Command          | Description                                     |
| ---------------- | ----------------------------------------------- |
| `npm run dev`    | Start the Next.js development server            |
| `npm run images` | Generate responsive AVIF/WebP image sets        |
| `npm run build`  | Build the static export into `out/`             |
| `npm run start`  | Serve the static `out/` directory (`npx serve`) |
| `npm run lint`   | Run ESLint checks                               |

## Production Build

```bash
npm run build
```

Output is in `out/` — a fully static site. Deploy `out/` to any static host (Vercel, Netlify, GitHub Pages, etc.).

## Project Stack

- **Framework:** Next.js 14 (App Router, static export)
- **Styling:** Tailwind CSS v3
- **Animation:** Framer Motion 11
- **Graphics:** Three.js (Light Loom background shader)
- **Language:** TypeScript
- **Fonts:** Instrument Sans, Instrument Serif, Source Code Pro (via `next/font/google`)

## File Structure

```
src/
├── app/
│   ├── layout.tsx          # fonts, metadata, Light Loom backdrop
│   ├── page.tsx            # page assembly & section seams
│   ├── globals.css         # CSS variables, resets, hero title treatment
│   ├── robots.ts           # robots.txt generation
│   └── sitemap.ts          # sitemap.xml generation
├── components/
│   ├── lightloom/          # WebGL shader backdrop & static fallback
│   │   ├── LightLoom.tsx
│   │   ├── LightLoomCanvas.tsx
│   │   ├── LightLoomFallback.tsx
│   │   ├── scrollState.ts
│   │   └── shader.ts
│   ├── DarkBand.tsx        # dark-surface observer wrapper for Light Loom
│   ├── Seam.tsx            # gradient transitions between dark and light bands
│   ├── ScrollThread.tsx    # scroll-drawn SVG thread accent
│   ├── Navbar.tsx          # full-width sticky nav bar & mobile drawer
│   ├── Hero.tsx
│   ├── Projects.tsx        # sticky stacked project showcase
│   ├── WorkFrame.tsx       # device/photo project card & gallery carousel
│   ├── Lightbox.tsx        # accessible portal image lightbox
│   ├── CaseStudy.tsx       # animated case study disclosure panel
│   ├── CraftBand.tsx       # selected art & photography pair
│   ├── MoreProjects.tsx    # compact typographic project row
│   ├── About.tsx
│   ├── Experience.tsx
│   ├── Skills.tsx
│   ├── Hobbies.tsx
│   ├── Credentials.tsx
│   ├── Contact.tsx
│   ├── ResponsiveImage.tsx
│   └── SectionReveal.tsx
└── data/
    └── projects.ts
```
