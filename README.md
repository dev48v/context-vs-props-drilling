# ⚛️ Context vs Prop Drilling — the Re-render Blast Radius

> **Two identical component trees, side by side.** The left threads a value through *every* level as a prop; the right provides it once with React Context and reads it only at the leaf. Change the value and watch prop drilling re-render the **whole path** while Context re-renders **only the consumer**.

<p align="center">
  <a href="https://context-vs-props-drilling.vercel.app/"><b>▶ Live demo</b></a> &nbsp;·&nbsp;
  <a href="#what-it-shows">What it shows</a> &nbsp;·&nbsp;
  <a href="#run-it-locally">Run locally</a>
</p>

<p align="center">
  <img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-f59e0b" />
  <img alt="React 19" src="https://img.shields.io/badge/React-19-61dafb" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-6-646cff" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178c6" />
</p>

---

## Why

"Prop drilling" and "use Context instead" get repeated everywhere, but the actual *cost* — which components re-render — stays abstract. This puts the two approaches next to each other with live render counters so the difference is impossible to miss.

## What it shows

Both trees are 4 levels deep and `React.memo`'d. Click **change value**:

- **Prop drilling (left):** every component on the path *receives* the new prop, so **all four re-render** — and each intermediate is cluttered with a `value` it does nothing with except pass down.
- **React Context (right):** the intermediates take **no** `value` prop, so they're skipped entirely (memoized, props unchanged). **Only the consumer leaf re-renders.** Context removes both the boilerplate *and* the wasted renders on the path.

The summary bar tallies it every click: `prop drilling: 4` vs `Context: 1`.

## The catch (it's not free)

Context isn't a magic "no re-renders" button. **Every consumer of a context re-renders whenever the provider's value changes** — there's no built-in selective subscription. So a single big, frequently-changing context can cause its own over-rendering. The fixes:

- **Split contexts** by update frequency (a rarely-changing `AuthContext` separate from a chatty `MousePositionContext`).
- **Memoize the provider value** (`useMemo`) so it doesn't change identity on every parent render.
- Reach for a **selector-based** store (Zustand, Redux, `use-context-selector`) when components need to subscribe to *part* of the value.

## How it works

Both trees use `React.memo` on every level. The drilling tree passes `value` down (so memo always sees a changed prop); the context tree's intermediates receive no props (so memo skips them) while the leaf calls `useContext` (so React re-renders it directly on a context change). Render counts flow through a tiny external store read with `useSyncExternalStore`, so the summary never re-renders the trees it's measuring.

## Run it locally

```bash
npm install
npm run dev
npm run build
```

## Contributing

Ideas: add a "memoized provider value" toggle, a multi-consumer view, or a `use-context-selector` column. PRs welcome.

**If this settled the prop-drilling-vs-context debate for you, a ⭐ helps others find it.**

## License

MIT © [dev48v](https://github.com/dev48v)
