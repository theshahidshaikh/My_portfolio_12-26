# Shahid Shaikh — Portfolio

Interactive portfolio with a glass landing scene, heart reveal, shared glass background, project case studies, and scroll-driven animation.

## Local preview

Requires Python 3. From the project directory:

```sh
python -m http.server 4174 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:4174 for the editable source preview.

## Production build and checks

Requires Node.js 22 or later:

```sh
npm ci
npm run verify
npm run preview
```

Open http://127.0.0.1:4175 to check the production build. Vercel runs `npm run build` and publishes `site/`, not `dist/`. The build bundles and tree-shakes JavaScript, combines CSS, hashes asset filenames, and copies referenced media without deleting source files. Generated `site/` output is ignored by Git; Vercel builds it in a clean checkout.

With Python Playwright and Microsoft Edge installed, run `npm run test:performance` while the production preview is running. This checks deferred downloads, video playback, responsive Contact geometry, working contact actions, and delayed-animation recovery. `npm run verify:legacy` retains the older redesign checks, including historical content assertions.

## Media and loading

Optimized image variants and WOFF2 fonts are committed with the source, so Vercel needs no Python/image-conversion dependencies. To regenerate after changing photographs, install Pillow, fonttools and Brotli, then run `python scripts/prepare-media.py`. Original assets remain intact.

The loader reports completed preparation stages, not downloaded-byte percentages. It reveals the animated hero after its first rendered frame. A 15-second animation deadline and an independent entry-module watchdog keep the page usable on failed or slow connections. Below-the-fold gallery media loads near the viewport; videos loop while visible and pause off-screen or in a hidden tab. Reduced-motion visitors do not preload the 3D engine.

## Google Search indexing

The production build publishes `/robots.txt` and `/sitemap.xml` at stable URLs. The homepage declares `https://shahidshaikh.in/` as its canonical URL and includes ProfilePage/Person structured data. `npm run verify` checks these in the generated output.

After deploying, verify ownership of `shahidshaikh.in` in Google Search Console, submit `https://shahidshaikh.in/sitemap.xml`, and inspect `https://shahidshaikh.in/` using Test live URL and Request indexing. Domain verification requires access to the domain's DNS or the existing Search Console property. Check Page indexing, Security issues, and Manual actions for Google's actual status. These code changes do not guarantee indexing or ranking.

## Source files

- `dist/index.html`: page content
- `dist/portfolio.js`: navigation, projects, and scroll coordination
- `dist/hero-scene.js`: WebGL landing scene and heart reveal
- `dist/chapter-glass.js` and `dist/chapter-glass.css`: shared glass background
- `dist/hero-type.css`: landing typography, controls, and fixed header

Temporary browser profiles, preview captures, and installed dependencies are excluded from Git.
