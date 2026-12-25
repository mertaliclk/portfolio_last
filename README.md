# Mert Ali Çelik · Portfolio

[Website](https://mertaliclk.com.tr) · [GitHub](https://github.com/mertaliclk) · [LinkedIn](https://www.linkedin.com/in/mertaliclk/)

A personal portfolio that looks out over İzmir. The drawing follows the weather there right now and can move to Karşıyaka, Çeşme or İstanbul. Switch between day and night, press `Ctrl K` to search everything, try the drowsiness detector on your own camera, or follow King, my golden retriever, through my career and the playground.

![Mert Ali Çelik and King above the Kordon in Alsancak](public/art/day.webp)

## Run locally

Use Node.js 22.18 or newer and npm.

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
node scripts/check-jump.mjs
node scripts/check-weather.mjs
node scripts/check-search.mjs
node scripts/check-eyes.mjs
```

Next.js exports static files to `out/`. The check walks the generated pages and validates local destinations, anchors, share images and assets. The other checks cover the jump in the game, the weather codes, the search order and the eye detector. To inspect the production build with Python installed, run `python -m http.server 9002 --bind 127.0.0.1 --directory out` and open the same local URL.

GitHub Actions deploys the export when changes reach `main`. The paths assume the existing root-level custom domain. The site needs no server process on GitHub Pages.

## Content and interactions

- [Homepage](src/app/page.tsx) assembles the sections. Edit the [intro](src/components/hero-section.tsx), [experience](src/data/experience.ts), [skills](src/data/skills.ts), [social links](src/data/social-links.ts) and [résumé](public/resume.pdf) independently.
- [Project data](src/data/projects.ts) feeds the archive and static case studies. Each project needs a drawing of 1024 × 512 pixels at `public/covers/<slug>.webp`. It appears in the archive, on the project page and in the share image.
- [Posts](src/data/blog-posts.ts) populate the blog and article pages. Run `node scripts/generate-rss.mjs` after changing the feed content.
- [Playground](src/components/demos-section.tsx) loads experiments when opened. In [King’s Run](src/components/kings-run.tsx), tap or press Space to jump and press Escape to pause. The best score and theme stay in the browser.
- [Places](src/data/places.ts) lists the four views. [sky.ts](src/lib/sky.ts) turns the free [Open-Meteo](https://open-meteo.com/) forecast into rain, snow, clouds, fog and wind; without an answer the drawing keeps its own weather.
- [Career path](src/components/career-path.tsx) builds its stops from the experience and education data. The street is one drawing, so add a building when you add a stop.
- [Drowsiness test](src/components/drowsiness-test.tsx) runs a face model in the browser. The camera picture never leaves the device. `@mediapipe/tasks-vision` stays at 0.10.32 because newer versions report usage to Google; [copy-vision.mjs](scripts/copy-vision.mjs) stops the build if that code comes back.
- [Search](src/components/command-menu.tsx) opens with `Ctrl K` or `⌘ K`. [Sounds](src/lib/sounds.ts) are made in the browser and stay off until a visitor turns them on.
- [Share images](src/app/og/[name]/route.tsx) are drawn during the build, one for each page. The [service worker](src/app/sw.js/route.ts) lets the site be installed and opens visited pages without a connection. It only runs over HTTPS.
- [Theme styles](src/app/globals.css) and [breakpoints](src/app/responsive.css) control the layout. The clickable area over King is positioned relative to the scene in both themes.

## Living drawings

The hero and the project cards are the original illustrations, animated by a small WebGL shader. [living-picture.ts](src/lib/living-picture.ts) runs it at the pixel size of the drawing and only ever moves whole pixels, so the art stays as sharp as the file. [hero-paint.ts](src/lib/hero-paint.ts) and [card-paint.ts](src/lib/card-paint.ts) describe the motion. `public/art/hero-map.webp` stores the layers of the hero, and the `parts` files hold what moves plus the scenery behind it; redraw them together with the illustration. The other places replace only the far shore, in the `-day` and `-night` files named after them.

[King’s Run](src/lib/kings-run-3d.ts) is a three.js scene. King and the bones were generated with [Tripo](https://www.tripo3d.ai/) and live in `public/models`; the skyline is cut from the hero drawing. After changing speeds or distances, run `node scripts/check-jump.mjs` to confirm that every bone can still be caught.

Visitors without WebGL 2 or with data saving on see the still drawings, and reduced motion shows a single frame.

## License

The project retains its original MIT license notice.
