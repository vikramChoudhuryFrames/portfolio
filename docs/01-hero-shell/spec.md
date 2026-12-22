# spec.md — Feature 01: Base Shell & Intro Transition

## Problem Statement
The portfolio needs a Next.js base shell and a deliberate opening sequence: black screen, a running Call Chip, a white and purple backdrop, then a greeting that settles into the hero title area. Later features build into that hero.

## Functional Requirements
1. On load, show a pure-black full-viewport (`100dvh`) screen with nothing else visible.
2. After `INTRO_DELAY_MS` (default `2000`), fade `StartLoader` into the exact center.
3. Run it with `status="running"` and a visible timer for `3000ms`, then set `status="done"`.
4. After the done animation, fade to a pure-white base with a soft purple radial gradient, and unmount the loader.
5. When that fade finishes, reveal `Hello , I'm Vikram` in black at the center of the hero container.
6. After the reveal, move the greeting to the top-right of the hero container, not the browser window.
7. Leave the rest of the hero container empty as `[SLOT: hero-title]`.
8. The sequence plays once per page load, with no user input.

## Component / Slot Contracts
### `StartLoader` (`src/components/ui/start-loader.tsx`)
| Prop | Value | Theme default |
|---|---|---|
| `icon` | `"terminal"` | |
| `color` | `var(--color-ink)` | `#fafafa` |
| `surfaceColor` | `var(--color-chip-surface)` | `#1c1c1e` |
| `progressColor` | `var(--color-chip-progress)` | `#309138` |
| `doneColor` | `var(--color-chip-done)` | `#22c55e` |
| `errorColor` | `var(--color-chip-error)` | `#ef4444` |
| `size` | `48` | |
| `radius` | `10` | |
| `progressOpacity` | `0.08` | |
| `expectedMs` | `3000` | |
| `washOpacity` | `0.14` | |
| `shake` | `6` | |
| `showTimer` | `true` | |
| `status` | `"running"`, then `"done"` (set by the parent) | |
| `name`, `argument` | `"bash"`, `"npm test"` (assumed) | |

`expectedMs` sets the fill speed only. It does not complete the chip.

### `Greet` (`src/components/ui/greet.tsx`)
Assumed contract; confirm against the saved file.

| Prop | Value |
|---|---|
| `text` | `"Hello , I'm Vikram"` (exact, from `src/data/intro.ts`) |
| `className` | black text via `text-greeting` |
| `onComplete` | called once, after the last character has revealed |

### Timing constants (`src/data/intro.ts`)
| Constant | Default | Reduced motion |
|---|---|---|
| `INTRO_DELAY_MS` | `2000` | `200` |
| `LOADER_FADE_MS` | `400` | `0` |
| `LOADER_RUN_MS` (also `expectedMs`) | `3000` | `600` |
| `DONE_HOLD_MS` | `900` | `300` |
| `BACKDROP_FADE_MS` | `600` | `0` |
| `REVEAL_TIMEOUT_MS` (safety limit) | `2500` | `0` |
| `SETTLE_PAUSE_MS` | `400` | `0` |
| `SETTLE_MS` | `900` | `0` |

### `[SLOT: hero-title]`
An empty region inside the hero container, below the settled greeting. No placeholder text, borders or SVGs. Filling it must not move the greeting.

## Constraints
- Next.js 16 App Router, TypeScript strict, Tailwind CSS v4. No database or auth.
- `framer-motion` is the only motion import; `lucide-react` is the only icon library.
- Do not install `motion`, `gsap`, `@gsap/react` or `@hugeicons/*`.
- All colors come from `@theme` tokens.
- No navbar, footer or extra sections.

## Edge Cases & Error Handling
- **Reduced motion:** use the shortened timings; the greeting appears already settled, with no sliding or shake.
- **JavaScript disabled:** a `<noscript>` block shows the backdrop and the settled greeting.
- **JavaScript fails to load:** a CSS-only fallback shows the backdrop and greeting after `10s`. It is cancelled on mount.
- **`onComplete` never fires:** `REVEAL_TIMEOUT_MS` advances the sequence.
- **Strict Mode or unmount:** timers and observers are cleaned up.
- **Background tab:** the sequence still finishes on return.
- **Resize, rotation or late font load:** the greeting's position is remeasured.
- **Narrow screens (320px):** the text scales or wraps without clipping or scrollbars.
- **Screen readers:** the full greeting is read once, not letter by letter.
- **CSS variable colors:** if a component parses hex strings, adapt it with `color-mix()`.

## Acceptance Criteria
- [ ] First paint is pure black.
- [ ] The chip appears centered about 2s after the page becomes interactive.
- [ ] It runs about 3s with a timer, then completes.
- [ ] The white and purple backdrop fades in and the loader leaves the DOM.
- [ ] The exact greeting reveals in black at the hero center.
- [ ] It settles at the top-right of the hero container, inside the window edges.
- [ ] `[SLOT: hero-title]` is empty.
- [ ] All `StartLoader` props match the table.
- [ ] Reduced motion reaches the final screen in about 1s after hydration.
- [ ] No hydration warnings, layout shift or scrollbars.
- [ ] No forbidden packages or `motion/react` imports.
- [ ] `npm run lint`, `npx tsc --noEmit` and `npm run build` pass.