# I Made Bimantoro Mastra Portfolio

A dark, modern data science portfolio built with Next.js 15, React 19, React Three Fiber and Tailwind CSS 4.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. For production use `npm run build` then `npm start`.

## Make it yours

All content lives in one file: `data/site.ts`.

1. Set your real email and fill in `links.github`, `links.linkedin` and `links.cv`.
2. For each project, add `links.github`, `links.demo` or `links.slides`. Empty links are hidden automatically.
3. Add, remove or reorder projects. Set `featured: true` for a wide card.
4. Each category has a colour. Hovering a category chip in the hero tints the background lines with that colour.

## Fonts

Self hosted through Fontsource, nothing is fetched from Google at runtime:
Barlow Condensed for headings, Inter for body text, JetBrains Mono for tags and numbers.

## Interactions

- Background lines react to the cursor, drift on their own when idle, and respond to scroll position and speed.
- In the Selected work section, the Space view lets you drag the project cards around in 3D. A click without moving opens the project. Grid view is the classic layout and is the default on phones.

## Deploy

Push to GitHub and import the repo in Vercel. No environment variables are needed.

## Structure

- `components/SmokeBackground.tsx` the interactive smoke line background (Three.js fragment shader that reacts to the pointer)
- `components/Projects.tsx` filterable grid with a detail dialog
- `app/globals.css` colour tokens and the cursor spotlight effect
