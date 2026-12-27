# End to End Solutions — specification

How the site works today, taken from the code. Pending work lives in
`docs/avance.md`, not here.

## Purpose

Marketing site for **End to End Solutions**, a freelance/consulting practice
positioned as *a senior technical partner who can embed as a developer, lead
architecture decisions, or scale into a small team when the project needs it.*
Its job is to explain the services and get visitors to start a conversation
through the contact form.

Live in production at `https://endtoendsolutions.dev` (also `www.`), served
through the shared edge-proxy.

## Users and roles

- **Visitors** (EN or ES), anonymous. No accounts, no login, no admin area.
- **Owner** edits copy in the source and redeploys. No CMS.

## Architecture

```
pnpm build (astro build)  ──>  dist/             static, no runtime
   index.html, about/…, neura/…, work/…, privacy-policy/…, es/…, 404.html
   _astro/*.css + *.js                           hashed, long cache
        │
        ▼
   Docker stage "build": node:24.24.0-alpine3.25, pnpm 12.4.2, pnpm install --frozen-lockfile, pnpm build
   Docker stage "app":   nginx:1.31.11-alpine3.24 + nginx/nginx.app.conf, EXPOSE 80, wget healthcheck
        │  service `web`, network alias `e2e-web` on external network `edge-net`
        ▼
   ../edge-proxy (separate repo): TLS, certificates, domain routing
        endtoendsolutions.dev, www.… → e2e-web:80  (nginx/conf.d/endtoendsolutions.conf)
```

- **No database, no API, no server-side code.** Nothing to migrate.
- 13 built pages: Home, About, Neura, Work, the Neura case and Privacy Policy in EN
  and ES, plus a shared 404.
- `astro.config.mjs`: `site: "https://endtoendsolutions.dev"`, `output: "static"`,
  `trailingSlash: "always"`, i18n `defaultLocale: "en"`, `locales: ["en","es"]`,
  `prefixDefaultLocale: false`, React integration, Tailwind via Vite plugin.
- Base images are pinned to exact tags in the `Dockerfile`, and pnpm to 12.4.2.
  Security patches no longer arrive on a rebuild: raise the tags by hand, then
  build the image and check routes, 404 and headers.

### Build-time configuration

- Astro inlines `PUBLIC_*` variables into the bundle during `pnpm build`; they
  are not read at runtime.
- `PUBLIC_GA_MEASUREMENT_ID` and `PUBLIC_WEB3FORMS_ACCESS_KEY` are Docker
  **build ARGs** (`docker-compose.prod.yml` → `build.args`, defaulting to
  empty). Changing them requires `--build`.
- `.env.example` documents both; `.env` is gitignored.
- `site` in `astro.config.mjs` drives canonical URLs and absolute `og:image`
  URLs. Change it when deploying to another domain, or social cards point at
  the wrong host.

### Content Security Policy

- `src/lib/csp.mjs` runs at the end of `astro build` and writes a `<meta>` policy
  right after the charset of every page, with the hash of each inline script. It
  lives in `src/` because the Docker build does not copy `scripts/`.
- External hosts allowed: Web3Forms and Google Analytics. A new external service
  must be added there. Inline styles are allowed; inline scripts only by hash.
- `pnpm dev` has no policy: a block only shows in the built site. The `csp` group of
  `pnpm regression` visits every page, accepts cookies and submits the forms with
  simulated answers.
- `X-Frame-Options` stays in nginx: `frame-ancestors` does not work in a `<meta>`.

### Toolchain pins

- **pnpm build-script allowlist lives in `pnpm-workspace.yaml` under
  `allowBuilds`** (`esbuild`, `sharp`), not in `package.json`. pnpm 12 ignores
  both the `pnpm` field and the `allowScripts` key that the Astro scaffolder
  writes; `pnpm install` then dies with `ERR_PNPM_IGNORED_BUILDS`.
- **`typescript` is pinned `^6`.** `@astrojs/check` peers on `^5 || ^6`;
  `typescript@latest` resolves to v7 and fails `pnpm peers check`.
- Node `>=22.22.1` (`engines`).
- `pnpm dev` returns immediately: Astro 7 runs a background daemon. Manage it
  with `npx astro dev status|logs|stop`; if it says "already running", check
  status instead of restarting.
- `pnpm preview` serves `dist/` without nginx's 404 handling.

### nginx (`nginx/nginx.app.conf`)

- Security headers at server level: `X-Content-Type-Options`, `X-Frame-Options`,
  `Referrer-Policy`, `Permissions-Policy`. gzip on. `server_tokens off`.
- `add_header` in a child `location` **replaces all** inherited server-level
  `add_header`s. Per-location caching uses `expires`, or the security headers
  silently disappear.
- `/_astro/`: `expires 1y`, `try_files $uri @missing_asset`.
- `/`: `try_files $uri $uri/index.html $uri.html =404` (not `$uri/`, which
  301s), `expires -1`.
- Real 404s: `error_page 404 /404.html` + `location = /404.html { internal; }`.
- `.dockerignore` must **not** exclude `nginx/`: the final stage copies
  `nginx/nginx.app.conf` into the image.
- A missing asset under `/_astro/` returns a `text/plain` 404 from
  `@missing_asset`. Its empty `types { }` is needed: without it the extension
  sets the content type.

### Deployment model

This repo only builds and runs its own static `web` container. It attaches to
the external shared reverse proxy (`../edge-proxy`) via the external `edge-net`
Docker network with the alias `e2e-web`. TLS, certificate issuance, domain
routing and the proxy itself live in that repo. The compose file only
`expose`s port 80; it publishes no host ports. `edge-net` is created once per
host with `docker network create edge-net`.

## Modules

| Path | Responsibility |
| :-- | :-- |
| `src/layouts/BaseLayout.astro` | Document shell. Per-page `title`/`description` props, canonical, OG + Twitter cards, skip-link, preloads the three font `.woff2`, inline no-flash theme script, mounts GA + banner. |
| `src/components/GoogleAnalytics.astro` | **Defines `window.__e2eLoadGA` only** (typed in `src/env.d.ts`). Injects no Google script. ID read from env and regex-validated (`src/lib/analytics.ts`); missing or malformed (`G-XXXXXXX`) keeps it inert. |
| `src/components/CookieBanner.astro` | Consent UI. Ships `hidden`; JS reveals it only when no decision is stored, so it can't flash for returning visitors and stays hidden without JS. Sole caller of `__e2eLoadGA`. |
| `src/components/LanguageHint.astro` | Language suggestion bar, mounted by `BaseLayout` on pages with a translation. |
| `src/lib/analytics.ts` | Shared `CONSENT_STORAGE_KEY` (`e2e_analytics_consent`), `SITE_NAME`, `isValidMeasurementId`. Single source for both analytics components. |
| `src/lib/buttons.ts` | **Single source for button colours**: `buttonClass("primary")` / `buttonClass("onGradient")`. Used by `.astro` and the React island. |
| `src/lib/motion.ts` | Motion values for the Web Animations API, mirroring `global.css`. |
| `src/lib/privacy-policy.ts` | Privacy Policy copy per locale (`privacyPolicy.en` / `.es`): title, description, h1, updated date and structured sections (inline `strong`/`code`/`link` segments). |
| `src/components/PrivacyPolicyContent.astro` | Locale-driven Privacy Policy body (`locale` prop) rendering `privacy-policy.ts` inside the `max-w-[65ch]` column. |
| `src/components/ContactForm.tsx` | **Only React island** (`client:visible`). Posts topic (radio, `Project` preselected; the values sent are always English), name, email and message to Web3Forms with a hidden honeypot; shows a sent state. `variant="neura"` swaps the topic for name, phone, optional email, business and message, with subject `Neura early access`. Without an access key at build time, renders a mailto fallback. |
| `src/components/NeuraPage.astro` | Body of `/neura/` and `/es/neura/`; owns `#early-access` (form) and `#how-it-works`. |
| `src/components/WorkList.astro` | Body of `/work/` and `/es/work/`: the list of cases, one wide card each. A new case is one entry per locale in `cases`, with its `Figure` component. |
| `src/components/AboutPage.astro`, `src/components/CareerTimeline.astro` | Body of `/about/` and `/es/about/`, and its timeline from 2005: a CSS-only line that fills with the scroll. |
| `src/components/NeuraCase.astro` | Body of `/work/neura/` and `/es/work/neura/`: problem, solution, decisions and result, with the diagram sticky beside them from 1024px, and the screenshots from `src/assets/neura/` below (phones: only the phone chat). |
| `src/components/NeuraDiagram.astro` | The path of a message through Neura (HTML and CSS). Lights up with the scroll on the case; `compact` draws once on the Work card and is hidden from assistive tech. |
| `src/components/NeuraDemo.astro` | Chat-to-order demo, reusable. Messages sit at their final position; Web Animations play them when 40% is visible, pause off-screen, and stop at the final state under reduced motion. An inline script arms it before first paint. Assistive tech reads a hidden transcript. |
| `src/components/Hero.astro` | Split hero (1.35fr/1fr). See "Home layout". |
| `src/components/HeroStages.astro`, `src/components/StagesLine.astro` | Decorative line with the five names (from 1024px, hidden from assistive tech), and the SVG line itself, uncovered by two opposite transforms. |
| `src/components/ProcessSection.astro` | The five stages as one ordered list. Pinned and scroll-linked from 1024×544; see "Home layout". |
| `src/components/NeuraSection.astro` | Home section about Neura; reuses `NeuraDemo`. |
| `src/components/ServicesList.astro` | "Ways to work with me": three entry points plus a `secondary` row, as `ListRow`s. |
| `src/components/SelectedWork.astro`, `src/components/HowIWork.astro` | Home sections built on `ListRow`: four generalized projects with a link to `/work/`, and the four principles with a link to About. |
| `src/lib/structured-data.ts` | JSON-LD `@graph` (Person, Organization, WebSite, WebPage) emitted by `BaseLayout` on every indexable page; `schema="neura"` adds a `SoftwareApplication`. |
| `src/components/ContactBand.astro` | Home gradient band: thin wrapper around `GradientBand` (`form` variant) holding the contact copy in EN/ES and the `#contact` anchor; the form goes in the slot. |
| `src/components/Container.astro` | Page width/padding: `max-w-[1360px]`, `px-6 md:px-10 lg:px-14` (24/40/56px). Used by header, footer and every section so edges line up. |
| `src/components/Heading.astro` | Sora headings: `as` (`h1`/`h2`/`h3`), `size` (`display`/`heading`/`subheading`), `tone` (`ink`/`white`). Used on every page. |
| `src/components/ListRow.astro` | Hairline row (`title` + slot description, optional `secondary`, `innerClass`). Home services and About "How I work". |
| `src/components/GradientBand.astro` | The only gradient surface (`bg-brand-gradient-band`). `form` variant = copy + surface card slot, owns `#contact`; `cta` variant = copy + one link. `contentClass` narrows the panel. |
| `src/components/Header.astro` | Nav (a `<details>` menu below 640px), language switcher, theme toggle. See "i18n" and "Theme". |
| `src/components/Footer.astro` | Contact details, links. Takes `locale`. |
| `src/pages/*.astro`, `src/pages/es/*.astro` | `index`, `about`, `neura`, `work/index`, `work/neura`, `privacy-policy` per locale; `404.astro` shared. Privacy pages are thin wrappers over `PrivacyPolicyContent`. |
| `src/styles/global.css` | Tailwind 4 `@theme` tokens, self-hosted `@font-face`, the band gradient utility, motion tokens, header line, theme-toggle CSS. |
| `scripts/regression.mjs` | `pnpm regression`: serves `dist/` with a static server and drives headless Chrome over CDP (no extra deps, needs `CHROME_BIN`). Asserts SEO tags, sitemap pairs, JSON-LD, CTA colours, About band width/edge, switcher paths, CTA above the fold, no horizontal overflow, header on one line and phone menu, form topics and no Google request before consent. Build with `PUBLIC_GA_MEASUREMENT_ID` and `PUBLIC_WEB3FORMS_ACCESS_KEY` set (any test value) to exercise the last two. |

## Business and design rules

### Analytics consent (must not regress)

GA firing before consent is the one bug that must not ship.

1. `GoogleAnalytics.astro` only defines `window.__e2eLoadGA`.
2. `CookieBanner.astro` shows only when nothing is stored. **Accept** stores
   `granted` and calls `__e2eLoadGA()`; **Reject** stores `denied` and nothing
   is requested from Google.
3. Later visits with `granted` load GA4 on page load without asking.

- Never add a `<script src="googletagmanager...">` to a layout, and never call
  `__e2eLoadGA` outside the banner.
- Change `CONSENT_STORAGE_KEY` only in `src/lib/analytics.ts`. The privacy
  copy in `src/lib/privacy-policy.ts` hardcodes `e2e_analytics_consent` in both
  locales; renaming the constant silently desyncs the legal text.
- `define:vars` on a `<script>` implies `is:inline`: the two analytics snippets
  are neither bundled nor type-checked.

### Home layout

- Split hero. Left: h1 + sub-line + track-record line + primary CTA +
  a recruiter link to About. Right, from 1024px only: the line and the five
  stage names, a picture hidden from assistive tech.
- Hero motion: the headline rises by lines (words are wrapped before first paint
  and unwrapped at the end), the line draws in CSS, and both leave with the scroll.
- `ProcessSection` follows. With JavaScript, from 1024px wide and 544px tall and
  without reduced motion, its panel is sticky inside a `--process-length` track
  (350svh): a CSS view timeline moves the line, and an `IntersectionObserver` on
  five markers sets the active stage. Without view timelines the line moves stage
  by stage. On smaller screens each stage appears once; otherwise it is a plain list.
- `view-timeline` needs its `0px` inset: the default reads `scroll-padding`.
- Then "Ways to work with me" and "Selected work" (hairline rows, two columns at
  1024px+), "Neura" (`NeuraDemo` with `scroll`), "How I work" (sticky title and one column at
  1024px+), then the gradient contact band holding the form.
- The Neura section is pinned for 250svh under the same conditions as the process
  section, CSS only: its `--neura` view timeline drives the chat both ways, with the
  positions in `tramos` (`NeuraDemo.astro`). On smaller screens each message uses its
  own position. `/neura/` keeps the timed demo with its button.
- The motion of the other sections is CSS view timelines, with no script: service rows use `ListRow`'s
  `drawn`, the work title lights up by words, the principles light up in turn and
  the band's gradient layer grows. Without support, or with reduced motion, all is complete.
- A reload starts at the top of the page (inline script in `BaseLayout.astro`); back
  and forward keep their position.
- **The primary CTA must stay fully above the fold at 320×568, 375×667 and
  390×844, in both locales.**
  - From 360px: h1 `clamp(2rem,1.54rem+2.3vw,3.8rem)`, sub-line
    `clamp(1.125rem,1.08rem+0.2vw,1.25rem)`.
  - Below 360px: h1 `1.625rem`, sub-line `1rem`. The full sizes
    put the CTA past the fold at 320×568.
  - `pnpm regression` measures it. Its `banner` group also checks that the open
    cookie banner stays clear of the Home and Neura CTAs, at 360×640 too.
  - The Neura h1 is also `1.625rem` below 360px: at the full size the Spanish
    title takes 4 lines and the open banner covers the CTA.
  - Below 640px the banner is a one-line bar 73px tall. At 320×568 the Spanish Home has only
    6px are left between it and the CTA: a second line of text would cover it.
- Every contact button on the site says `Start a conversation` / `Hablemos de tu
  proyecto`. The header one shows from 1024px up.

### Layout system

- All top-level chrome and sections use `Container.astro`; adjust widths there,
  not per section.
- `scroll-padding` on `html` keeps anchors and focus clear of the sticky header
  and the open cookie banner; don't add `scroll-mt-*` to sections.
- Every page uses `py-14 sm:py-16` on the top-level container.
- About uses the full container: section title on the left (sticky from 1024px),
  content on the right, paragraphs capped at 65ch. Work and the Neura case
  use the full container too. The privacy page keeps a
  single `max-w-[65ch]` column.
- **Page background is always `paper`; only cards and form surfaces use
  `surface`.** Header, footer and every section sit on `paper`; the stages card,
  the contact form card and the cookie banner are the only raised surfaces.
- The header wordmark text is hidden below 640px (`hidden sm:inline`)
  so the nav fits on phones without horizontal overflow; the logo mark remains.
- Below 640px the nav links live in a `Menu` button (`<details id="site-menu">`);
  it closes with Escape or a tap outside, and opens without JavaScript.
- Everything except the contact form is `.astro` with no framework JS.

### Colour, theme and type

- Tokens are CSS-first Tailwind v4 in `@theme` (`src/styles/global.css`).
  There is no `tailwind.config.js`; adding one would be wrong. `@source not`
  keeps `docs/` out of class detection.
- Theme-aware tokens: `paper`, `surface`, `ink`, `muted`, `line`
  (decorative hairlines only), `field` (every control border, 3:1), `accent`
  (jade), `accent-ink`, `accent-soft`, `danger`; `wordmark-primary` / `wordmark-secondary`. They switch via
  `:root[data-theme="dark"]` with a `prefers-color-scheme` fallback.
- Fixed brand tokens (same in both themes): `brand-violet` `#7b2ff0`,
  `brand-cyan` `#41c6ed`, `brand-blue` `#2a80bb`, `brand-violet-ink` (hover,
  `#6721d1`), `brand-violet-light` `#b693ff` (dark heading accents only),
  `brand-plum` `#1b1830`.
- **Buttons** come only from `src/lib/buttons.ts`:
  - `primary` = `bg-brand-violet` + white text. `bg-accent` would put white on
    light jade in dark mode and fail contrast.
  - `onGradient` = white + `text-brand-plum`, for buttons on the violet band
    (a violet button would disappear into the gradient). `brand-plum` must
    never resolve to the theme-aware `ink`.
- **Gradients:** only the logo mark and the band (`bg-brand-gradient-band`,
  `#1b1830` → `#7b2ff0` light, `#2a2350` → `#7b2ff0` dark) rendered by `GradientBand.astro`. No other gradient
  surfaces.
- Error text uses `text-danger` (`#b42318` light / `#f87171` dark); plain
  `text-red-600` fails AA on the dark surface.
- Contrast: buttons and band text, white on `#7b2ff0`, ≥ 6:1; control borders
  ≥ 3.7:1 light and 4.2:1 dark. All text/background pairs meet WCAG AA.
- Fonts are self-hosted: `@fontsource-variable/sora` (headings, 500/700) and
  `@fontsource/ibm-plex-sans` (body, 400 and 600 only: use `font-semibold`,
  not `font-medium`), Latin subset, `font-display: swap`, all three
  preloaded in `BaseLayout.astro`. Never
  reintroduce a Google Fonts / CDN `<link>`.
- Each font has an Arial-based fallback scaled to its measured metrics, so the
  swap doesn't move text.

### Motion

- Tokens live in `@theme static` in `global.css` and are mirrored in
  `src/lib/motion.ts` for scripts; change both.
- Animate only `transform`/`scale` and `opacity` (plus colour on hover); no
  `ease-in`, no `transition-all`, UI under 300 ms, keyboard changes instant.
- `hover:` only applies with a fine pointer (`@custom-variant` in `global.css`).
- Under `prefers-reduced-motion` movement goes and fades stay: `--rise-*` drop
  to 0, press scale is `motion-safe`, and scripts check `reducedMotion()`.
- Page changes use CSS cross-document View Transitions. Never add Astro's
  `<ClientRouter />`: it breaks the inline theme and consent scripts.
- Declare `animation` outside `@supports` and `animation-timeline` inside it. With
  the same selector in two `@supports` blocks the minifier merges them and the
  animation never runs.
- The header's bottom line is scroll-driven CSS; without support it is always
  visible.

### i18n

- EN at `/` (no prefix), ES at `/es/`. Components take a `locale` prop and hold
  their copy in a `content` dictionary. Only wording differs between locales,
  never structure. Spanish copy uses the *tú* register.
- Every ES page sets `lang="es"` and passes `locale="es"` to `Header`/`Footer`.
- **The language switcher derives the current locale from the URL path, not
  the `locale` prop**, and adds or removes `/es`; the in-page hash is appended
  client-side. The shared 404 links to `/es/`.
- `LanguageHint.astro` offers the other language when it matches
  `navigator.language`. Never redirects, shows only after the cookie choice
  (`e2e:consent` event from `CookieBanner`), and stays closed once dismissed
  (`localStorage["e2e_lang_hint"]`).
- `trailingSlash: "always"`: write internal links with the final slash
  (`/about/`), so links, canonical, hreflang and sitemap match byte for byte.
- `BaseLayout` uses `title` exactly as given. `x-default` is the English URL of
  the same page. `noindex` pages and `hasTranslation={false}` emit no alternates.
- Header links: About, Neura and Work, with the same slugs in both locales.
- `/neura/` sells the product to shops; `/work/neura/` tells clients and recruiters how it was built. Keep their titles and H1s different.
- Both privacy pages are thin wrappers; copy lives in `privacy-policy.ts`.
  Keep both locales in sync when the legal text changes.

### Contact form

- `client:visible`: it does not hydrate until scrolled into view. Browser tests
  must scroll to `#contact` first.
- React runtime costs ~70 KB gzip, deferred until the form is visible.

### Content placeholders

`[PLACEHOLDER: ...]` markers flag work still open. One remains: the legal review
in `PrivacyPolicyContent.astro`. Page copy
comes from `docs/copy.md`. `public/og-image.png` (1200×630)
and `favicon.ico` are generated placeholders, not hand-drawn art; replace the
brand assets (OG image, favicon, logo) together.

## Main entities (client-side state only)

| Key | Values | Notes |
| :-- | :-- | :-- |
| `localStorage["e2e_analytics_consent"]` | `granted` / `denied` | Absent → banner shows. If storage is blocked, fail-open to "not measured". |
| `localStorage["e2e_theme"]` | `light` / `dark` | Sets `data-theme` on `<html>`. Absent → OS preference. Applied by the inline `<head>` script in `BaseLayout.astro` before first paint; toggled in `Header.astro`. Change the key in both places. Named in the privacy policy. |
| `localStorage["e2e_lang_hint"]` | `dismissed` | Written when the visitor closes the notice offering the other language (`LanguageHint.astro`). Named in the privacy policy. |

## Integrations

| Service | Use | Config |
| :-- | :-- | :-- |
| Google Analytics 4 | Traffic measurement, only after consent | `PUBLIC_GA_MEASUREMENT_ID` (build ARG) |
| Web3Forms | Contact form delivery, honeypot | `PUBLIC_WEB3FORMS_ACCESS_KEY` (build ARG); mailto fallback if empty |
| edge-proxy (`../edge-proxy`) | TLS, certificates, routing to `e2e-web:80` | External `edge-net` network |

## Key user flows

1. **Land on Home** → split hero, CTA above the fold → `#services` → `#selected-work` → `#how-i-work` → `#contact`.
2. **Consent** → banner → Accept stores `granted` and injects GA4; Reject
   stores `denied` and never contacts Google. Later visits skip the banner.
3. **Unknown URL** → nginx real 404 → friendly 404 page → Home.
4. **Submit form** → Web3Forms → sent state; mailto fallback without a key.
5. **Switch language / theme** → switcher keeps the equivalent path and hash;
   theme persists without flash.

## Decisions

| Date | Decision | Reason |
| :-- | :-- | :-- |
| 2026-10-04 | Astro static + Tailwind 4 + one React island, served by nginx in Docker. | Marketing site with no backend; minimal JS. |
| 2026-10-04 | GA4 only after explicit consent; GA component defines a loader, banner calls it. | Privacy compliance; GA before consent must never ship. |
| 2026-10-05 | Removed the local proxy/certbot; routing and TLS owned by `edge-proxy` via `edge-net`/`e2e-web`. | One shared proxy for every site on the host. Obsoletes the old certbot and proxy-resolver gotchas. |
| 2026-10-07 | i18n with EN default (no prefix) and ES under `/es/`. | Bilingual audience. |
| 2026-10-10 | Contact form through Web3Forms with honeypot and mailto fallback. | No backend to receive mail. |
| 2026-10-14 | Brand tokens, self-hosted fonts, light/dark theme with no-flash script. | Performance and privacy (no CDN fonts); stable theme. |
| 2026-10-14 | Hide the Work link until the page exists. | Avoid a dead link. |
| 2026-10-15 | Shared design system (`Container`, `Heading`, `ListRow`, `GradientBand`); `paper` background everywhere. | Consistent edges and rhythm across pages. |
| 2026-10-15 | h1 floor `2rem`, single short headline; positioning sentence moved to the sub-line. | Keeps the CTA above the fold at 320px. |
| 2026-10-16 | All button colours from `src/lib/buttons.ts`; one CTA label at every width. | Duplicate labels and colour drift were real bugs. |
| 2026-10-16 | Privacy copy centralised in `privacy-policy.ts`, rendered by `PrivacyPolicyContent`. | Both locales share structure; only wording differs. |
| 2026-12-25 | Migrated agent context from opencode (`AGENTS.md`, `rules/project_context.md`) to Claude Code (`CLAUDE.md`, `docs/`, `.claude/settings.json`). | Align with the conventions used on this machine. |
| 2026-12-25 | `docs/copy.md` is the source of truth for page copy; `docs/redesign-plan.md` holds the redesign phases. | One place to change copy, and one phase shipped at a time. |
| 2026-12-25 | `trailingSlash: "always"`. | Keeps the canonical URLs already live, and nginx serves them with a 200. |
| 2026-12-25 | `@astrojs/sitemap` for the sitemap. | Lists every page with its en/es pair without manual upkeep. |
| 2026-12-25 | ES Home title shortened to "Paulo Ismalej \| Ingeniero full-stack y arquitecto". | The original had 61 characters; the limit is under 60. |
| 2026-12-25 | "Jade y obsidiana" palette, IBM Plex Sans instead of Inter, and shared motion tokens. | A look rooted in Guatemala instead of a template, and one motion language for later phases. |
| 2026-12-25 | Wordmark blue darkened to `#1f6a9e` in light. | The logo's blue did not reach AA as small text. |
| 2026-12-25 | Neura is the first case, at `/work/neura/`, instead of the event-confirmation platform. | Paulo's choice; it is a real product of his own, with nothing to anonymize. |
| 2026-12-25 | Phone menu below 640px; header contact button from 1024px. | A third link did not fit: the logo shrank and "Sobre mí" split in two lines. |
| 2026-12-25 | The stages move from hero tabs to a scroll-linked section below; no library. | The site felt static. GSAP measured 48 KB gzip against a 40 KB limit; native CSS plus a small script does it. |
| 2026-12-25 | More motion across Home, against the earlier "no fade-in on every section" rule, but only the process and Neura sections are pinned. | Paulo asked for it; pinning everything would make the page too long. |
| 2026-12-25 | "How I work" on Home becomes a sticky title with one column. | Matches About and gives the principles a reading order to light up in; it adds no pinned scroll. |
| 2026-12-25 | The Neura chat follows the scroll on Home; the timed demo stays on `/neura/`. | On a timer it played once: a quick pass showed an empty chat and a second pass showed nothing new. |
| 2026-12-25 | Neura screenshots use a fictional shop and are stored as ready-made WebP. | No customer data on the site, and no `sharp` dependency for five files. |
| 2026-12-25 | `ListRow` text rises without fading. | At 0.15 opacity it missed the minimum contrast. |
| 2026-12-25 | No photo of Paulo on the site. | Paulo's choice. |
| 2026-12-25 | LinkedIn text lives in `docs/linkedin.md`; positions before 2022 stay unchanged on the profile. | Keeps the site and LinkedIn telling the same story, and gives later copy changes one place to update. |
| 2026-12-26 | The pinned sections start at 544px of height instead of 640px. | A laptop window at 100% zoom is about 600px tall and showed the plain list; both panels fit from 544px. |
| 2026-12-26 | CSP written by our own build step instead of Astro's `security.csp` or nginx. | Astro's option leaves out `is:inline` scripts and places the policy after them; in nginx the hashes would be kept by hand. |
| 2026-12-26 | A reload starts at the top instead of keeping the position. | Paulo's choice. |
| 2026-12-26 | Brand assets live only in `public/`; the large logo stays there although no page uses it. | `public/brand/` held identical copies; the logo is the only large original until the final assets arrive. |
| 2026-12-26 | Below 640px the cookie banner is a one-line bar with a shorter text; the full text stays from 640px up. | The full text covered the Home CTA on small phones. Paulo approved the wording; the legal review covers both versions. |
| 2026-12-26 | Docker base images pinned to exact version tags. | A rebuild could change nginx or Node without anyone deciding it. |
| 2026-12-26 | Missing `/_astro/` files get a plain-text 404 instead of the HTML page. | An HTML body for a missing script or stylesheet has the wrong content type and sends 15 KB nobody reads. |
| 2026-12-26 | Text in Selected work and How I work keeps starting at 0.2 opacity; Home stays at 97 in Lighthouse accessibility. | Paulo's choice: the lighting-up effect has priority over the contrast at the start. |
| 2026-12-27 | The privacy policy lists the browser preferences `e2e_theme` and `e2e_lang_hint`. | Visitors can see everything the site stores, not only the analytics choice. A new storage key must be added there too. |

## To confirm

- Whether production currently runs the latest commit (`14f43e7`) or an older build.
- Whether GA and Web3Forms keys are set in the production build.
- Legal review of the privacy policy and the cookie banner text (full and phone versions).
