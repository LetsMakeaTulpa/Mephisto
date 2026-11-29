# Mephisto

Mephisto Admin Console — a dark, high-density React/TypeScript dashboard for system administration.

## Layout

- **Left rail — Projects**: service list with status, environment, and load; selecting a project filters the log stream.
- **Center — System Logs**: live auto-scrolling log stream with severity levels and level filters.
- **Right rail — Resource Monitoring**: CPU / memory / disk / network bars with sparklines, sampled every 1.2s.
- **Right rail — Change Approval**: queue of pending changes. Selecting a change shows a unified-style diff; execution happens only after operator sign-off (APPROVE & EXECUTE). Rejected changes are recorded in the log stream.

## Stack

Vite 8 · React 19 · TypeScript · Tailwind CSS 4 (via `@tailwindcss/vite`)

## Commands

```bash
npm install
npm run dev      # dev server
npm run build    # typecheck (tsc --noEmit) + production build
npm run preview  # serve the production build
```

All data is simulated locally (mock log stream, metric random walk, generated change requests) — no backend required.
