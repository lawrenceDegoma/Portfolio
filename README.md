# Lawrence Degoma — Portfolio

My personal site: a single page styled like a heads-up display, with an icy blue and gold palette, mono readouts, and motion that settles down when you ask it to.

## What's on the page

- **Hero:** the portrait as a target display. A reticle follows the mouse, and three callouts are drawn to the photo by leader lines, each linking into the page.
- **About:** a skills loadout wired to the projects that use each skill. Hover a skill or a project name in the bio to light up its connections.
- **Projects:** a spiral of cards you can drag or step through with the arrow keys. Each opens a detail view with a screenshot gallery, and projects without screenshots get a generated schematic instead.
- **Life:** a map of hobbies that scans on its own until you take over.
- **Contact:** pick what you're reaching out about (hiring, collaborating, or just saying hi) and the channel map suggests the best ways to reach me.

## Built with

- [Next.js](https://nextjs.org) 16 (App Router) and React 19
- TypeScript
- Tailwind CSS 4 for layout, with CSS Modules for the heavier visual pieces
- Framer Motion for section reveals, the project modal and the mobile menu
- Geist and JetBrains Mono via `next/font`
- Lucide and React Icons
- Hosted on Vercel

## Details worth a look

- **Reduced motion:** the site follows `prefers-reduced-motion`. The projects spiral falls back to a flat grid, and the reticle jumps instead of easing.
- **Layout-measured SVG:** the hero's leader lines and the About wiring are measured from the live layout and redrawn on resize, so they stay attached at any width.
- **No hydration mismatches:** the live Glendale clock renders nothing on the server and fills in on the client.
- **Keyboard and screen readers:** the gallery is a labelled carousel with arrow-key support, and decorative HUD pieces are hidden from assistive tech.

## Project structure

```
src/
  app/                  layout, page, Open Graph image, global theme tokens
  components/
    hero/               landing screen and the lock-on portrait
    about/              bio and skills loadout
    projects/           spiral, cards, modal and gallery
    life/               hobby map
    contact/            channel map
    ui/                 shared HUD pieces: brackets, status dot, arc rings
  hooks/                useMediaQuery
public/                 photos, project screenshots, resume
```

Content lives in each section's `data.ts`, separate from the components. For example, adding entries to a project's `screenshots` array in `src/components/projects/data.ts` is all it takes to give it a gallery.

## Running it

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

```bash
npm run build   # production build
npm run start   # serve the build
npm run lint
```
