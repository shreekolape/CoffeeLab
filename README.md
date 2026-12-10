# KOVA Coffee Lab

A frontend-only concept website for a fictional specialty café in Koregaon Park, Pune, built as a portfolio demo for café owners. The `/owners` page is the sales page.

**Concept, design & build:** [Shree Kolape](https://shreeportfolio-one.vercel.app)

There is no backend. All content lives in typed files under `src/data/`, so real services (ordering, bookings, a CMS) can be plugged in later without a redesign.

## Stack

- Vite + React 18 + TypeScript
- Tailwind CSS (design tokens as CSS variables in `src/styles/index.css`, mapped in `tailwind.config.js`)
- React Router (pages are code-split and preloaded while the transition curtain covers the screen)
- GSAP 3 + ScrollTrigger, Lenis smooth scroll (driven by the GSAP ticker)
- Three.js via @react-three/fiber and @react-three/drei for the hero

## Run it

Requires Node 18 or newer.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build into dist/
npm run preview    # serve the production build on http://localhost:4173
npm run typecheck  # TypeScript only
```

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. In Vercel, choose **Add New → Project** and import the repository. Vercel detects Vite automatically (build command `npm run build`, output directory `dist`).
3. Deploy.

Or from the terminal: `npx vercel` (preview) and `npx vercel --prod` (production).

`vercel.json` rewrites every route to `index.html`, so direct links such as `/owners` or `/menu` work, and it caches the hashed files in `/assets` for a year.

### Social previews

Open Graph and Twitter tags need absolute image URLs. The build fills them in automatically:

- On Vercel it uses the project's production domain (`VERCEL_PROJECT_PRODUCTION_URL`).
- Anywhere else, set `VITE_SITE_URL`, for example `VITE_SITE_URL=https://kova.example npm run build`.
- With neither set (local builds), the URLs stay relative.

The preview image is `public/og-image.png` (1200 × 630).

## Project structure

```
src/
  components/   Nav, Footer, Cursor, Preloader, PageTransition, Marquee, CircularBadge,
                MagneticButton, RevealText, PageHero, Price, DemoBadge, CatchTheBeans
  sections/     Home sections (Hero, MarqueeTicker, Descent, SignatureDrinks, Stats, Space, FinalCTA)
                menu/ (tray), visit/ (hours, map, booking form), owners/ (mockups and sales sections)
  three/        HeroScene, Cup, Beans, Steam
  pages/        Home, Menu, Visit, Owners, NotFound
  data/         site.ts, menu.ts, drinks.ts, descent.ts, owners.ts   ← edit content here
  context/      AppState (preloader/transition readiness), Tray (demo order, saved to localStorage)
  hooks/        useLenis, useReducedMotion, useIsTouch, useGPUTier, useFocusTrap, useInView, usePageMeta
  lib/          gsap setup, safe storage helpers, café-time (IST) helpers
```

## Editing content

| What | File |
|---|---|
| Café name, address, hours, nav, stats, author contact details | `src/data/site.ts` |
| Menu items, categories, prices | `src/data/menu.ts` |
| Signature drinks and their layers (ml) | `src/data/drinks.ts` |
| The Descent chapters | `src/data/descent.ts` |
| Owners page: phases, features, services, steps | `src/data/owners.ts` |

## Behaviour notes

- **Preloader** runs once per browser session (`sessionStorage`), and never with reduced motion.
- **3D hero** loads on the visitor's first interaction (pointer, scroll, touch or key) or after a few idle seconds, so it never delays the first paint. It renders at most 1.5× device pixel ratio, halves beans and steam on phones and weak GPUs, pauses when off-screen, and falls back to a CSS glow without WebGL or on software renderers.
  - `?no3d` forces the fallback.
  - `?force3d` allows 3D on software renderers (useful in headless browsers).
- **Reduced motion** (`prefers-reduced-motion`): no smooth scroll, no parallax or pinning, instant page swaps, and a single static 3D frame. Content is never left hidden.
- **Open now** and **today** on the Visit page use Pune time (IST), whatever the visitor's timezone.
- **Demo-only features:** the tray, the booking form and the WhatsApp ordering button send nothing. The booking form validates inline and shows a "demo — no booking was sent" confirmation.
- **404 page** includes a small canvas game, *Catch the Beans*. The best score is kept in `localStorage`.

## Quality checks run before handover

- `npm run build` passes with no TypeScript errors, and no console errors or warnings on any page.
- Lighthouse (production build, desktop): Performance 98–99, Accessibility 100, Best Practices 100, SEO 100 on every page.
- Lighthouse (mobile, simulated slow CPU): Performance 79–95 depending on the page, Accessibility 100.
- No horizontal scrolling at 360, 768, 1024, 1440 and 1920 px.

---

© 2026 KOVA Coffee Lab · a fictional café made for demo purposes.
