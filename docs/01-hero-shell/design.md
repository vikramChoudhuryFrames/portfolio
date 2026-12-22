# design.md — Feature 01: Base Shell & Intro Transition

## Objective
Scaffold the Next.js app and deliver the intro sequence, ending with a settled greeting and an empty hero title slot.

## Tech Stack
Next.js 16 (App Router, latest patch), TypeScript (`strict: true`), Tailwind CSS v4, `framer-motion`, `lucide-react`, Vercel.

## High-Level Architecture
```
portfolio/
├── GEMINI.md
├── docs/01-hero-shell/        (spec.md, design.md)
└── src/
    ├── app/
    │   ├── layout.tsx         (metadata, font)
    │   ├── page.tsx           (renders <IntroSequence />)
    │   └── globals.css        (@theme tokens, fallback keyframes)
    ├── features/hero/
    │   ├── intro-sequence.tsx ('use client', layers and hero container)
    │   ├── use-intro-state.ts (state machine, timers)
    │   └── use-settle-offset.ts (measures center to top-right)
    ├── components/ui/
    │   ├── start-loader.tsx
    │   └── greet.tsx
    └── data/
        └── intro.ts           (copy and timings)
```
`page.tsx` stays a Server Component.

## Design Tokens & Data Model
```css
@theme {
  --color-void: #000000;
  --color-paper: #ffffff;
  --color-greeting: #0a0a0a;
  --color-ink: #fafafa;
  --color-chip-surface: #1c1c1e;
  --color-chip-progress: #309138;
  --color-chip-done: #22c55e;
  --color-chip-error: #ef4444;
  --color-glow-primary: rgb(168 85 247 / 0.28);
  --color-glow-secondary: rgb(196 181 253 / 0.35);
}
```
The purple values are a starting choice; adjust them by eye.

```ts
export const INTRO_COPY = { greeting: "Hello , I'm Vikram" } as const;

export const INTRO_TIMING = {
  full:    { delay: 2000, fade: 400, run: 3000, hold: 900, backdrop: 600,
             revealTimeout: 2500, pause: 400, settle: 900 },
  reduced: { delay: 200, fade: 0, run: 600, hold: 300, backdrop: 0,
             revealTimeout: 0, pause: 0, settle: 0 },
} as const;

type IntroState =
  | "idle-black" | "loading-visible" | "done-hold" | "transition-light"
  | "greeting-reveal" | "greeting-settle" | "settled";
```

## Core Design Decisions
- **One state value:** prevents impossible combinations.
- **Parent owns timing:** it sets `status="done"` and enforces the reveal safety limit.
- **Backdrop as a static gradient layer:** two radial gradients on white, faded by `opacity`. No animated blur filter, which is costly on phones.
- **Transform-only settle:** the greeting keeps one layout position at the center. Its offset to the top-right is measured and animated with `x` and `y`, so there is no layout shift.
- **Bounded hero container:** centered, `max-w-5xl`, about `70dvh` tall, with padding. "Top-right" means inside this box.
- **Accessible heading:** one `h1` with the full text as its label; split characters are `aria-hidden`.
- **Stable first render:** server and client both render `idle-black`; reduced motion is read after mount.

## Functional Flows
| State | Screen | Leaves when | Next |
|---|---|---|---|
| `idle-black` | Black | `delay` elapses | `loading-visible` |
| `loading-visible` | Chip running | `run` elapses | `done-hold` |
| `done-hold` | Chip done | `hold` elapses | `transition-light` |
| `transition-light` | Backdrop fades in | `backdrop` elapses | `greeting-reveal` |
| `greeting-reveal` | Greeting reveals at center | `onComplete` or `revealTimeout` | `greeting-settle` |
| `greeting-settle` | Pause, then move | `pause` + `settle` elapse | `settled` |
| `settled` | Greeting top-right, slot empty | Final state | |

With reduced motion, the state goes from `done-hold` directly to `settled`.

## Development Plan
**Task 1 — Scaffold the project**
- Run `create-next-app` (TypeScript, Tailwind, ESLint, App Router, `src/`) while keeping `GEMINI.md`, `docs/` and `components/ui/`.
- Install `framer-motion` and `lucide-react` (approved for this feature).

**Task 2 — Move and adapt components**
- Move `start-loader.tsx` and `greet.tsx` to `src/components/ui/`.
- Read both and report any mismatch with `spec.md` before changing behavior.
- Swap `@hugeicons` icons for `lucide-react`, use `framer-motion` imports and apply tokens.
- Ensure `greet.tsx` calls `onComplete` once.

**Task 3 — Tokens and data**
- Add the tokens to `globals.css` and copy and timings to `src/data/intro.ts`.

**Task 4 — Loader and backdrop**
- Build the state machine through `transition-light`.

**Task 5 — Greeting and slot**
- Add the reveal, the measured settle and `[SLOT: hero-title]`.

**Task 6 — Accessibility and fallbacks**
- Add reduced motion, screen reader labelling, `<noscript>` and the `10s` CSS fallback.

**Task 7 — Manual verification**
- Run `npm run lint`, `npx tsc --noEmit` and `npm run build`.
- Check the sequence, reduced motion, disabled JavaScript, resizing, 320px width and the console.