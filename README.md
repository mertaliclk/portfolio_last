# Mert Ali Çelik · Portfolio

[Website](https://mertaliclk.com.tr) · [GitHub](https://github.com/mertaliclk) · [LinkedIn](https://www.linkedin.com/in/mertaliclk/)

A personal portfolio set on the Bosphorus. Switch between day and night, browse the project archive and technical blog, or follow King, my golden retriever, to the playground.

![Mert Ali Çelik and King overlooking the Bosphorus](public/og-image.jpg)

## Run locally

Use Node.js 20 or 22 and npm.

```sh
npm ci
npm run dev
```

Open [localhost:9002](http://localhost:9002). The optional build variables are documented in [.env.example](.env.example). Without a Web3Forms key the contact form opens a draft in the visitor’s email application. Analytics are inactive unless a measurement ID is supplied.

## Verify a release

```sh
npm run lint
npm run typecheck
npm run build
node scripts/check-export.mjs
```

Next.js exports static files to `out/`. The check walks the generated pages and validates local destinations, anchors and assets. To inspect the production build with Python installed, run `python -m http.server 9002 --bind 127.0.0.1 --directory out` and open the same local URL.

GitHub Actions deploys the export when changes reach `main`. The paths assume the existing root-level custom domain. The site needs no server process on GitHub Pages.

## Content and interactions

- [Homepage](src/app/page.tsx) assembles the sections. Edit the [intro](src/components/hero-section.tsx), [experience](src/data/experience.ts), [skills](src/data/skills.ts), [social links](src/data/social-links.ts) and [résumé](public/resume.pdf) independently.
- [Project data](src/data/projects.ts) feeds the archive and static case studies. The [featured selection](src/components/projects-section.tsx) follows the three panels in the [cover sheet](public/art/projects.webp), from top to bottom.
- [Posts](src/data/blog-posts.ts) populate the blog and article pages. Run `node scripts/generate-rss.mjs` after changing the feed content.
- [Playground](src/components/demos-section.tsx) loads experiments when opened. In [King’s Run](src/components/kings-run.tsx), tap or press Space to jump and press Escape to pause. The best score and theme stay in the browser.
- [Theme styles](src/app/globals.css) and [breakpoints](src/app/responsive.css) control the layout. The clickable area over King is positioned relative to the scene in both themes.

## Living drawings

The hero and the project cards are the original illustrations, animated by a small WebGL shader. [living-picture.ts](src/lib/living-picture.ts) runs it at the pixel size of the drawing and only ever moves whole pixels, so the art stays as sharp as the file. [hero-paint.ts](src/lib/hero-paint.ts) and [card-paint.ts](src/lib/card-paint.ts) describe the motion. `public/art/hero-map.webp` stores the layers of the hero, and the `parts` files hold what moves plus the scenery behind it; redraw them together with the illustration.

[King’s Run](src/lib/kings-run-3d.ts) is a three.js scene. King and the bones were generated with [Tripo](https://www.tripo3d.ai/) and live in `public/models`; the skyline is cut from the hero drawing. After changing speeds or distances, run `node scripts/check-jump.mjs` (Node 22.18 or newer) to confirm that every bone can still be caught.

Visitors without WebGL 2 or with data saving on see the still drawings, and reduced motion shows a single frame.

## License

The project retains its original MIT license notice.
