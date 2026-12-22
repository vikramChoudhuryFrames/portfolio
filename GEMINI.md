# GEMINI.md — Personal Portfolio
## 1. Context
Developer portfolio for 2nd-year CS internship recruiters. Static-first, no database, no auth. Built iteratively from a minimal opening screen; UI snippets go into explicit `[SLOT: <id>]` markers.
## 2. Architecture (Modular Monolith)
- `src/app/`: App Router pages, layout, global CSS (`@theme` tokens) · `src/features/`: self-contained sections (e.g. `hero/`)
- `src/components/ui/`: shared primitives and adapted snippets · `src/lib/`: utilities (`cn()`, helpers)
- `src/data/`: local TS/JSON/MDX content (no hardcoded copy in UI)
## 3. Stack & Style
Next.js 16 (App Router, latest patch) · TypeScript (`strict: true`) · Tailwind CSS v4 · Vercel. Server Components by default; `'use client'` only where needed. Functional components, explicit prop types, small isolated edits; never rewrite untouched files.
## 4. Libraries
`framer-motion` only (convert `motion/react` imports; never install `motion`) · `lucide-react` (no brand logos; use inline SVGs for those). Keep snippet-specific packages (e.g. `three`, `cobe`) isolated to their feature.
## 5. Commands
`npm run dev` · `npm run build` · `npm run lint` · `npx tsc --noEmit`
## 6. Critical Rules
- **Motion & Layout:** respect `prefers-reduced-motion`; prevent hydration mismatches; full-screen sections use `100dvh`, not `100vh`; zero CLS whether slots are empty or filled.
- **Snippets:** replace hardcoded colors/fonts with `DESIGN.md` / `@theme` tokens.
- **Avoid:** databases, auth, duplicate motion packages, placeholder SVGs/dummy text in empty slots, bloat deps, speculative sections.
## 7. Security (OWASP 2025)
- **Secrets:** never hardcode keys or expose them via `NEXT_PUBLIC_`; keep them in server-side `.env` (gitignored) with `.env.example` placeholders.
- **Supply Chain:** no new npm packages without explicit approval; prefer built-ins; verify package names (slopsquatting).
- **XSS:** avoid `dangerouslySetInnerHTML`; review pasted snippets before use.
- **If server code is added:** enforce server-side auth on protected routes/queries (never trust client state); allow-list server-fetched external URLs; validate payloads server-side (e.g. Zod); parameterize DB queries; return generic errors (no stack traces/paths/raw errors); rate-limit public endpoints; cap payload sizes.
- **Agent Safety:** never request prod DB credentials; no destructive commands (`rm -rf`, `DROP TABLE`) without explicit manual approval.