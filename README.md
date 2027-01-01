# Portfolio

My animated personal portfolio, where visitors type their business name and see a sample site for it, then play with each project in its own section.

**[Live site](https://portfolio-final-amber.vercel.app)**

## Built with

React 18, Vite, Tailwind CSS, GSAP

## Run it locally

```bash
npm install
npm run dev
```

## How it is put together

- `src/data/samples.js`: the sample businesses, words and colours in the hero
- `src/data/projects.js`: projects and contact details
- `src/Pages/work/`: one file per project section
- `public/seq/`: frames recorded from the KARW and Mark Construction sites, played on scroll by `FrameScroll`
