# End to End Solutions — marketing site

Marketing site for End to End Solutions, a freelance/consulting practice. Static
Astro 7 site, EN at `/` and ES at `/es/`, live at `endtoendsolutions.dev`.

## At the start of each session

1. Read `docs/avance.md`: "Current state", "Pending" and the most recent entry. Other entries only if today's work touches them.
2. From `docs/especificacion.md`, read only the section today's work touches.
3. Check `git status` and `git log --oneline -5`.

## Running the project

| Command | Notes |
| :-- | :-- |
| `pnpm install` | Build-script allowlist lives in `pnpm-workspace.yaml` (`allowBuilds`: `esbuild`, `sharp`), not `package.json`. |
| `pnpm dev` | **Returns immediately**: Astro 7 runs a background daemon. Don't wrap it in `&`/`nohup`. Manage it with `npx astro dev status` / `logs` / `stop`. |
| `pnpm check` | `astro check`. Run before every commit. |
| `pnpm build` | Static output to `dist/`. |
| `pnpm regression` | After `pnpm build`: headless Chrome checks SEO tags, CTA colours and fold, overflow, switcher paths, form and consent. Needs `CHROME_BIN`. Pass group names (`layout`, `neura`...) to run only those. |
| `pnpm preview` | Serves `dist/` (no nginx 404 handling). |
| `docker compose -f docker-compose.prod.yml up --build` | Production image. Needs the external `edge-net` network. |

Verification loop (no unit tests, no CI, no pre-commit):
`pnpm check` → `pnpm build` → `pnpm regression` → Docker build.
No database, nothing to migrate.

## Structure

- `src/pages/` — EN pages; `src/pages/es/` — ES pages (Home, About, Neura, Work, Privacy; 404 shared).
- `src/components/` — `.astro` components; `ContactForm.tsx` is the only React island.
- `src/lib/` — `analytics.ts` (consent key), `buttons.ts` (button colours), `privacy-policy.ts` (legal copy per locale).
- `src/styles/global.css` — Tailwind 4 `@theme` tokens, fonts, gradients.
- `src/layouts/BaseLayout.astro` — document shell, SEO/OG, theme no-flash script.
- `nginx/nginx.app.conf` — static server config copied into the image.
- `scripts/regression.mjs` — browser regression script.
- `docs/` — specification and progress log.

Module-by-module detail: `docs/especificacion.md` → "Modules".

## Rules that fail loudly or silently if broken

- **GA must stay consent-gated.** `GoogleAnalytics.astro` only defines `window.__e2eLoadGA`; `CookieBanner.astro` is its sole caller. Never add a `googletagmanager` script to a layout. `CONSENT_STORAGE_KEY` lives in `src/lib/analytics.ts` only (the privacy copy also names it).
- **`PUBLIC_*` vars are build-time.** `PUBLIC_GA_MEASUREMENT_ID` and `PUBLIC_WEB3FORMS_ACCESS_KEY` are Docker build ARGs; changing them needs `--build`. `site` in `astro.config.mjs` drives canonical and `og:image` URLs.
- **Pins:** `typescript` stays `^6` (`@astrojs/check` rejects v7). Node `>=22.22.1`; Docker build stage is pinned to an exact `node:24.x` tag.
- **nginx:** `add_header` in a child `location` replaces every inherited header; use `expires` for caching. Keep `try_files $uri $uri/index.html $uri.html =404` and `error_page 404 /404.html`. `.dockerignore` must not exclude `nginx/`.
- **All buttons come from `src/lib/buttons.ts`** (`primary` = violet + white, `onGradient` = white + `brand-plum`). Never hand-roll button colours or use `bg-accent` on buttons.
- **Hero CTA stays above the fold at 320×568, 375×667 and 390×844 in both locales.** Re-measure with `getBoundingClientRect()` if the headline, sub-line or CTA row changes.
- **Gradients:** only the logo mark and `bg-brand-gradient-band` via `GradientBand.astro`.
- **Motion:** tokens in `@theme static` (`global.css`), mirrored in `src/lib/motion.ts`; only transform and opacity, no `transition-all`, no `<ClientRouter />`. Control borders use `field`, not `line`.
- **Page background is `paper`; only cards and form surfaces use `surface`.**
- No framework JS outside `ContactForm`. No `tailwind.config.js`. No Google Fonts/CDN links.
- The theme key `localStorage["e2e_theme"]` is shared by `BaseLayout.astro` and `Header.astro`; change both together.
- Scroll-driven CSS: `animation` outside `@supports`, `animation-timeline` inside; otherwise the minifier can merge them and the animation never runs.
- `define:vars` on a `<script>` implies `is:inline`: not bundled, not type-checked.

## Conventions

- Commits: Conventional Commits in English; types in use are `feat`, `fix`, `content`, `style`, `chore`, `docs`.
- Components take a `locale` prop and keep their copy in a `content` dictionary. Keep EN and ES in sync; only wording differs, never structure.
- Reuse `Container`, `Heading`, `ListRow`, `GradientBand` instead of re-styling. Widths change in `Container.astro`, not per section.
- docs/copy.md is the source of truth for all page copy; copy changes start there.
- docs/redesign-plan.md holds the redesign phases and their prompts; work one phase at a time.
- `[PLACEHOLDER: ...]` markers flag work still open (`rg -n "PLACEHOLDER" src public`); remove one only when its item is done.
- Browser tests must scroll to `#contact` before the form hydrates (`client:visible`).
- Brand assets (`og-image.png`, `favicon.ico`, logo) are replaced together.

## Confirm, don't guess

- If you need a fact, a decision or the reason behind something and it isn't in front of you, confirm it before stating it or building on it: in the code, `docs/especificacion.md`, `docs/avance.md`, the archived logs (`docs/avance-fase*.md`) or `git log`.
- In archived logs, search by keyword and read only the matching entry. They describe what was true on their date: if the fact could have changed, check the code.
- If it isn't anywhere, say so and ask.

## Saving tokens

- Search with `rg` and read by line ranges. Don't open a large file whole when one function is enough.
- For broad searches use an Explore subagent and keep only the conclusion.
- Don't re-read what you already read this session unless it changed.
- Trim command output with `head`, `tail`, `grep`, `--stat` or `-q`.
- Don't repeat what's already in the docs in your answers; point to them.
- Never open `pnpm-lock.yaml`, `node_modules/`, `dist/` or `.env*`.

## When to switch sessions and when to archive

Tell me yourself, unprompted, at the end of the message that closes a step or part:

- **Switch sessions:** when the step has its commit and the docs are up to date, and the chat is already long, was compacted, or the next step is a different topic. Give me the exact sentence to start the new session. Never recommend it mid-step; if the chat grows long there, first record progress and what's left in `docs/avance.md`.
- **Archive:** when I approve closing a phase, or if `docs/avance.md` goes over about 40 KB. Propose it and, with my OK, move the closed entries unabridged to `docs/avance-fase-N.md`, link it at the top of `docs/avance.md`, and leave there the current state and the pending items still open.
- If neither applies, don't mention it.

## At the end of each step

- Update `docs/avance.md`: "Current state", the single "Pending" list (add new, remove resolved) and a dated entry with step, what was done, files touched, decisions and next step.
- If how the system works changed or a decision was made, update the matching section of `docs/especificacion.md` and add the decision with date and reason.
- If I corrected the same thing twice, or you learned something a new session must know, add it here in one line.
- Commit. Ask me before any push.

## Size of this file

- Keep CLAUDE.md under about 120 lines.
- No history, finished tasks or dated decisions here: those go in `docs/avance.md` or `docs/especificacion.md`.
- If it grows, propose moving detail to `docs/` and leave a one-line pointer here.
