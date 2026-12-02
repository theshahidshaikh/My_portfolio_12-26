# Shahid Shaikh — Portfolio

Interactive portfolio with a glass landing scene, heart reveal, shared glass background, project case studies, and scroll-driven animation.

## Local preview

Requires Python 3. From the project directory:

```sh
python -m http.server 4174 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:4174 in a browser. The static site lives in `dist/`; serve that directory as the publishing root.

## Source

- `dist/index.html`: page content
- `dist/portfolio.js`: navigation, projects, and scroll coordination
- `dist/hero-scene.js`: WebGL landing scene and heart reveal
- `dist/chapter-glass.js` and `dist/chapter-glass.css`: shared glass background
- `dist/hero-type.css`: landing typography, controls, and fixed header

Temporary browser profiles, preview captures, and installed dependencies are excluded from Git.
