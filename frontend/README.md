# Neobrutalism Starter

A reusable Vite + React (JSX) starter template styled with Tailwind CSS v4 and [neobrutalism.dev](https://neobrutalism.dev) components (Base UI + shadcn).

## What's Included

- **Vite** + **React 19 (JSX)**
- **Tailwind CSS v4** with neobrutalism design tokens (`src/index.css`)
- **Neobrutalism shadcn components** (`src/components/ui/*`) built on Base UI
- **`@/` path alias** configured in `vite.config.js`, `jsconfig.json`, and `components.json`
- **App-wide Toast notifications** (`Toaster` + `toast` wired in `src/main.jsx`)
- **ErrorBoundary** (`src/components/ErrorBoundary.jsx`) and **React Router** (`BrowserRouter`)

## Getting Started

```bash
npx degit YOUR_USERNAME/neobrutalism-starter my-app
cd my-app
npm install
npm run dev
```

## Switching the Color Palette

Swap the theme tokens in `src/index.css` using any neobrutalism palette:

```bash
npx shadcn@latest add -y -o https://neobrutalism.dev/r/styling/<palette>.json
```

## Adding More Components

Install additional neobrutalism components by slug:

```bash
npx shadcn@latest add -y -o https://neobrutalism.dev/r/<slug>.json
```

