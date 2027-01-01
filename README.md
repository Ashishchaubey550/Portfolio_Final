# Portfolio

My personal portfolio: three colours and my real projects as 3D screens, arranged differently in every section.

**[Live site](https://portfolio-final-amber.vercel.app)**

## Built with

React 18, Vite, Three.js, GSAP, Tailwind CSS

## Run it locally

```bash
npm install
npm run dev
```

## How it is put together

- `src/data/projects.js`: projects and contact details
- `src/scene/clock.js`: one clock that follows the scroll. Everything below is worked out from it, so it all moves together
- `src/scene/`: `models.js` builds the thin screens and phones and the studio light, `reel.js` draws the projects onto them, `scene.js` arranges them for each section, `words.js` moves the text and the blue
- `src/Pages/`: the words
- `public/phone/`: phone screenshots of each project
- `public/seq/`: frames recorded from the KARW and Mark Construction sites

With reduced motion, or without WebGL, the page shows ordinary pictures instead of 3D.
