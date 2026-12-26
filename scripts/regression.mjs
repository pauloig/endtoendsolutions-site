/*
 * Front-end regression checks for the CTA colours, the About band width and
 * the language switcher paths.
 *
 * It is self-contained: it serves `dist/` over a local HTTP server and drives a
 * headless Chrome through the DevTools Protocol (no extra dependencies). Run it
 * after `pnpm build`:
 *
 *   pnpm build && node scripts/regression.mjs
 *
 * Set CHROME_BIN if Chrome/Chromium is not on PATH. Pass group names to run
 * only those (seo, colors, links, header, layout, banner, forms, process, sections,
 * language, neura, reload, csp), e.g. to run several at once: node scripts/regression.mjs layout
 *
 * Colours asserted:
 *   - primary CTA (hero): #7b2ff0 background, white text, both themes.
 *   - on-gradient CTA (About band): white background, #1b1830 text, both themes.
 * It also checks the built SEO tags, the sitemap, that the hero CTA stays above
 * the fold on small phones and that nothing contacts Google before consent. The
 * consent check only means something when PUBLIC_GA_MEASUREMENT_ID was set at
 * build time, and the contact form checks need PUBLIC_WEB3FORMS_ACCESS_KEY.
 * The colours must hold at load, one second later and after the contact form has been
 * scrolled into view — i.e. they must not drift after hydration.
 */
import { createServer } from "node:http";
import { readFile, mkdtemp, rm } from "node:fs/promises";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { join, extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL("../", import.meta.url)));
const DIST = join(ROOT, "dist");

const PRIMARY_BG = "rgb(123, 47, 240)"; // #7b2ff0
const PRIMARY_TEXT = "rgb(255, 255, 255)"; // #ffffff
const ON_GRADIENT_BG = "rgb(255, 255, 255)"; // #ffffff
const ON_GRADIENT_TEXT = "rgb(27, 24, 48)"; // #1b1830

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};

const groups = process.argv.slice(2);
const runs = (group) => groups.length === 0 || groups.includes(group);

const failures = [];
const check = (condition, message) => {
  console.log(`  ${condition ? "ok  " : "FAIL"} ${message}`);
  if (!condition) failures.push(message);
};

function startServer() {
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost");
    const pathname = decodeURIComponent(url.pathname);
    let file = join(DIST, pathname);
    if (pathname.endsWith("/") || !extname(pathname)) file = join(file, "index.html");
    try {
      const body = await readFile(file);
      res.writeHead(200, {
        "content-type": MIME[extname(file)] || "application/octet-stream",
        "cache-control": "no-store",
      });
      res.end(body);
    } catch {
      res.writeHead(404, { "content-type": "text/html" });
      res.end(await readFile(join(DIST, "404.html")).catch(() => "not found"));
    }
  });
  return new Promise((ok) => server.listen(0, "127.0.0.1", () => ok(server)));
}

async function findChrome() {
  const candidates = [
    process.env.CHROME_BIN,
    "google-chrome",
    "google-chrome-stable",
    "chromium",
    "chromium-browser",
  ].filter(Boolean);
  for (const bin of candidates) {
    const found = await new Promise((ok) => {
      const p = spawn(bin, ["--version"], { stdio: "ignore" });
      p.on("error", () => ok(false));
      p.on("exit", (code) => ok(code === 0));
    });
    if (found) return bin;
  }
  return null;
}

async function waitForDevtoolsPort(profileDir, timeout = 15000) {
  const file = join(profileDir, "DevToolsActivePort");
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try {
      const port = Number((await readFile(file, "utf8")).split("\n")[0]);
      if (port) return port;
    } catch {}
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error("Chrome DevTools port never appeared");
}

async function connect(port) {
  const target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(
    (t) => t.type === "page" && t.webSocketDebuggerUrl,
  );
  if (!target) throw new Error("no page target");

  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((ok, no) => {
    ws.addEventListener("open", ok, { once: true });
    ws.addEventListener("error", no, { once: true });
  });

  let nextId = 1;
  const pending = new Map();
  const listeners = new Map();
  ws.addEventListener("message", (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(JSON.stringify(msg.error)));
      else resolve(msg.result);
    } else if (msg.method) {
      for (const l of listeners.get(msg.method) || []) l(msg.params);
    }
  });

  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = nextId++;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });

  const once = (method, timeout = 15000) =>
    new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`timeout ${method}`)), timeout);
      const handler = () => {
        clearTimeout(timer);
        listeners.get(method).delete(handler);
        resolve();
      };
      if (!listeners.has(method)) listeners.set(method, new Set());
      listeners.get(method).add(handler);
    });

  const on = (method, handler) => {
    if (!listeners.has(method)) listeners.set(method, new Set());
    listeners.get(method).add(handler);
  };

  return { send, once, on, close: () => ws.close() };
}

function initRecorder(selector, theme, expectLabel) {
  return `(function () {
    try {
      localStorage.setItem("e2e_theme", ${JSON.stringify(theme)});
      localStorage.removeItem("e2e_analytics_consent");
    } catch (e) {}
    var SEL = ${JSON.stringify(selector)};
    var LABEL = ${JSON.stringify(expectLabel)};
    window.__samples = [];
    function rec(label) {
      var el = document.querySelector(SEL);
      if (!el) return;
      var cs = getComputedStyle(el);
      window.__samples.push({ label: label, bg: cs.backgroundColor, color: cs.color });
      if (label === "DOMContentLoaded" || label === "load") {
        var text = el.textContent.trim();
        window.__samples.push({ label: label + ":label", text: text, matches: text === LABEL });
      }
    }
    document.addEventListener("DOMContentLoaded", function () { rec("DOMContentLoaded"); });
    window.addEventListener("load", function () { rec("load"); });
    setTimeout(function () { rec("+1000ms"); }, 1000);
  })();`;
}

async function sampleCta(ctx, base, url, theme, selector, expectLabel, expectedBg, expectedText) {
  const { identifier } = await ctx.send("Page.addScriptToEvaluateOnNewDocument", {
    source: initRecorder(selector, theme, expectLabel),
  });
  const loaded = ctx.once("Page.loadEventFired");
  await ctx.send("Page.navigate", { url });
  await loaded;
  await new Promise((r) => setTimeout(r, 1200));

  const samples = (await ctxEvaluate(ctx, "window.__samples")) || [];
  const labelSamples = samples.filter((s) => s.label.endsWith(":label"));
  const colorSamples = samples.filter((s) => !s.label.endsWith(":label"));

  // After the contact form scrolls into view (hydration).
  await ctxEvaluate(
    ctx,
    "(async () => { const el = document.querySelector('#contact'); if (el) el.scrollIntoView(); await new Promise(r=>setTimeout(r,600)); return true; })()",
  );
  const afterHydrate = await ctxEvaluate(
    ctx,
    `(() => { const el = document.querySelector(${JSON.stringify(selector)}); const cs = getComputedStyle(el); return { bg: cs.backgroundColor, color: cs.color }; })()`,
  );

  await ctx.send("Page.removeScriptToEvaluateOnNewDocument", { identifier });

  const tag = `${url.replace(base, "")} [${theme}]`;
  for (const s of colorSamples) {
    check(s.bg === expectedBg && s.color === expectedText, `${tag} ${s.label}: bg/color = ${s.bg} / ${s.color}`);
  }
  check(
    afterHydrate.bg === expectedBg && afterHydrate.color === expectedText,
    `${tag} after contact hydration: bg/color = ${afterHydrate.bg} / ${afterHydrate.color}`,
  );
  for (const s of labelSamples) {
    check(s.matches, `${tag} ${s.label}: single label "${s.text}"`);
  }
}

const ctxEvaluate = async (ctx, expression) => {
  const res = await ctx.send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (res.exceptionDetails) throw new Error(res.exceptionDetails.exception?.description || "eval error");
  return res.result.value;
};

const SITE = "https://endtoendsolutions.dev";
const PAGES = ["/", "/about/", "/neura/", "/work/", "/work/neura/", "/privacy-policy/"];

async function checkSeo() {
  console.log("SEO tags and sitemap");
  const sitemap = await readFile(join(DIST, "sitemap-0.xml"), "utf8");
  const entries = sitemap.split("<url>").slice(1);
  check(entries.length === PAGES.length * 2, `sitemap lists ${entries.length} pages`);

  for (const page of PAGES) {
    const en = `${SITE}${page}`;
    const es = `${SITE}/es${page}`;
    for (const [lang, url] of [["en", en], ["es", es]]) {
      const path = url.replace(SITE, "");
      const html = await readFile(join(DIST, path, "index.html"), "utf8");
      const title = html.match(/<title>(.*?)<\/title>/)[1];
      const description = html.match(/<meta name="description" content="(.*?)"/)[1];
      check(title.length < 60, `${path} title: ${title.length} characters`);
      check(description.length < 155, `${path} description: ${description.length} characters`);
      check(html.includes(`<link rel="canonical" href="${url}"`), `${path} canonical`);
      for (const [code, href] of [["en", en], ["es", es], ["x-default", en]]) {
        check(html.includes(`<link rel="alternate" hreflang="${code}" href="${href}"`), `${path} hreflang ${code}`);
      }
      check(html.includes(`property="og:locale" content="${lang === "en" ? "en_US" : "es_419"}"`), `${path} og:locale`);

      const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])["@graph"];
      const types = graph.map((node) => node["@type"]).join(", ");
      const expectedTypes = `Person, Organization, WebSite, WebPage${page === "/neura/" ? ", SoftwareApplication" : ""}`;
      check(types === expectedTypes && graph[3].inLanguage === lang, `${path} JSON-LD: ${types}`);

      const entry = entries.find((e) => e.includes(`<loc>${url}</loc>`)) ?? "";
      check(entry.includes(`hreflang="en" href="${en}"`) && entry.includes(`hreflang="es" href="${es}"`), `${path} sitemap pair`);
    }
  }

  const notFound = await readFile(join(DIST, "404.html"), "utf8");
  check(!/rel="(alternate|canonical)"/.test(notFound), "404 has no alternates or canonical");
}

async function checkLayout(ctx, base) {
  console.log("Hero CTA above the fold and no horizontal overflow");
  for (const [width, height] of [[320, 568], [375, 667], [390, 844], [768, 1024], [1280, 900]]) {
    await ctx.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 768 });
    for (const path of ["/", "/es/", "/about/", "/es/about/", "/neura/", "/es/neura/", "/work/", "/es/work/", "/work/neura/", "/es/work/neura/"]) {
      const loaded = ctx.once("Page.loadEventFired");
      await ctx.send("Page.navigate", { url: `${base}${path}` });
      await loaded;
      const box = await ctxEvaluate(ctx, `document.fonts.ready.then(() => ({
        bottom: Math.round(document.querySelector('main a[href$="#contact"], main a[href="#early-access"]').getBoundingClientRect().bottom),
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      }))`);
      if (!/about|work/.test(path)) check(box.bottom <= height, `${path} ${width}x${height}: CTA bottom at ${box.bottom}px`);
      check(box.overflow <= 0, `${path} ${width}x${height}: overflow ${box.overflow}px`);
    }
  }
}

async function checkCookieBanner(ctx, base) {
  console.log("Cookie banner clear of the hero CTA");
  for (const [width, height] of [[320, 568], [360, 640], [375, 667], [390, 844], [1280, 900]]) {
    await ctx.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 768 });
    for (const path of ["/", "/es/", "/neura/", "/es/neura/"]) {
      for (const paso of ["clear", "measure"]) {
        const loaded = ctx.once("Page.loadEventFired");
        await ctx.send("Page.navigate", { url: `${base}${path}` });
        await loaded;
        if (paso === "clear") await ctxEvaluate(ctx, "localStorage.removeItem('e2e_analytics_consent')");
      }
      const state = await ctxEvaluate(ctx, `document.fonts.ready.then(() => {
        const banner = document.getElementById('cookie-banner');
        const [reject, accept] = [...banner.querySelectorAll('button')].map((b) => b.getBoundingClientRect());
        return {
          shown: !banner.hidden,
          gap: Math.round(banner.firstElementChild.getBoundingClientRect().top - document.querySelector('main a[href="#contact"], main a[href="#early-access"]').getBoundingClientRect().bottom),
          sameSize: Math.abs(reject.width - accept.width) <= 2 && Math.abs(reject.height - accept.height) <= 2,
          link: banner.querySelectorAll('a').length > 0 && [...banner.querySelectorAll('a')].filter((a) => a.checkVisibility()).length === 1,
        };
      })`);
      check(state.shown && state.gap >= 0, `${path} ${width}x${height}: ${state.gap}px between the CTA and the banner`);
      check(state.sameSize && state.link, `${path} ${width}x${height}: equal buttons and one privacy link`);
    }
  }
}

async function checkHeader(ctx, base) {
  console.log("Header fits on one line and phone menu");
  for (const width of [320, 360, 375, 390, 639, 640, 768, 820, 1023, 1024, 1280]) {
    await ctx.send("Emulation.setDeviceMetricsOverride", { width, height: 800, deviceScaleFactor: 1, mobile: width < 768 });
    for (const path of ["/work/", "/es/work/"]) {
      const loaded = ctx.once("Page.loadEventFired");
      await ctx.send("Page.navigate", { url: `${base}${path}` });
      await loaded;
      const header = await ctxEvaluate(ctx, `document.fonts.ready.then(() => {
        const logo = document.querySelector('header img');
        const lines = (e) => {
          const range = document.createRange();
          range.selectNodeContents(e);
          return new Set([...range.getClientRects()].map((b) => Math.round(b.top))).size;
        };
        const links = [...document.querySelectorAll('header nav a')].filter((a) => a.checkVisibility());
        return {
          split: links.filter((a) => lines(a) > 1).map((a) => a.textContent.trim()).join(', '),
          links: links.length,
          logo: Math.abs(logo.offsetWidth / logo.offsetHeight - logo.naturalWidth / logo.naturalHeight) < 0.1,
          height: document.querySelector('header').offsetHeight,
        };
      })`);
      const expected = width < 640 ? 1 : width < 1024 ? 4 : 5;
      check(header.links === expected && !header.split, `${path} ${width}px: ${header.links} links, split: ${header.split || "none"}`);
      check(header.logo && header.height <= 62, `${path} ${width}px: logo keeps its shape, header ${header.height}px`);
    }
  }

  await ctx.send("Emulation.setDeviceMetricsOverride", { width: 320, height: 568, deviceScaleFactor: 1, mobile: true });
  for (const [path, expected] of [["/", "About, Neura, Work"], ["/es/", "Sobre mí, Neura, Trabajo"]]) {
    const loaded = ctx.once("Page.loadEventFired");
    await ctx.send("Page.navigate", { url: `${base}${path}` });
    await loaded;
    const menu = await ctxEvaluate(ctx, `(() => {
      const menu = document.querySelector('#site-menu');
      const summary = menu.querySelector('summary');
      summary.click();
      const links = [...menu.querySelectorAll('a')];
      const inside = links.every((a) => { const b = a.getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth && b.height >= 40; });
      const names = links.filter((a) => a.checkVisibility()).map((a) => a.textContent.trim()).join(', ');
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      const escape = !menu.open && document.activeElement === summary;
      summary.click();
      document.querySelector('main').click();
      return { names, inside, escape, outside: !menu.open };
    })()`);
    check(menu.names === expected && menu.inside, `${path} menu: ${menu.names}`);
    check(menu.escape && menu.outside, `${path} menu closes with Escape and with a tap outside`);
  }
}

async function checkContactForm(ctx, base) {
  console.log("Contact form topics");
  for (const [path, expected] of [["/", "A project, A role, Neura"], ["/es/", "Un proyecto, Un puesto, Neura"]]) {
    const loaded = ctx.once("Page.loadEventFired");
    await ctx.send("Page.navigate", { url: `${base}${path}` });
    await loaded;
    const topics = await ctxEvaluate(ctx, `(async () => {
      document.querySelector('#contact').scrollIntoView();
      await new Promise((r) => setTimeout(r, 600));
      if (!document.querySelector('#contact form')) return null;
      return [...document.querySelectorAll('#contact [name="topic"]')].map((i) => i.labels[0].textContent.trim()).join(', ');
    })()`);
    if (topics === null) console.log(`  skip ${path}: built without a Web3Forms key`);
    else check(topics === expected, `${path} topics: ${topics}`);
  }
}

async function checkProcess(ctx, base) {
  console.log("Process section and hero motion");
  const open = async (path, { width, height, motion = "no-preference", scripts = true }) => {
    await ctx.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 768 });
    await ctx.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: motion }] });
    await ctx.send("Emulation.setScriptExecutionDisabled", { value: !scripts });
    const loaded = ctx.once("Page.loadEventFired");
    await ctx.send("Page.navigate", { url: `${base}${path}` });
    await loaded;
    await ctxEvaluate(ctx, "document.fonts.ready.then(() => true)");
  };
  const read = `(() => {
    const root = document.querySelector('[data-process]');
    const stages = [...root.querySelectorAll('[data-process-stage]')];
    return {
      active: stages.findIndex((s) => s.hasAttribute('data-active')) + 1,
      shown: stages.map((s) => Number(getComputedStyle(s).opacity) * Number(getComputedStyle(s.querySelector('[data-process-text]')).opacity) === 1 ? 1 : 0).join(''),
      pinned: getComputedStyle(root.querySelector('[data-process-pin]')).position === 'sticky',
      focusable: root.querySelectorAll('a, button, input, [tabindex]').length,
    };
  })()`;
  const scrollTo = async (progress, wait = 500) => {
    await ctxEvaluate(ctx, `(async () => {
      const root = document.querySelector('[data-process]');
      const top = root.getBoundingClientRect().top + scrollY;
      scrollTo({ top: top + (root.offsetHeight - innerHeight) * ${progress}, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, ${wait}));
    })()`);
  };

  for (const path of ["/", "/es/"]) {
    await open(path, { width: 1280, height: 900 });
    const button = await ctxEvaluate(ctx, `(() => {
      const button = document.querySelector('main a[href="#contact"]');
      const box = button.getBoundingClientRect();
      return document.elementFromPoint(box.x + 20, box.y + 12) === button;
    })()`);
    check(button, `${path} hero button receives the click`);
    await new Promise((r) => setTimeout(r, 1200));
    const title = await ctxEvaluate(ctx, "document.querySelector('h1').childElementCount");
    check(title === 0, `${path} headline goes back to plain text`);

    const seen = [];
    for (const progress of [0, 0.3, 0.5, 0.7, 0.95]) {
      await scrollTo(progress);
      const state = await ctxEvaluate(ctx, read);
      seen.push(`${state.active}:${state.shown}`);
    }
    check(seen.join(" ") === "1:10000 2:01000 3:00100 4:00010 5:00001", `${path} stages follow the scroll: ${seen.join(" ")}`);
    for (const progress of [0.7, 0.1, 0.9, 0.3]) await scrollTo(progress, 40);
    await scrollTo(0.3);
    const fast = await ctxEvaluate(ctx, read);
    check(fast.active === 2 && fast.shown === "01000", `${path} fast scroll settles: ${fast.active}:${fast.shown}`);
    check(fast.pinned && fast.focusable === 0, `${path} pinned panel holds nothing focusable`);

    await ctx.send("Emulation.setDeviceMetricsOverride", { width: 800, height: 900, deviceScaleFactor: 1, mobile: false });
    await new Promise((r) => setTimeout(r, 300));
    const narrow = await ctxEvaluate(ctx, read);
    check(!narrow.pinned && narrow.shown === "11111", `${path} resized to 800px: plain list`);

    for (const [width, height] of [[1024, 544], [1280, 600]]) {
      await open(path, { width, height });
      await scrollTo(0.5);
      const low = await ctxEvaluate(ctx, `(() => {
        const boxes = [...document.querySelectorAll('[data-process-pin] h2, [data-process-body], [data-process-stage] h3, [data-process-text]')].map((e) => e.getBoundingClientRect());
        return boxes.every((b) => b.top >= 56 && b.bottom <= innerHeight);
      })()`);
      check((await ctxEvaluate(ctx, read)).pinned && low, `${path} ${width}x${height} stages fit while pinned`);
    }

    await open(path, { width: 1280, height: 900, motion: "reduce" });
    const calm = await ctxEvaluate(ctx, read);
    check(!calm.pinned && calm.shown === "11111", `${path} reduced motion: plain list`);

    await open(path, { width: 1280, height: 900, scripts: false });
    const bare = await ctxEvaluate(ctx, read);
    check(!bare.pinned && bare.shown === "11111", `${path} without JavaScript: plain list`);

    await open(path, { width: 390, height: 844 });
    await scrollTo(1, 600);
    const phone = await ctxEvaluate(ctx, read);
    check(!phone.pinned && phone.shown === "11111", `${path} 390px: every stage has appeared`);
  }

  const lit = "[...document.querySelectorAll('[data-diagram] [data-node]')].map((n) => Math.round(getComputedStyle(n).opacity)).join('')";
  for (const path of ["/work/neura/", "/es/work/neura/"]) {
    await open(path, { width: 1280, height: 900 });
    // Until the first frame the scroll timeline is inactive and every node reads as lit.
    await ctxEvaluate(ctx, "new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true))))");
    const start = await ctxEvaluate(ctx, lit);
    await ctxEvaluate(ctx, "scrollTo({ top: (document.documentElement.scrollHeight - innerHeight) * 0.65, behavior: 'instant' }), new Promise((r) => setTimeout(r, 300))");
    const end = await ctxEvaluate(ctx, lit);
    check(start === "00000" && end === "11111", `${path} diagram fills with the scroll: ${start} to ${end}`);
    await open(path, { width: 1280, height: 900, motion: "reduce" });
    const calm = await ctxEvaluate(ctx, lit);
    check(calm === "11111", `${path} reduced motion: diagram complete`);
  }
  await ctx.send("Emulation.setEmulatedMedia", { features: [] });
}

async function checkSections(ctx, base) {
  console.log("Scroll-linked Home sections");
  const targets = {
    "service lines": "#services [data-row-line]",
    "service text": "#services [data-row-text]",
    "work title": "#selected-work [data-lit-word]",
    principles: "[data-principles] > li",
    "contact band": "#contact [data-band-layer]",
  };
  const read = (selector, scroll) => `(async () => {
    const items = [...document.querySelectorAll(${JSON.stringify(selector)})];
    const settled = (el) => {
      const { opacity, transform } = getComputedStyle(el);
      return opacity === '1' && (transform === 'none' || transform === 'matrix(1, 0, 0, 1, 0, 0)');
    };
    if (${scroll}) {
      items.at(-1).scrollIntoView({ block: items.at(-1).offsetHeight > innerHeight ? 'start' : 'center', behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 200));
    }
    return { total: items.length, done: items.filter(settled).length };
  })()`;
  const open = async (path, width, height, motion) => {
    await ctx.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 768 });
    await ctx.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: motion }] });
    const loaded = ctx.once("Page.loadEventFired");
    await ctx.send("Page.navigate", { url: `${base}${path}` });
    await loaded;
    await ctxEvaluate(ctx, "document.fonts.ready.then(() => true)");
  };

  for (const path of ["/", "/es/"]) {
    for (const [width, height] of [[1280, 900], [390, 844]]) {
      const size = `${path} ${width}px`;
      await open(path, width, height, "no-preference");
      for (const [name, selector] of Object.entries(targets)) {
        await ctxEvaluate(ctx, "scrollTo({ top: 0, behavior: 'instant' }), new Promise((r) => setTimeout(r, 200))");
        const before = await ctxEvaluate(ctx, read(selector, false));
        const after = await ctxEvaluate(ctx, read(selector, true));
        check(
          before.total > 0 && before.done === 0 && after.done === after.total,
          `${size} ${name}: ${before.done}/${before.total} before, ${after.done}/${after.total} in view`,
        );
      }
      await ctxEvaluate(ctx, "document.querySelector('#contact').scrollIntoView({ behavior: 'instant' }), new Promise((r) => setTimeout(r, 200))");
      const band = await ctxEvaluate(ctx, read(targets["contact band"], false));
      check(band.done === 1, `${size} contact band is full size at #contact`);

      await open(path, width, height, "reduce");
      const calm = await ctxEvaluate(ctx, read(Object.values(targets).join(", "), false));
      check(calm.total > 0 && calm.done === calm.total, `${size} reduced motion: ${calm.done}/${calm.total} complete`);
    }
  }

  const chat = `(() => {
    const root = document.querySelector('#neura');
    const demo = root.querySelector('[data-demo]').getBoundingClientRect();
    return {
      shown: [...root.querySelectorAll('[data-step]')].map((e) => (Number(getComputedStyle(e).opacity) === 1 ? 1 : 0)).join(''),
      pinned: getComputedStyle(root.querySelector('[data-neura-pin]')).position === 'sticky',
      fits: demo.top >= 56 && demo.bottom <= innerHeight,
      button: !!root.querySelector('[data-demo-toggle]'),
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  })()`;
  const chatAt = async (progress) => {
    await ctxEvaluate(ctx, `(() => {
      const root = document.querySelector('#neura');
      const top = root.getBoundingClientRect().top + scrollY;
      scrollTo({ top: top + (root.offsetHeight - innerHeight) * ${progress}, behavior: 'instant' });
      return new Promise((r) => setTimeout(r, 200));
    })()`);
    return ctxEvaluate(ctx, chat);
  };
  for (const path of ["/", "/es/"]) {
    await open(path, 1280, 900, "no-preference");
    const seen = [];
    for (const progress of [0, 0.2, 0.35, 0.52, 0.65, 0.78, 1, 0.52, 0]) seen.push((await chatAt(progress)).shown);
    check(
      seen.join(" ") === "1000000 1100000 1110000 1111000 1111100 1111110 1111111 1111000 1000000",
      `${path} Neura chat follows the scroll both ways: ${seen.join(" ")}`,
    );
    for (const [width, height] of [[1024, 544], [1280, 600], [1280, 720], [1280, 900]]) {
      await open(path, width, height, "no-preference");
      const state = await chatAt(0.5);
      check(state.pinned && state.fits && !state.button && state.overflow <= 0, `${path} ${width}x${height} Neura chat fits while pinned`);
    }
    await open(path, 390, 844, "no-preference");
    const before = await ctxEvaluate(ctx, chat);
    await ctxEvaluate(ctx, "scrollTo({ top: document.querySelectorAll('#neura [data-step]')[2].getBoundingClientRect().top + scrollY - innerHeight * 0.6, behavior: 'instant' }), new Promise((r) => setTimeout(r, 200))");
    const middle = await ctxEvaluate(ctx, chat);
    await ctxEvaluate(ctx, "document.querySelector('#neura [data-step=card]').scrollIntoView({ block: 'center', behavior: 'instant' }), new Promise((r) => setTimeout(r, 200))");
    const after = await ctxEvaluate(ctx, chat);
    check(!after.pinned && before.shown === "0000000" && /^111.*0$/.test(middle.shown) && after.shown === "1111111" && after.overflow <= 0, `${path} 390px Neura chat: ${before.shown}, ${middle.shown}, ${after.shown}`);
    await open(path, 1280, 900, "reduce");
    const calm = await ctxEvaluate(ctx, chat);
    check(!calm.pinned && calm.shown === "1111111", `${path} reduced motion: Neura chat complete`);
  }

  for (const path of ["/about/", "/work/", "/work/neura/", "/neura/"]) {
    await open(path, 1280, 1400, "no-preference");
    await ctxEvaluate(ctx, "scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }), new Promise((r) => setTimeout(r, 200))");
    const band = await ctxEvaluate(ctx, read("[data-band-layer]", false));
    check(band.total === 1 && band.done === 1, `${path} band is full size at the end of the page`);
  }
  await ctx.send("Emulation.setEmulatedMedia", { features: [] });
}

async function checkLanguageHint(ctx, base) {
  console.log("Language suggestion bar and focus");
  await ctx.send("Emulation.setDeviceMetricsOverride", { width: 320, height: 568, deviceScaleFactor: 1, mobile: true });
  const { userAgent } = await ctx.send("Browser.getVersion");
  const open = async (path) => {
    const loaded = ctx.once("Page.loadEventFired");
    await ctx.send("Page.navigate", { url: `${base}${path}` });
    await loaded;
  };
  const visible = () => ctxEvaluate(ctx, "!document.getElementById('language-hint').hidden");
  for (const [language, path, other] of [["es-GT", "/", "/es/"], ["en-US", "/es/neura/", "/neura/"]]) {
    await ctx.send("Emulation.setUserAgentOverride", { userAgent, acceptLanguage: language });
    await open(path);
    await ctxEvaluate(ctx, "localStorage.clear()");
    await open(path);
    const before = await visible();
    const hidden = await ctxEvaluate(ctx, `(async () => {
      const bad = [];
      const banner = document.getElementById('cookie-banner');
      for (const el of document.querySelectorAll('main a, main button')) {
        if (!el.getClientRects().length || getComputedStyle(el).visibility === 'hidden') continue;
        el.focus({ preventScroll: true });
        el.scrollIntoView({ block: 'nearest', behavior: 'instant' });
        const box = el.getBoundingClientRect();
        if (box.top < document.querySelector('header').getBoundingClientRect().bottom - 1 || box.bottom > banner.getBoundingClientRect().top + 1) bad.push(el.textContent.trim());
      }
      return bad.join(', ');
    })()`);
    check(hidden === "", `${path} focus clear of the header and the banner ${hidden}`);
    await ctxEvaluate(ctx, "document.querySelector('[data-consent-choice=denied]').click()");
    check(!before && (await visible()), `${path} [${language}] bar appears only after the cookie choice`);
    await open(path);
    const state = await ctxEvaluate(ctx, `({
      path: location.pathname,
      href: document.querySelector('#language-hint a').getAttribute('href'),
      cta: Math.round(document.querySelector('main a[href="#contact"], main a[href="#early-access"]').getBoundingClientRect().bottom),
    })`);
    check(state.path === path && state.href === other, `${path} [${language}] no redirect, links to ${state.href}`);
    check(state.cta <= 568, `${path} 320x568 with the bar: CTA bottom at ${state.cta}px`);
    await open(other);
    check(!(await visible()), `${other} [${language}] no bar on the matching language`);
    await open(path);
    await ctxEvaluate(ctx, "document.querySelector('#language-hint button').click()");
    await open(path);
    check(!(await visible()), `${path} [${language}] stays dismissed`);
  }
  await ctx.send("Emulation.setUserAgentOverride", { userAgent, acceptLanguage: "en-US" });
}

async function checkNeura(ctx, base) {
  console.log("Neura form and demo");
  await ctx.send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
  for (const path of ["/neura/", "/es/neura/"]) {
    const loaded = ctx.once("Page.loadEventFired");
    await ctx.send("Page.navigate", { url: `${base}${path}` });
    await loaded;
    const demo = await ctxEvaluate(ctx, `(async () => {
      const root = document.querySelector('[data-demo]');
      const button = root.querySelector('[data-demo-toggle]');
      const opacities = () => [...root.querySelectorAll('[data-step]')].map((e) => Number(getComputedStyle(e).opacity));
      const height = root.offsetHeight;
      const start = opacities().at(-1);
      const pause = button.textContent.trim();
      const deadline = Date.now() + 10000;
      while (button.textContent.trim() === pause && Date.now() < deadline) await new Promise((r) => setTimeout(r, 100));
      return { start, end: opacities().every((o) => o === 1), pause, replay: button.textContent.trim(), stable: root.offsetHeight === height };
    })()`);
    check(demo.start === 0 && demo.end, `${path} demo plays to the final state`);
    check(demo.stable, `${path} demo keeps its height`);
    check(demo.pause !== demo.replay, `${path} demo button: ${demo.pause} / ${demo.replay}`);

    const names = await ctxEvaluate(ctx, `(async () => {
      document.querySelector('#early-access').scrollIntoView({ behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 600));
      const form = document.querySelector('#early-access form');
      return form && [...form.elements].filter((e) => e.name && e.name !== 'botcheck').map((e) => e.name + (e.required ? '' : '?')).join(', ');
    })()`);
    if (names === null) console.log(`  skip ${path}: built without a Web3Forms key`);
    else check(names === "name, phone, email?, business, message", `${path} fields: ${names}`);
  }
}

async function checkReload(ctx, base) {
  console.log("Scroll position on reload and back");
  const load = async (action) => {
    const loaded = ctx.once("Page.loadEventFired");
    await action();
    await loaded;
    await new Promise((r) => setTimeout(r, 500));
  };
  const scrollDown = () => ctxEvaluate(ctx, "scrollTo({ top: 1500, behavior: 'instant' }), new Promise((r) => setTimeout(r, 300))");
  for (const path of ["/", "/es/"]) {
    await load(() => ctx.send("Page.navigate", { url: `${base}${path}` }));
    await scrollDown();
    await load(() => ctx.send("Page.reload"));
    const reloaded = await ctxEvaluate(ctx, "scrollY");
    check(reloaded === 0, `${path} a reload starts at the top: ${reloaded}`);
    await scrollDown();
    await load(() => ctx.send("Page.navigate", { url: `${base}/privacy-policy/` }));
    await ctxEvaluate(ctx, "history.back()").catch(() => {});
    await new Promise((r) => setTimeout(r, 1000));
    const back = await ctxEvaluate(ctx, "({ path: location.pathname, y: Math.round(scrollY) })");
    check(back.path === path && Math.abs(back.y - 1500) <= 2, `${path} going back keeps the position: ${back.y}`);
  }
}

async function checkCsp(ctx, base) {
  console.log("Content Security Policy");
  await ctx.send("Page.addScriptToEvaluateOnNewDocument", {
    source: `window.__blocked = [];
      document.addEventListener("securitypolicyviolation", (e) => window.__blocked.push(e.effectiveDirective + " " + e.blockedURI));`,
  });
  const external = new Set();
  ctx.on("Fetch.requestPaused", ({ requestId, request }) => {
    const { hostname } = new URL(request.url);
    external.add(hostname);
    const google = "fetch('https://region1.google-analytics.com/g/collect', { method: 'POST' }); new Image().src = 'https://www.google-analytics.com/g/collect';";
    const script = hostname === "www.googletagmanager.com";
    ctx.send("Fetch.fulfillRequest", {
      requestId,
      responseCode: 200,
      responseHeaders: [
        { name: "Access-Control-Allow-Origin", value: "*" },
        { name: "Content-Type", value: script ? "text/javascript" : "application/json" },
      ],
      body: Buffer.from(script ? google : '{"success":true}').toString("base64"),
    }).catch(() => {});
  });
  await ctx.send("Fetch.enable", { patterns: [{ urlPattern: "https://*" }] });
  await ctx.send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });

  const open = async (path) => {
    const loaded = ctx.once("Page.loadEventFired");
    await ctx.send("Page.navigate", { url: `${base}${path}` });
    await loaded;
  };
  for (const page of [...PAGES, "/404.html"]) {
    for (const path of page === "/404.html" ? [page] : [page, `/es${page}`]) {
      await open(path);
      await ctxEvaluate(ctx, "localStorage.clear()");
      await open(path);
      external.clear();
      const state = await ctxEvaluate(ctx, `(async () => {
        const wait = (ms) => new Promise((r) => setTimeout(r, ms));
        const banner = document.getElementById("cookie-banner");
        const shown = !!banner && !banner.hidden;
        document.querySelector("[data-consent-choice=granted]").click();
        for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight) {
          scrollTo({ top: y, behavior: "instant" });
          await wait(60);
        }
        const form = document.querySelector("form");
        let sent = null;
        if (form) {
          form.scrollIntoView({ behavior: "instant" });
          await wait(600);
          for (const field of form.querySelectorAll("input:not([type=radio]):not([type=checkbox]), textarea")) {
            field.value = field.type === "email" ? "test@example.com" : "Test";
          }
          form.requestSubmit();
          await wait(500);
          sent = form.elements.message.value === "";
        }
        await wait(200);
        const meta = document.querySelector("meta[http-equiv=Content-Security-Policy]");
        const first = document.querySelector("script");
        const before = !!meta && !!(meta.compareDocumentPosition(first) & Node.DOCUMENT_POSITION_FOLLOWING);
        const blocked = [...window.__blocked];
        const injected = document.createElement("script");
        injected.textContent = "window.__injected = true";
        document.head.append(injected);
        return { shown, sent, before, blocked, injected: !!window.__injected, ga: typeof window.__e2eLoadGA === "function" };
      })()`);
      check(state.before && state.blocked.length === 0, `${path} nothing blocked ${state.blocked.join(", ")}`);
      check(!state.injected, `${path} an injected inline script does not run`);
      check(state.shown && state.ga, `${path} inline scripts run: cookie banner and analytics loader`);
      if (state.sent !== null) {
        check(external.has("api.web3forms.com") && state.sent, `${path} form goes out and is cleared`);
      }
      if (external.has("www.googletagmanager.com")) {
        check(external.has("region1.google-analytics.com") && external.has("www.google-analytics.com"), `${path} analytics can send after consent`);
      } else console.log(`  skip ${path} analytics: built without a GA ID`);
    }
  }
  await ctx.send("Fetch.disable");
}

async function main() {
  const chrome = await findChrome();
  if (!chrome) {
    console.error("No Chrome/Chromium found. Set CHROME_BIN to run the regression.");
    process.exit(2);
  }

  if (runs("seo")) await checkSeo();

  const server = await startServer();
  const base = `http://127.0.0.1:${server.address().port}`;
  const profileDir = await mkdtemp(join(tmpdir(), "e2e-regression-"));
  const chromeProc = spawn(
    chrome,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-sandbox",
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-dev-shm-usage",
      `--user-data-dir=${profileDir}`,
      "--remote-debugging-port=0",
      "about:blank",
    ],
    { stdio: "ignore" },
  );

  let ctx;
  try {
    ctx = await connect(await waitForDevtoolsPort(profileDir));
    await ctx.send("Page.enable");
    await ctx.send("Runtime.enable");
    await ctx.send("DOM.enable");
    await ctx.send("CSS.enable");
    await ctx.send("Network.enable");
    const googleRequests = [];
    ctx.on("Network.requestWillBeSent", ({ request }) => {
      if (/googletagmanager|google-analytics/.test(request.url)) googleRequests.push(request.url);
    });
    await ctx.send("Network.setCacheDisabled", { cacheDisabled: true });
    await ctx.send("Emulation.setDeviceMetricsOverride", {
      width: 1280,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });

    if (runs("colors")) {
      console.log("Primary CTA (hero)");
      for (const [lang, url] of [
        ["en", `${base}/`],
        ["es", `${base}/es/`],
      ]) {
        const expect = lang === "en" ? "Start a conversation" : "Hablemos de tu proyecto";
        for (const theme of ["light", "dark"]) {
          await sampleCta(ctx, base, url, theme, 'main a[href$="#contact"]', expect, PRIMARY_BG, PRIMARY_TEXT);
        }
      }

      console.log("On-gradient CTA (About band) + band width");
      for (const [lang, url] of [
        ["en", `${base}/about/`],
        ["es", `${base}/es/about/`],
      ]) {
        const expect = lang === "en" ? "Start a conversation" : "Hablemos de tu proyecto";
        for (const theme of ["light", "dark"]) {
          await sampleCta(ctx, base, url, theme, 'main a[href$="#contact"]', expect, ON_GRADIENT_BG, ON_GRADIENT_TEXT);
        }
        const aboutLoaded = ctx.once("Page.loadEventFired");
        await ctx.send("Page.navigate", { url });
        await aboutLoaded;
        const geo = await ctxEvaluate(
          ctx,
          `(() => {
            const a = document.querySelector('article').getBoundingClientRect();
            const b = document.querySelector('.bg-brand-gradient-band').parentElement.getBoundingClientRect();
            return { ax: Math.round(a.x), aw: Math.round(a.width), bx: Math.round(b.x), bw: Math.round(b.width) };
          })()`,
        );
        check(
          geo.ax === geo.bx && geo.aw === geo.bw,
          `${url.replace(base, "")} band matches reading column (article ${geo.aw}px @${geo.ax} vs band ${geo.bw}px @${geo.bx})`,
        );
      }
    }

    if (runs("links")) {
      console.log("Language switcher round-trip");
      const switches = [
        ["/", "/es/"],
        ["/es/", "/"],
        ["/about/", "/es/about/"],
        ["/es/about/", "/about/"],
        ["/neura/", "/es/neura/"],
        ["/es/neura/", "/neura/"],
        ["/work/", "/es/work/"],
        ["/es/work/", "/work/"],
        ["/work/neura/", "/es/work/neura/"],
        ["/es/work/neura/", "/work/neura/"],
        ["/privacy-policy/", "/es/privacy-policy/"],
        ["/es/privacy-policy/", "/privacy-policy/"],
      ];
      for (const [from, to] of switches) {
        const swLoaded = ctx.once("Page.loadEventFired");
        await ctx.send("Page.navigate", { url: `${base}${from}` });
        await swLoaded;
        const href = await ctxEvaluate(ctx, `document.querySelector('[data-lang-switch]')?.getAttribute('href')`);
        check(href === to, `${from} -> ${href} (expected ${to})`);
      }
    }

    if (runs("header")) await checkHeader(ctx, base);
    if (runs("layout")) await checkLayout(ctx, base);
    if (runs("banner")) await checkCookieBanner(ctx, base);
    if (runs("forms")) await checkContactForm(ctx, base);
    if (runs("process")) await checkProcess(ctx, base);
    if (runs("sections")) await checkSections(ctx, base);
    if (runs("language")) await checkLanguageHint(ctx, base);
    if (runs("neura")) await checkNeura(ctx, base);
    if (runs("reload")) await checkReload(ctx, base);

    console.log("Consent");
    const loaderReady = await ctxEvaluate(ctx, "typeof window.__e2eLoadGA === 'function'");
    if (!loaderReady) console.log("  note: built without a GA ID, so this check proves little");
    check(googleRequests.length === 0, `requests to Google before consent: ${googleRequests.length}`);
    // Last, because it accepts the cookies.
    if (runs("csp")) await checkCsp(ctx, base);
  } finally {
    try {
      ctx?.close();
    } catch {}
    chromeProc.kill("SIGKILL");
    await new Promise((r) => {
      chromeProc.once("exit", r);
      setTimeout(r, 2000);
    });
    server.close();
    await rm(profileDir, { recursive: true, force: true, maxRetries: 5 }).catch(() => {});
  }

  console.log("");
  if (failures.length) {
    console.log(`${failures.length} check(s) failed.`);
    process.exit(1);
  }
  console.log("All regression checks passed.");
}

await main();
