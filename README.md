# Portfolio

My personal portfolio: three colours and one 3D object that opens up, turns into a screen and plays my projects as you scroll.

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
- `src/scene/`: the 3D. `models.js` builds the object, `reel.js` draws the project screens, `scene.js` sets its pose for each section
- `src/Pages/`: the words
- `public/phone/`: phone screenshots of each project
- `public/seq/`: frames recorded from the KARW and Mark Construction sites

With reduced motion, or without WebGL, the page shows ordinary pictures instead of 3D.
