# End to End Solutions — progress

Log for continuing between sessions. Closed phases live in `docs/avance-fase*.md` (none yet).

## Current state

- Live in production at `endtoendsolutions.dev` behind `../edge-proxy`; last commit confirmed live: `79ef646` (deployed 2026-12-26), with GA4 on.
- Redesign Phase 1 (new copy and SEO basics) is done and pushed to `main` (`63aaf32`). Verified: `pnpm check` 0 errors, 7 pages, `pnpm regression` 145/145, Docker image serves every route with 200.
- Built: Home, About, Privacy (EN + ES), 404, consent-gated GA4, Web3Forms contact form with topic choice, light/dark theme, sitemap, JSON-LD.
- One `[PLACEHOLDER]` marker remains: legal review.
- Redesign plan in `docs/redesign-plan.md`, copy in `docs/copy.md`. Phase 0 is done and pushed (`6ab8bdc`).
- Redesign Phase 2 (LinkedIn) is closed on the drafting side: text in `docs/linkedin.md`, not pasted into the profile yet.
- Redesign Phase 3 (palette, Plex Sans, motion foundation) is done and pushed to `main`.
- Redesign Phase 4 (Neura microsite) is done and pushed to `main`.
- Redesign Phase 5 (Home redesign) is done and pushed to `main`.
- Redesign Phase 7 (launch checks) is done and pushed to `main` (`6eaf453`).
- Redesign Phase 6 (Work) is done and pushed to `main`. All redesign phases are now built.
- Redesign Phase 8, parts 1 to 6 (process section, hero, About, Work, the Neura case with screenshots and every Home section) are done and merged to `main` (`f78f0cf`). Its limits are met: mobile LCP under 1 s, CLS 0, INP under 100 ms.
- Next: the manual checks after the deploy (see Pending).

## Pending

**Paulo (content and decisions)**
- Legal review of the privacy policy and the cookie banner text, including the short phone version: it no longer names Google Analytics or says that nothing is set until you accept.
- Decide whether the privacy policy should also list the functional browser storage: `e2e_theme`, `e2e_lang_hint` and `e2e_line_drawn`. They hold preferences and are never sent.
- Final hand-drawn brand assets (OG image, favicon, logo) to replace the generated placeholders.

- Add the Search Console TXT record and submit the sitemap.
- Paste `docs/linkedin.md` into LinkedIn (EN main profile, ES second language).
- Send one early-access request per language and check the subject `Neura early access`.
- Run Google's Rich Results Test and the schema.org validator, and confirm the contact form from both languages (one real message arrived on 2026-12-26, language not noted).

**Claude (technical, when approved)**
- `edge-proxy`: after the next renewal (due around 2027-02-04), check that `endtoendsolutions.dev` serves the new certificate, then delete `live/endtoendsolutions.dev.manual-2026-10`.
- More Work cases when Paulo has them; each one is a page plus an entry in `WorkList.astro`.
- `pnpm audit`: 1 high (`http-cache-semantics` ≤4.2.0 via astro, dev-server only, absent from `dist/`); recheck after upgrading Astro.
- Raise the pinned base images in the `Dockerfile` from time to time: security patches no longer arrive on a rebuild.

# Entries

The most recent goes on top.

## 2026-12-26 · Google Analytics live

- `PUBLIC_GA_MEASUREMENT_ID=G-J9606LPQRZ` in the server `.env`, image rebuilt at `79ef646`. No code changed. Rollback image, without Analytics: `endtoendsolutions/site:rollback-86fb886`.
- Google's wizard offers a Tag Manager snippet (`GTM-KX2FWDJR`). It must not be installed: it would count visits twice and skip the consent banner.
- Verified live in headless Chrome, `/` and `/es/`: no Google request before the choice; on accept, `gtag/js` 200 and `page_view` 204, nothing blocked by the CSP; on reject (`/`), no request. All 12 routes answer 200 and carry the ID.
- Files: `docs/avance.md`.
- Next: Search Console, then the rest of Paulo's manual checks.

## 2026-12-26 · Domain email checked

- Mail stays in Zoho, read in its web or phone app. The Workplace trial ended and new free accounts have no forwarding, so nothing reaches Gmail; Paulo prefers to keep the domain address.
- Verified: a contact form message sent in production reached Zoho, and `contact@` and `contacto@` both receive (Paulo). In DNS, MX, SPF and DKIM (`zmail`) are in place; DMARC was missing and Paulo added it later that day (`v=DMARC1; p=none;`), checked on DigitalOcean's name server.
- Files: `docs/avance.md`.
- Next: the rest of Paulo's manual checks.

## 2026-12-26 · Deploy: plain 404 for missing assets

- `86fb886` replaced `6d8f7a0`, with the same steps as the previous deploys. Rollback image on the server: `endtoendsolutions/site:rollback-6d8f7a0`.
- Verified live: 12 routes, sitemap, robots and OG image with 200, missing `/_astro/` files with a 10-byte `text/plain` 404, unknown route with the HTML 404, security headers, policy and assets of `/es/` in place, container healthy. Not run: a browser pass on the live site, a real form submission.
- Decisions by Paulo: the 0.2 starting opacity stays, and the broken `disagro` renewal file can be deleted.
- Files: `docs/`.
- Later that day the whole DISAGRO app was retired from the server, renewal file included; details in `../edge-proxy/docs/avance.md`.
- Next: Paulo's manual checks.

## 2026-12-26 · Minimum Node raised to 22.22.1

- `engines.node` goes from `>=22.12.0` to `>=22.22.1`, what `sitemap@10.0.0` asks for. Docker (Node 24) already met it, so the site does not change.
- `../edge-proxy`: the README's certificate command is fixed there. Its move to Claude Code was already done on 2026-12-25, so that item is gone from Pending.
- Verified: `astro check` 0 errors, 13 pages, every regression group passes (dummy keys), Docker image builds.
- Files: `package.json`, `README.md`, `CLAUDE.md`, `docs/`.
- Next: deploy, then the Home contrast decision.

## 2026-12-26 · Plain 404 for missing assets

- A missing file under `/_astro/` now gets a 10-byte `text/plain` 404 instead of the 15.5 KB HTML page. Unknown pages keep the HTML 404.
- Verified in the built Docker image and in nginx with the config mounted: missing `.js`, `.css`, `.woff2` and no-extension files, a real asset with its one-year cache, `/`, `/es/` and `/nope/`, security headers on all of them. `astro check` 0 errors, 13 pages, every regression group passes (dummy keys). Not deployed.
- Files: `nginx/nginx.app.conf`, `docs/`.
- Next: push and deploy, then the other technical items.

## 2026-12-26 · Deploy: Neura CTA clear of the cookie banner

- `6d8f7a0` replaced `a1f897d`, with the same steps as the previous deploys. Rollback image on the server: `endtoendsolutions/site:rollback-a1f897d`.
- Verified live: 12 routes, sitemap, robots and OG image with 200, unknown route with 404, security headers and policy in place, container healthy. In headless Chrome at 320×568 the banner leaves 34px under the CTA on `/es/neura/` and 60px on `/neura/`. Not run: a real form submission, real Safari and Firefox.
- Files: `docs/avance.md`.
- Next: the other technical items.

## 2026-12-26 · Neura CTA clear of the cookie banner

- The Spanish title took 4 lines at 30px on `/es/neura/` at 320×568. Below 360px the Neura title is now `1.625rem`, like the Home one, and takes 3. Nothing changes from 360px up.
- Gap between the CTA and the banner at 320×568: `/es/neura/` from -19 to 34px, `/neura/` from 45 to 60px. Smaller margins alone left it at -7px.
- The `banner` regression group now covers both Neura pages; it failed on `/es/neura/` before the change.
- Verified: `astro check` 0 errors, 13 pages, every regression group passes (dummy keys), Docker image builds. Not run: real Safari and Firefox.
- Files: `src/components/NeuraPage.astro`, `scripts/regression.mjs`, `docs/`.
- Next: push and deploy, then the other technical items.

## 2026-12-26 · Deploy: compact cookie banner and pinned images

- `a1f897d` replaced `d3eae34`, with the same steps as the previous deploys. Rollback image on the server: `endtoendsolutions/site:rollback-d3eae34`.
- Verified live: 12 routes, sitemap, robots and OG image with 200, unknown route and the old `/brand/` files with 404, security headers, policy and assets of `/es/` in place, container healthy on nginx 1.31.11. In headless Chrome the banner leaves the Home CTA clear at 320x568 and 375x667 in both languages. Not run: a real form submission, real Safari and Firefox.
- Files: `docs/avance.md`.
- Next: the other technical items.

## 2026-12-26 · Specification corrected, deploy ready

- `docs/especificacion.md` said 7 pages and `trailingSlash: "ignore"`; the code builds 13 and uses `"always"`.
- Deploy ready, not run. The server is clean at `d3eae34`, healthy, with 29 GB free; the previous image will be tagged `rollback-d3eae34`.
- Verified: `astro check` 0 errors, 13 pages, every regression group passes (dummy keys).
- Files: `docs/`.
- Next: deploy the compact cookie banner and the pinned images.

## 2026-12-26 · Docker base images pinned

- `node:24-alpine` is now `node:24.24.0-alpine3.25` and `nginx:alpine` is `nginx:1.31.11-alpine3.24`. Both were the newest tags of their line and have the same digests as the old ones today, so nothing changes in the image yet.
- Verified: the image builds; in the running container 12 routes answer 200, an unknown one 404, the security headers and the asset cache are there, and it reports healthy. `astro check` 0 errors. Not run: `pnpm regression` (no site file changed).
- Files: `Dockerfile`, `CLAUDE.md`, `docs/`.
- Next: deploy together with the cookie banner.

## 2026-12-26 · Compact cookie banner on phones

- The banner was 196 to 216px tall on phones and Home leaves 79 to 146px under the CTA. Below 640px it is now a one-line bar, 73px tall, with a short text approved by Paulo. From 640px it is unchanged.
- Gap between the Home CTA and the banner, EN / ES: 320×568 from -101 / -125px to 30 / 6px; 360×640 from -99 / -119px to 12 / 12px; 375×667 from -53 / -38px to 58 / 73px.
- Not solved: `/es/neura/` at 320×568 (see Pending).
- Verified: the new `banner` check failed 6 times before the change and passes after it; `astro check` 0 errors, 13 pages, every regression group passes (dummy keys), Docker image builds. Not run: real Safari and Firefox.
- Files: `src/components/CookieBanner.astro`, `src/styles/global.css`, `scripts/regression.mjs`, `docs/`.
- Next: push and deploy, then the other technical items.

## 2026-12-26 · Unstable `process` check fixed

- The test read too early; the diagram does not flash. Before the first frame `scroll(root)` has no position, so the animation does not apply and every node reads as lit (`11111`). The check now waits two frames before its first read. `NeuraDiagram.astro` is unchanged.
- Measured on `/work/neura/` at 1280x900: 4 of 360 loads read `11111` at the old point, all before any frame; none did two frames later. In 24 loads (12 with the CPU 6 times slower) no captured frame showed the diagram lit.
- To run Chrome on Paulo's WSL machine: `CHROME_BIN` is the `chrome` binary in `~/.agent-browser/browsers/chrome-*/`, with `LD_LIBRARY_PATH=~/.agent-browser/local-libs/root/usr/lib/x86_64-linux-gnu`.
- Verified: `astro check` 0 errors, the `process` group passes 9 of 9 runs on the existing build. Not run: the other regression groups and the Docker build (only the test script changed), Safari and Firefox.
- Files: `scripts/regression.mjs`, `docs/avance.md`.
- Next: the other technical items.

## 2026-12-26 · Duplicated brand assets removed

- Deleted `public/brand/`: 8 PNGs, byte-identical to the ones in `public/`, referenced by nothing. `/brand/...` URLs will return 404 after the next deploy.
- `public/logo_transparent.png` stays although no page uses it: it is the large logo, kept until the final brand assets arrive.
- Verified: `astro check` 0 errors, 13 pages, every regression group passes (dummy keys), Docker image builds. `dist/` differs from the previous build only in that folder.
- Files: `public/brand/`, `docs/`.
- Next: the unstable `process` check, then the other technical items.

## 2026-12-26 · `docs/` out of Tailwind's class detection

- `@source not "../../docs";` in `global.css`. The local CSS drops 560 bytes: `accent-ink`, `font-medium`, `ring`, `scroll-mt-16` and `text-red-600`, none used by a page. Production was not affected, because `.dockerignore` already leaves `docs/` out of the image build, so this needs no deploy of its own.
- Brand assets checked, nothing deleted yet; result in Pending.
- Verified: `astro check` 0 errors, 13 pages, 11 of 12 regression groups pass (dummy keys). `process` failed one check; repeated 4 times on each build, it failed 2 of 4 both before and after the change. Not run: Docker build.
- Files: `src/styles/global.css`, `docs/`.
- Next: remove the unused brand files, if Paulo agrees.

## 2026-12-26 · Deploy: Content Security Policy

- `d3eae34` replaced `aca76af`, with the same steps as the previous deploy. Rollback image on the server: `endtoendsolutions/site:rollback-aca76af`.
- Verified live: 12 routes with 200, unknown route with 404, all with the policy; container healthy. In headless Chrome nothing is blocked on those 13 pages, the cookie banner shows, the forms hydrate and an injected inline script does not run. No form was submitted. Accepting cookies makes no Google request, as expected while there is no GA4 ID.
- Files: `docs/avance.md`.
- Next: one real form message per language (Paulo), then the other technical items.

## 2026-12-26 · Content Security Policy

- A build step writes the policy in every page, with hashes for the inline scripts. Detail in `docs/especificacion.md`, "Content Security Policy".
- Astro's `security.csp` was tried first: it leaves out `is:inline` scripts, five of them on Home.
- Verified: `astro check` 0 errors, 13 pages, every regression group passes (dummy keys). The new `csp` group found nothing blocked, an injected script does not run, and it fails when a hash is changed. Docker image serves the policy. Not run: real GA4 and Web3Forms requests, real Safari and Firefox.
- Files: `src/lib/csp.mjs`, `astro.config.mjs`, `scripts/regression.mjs`, `docs/`.
- Next: deploy, then the other technical items.

## 2026-12-26 · README rewritten

- It described files, commands and placeholders that no longer exist. It now covers pages, setup, checks, Docker and links to `docs/`; colour and theme detail stays only in `docs/especificacion.md`.
- Verified: every file path in it exists, and the image builds and answers 200. The `pnpm` commands were checked against `package.json`, not run.
- Files: `README.md`, `docs/avance.md`.
- Next: CSP.

## 2026-12-26 · Deploy: pinned sections on laptops and reload at the top

- `aca76af` replaced `5d2d4e2`, with the same steps as the previous deploy. Rollback image on the server: `endtoendsolutions/site:rollback-5d2d4e2`.
- Verified live: 12 routes with 200, unknown route with 404, container healthy, process section pinned at 1088x600 (EN) and 1366x560 (ES), a reload starts at the top.
- Files: `docs/avance.md`.
- Next: manual checks after the deploy.

## 2026-12-26 · Pinned sections on laptops and reload at the top

- Paulo saw the plain list in production and the pinned section locally: `localhost` had a lower browser zoom, and at 100% the window was under the 640px limit. Not a deploy fault.
- The process and Neura sections are now pinned from 544px of height. At 1024x544 the Neura chat fits with no room to spare; do not go lower without shrinking it.
- A reload starts at the top, also with a `#` in the URL; back and forward keep the position.
- Verified: `astro check` 0 errors, 13 pages, every regression group passes (dummy keys), with new sizes and a new `reload` group. Docker image builds and serves Home. Not run: real Safari and Firefox.
- Files: `src/components/` (ProcessSection, NeuraSection, NeuraDemo), `src/layouts/BaseLayout.astro`, `scripts/regression.mjs`, `docs/`.
- Next: deploy.

## 2026-12-26 · Production certificate path fixed

- nginx in `edge-proxy` read a manual copy of the certificate that expired on 2027-01-04. `live/endtoendsolutions.dev` is now a symlink to `endtoendsolutions.dev-0001`, the one certbot renews; the copy was kept as `endtoendsolutions.dev.manual-2026-10`.
- Verified: `nginx -t` passes, the domain and `www` serve the certificate valid to 2027-03-06, Neura and Disagro answer 200.
- Files: `docs/avance.md` (the fix is on the server only).
- Next: manual checks after the deploy.

## 2026-12-25 · Deploy: redesign phases 1 to 8 in production

- `main` (`5d2d4e2`) replaced `14f43e7`. On the server: `ssh e2e`, repo in `~/endtoendsolutions-site`, `git pull --ff-only`, `docker compose -f docker-compose.prod.yml build`, then `up -d --no-build`.
- Rollback: the previous image is tagged `endtoendsolutions/site:rollback-14f43e7` on the server; retag it as `:prod` and run `up -d --no-build --force-recreate`.
- Verified before: `astro check` 0 errors, 13 pages, every regression group passes (dummy keys). Verified live: 12 routes, sitemap, robots and OG image with 200, unknown route with 404, security headers, assets of Home with 200, container healthy.
- The production build has a Web3Forms key; no GA ID was found in the Home HTML. Not run: a real form submission, real Safari and Firefox.
- Files: `docs/avance.md`.
- Next: certificate path in `edge-proxy`.

## 2026-12-25 · Redesign Phase 8: merged to main

- Paulo reviewed the phase; `redesign/phase-8` went into `main` as a fast-forward (`f78f0cf`).
- Verified before the merge: `astro check` 0 errors, 13 pages, every regression group passes (dummy GA and Web3Forms keys), Docker image serves the 12 routes with 200 and an unknown route with 404. Not run: real Safari and Firefox, a real form submission, Lighthouse again.
- Files: `docs/avance.md`.
- Next: deploy.

## 2026-12-25 · Redesign Phase 8, part 6: Neura screenshots, Lighthouse and INP

- The Neura case shows the board and a chat below the text; phones show only the phone chat. Captions and alt text in `docs/copy.md`.
- The screenshots come from a throwaway copy of Neura with a fictional shop and customers; the order matches the demo (Q285 + Q35 = Q320). No real data was used.
- They are stored as ready-made WebP: Astro's image service needs `sharp` as a direct dependency and it was not added. A new screenshot needs its WebP files generated by hand.
- The text of the "Ways to work" rows no longer fades, only rises: at 0.15 opacity it missed the minimum contrast.
- Measured: Lighthouse mobile 100 in performance, LCP 0.8 to 0.9 s and CLS 0 on Home (EN, ES) and the case; accessibility 100 on the case and 97 on Home (see Pending). INP 56 to 96 ms with the CPU 4 times slower, on five page and size combinations.
- For INP in headless Chrome, keep frames coming with a `requestAnimationFrame` loop: without one, an idle page reports the pause between actions (about 380 ms) as INP.
- Verified: `astro check` 0 errors, every regression group passes (forms with dummy keys), Docker image serves the 12 routes with 200. Without scroll timelines (simulated by renaming the property in a copy of the build) the line moves stage by stage, both ways. Not run: real Safari and Firefox.
- Files: `src/components/` (NeuraCase, ListRow), `src/assets/neura/`, `docs/`.
- Next: Paulo's review, then merge.

## 2026-12-25 · Redesign Phase 8, part 5: Neura chat follows the scroll on Home

- From 1024x640 the section is pinned for 250svh: messages, typing dots and the order card appear with the scroll and undo on the way up. On phones each message appears as it moves up the window, with no pin.
- Decision (Paulo): the timed demo with its button stays on `/neura/` only. Home no longer loads that script.
- Verified: `astro check` 0 errors, every regression group passes (forms with dummy keys), CLS 0 on `/es/`, Docker image serves the 12 routes with 200. Not run: Lighthouse, Safari, Firefox.
- Files: `src/components/` (NeuraDemo, NeuraSection), `scripts/regression.mjs`, `docs/`.
- Next: Neura screenshots with test data.

## 2026-12-25 · Redesign Phase 8, part 4: motion for the other Home sections

- Ways to work: a jade line draws over each row and the text rises. Selected work: the title lights up word by word. How I work: sticky title and one column from 1024px, principles light up in turn. Contact band: the gradient grows, the copy and form stay still. CSS only.
- The band is shared, so it also grows on About, Work and the Neura pages.
- Found and fixed: with the same selector in both `@supports` blocks the minifier merged the timeline into `animation`, and three animations never ran. The new `sections` regression group caught it.
- Neura demo reviewed, not changed: it plays once on a timer and pauses off-screen, so a quick pass shows an empty chat and a second pass shows nothing new.
- Verified: `astro check` 0 errors, every regression group passes (forms with dummy keys), CLS 0 on `/es/`, Docker image serves the 12 routes with 200. `process` depends on timing and can fail when groups run in parallel; it passes alone.
- Files: `src/components/` (ListRow, ServicesList, SelectedWork, HowIWork, GradientBand), `scripts/regression.mjs`, `docs/`, `CLAUDE.md`.
- Next: Neura section.

## 2026-12-25 · Redesign Phase 8, part 3: Work and the Neura case at full width

- Work shows each case as a wide card with a figure. The Neura case has its text on the left and the path of a message on the right, sticky, filling with the scroll.
- The diagram follows "Flujo de un mensaje" in the Neura specification. Its labels are new copy, in `docs/copy.md`.
- Verified: `pnpm check` 0 errors, every regression group passes (the `process` group now covers the diagram), CLS 0.
- Files: `src/components/` (NeuraDiagram, NeuraCase, WorkList), `scripts/regression.mjs`, `docs/`.
- Next: motion for the other Home sections, Neura last.

## 2026-12-25 · Redesign Phase 8, part 2: About at full width

- About uses the whole container: figures, section titles on the left, and a timeline from 2005 built from Paulo's resume, without client names. The timeline replaces the second half of the Background paragraph.
- The colourless buttons came from the "Color Finder" extension in Paulo's Chrome, which injects `normalize.css` into every page. Not a site bug.
- Verified: `pnpm check` 0 errors, every regression group passes, CLS 0.
- Files: `src/components/AboutPage.astro`, `src/components/CareerTimeline.astro`, `src/pages/about.astro`, `src/pages/es/about.astro`, `docs/`.
- Next: full-width layout for Work and the Neura case.

## 2026-12-25 · Redesign Phase 8, part 1: process section and hero

- `ProcessSection` below the hero: pinned and scroll-linked on desktop, one-time reveal on phones, plain list without JavaScript or with reduced motion. The hero lost its tabs and keeps the line and the names, from 1024px.
- Found and fixed while building: the line mask moved up over the hero button and took its clicks. `process` replaces the `stages` regression group and checks it.
- Buttons without colour in Paulo's browser: reproduced by injecting `normalize.css` rules after load (transparent links, `h1` at 2em). The repo does not contain them; a browser extension is the likely source.
- Verified: `pnpm check` 0 errors, every regression group passes, CLS 0.
- Files: `src/components/` (ProcessSection, HeroStages, StagesLine, Hero), `src/pages/index.astro`, `src/pages/es/index.astro`, `src/styles/global.css`, `src/lib/motion.ts`, `scripts/regression.mjs`, `docs/`.
- Next: full-width layout for About, Work and the Neura case.

## 2026-12-25 · Redesign Phase 8: plan for scroll-linked motion

- Audited every animation in headless Chrome at 1440x900 and 390x844, with and without reduced motion. The hero line runs once per session and never on phones; the Neura demo runs on both; almost nothing responds to scroll.
- Decisions (Paulo): own section below the hero, 3.5 screens long to start; the hero keeps only the line and the names; the tabs' accessible label becomes the visible title. No library.
- No code changed. Files: `docs/redesign-plan.md`, `docs/avance.md`.
- Next: deploy, then build it.

## 2026-12-25 · Redesign Phase 6: Work pages with the Neura case

- `/work/` and `/work/neura/` with their `/es/` pairs; text written by Paulo, saved in `docs/copy.md`. Selected work on Home links to the list.
- Decision (Paulo): Neura is the first case instead of the event-confirmation platform.
- Test counts now read "650+" and "100+" on the case and on the Neura page (Neura's log: 685 backend and 111 web).
- The third nav link did not fit on phones or tablets: menu button below 640px, header contact button from 1024px.
- Verified: `pnpm check` 0 errors, 13 pages, every regression group passes, including the new `header` group. Lighthouse not run on the new pages.
- Files: `src/components/` (WorkList, NeuraCase, NeuraPage, Header, SelectedWork), `src/pages/work/`, `src/pages/es/work/`, `scripts/regression.mjs`, `docs/`, `CLAUDE.md`.
- Next: deploy.

## 2026-12-25 · Redesign Phase 7: launch checks (without the Work pages)

- Language suggestion bar in both locales; its text was added to `docs/copy.md`. Done before Phase 6 because it does not depend on it.
- `scroll-padding` replaces the per-section `scroll-mt-16`, so focus is never hidden behind the header or the cookie banner.
- Regression covers the Neura pages and the bar (`language` group): no redirect, only after the cookie choice, stays dismissed, CTA above the fold at 320×568 with the bar.
- Privacy policy checked against the build: external services (GA4 after consent, Web3Forms) and form fields match in both locales. Not listed: three functional storage keys, see Pending.
- Files: `src/components/LanguageHint.astro`, `src/components/CookieBanner.astro`, `src/layouts/BaseLayout.astro`, `src/styles/global.css`, `scripts/regression.mjs`, `docs/`.
- Next: Phase 6, then its regression coverage.

## 2026-12-25 · Redesign Phase 5: Home redesign

- Hero with the five stages as tabs and the line that draws once per session; Neura section with the demo between Selected work and How I work; OG image per locale for Home.
- The hero's visible label "From requirement to deployed" is gone: `docs/copy.md` only defines the accessible name.
- Measured: Lighthouse mobile 100 in the four categories in both locales, LCP 1.2 s, CLS 0, about 2.1 KB gzip of new scripts (limit 6 KB), CTA above the fold at the three sizes. `pnpm check` 0 errors, regression passes with a new `stages` group.
- Files: `src/components/` (Hero, HeroStages, StagesLine, NeuraSection), `src/pages/index.astro`, `src/pages/es/index.astro`, `public/og/`, `scripts/regression.mjs`, `docs/`.
- Next: Phase 6, once the case text is approved.

## 2026-12-25 · Redesign Phase 4: Neura microsite

- `/neura/` and `/es/neura/` with the chat demo, early-access form, OG image per locale and `SoftwareApplication` JSON-LD. Neura is in the nav.
- The wordmark next to the logo now shows from 640px, because the extra nav link did not fit on phones.
- The privacy policy lists phone, business name and form topic, in both locales; its date is now 2026-12-25.
- Plex 600 is preloaded: without it the demo shifted (CLS 0.11) on devices without Arial, such as Android.
- Measured: Lighthouse mobile 100 in the four categories on both pages, LCP 1.1 s, CLS 0; `pnpm check` 0 errors; regression passes, now split into groups that can run in parallel.
- Not run: a real submission (it uses the monthly Web3Forms quota).
- Files: `src/components/` (NeuraPage, NeuraDemo, ContactForm, Header), `src/pages/neura.astro`, `src/pages/es/neura.astro`, `src/layouts/BaseLayout.astro`, `src/lib/` (structured-data, privacy-policy), `public/og/`, `scripts/regression.mjs`, `docs/`.
- Next: Phase 5.

## 2026-12-25 · Redesign Phase 3: design and motion foundation

- New palette in both themes with the `field` token, IBM Plex Sans instead of Inter with metric-matched fallbacks, motion tokens and `src/lib/motion.ts`, press feedback, CSS View Transitions, scroll-driven header line. No uppercase eyebrows or CTA arrows.
- Measured: text contrast ≥ 4.5:1 everywhere, control borders ≥ 3.7:1 light and 4.2:1 dark, CLS 0 on Home, no external requests, CTA bottom at 465px (EN) and 489px (ES) at 320×568. `pnpm check` 0 errors, regression passes, including the 4px overflow on `/es/` at 320px that failed before this phase.
- Removed the hero tagline: it was an eyebrow and is not in `docs/copy.md`.
- Emil Kowalski's skills are installed at user level (`~/.claude/skills`), not in the repo.
- Files: `src/styles/global.css`, `src/lib/` (buttons, motion), `src/layouts/BaseLayout.astro`, `src/components/`, `src/pages/404.astro`, `scripts/regression.mjs`, `package.json`, `docs/`, `README.md`, `CLAUDE.md`.
- Next: Phase 4.

## 2026-12-25 · Redesign Phase 2: LinkedIn alignment

- Drafted headline, About and the End to End Solutions experience entry in EN and ES from `docs/copy.md` and the About page. No code changed.
- Decision (Paulo): positions before 2022 stay as they are on LinkedIn.
- Found: production still served the old Home title on this date, so Phase 1 was not deployed. The profile should change after the deploy, so both tell the same story.
- Files: `docs/linkedin.md` (new), `docs/avance.md`.
- Next: deploy Phase 1, paste the text, then Phase 3.

## 2026-12-25 · Redesign Phase 1: new copy, recruiter path and SEO basics

- Home and About copy from `docs/copy.md`; new Selected work and How I work sections; recruiter link; header contact button; form topic choice.
- Titles without suffix, hreflang and `x-default` per page, `og:locale`, `theme-color` per scheme, sitemap, JSON-LD, `trailingSlash: "always"`.
- "Home" left the nav, as in `docs/copy.md`; the logo links home. The 404 switcher pointed to a missing `/es/404`; it now goes to `/es/`.
- The new hero pushed the CTA to 616px (EN) and 680px (ES) at 320×568. After compacting below 360px it ends at 466px and 490px.
- `pnpm regression` grew from 56 to 145 checks.
- Not run: Rich Results Test and schema.org validator (they need the deployed page), and a real form submission.
- Files: `src/components/` (Hero, ServicesList, SelectedWork, HowIWork, ContactBand, ContactForm, Header, Footer, CookieBanner), `src/layouts/BaseLayout.astro`, `src/lib/structured-data.ts`, `src/lib/privacy-policy.ts`, `src/pages/`, `astro.config.mjs`, `public/robots.txt`, `scripts/regression.mjs`, `docs/`.
- Next: deploy, then Phase 2.

## 2026-12-25 · Redesign Phase 0: housekeeping

- Merged `origin/docs/redesign-plan` (adds `docs/redesign-plan.md` and `docs/copy.md`), no conflicts.
- Removed 17 of 19 `[PLACEHOLDER]` markers: Hero (3), Header (2), Footer (2), ContactBand (3), CookieBanner (1), `privacy-policy.ts` (3), `404.astro` (2), `robots.txt` (1). Kept the legal review one and the sitemap one.
- Two of them were inside live titles; the EN privacy page and the 404 now read `Privacy Policy` and `Page not found` (plus the site suffix).
- Decision: the plan's `AGENTS.md` instructions apply to `CLAUDE.md`, since `AGENTS.md` no longer exists.
- Found: Tailwind scans `docs/`, so words in the new docs add a few unused rules to the CSS. No page uses them.
- Files: the ones above, `CLAUDE.md`, `docs/especificacion.md`, `docs/avance.md`.
- Next: push `main`, then Phase 1.

## 2026-12-25 · Onboarding to Claude Code

- Analysed the repo and migrated its agent context from opencode to the Claude Code conventions used on this machine. No application code changed.
- Created `CLAUDE.md` (real file; it was a symlink to `AGENTS.md`), `docs/especificacion.md`, `docs/avance.md` and `.claude/settings.json`; `.gitignore` now versions `.claude/settings.json`.
- Removed `AGENTS.md` and `rules/project_context.md`. Their content is split between `CLAUDE.md` (stable rules), `docs/especificacion.md` (architecture, modules, rules, decisions) and this log (the verified states and obsolete notes below, copied verbatim).
- Dropped as stale: `HTTP_PORT`/`HTTPS_PORT` (the compose file only `expose`s 80) and the "currently a scaffold" status line.
- Decisions: docs stay in English like the rest of the repo; `README.md` is left as is and listed in Pending.
- Open questions: see "To confirm" in `docs/especificacion.md`.
- Next: Paulo picks the next phase.

## 2026-10-16 · ES privacy pass (verified state)

`pnpm check` 0 errors (3 baseline hints) · `pnpm build` 7 pages ·
`pnpm regression` 56/56. `/es/privacy-policy` now renders Spanish with
`lang="es"`: title `Política de privacidad | End to End Solutions`, Spanish
description, h1 and six sections (Resumen, Medición del tráfico, Formulario de
contacto, Tus derechos, Terceros, Contacto), `contacto@` mailto, no English
policy prose in the output. Both privacy pages are now thin wrappers over
`src/lib/privacy-policy.ts` + `PrivacyPolicyContent.astro`; the switcher
round-trips `/privacy-policy` ↔ `/es/privacy-policy`. EN output is unchanged
apart from the policy body's two `[PLACEHOLDER]` HTML comments now being
source-only Astro comments (nothing emitted).

## 2026-10-16 · Bug-fix pass (verified state)

`pnpm check` 0 errors · `pnpm build` 7 pages · `pnpm regression` (new,
`scripts/regression.mjs`: static server + headless Chrome over CDP) 56/56:
hero CTA `#8127fb`+white and About CTA white+`#5926ab` at DOMContentLoaded /
load / +1s / after `#contact` hydration, light+dark, EN+ES; hero CTA carries a
single label (`Start a conversation` / `Iniciar conversación`, fits at 320px and
stays above the fold); About article and band share width and left edge
(656px @56px at 1280, 272px @24px at 320); switcher round-trips `/`↔`/es/`,
`/about`↔`/es/about`, `/privacy-policy`↔`/es/privacy-policy`.

Fix note: the reported "CTA turns to the surface colour after load" was **not
reproducible** — matched CSS rules showed the only `background-color` rule on
each button was its own utility (`bg-brand-violet` / `bg-white`), and computed
styles were stable at every sampled moment locally and on the live site. What
was real: the two hero CTA labels both lived in the DOM, the About CTA text was
`brand-violet-ink` (`#6d1fd6`) rather than `#5926ab`, the About band spanned the
  full container instead of the reading column, and the switcher (and nav
  `aria-current`) mis-mapped `/es/`. All button colours now come from one place
  (`src/lib/buttons.ts`).

## 2026-10-15 · Design system and theme (verified state)

`pnpm check` clean · `pnpm build` 7 pages · Docker stack serves :80, 404 works
with real status · "GA4 makes zero network requests before consent" · hero CTA
above fold at 320×568 / 375×667 / 390×844 with zero horizontal overflow
(`scrollWidth == clientWidth`) at all three. Hero h1 stays at two lines from
1024px up and three at 320px in both locales.

Design-system pass: Home/About/404/privacy share `Container` + `Heading`;
Home services and About "How I work" share `ListRow`; Home contact and About
closing CTA share `GradientBand` (`form`/`cta`). Page background is `paper` on
every page (body, header, hero, footer); the flow card, form card and cookie
banner are the only `surface` areas. Long-form reading column is
`max-w-[65ch]`; all pages use `py-14 sm:py-16`. Zero horizontal overflow at
320px on every page in both locales.

Theme (checked via computed styles): `data-theme` toggles + persists in
`localStorage["e2e_theme"]`, no flash (inline `<head>` script), wordmark and CTA
colors correct in both themes, only self-hosted fonts requested (no Google
Fonts), all text/background pairs meet WCAG AA (buttons = white on
`#8127fb` = 5.81:1; band text = white on `#5926ab`→`#8127fb` ≥ 5.81:1).

Known: `pnpm audit` reports 1 high (`http-cache-semantics` ≤4.2.0 via astro,
dev-server only, **absent from `dist/`**). No sitemap, no JSON-LD, no CSP.
React runtime costs ~70 KB gzip, deferred until the form scrolls into view.

## 2026-10-04 to 2026-10-14 · Initial build (from `git log`)

- 2026-10-04: scaffold Astro site with placeholder Home, 404, privacy policy, consent-gated GA4 and Docker; repo-specific `AGENTS.md`; AI tool configs gitignored.
- 2026-10-05: comments and docs translated to English; attached to shared `edge-net` with alias `e2e-web`; local proxy/certbot removed, routing owned by edge-proxy.
- 2026-10-06: SEO and contact placeholders replaced with real values.
- 2026-10-07: i18n scaffolding (EN default + ES) for Home; real brand logo (favicon, header icon, OG image).
- 2026-10-10: contact form through Web3Forms with honeypot.
- 2026-10-13: About page in EN and ES.
- 2026-10-14: Work link hidden; brand tokens, self-hosted fonts, light/dark theme; Home redesign (split hero, flow card, service list, contact band).

## 2026-10-05 · Obsolete notes from the pre-edge-proxy setup (archived verbatim)

These described the local proxy + certbot stack removed on 2026-10-05. They no longer apply; kept so nothing is lost.

Former architecture (`rules/project_context.md`):

```
astro build (pnpm build)  ──>  dist/            static, no runtime
   index.html / 404.html / privacy-policy/index.html
   _astro/*.css  +  *.{js}                     hashed, long cache
        │
        ▼
   Docker stage 2: nginx:alpine                nginx/nginx.app.conf
        │  serves dist/, error_page 404 -> 404.html (real 404 status)
        ▼
   Docker stage 1 proxy: nginx:alpine          nginx/nginx.{prod,local}.conf
        │  reverse proxy, 6h reload loop (TLS mode only)
        ▼
   certbot (profile: tls, ACME http-01 via webroot)
```

- **No database, no API, no server-side code.** Nothing to migrate.
- `PUBLIC_*` env vars are **inlined at build time** by Astro, not read at
  runtime. `PUBLIC_GA_MEASUREMENT_ID` is therefore a Docker build ARG.
- `site:` in `astro.config.mjs` drives canonical URLs and absolute `og:image`
  URLs — must change with the deploy domain.
- Base images (`nginx:alpine`, `certbot/certbot`, `node:24-alpine`) are
  unpinned; pnpm is pinned to 12.4.2 inside the Dockerfile.

Former gotchas:

- **Certbot never issues the real cert** (`nginx/entrypoint.sh:25` creates
  `/etc/letsencrypt/live/$DOMAIN`, then `docker-compose.prod.yml:59` tests
  `[ ! -d ... ]`, so `certonly` is always skipped). TLS mode serves a 1-day
  self-signed cert forever. Fix the condition before any real TLS deploy.
- **Proxy 502s after `web` is recreated**: no `resolver` in the proxy configs,
  so `proxy_pass http://web:80` resolves once at config load; the 6h reload
  loop exists only in the TLS branch.
