# Portfolio

My personal portfolio: three colours and one 3D ribbon that takes a new shape in every section, and unrolls into a screen that plays my projects.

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
- `src/scene/`: `ribbon.js` bends the ribbon into its shapes, `models.js` holds the screens, the phone and the studio light, `reel.js` draws the project screens, `scene.js` sets its pose for each section, `words.js` moves the text and the blue
- `src/Pages/`: the words
- `public/phone/`: phone screenshots of each project
- `public/seq/`: frames recorded from the KARW and Mark Construction sites

With reduced motion, or without WebGL, the page shows ordinary pictures instead of 3D.
