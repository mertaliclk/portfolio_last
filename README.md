# Mert Ali Çelik · Portfolio

[Website](https://mertaliclk.com.tr) · [GitHub](https://github.com/mertaliclk) · [LinkedIn](https://www.linkedin.com/in/mertaliclk/)

A personal portfolio set on the Bosphorus. Switch between day and night, browse the project archive and technical blog, or follow the cat to the playground.

![Mert Ali Çelik overlooking the Bosphorus](public/og-image.jpg)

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
- [Playground](src/components/demos-section.tsx) loads experiments when opened. In [Bosphorus Dash](src/components/bosphorus-dash.tsx), tap or press Space to jump and press Escape to pause. The best score and theme stay in the browser.
- [Theme styles](src/app/globals.css) and [breakpoints](src/app/responsive.css) control the layout. The [music](src/components/soundtrack.tsx) is synthesized locally on request and stops when the tab is hidden.

## License

The project retains its original MIT license notice.
