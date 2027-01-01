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
- `src/scene/clock.js`: one clock that follows the scroll. Everything below is worked out from it, so it all moves together
- `src/scene/`: `models.js` loads the 3D object and sets its materials, `reel.js` draws the project screens, `scene.js` sets its pose for each section, `words.js` moves the text and the blue
- `src/Pages/`: the words
- `public/hardware/`: the 3D models, their baked shadows and the sample website on the screen
- `tools/hardware/`: how those were made. `shop.py` takes the product photos and `hw.py` models the hardware (Python with `bpy`, which is Blender), `art.js` draws the screens and the circuit board (Playwright, and the Caveat font in `tools/hardware/caveat/`). The models are then compressed with `gltf-transform meshopt`
- `public/phone/`: phone screenshots of each project
- `public/seq/`: frames recorded from the KARW and Mark Construction sites

With reduced motion, or without WebGL, the page shows ordinary pictures instead of 3D.
