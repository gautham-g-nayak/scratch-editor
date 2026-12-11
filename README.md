# Scratch Editor

A visual block-based code editor inspired by MIT Scratch, built with React, TypeScript, Vite, and TailwindCSS.

**Live Demo:** https://scratch-editor-gautham.netlify.app/

## Features

- **Blocks:**
  - **Motion:** `Move [10] steps`, `Turn [15] degrees`, `Go to x: [0] y: [0]`
  - **Looks:** `Say [Hello!] for [2] seconds`, `Think [Hmm...] for [2] seconds`
  - **Controls:** `Repeat [10] times`
- **Drag & Drop:** Drag blocks into the workspace or inside `Repeat`, reorder blocks, edit inputs inline, and delete blocks.
- **Multi-Sprite Stage:** Add/remove sprites (`Cat`, `Dog`, `Ball`, `Rocket`), drag sprites on the stage, and run all scripts with **Play All**.
- **Collision Swap:** When two sprites collide on the stage, their animations swap immediately.

## Getting Started

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev` — Start development server
- `npm run build` — Build for production (`tsc -b && vite build`)
- `npm run lint` — Run Oxlint
