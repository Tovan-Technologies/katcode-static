"use strict";
// KATCODE original-source extractor. No auth/private pages are exported.
// Requires installed project dependency parse5 v8 and Node.js 20+.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const zlib = require("node:zlib");
const SRC = __dirname;
const FRAG = path.join(SRC, "_includes", "fragments");
const args = process.argv.slice(2);
const arg = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const source = arg("--source");
const force = args.includes("--force");
if (!source || !fs.existsSync(source)) throw new Error('Provide --source "/absolute/path/KATCODE.html"');
const hash = b => crypto.createHash("sha256").update(b).digest("hex");
const exists = f => fs.existsSync(f);
const draft = new Map();
const assetCache = new Map();
const generated = new Set();
const formatFiles = new Set();
function output(rel, content, formatted = true) {
  if (draft.has(rel) && !Buffer.from(draft.get(rel)).equals(Buffer.from(content)))
    throw new Error(`Conflicting output: ${rel}`);
  draft.set(rel, content);
  generated.add(rel);
  if (formatted && /\.(?:html|css|js|cjs)$/.test(rel)) formatFiles.add(rel);
}
function unpack(html, type) {
  const pattern = new RegExp(`<script\\s+type=["']${type}["']\\s*>([\\s\\S]*?)<\\/script>`, "i");
  const match = html.match(pattern);
  if (!match) throw new Error(`Bundle is missing ${type}`);
  return JSON.parse(match[1]);
}
function decodeAsset(asset) {
  const bytes = Buffer.from(asset.data, "base64");
  return asset.compressed ? zlib.gunzipSync(bytes) : bytes;
}
function children(node) { return node.childNodes || []; }
function walk(root, fn) { fn(root); for (const c of children(root)) walk(c, fn); }
function findAll(root, tag) { const out = []; walk(root, n => { if (n.tagName === tag) out.push(n); }); return out; }
function attr(node, name) { return (node.attrs || []).find(a => a.name === name)?.value || ""; }
function required(items, count, label) {
  if (items.length !== count) throw new Error(`${label}: expected ${count}, found ${items.length}`);
  return items[0];
}
function range(n) {
  if (!n?.sourceCodeLocation?.startOffset && n?.sourceCodeLocation?.startOffset !== 0)
    throw new Error(`Missing source offsets for ${n?.tagName}`);
  return [n.sourceCodeLocation.startOffset, n.sourceCodeLocation.endOffset];
}
function raw(text, node) { const [a,b] = range(node); return text.slice(a,b); }
function edit(text, changes, label = "source") {
  let last = text.length;
  for (const p of changes.slice().sort((a,b) => b.start - a.start)) {
    if (p.end > last || p.start < 0 || p.end > text.length || p.start > p.end)
      throw new Error(`Overlapping or invalid edit in ${label}`);
    text = text.slice(0,p.start) + p.value + text.slice(p.end);
    last = p.start;
  }
  return text;
}
function rewriteAssets(text, uuids) {
  return text.replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi,
    v => uuids[v] || v);
}
function collectAssets(manifest, alias) {
  const urls = {}, byMime = {};
  const ext = {"font/woff2":"woff2", "image/png":"png", "image/jpeg":"jpg", "image/webp":"webp",
    "video/mp4":"mp4", "text/javascript":"js"};
  for (const [uuid, record] of Object.entries(manifest)) {
    const bytes = decodeAsset(record), digest = hash(bytes);
    const suffix = ext[record.mime];
    if (!suffix) throw new Error(`Unexpected asset type: ${record.mime}`);
    const rel = `assets/katcode/${digest}.${suffix}`;
    if (!assetCache.has(digest)) {
      output(rel, bytes, false);
      assetCache.set(digest, rel);
    }
    urls[uuid] = "/" + rel;
    (byMime[record.mime] ||= []).push({uuid, url: urls[uuid], text: suffix === "js" ? bytes.toString("utf8") : null});
  }
  const runtime = (byMime["text/javascript"] || []).filter(r => r.text.includes("GENERATED from dc-runtime"));
  required(runtime, 1, `${alias} DC runtime`);
  return { urls, runtime: runtime[0].url };
}
// Source-aware CSS tokenizer: preserves original rule text and its position.
function cssTokens(css) {
  const out=[];let start=0,depth=0,quote=null,comment=false,slash=false;
  for(let i=0;i<css.length;i++){
    const c=css[i],n=css[i+1];
    if(comment){ if(c==='*'&&n==='/'){comment=false;i++;} continue; }
    if(quote){ if(slash)slash=false;else if(c==='\\')slash=true;else if(c===quote)quote=null;continue; }
    if(c==='/'&&n==='*'){comment=true;i++;continue;}
    if(c==='"'||c==="'"){quote=c;continue;}
    if(c==='{')depth++;
    if(c==='}'){
      depth--;
      if(depth<0)throw new Error('Unbalanced CSS');
      if(depth===0){out.push({start,end:i+1,text:css.slice(start,i+1)});start=i+1;}
    }
    if(c===';'&&depth===0){out.push({start,end:i+1,text:css.slice(start,i+1)});start=i+1;}
  }
  if(depth||quote||comment)throw new Error('Incomplete CSS block');
  if(start<css.length)out.push({start,end:css.length,text:css.slice(start)});
  return out;
}
function pickCSS(css, predicate) {
  const selected=[], changes=[];
  for(const t of cssTokens(css))if(predicate(t.text.trim())){
    selected.push(t.text);
    changes.push({start:t.start,end:t.end,value:""});
  }
  return {rest:edit(css,changes,"CSS"), extracted:selected.join("")};
}
function extractJSFunction(code, name) {
  const re = new RegExp(`\\bconst\\s+${name}\\s*=\\s*\\([^)]*\\)\\s*=>\\s*\\{`,"g");
  const match = re.exec(code);
  if (!match) return null;
  let depth=1, quote=null, esc=false, comment="";
  let i=match.index+match[0].length;
  for(;i<code.length;i++){
    const c=code[i],n=code[i+1];
    if(comment==="line"){if(c==='\n')comment="";continue;}
    if(comment==="block"){if(c==='*'&&n==='/'){i++;comment="";}continue;}
    if(quote){if(esc)esc=false;else if(c==='\\')esc=true;else if(c===quote)quote=null;continue;}
    if(c==='/'&&n==='/'){comment="line";i++;continue;}
    if(c==='/'&&n==='*'){comment="block";i++;continue;}
    if(c==='"'||c==="'"||c==='`'){quote=c;continue;}
    if(c==='{')depth++;
    if(c==='}'&&--depth===0){i++;break;}
  }
  if(depth!==0 || code[i]!==';')return null;
  return {start:match.index,end:i+1,text:code.slice(match.index,i+1)};
}
function makeHeader(learnHeader) {
  let h=learnHeader;
  // KATCODE_HEADER_LOGO_SOURCE_V2: normalize the original designer logo when moving it outside DCLogic.
  h = h.replace(/(<a\b[^>]*\bclass=["']kc-logo["'][^>]*>[\s\S]*?<svg\b[^>]*?)\bsc-camel-view-box=(["'])([^"']+)\2/i,
    (_all, prefix, quote, value) => prefix + 'viewBox=' + quote + value + quote);
  // Header markup is an explicitly approved shared component. We use the
  // identical designer Learn header across all public pages, once.
  const toggle = /<button\b[^>]*sc-camel-on-click="\{\{ flipTheme \}\}"[^>]*>[\s\S]*?<\/button\s*>/g;
  const themeButtons = h.match(toggle) || [];
  if (themeButtons.length !== 1)
    throw new Error(`Expected one original header theme button; found ${themeButtons.length}`);
  h = h.replace(toggle, "");
  // The header CTA must not inherit page-level .kc-btn/.kc-btn-sm rules.
  // Those generic classes have different declarations on Landing and Learn,
  // which produced a larger CTA on Landing even with one shared header.
  const ctaClass = /(<a\b[^>]*\bclass=")kc-btn kc-btn-sm("[^>]*>)/g;
  const ctaMatches = [...h.matchAll(ctaClass)];
  if (ctaMatches.length !== 1) {
    throw new Error(`Expected one shared header CTA; found ${ctaMatches.length}`);
  }
  h = h.replace(ctaClass, '$1kc-header-cta$2');
  h = h.replace(/<sc-if\b[^>]*>/g, "").replace(/<\/sc-if\s*>/g, "");
  h = h.replace(/sc-camel-on-click="\{\{ toggleMenu \}\}"/,
      'data-kc-menu="true" aria-controls="kc-mobile-navigation"')
    .replace(/\{\{ menuOpenS \}\}/g, "false")
    .replace(/aria-current="page"/g, "");
  h = h.replace(/\.\/HeroLogic\.dc\.html/g, "/")
    .replace(/\.\/LearnPublic\.dc\.html/g, "/learn/")
    .replace(/\.\/Catalog\.dc\.html/g, "/projects/")
    .replace(/\.\/HackathonsPublic\.dc\.html/g, "/hackathons/");
  // Preserve the original FAQ routing convention.
  h = h.replace(/href="\/"([^>]*)>FAQ<\/a>/g,'href="/#kc-faq"$1>FAQ</a>');

  const menu = h.match(/<div class="kc-mmenu">([\s\S]*?)<\/div>/);
  if (!menu || h.match(/<div class="kc-mmenu">/g)?.length !== 1)
    throw new Error('Cannot uniquely identify the original shared mobile menu');
  const anchors = [...menu[1].matchAll(/<a\b[^>]*>[\s\S]*?<\/a\s*>/g)].map(m => m[0]);
  const names = ['Learn','Projects','Hackathons','FAQ','About','Log in'];
  if (anchors.length !== names.length || anchors.some((a,i)=>!new RegExp(`>\\s*${names[i]}\\s*<\\/a\\s*>`).test(a)))
    throw new Error('Mobile menu links differ from source; inspect before restructuring');
  const kcMobileIcons = {"Learn":"<svg class=\"kc-mmenu-icon\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m3 10 9-5 9 5-9 5-9-5Z\"/><path d=\"M7 12.2V17c3.2 2.5 6.8 2.5 10 0v-4.8\"/><path d=\"M21 10v6\"/></svg>","Projects":"<svg class=\"kc-mmenu-icon\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m12 2 9 5-9 5-9-5 9-5Z\"/><path d=\"m3 12 9 5 9-5\"/><path d=\"m3 17 9 5 9-5\"/></svg>","Hackathons":"<svg class=\"kc-mmenu-icon\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m8 6-6 6 6 6\"/><path d=\"m16 6 6 6-6 6\"/><path d=\"m14 3-4 18\"/></svg>","FAQ":"<svg class=\"kc-mmenu-icon\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M9.6 9a2.5 2.5 0 1 1 4.5 1.5c-.8.9-2.1 1.3-2.1 3\"/><circle cx=\"12\" cy=\"17\" r=\".75\" fill=\"currentColor\" stroke=\"none\"/></svg>","About":"<svg class=\"kc-mmenu-icon\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 11v5\"/><circle cx=\"12\" cy=\"7.6\" r=\".75\" fill=\"currentColor\" stroke=\"none\"/></svg>"};
  const kcDecorateMobile = (anchor, name) => anchor.replace(
    /(<a\b[^>]*>)([\s\S]*?)(<\/a\s*>)/,
    (_, opening, content, closing) => opening + kcMobileIcons[name] +
      '<span class="kc-mmenu-label">' + content.trim() + '</span>' + closing
  );
  const built = `<div class="kc-mmenu" id="kc-mobile-navigation" aria-label="Mobile navigation" aria-hidden="true">
    <div class="kc-mmenu-inner">
      <nav class="kc-mmenu-main" aria-label="Main mobile links">
        ${kcDecorateMobile(anchors[0], 'Learn')}
        ${kcDecorateMobile(anchors[1], 'Projects')}
        ${kcDecorateMobile(anchors[2], 'Hackathons')}
        ${kcDecorateMobile(anchors[3], 'FAQ')}
        ${kcDecorateMobile(anchors[4], 'About')}
      </nav>
      <div class="kc-mmenu-actions">
        <a class="kc-mmenu-primary" href="./Auth.dc.html">Start Module 1 free</a>
        ${anchors[5]}
      </div>
    </div>
  </div>`;
  h = h.replace(menu[0],built);
  if (!h.includes('data-kc-menu') || h.includes('flipTheme') || h.includes('data-kc-theme'))
    throw new Error('Shared header controls could not be normalized');
  return `<div class="kc-public-shell" data-kc-public-shell>\n${h}\n</div><div class="kc-public-spacer" aria-hidden="true"></div>`;
}
function publicThemeCSS() { return `
/* One system palette for all five public pages. Values match the existing
   Learn / Projects / Hackathons light/dark palettes. */
:root {
  color-scheme: light;
  --bg: #ECEDF3; --bg2: #E4E5EE;
  --ink: #12112A; --ink2: #2E2D48;
  --muted: #5A5A75; --faint: #8A8AA0;
  --card: #FCFCFE; --card2: #F5F5FA;
  --line: rgba(18,17,42,.08); --line2: rgba(18,17,42,.16);
  --link: #2F55D4; --btn: #12112A; --btn-ink: #FCFCFE;
  --kc-theme-header-bg: rgba(236,237,243,.94);
  --kc-landing-surface: #FFFFFF;
  --kc-landing-surface-2: #F4F4F9;
  --kc-landing-surface-3: #F8F8FC;
  --kc-landing-subtle: #6B6B85;
  --kc-landing-body-muted: #55556E;
  --kc-landing-soft-button: rgba(255,255,255,.6);
  --kc-landing-badge: rgba(255,255,255,.85);
  --kc-landing-green-soft: #E2F5EB;
  --kc-landing-green: #127A4A;
  --kc-landing-amber-panel: #FBF7EF;
  --kc-landing-amber-track: #F3EBDD;
  --kc-landing-amber: #A86A00;
  --kc-landing-glow-centre: rgba(255,255,255,0.85);
  --kc-landing-glow-edge: rgba(18,17,42,0.07);
  --kc-landing-faq-line: rgba(18,17,42,0.12);
  --kc-landing-grid-dot: #E3E3EE;
  --kc-flow-node: #FFFFFF;
  --kc-flow-ink: #12112A;
  --kc-flow-connector: #77768C;
  /* Landing hero flowchart: solid nodes, theme-aware arrows. */
  --kc-hero-node-fill: #FFFFFF;
  --kc-hero-node-ink: #12112A;
  --kc-hero-connector: #12112A;
  --kc-hero-connector-soft-opacity: .35;
  --kc-hero-connector-branch-opacity: .45;
  --kc-hero-note: #5A5A75;
  --kc-demo-divider: rgba(18,17,42,.11);
  --kc-demo-outline: rgba(18,17,42,.13);
  --kc-demo-shadow: 0 42px 84px -45px rgba(30,28,70,.36), 0 0 0 1px var(--kc-demo-divider);
  --kc-demo-selected-bg: #EEF1FD;
  --kc-demo-disabled: #71718A;
  --kc-demo-track: #EEEEF4;
  --kc-action-secondary-bg: rgba(255,255,255,.62);
  --kc-action-secondary-hover: #FFFFFF;
  --kc-action-secondary-border: rgba(18,17,42,.18);
  --kc-action-shadow: 0 12px 24px -12px rgba(18,17,42,.50);
  --kc-chip-bg: rgba(255,255,255,.62);
}
:root[data-theme="dark"] {
  color-scheme: dark;
  --bg: #0E0D20; --bg2: #141330;
  --ink: #ECECF6; --ink2: #D2D2E4;
  --muted: #A2A2BC; --faint: #76768F;
  --card: #1A1934; --card2: #22213F;
  --line: rgba(255,255,255,.08); --line2: rgba(255,255,255,.18);
  --link: #9DB2FF; --btn: #ECECF6; --btn-ink: #12112A;
  --kc-theme-header-bg: rgba(14,13,32,.94);
  --kc-landing-surface: #1A1934;
  --kc-landing-surface-2: #22213F;
  --kc-landing-surface-3: #242342;
  --kc-landing-subtle: #A2A2BC;
  --kc-landing-body-muted: #A2A2BC;
  --kc-landing-soft-button: rgba(255,255,255,.09);
  --kc-landing-badge: rgba(255,255,255,.13);
  --kc-landing-green-soft: #18382D;
  --kc-landing-green: #8FE0B5;
  --kc-landing-amber-panel: #332B25;
  --kc-landing-amber-track: #393129;
  --kc-landing-amber: #F0BB65;
  --kc-landing-glow-centre: rgba(91,86,160,0.10);
  --kc-landing-glow-edge: rgba(2,2,15,0.20);
  --kc-landing-faq-line: rgba(255,255,255,0.16);
  --kc-landing-grid-dot: rgba(255,255,255,0.14);
  --kc-flow-node: #292843;
  --kc-flow-ink: #F0F0FA;
  --kc-flow-connector: #BDC1E0;
  --kc-hero-node-fill: #FFFFFF;
  --kc-hero-node-ink: #12112A;
  --kc-hero-connector: #FFFFFF;
  --kc-hero-connector-soft-opacity: .92;
  --kc-hero-connector-branch-opacity: .92;
  --kc-hero-note: #FFFFFF;
  --kc-demo-divider: rgba(236,236,246,.10);
  --kc-demo-outline: rgba(236,236,246,.15);
  --kc-demo-shadow: 0 42px 84px -45px rgba(0,0,0,.48), 0 0 0 1px var(--kc-demo-divider);
  --kc-demo-selected-bg: #282D50;
  --kc-demo-disabled: #9191AF;
  --kc-demo-track: rgba(236,236,246,.12);
  --kc-action-secondary-bg: rgba(255,255,255,.075);
  --kc-action-secondary-hover: rgba(255,255,255,.13);
  --kc-action-secondary-border: rgba(236,236,246,.25);
  --kc-action-shadow: 0 12px 24px -12px rgba(0,0,0,.45);
  --kc-chip-bg: rgba(255,255,255,.085);
}
/* Only the actual page canvas, never intentional editor/video colours. */
html[data-theme] body { background: var(--bg); }
`; }

function publicThemeJS() { return `/* One system-only theme controller for every public page. */
(() => {
  const query = window.matchMedia('(prefers-color-scheme: dark)');
  const listeners = new Set();
  const getTheme = () => query.matches ? 'dark' : 'light';
  const apply = () => {
    const theme = getTheme();
    document.documentElement.setAttribute('data-theme', theme);
    for (const notify of [...listeners]) notify(theme);
  };
  window.KATCODEPublicTheme = {
    getTheme,
    subscribe(notify) {
      listeners.add(notify);
      return () => listeners.delete(notify);
    }
  };
  apply();
  if (query.addEventListener) query.addEventListener('change', apply);
  else query.addListener(apply);
})();`; }
function headerCSS() { return `
/* Shared public header — deliberately placed after page CSS in constructor. */
.kc-public-shell{position:fixed;inset:0 0 auto;z-index:9990;background:var(--kc-theme-header-bg);color:var(--ink);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);transition:transform .35s cubic-bezier(.2,.8,.2,1)}
.kc-public-shell[data-kc-public-shell].kc-header-hidden{transform:translate3d(0,-110%,0);pointer-events:none}
.kc-public-spacer{height:84px;pointer-events:none}
.kc-public-shell .kc-head{position:relative;z-index:1;max-width:1280px;margin:0 auto;padding:0 32px;height:84px;display:flex;align-items:center;justify-content:space-between;gap:22px;font-family:Geist,Arial,sans-serif;box-sizing:border-box}
.kc-public-shell a{color:inherit;text-decoration:none}
.kc-public-shell .kc-logo{display:inline-flex;align-items:center;flex-shrink:0;min-width:0}
.kc-public-shell .kc-logo svg{height:30px;width:140px;max-width:100%;display:block}
.kc-public-shell .kc-nav{display:flex;align-items:center;gap:30px;font-size:15px}
.kc-public-shell .kc-nav a:hover{text-decoration:underline}
.kc-public-shell .kc-nav a[aria-current=page]{font-weight:700;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:8px}
.kc-public-shell .kc-head .kc-right{display:flex;align-items:center;gap:12px;flex:0 0 auto}
/* Header links use private classes so page-specific button CSS cannot leak in. */
.kc-public-shell .kc-icon{border:0;background:transparent;color:inherit;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;padding:8px}
.kc-public-shell .kc-head .kc-header-cta,
.kc-public-shell .kc-head .kc-login{box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;width:auto;height:38px;min-height:38px;max-height:38px;margin:0;font-family:Geist,Arial,sans-serif;font-size:13px;font-weight:600;line-height:1;letter-spacing:normal;white-space:nowrap;text-decoration:none;vertical-align:middle;user-select:none;-webkit-user-select:none;transform:none;box-shadow:none}
.kc-public-shell .kc-head .kc-header-cta{padding:0 16px;border:1px solid transparent;border-radius:999px;background:var(--btn);color:var(--btn-ink)!important}
.kc-public-shell .kc-head .kc-login{padding:0 14px;border:1px solid var(--kc-action-secondary-border);border-radius:11px;background:var(--kc-action-secondary-bg);color:var(--ink)!important;transition:background .18s,border-color .18s}
.kc-public-shell .kc-head .kc-login:hover{background:var(--kc-action-secondary-hover);border-color:var(--line2)}
.kc-public-shell .kc-head .kc-header-cta .kc-long{display:inline}
.kc-public-shell .kc-head .kc-header-cta .kc-short{display:none}
.kc-public-shell a:focus-visible,.kc-public-shell button:focus-visible{outline:2px solid var(--link);outline-offset:4px}
.kc-public-shell .kc-head .kc-header-cta:hover{filter:brightness(1.06)}
.kc-public-shell .kc-menu{display:none}
.kc-public-shell .kc-mmenu{display:none}
/* Exactly one breakpoint for navigation on every public page. */
@media(max-width:1000px){
  .kc-public-shell .kc-head{height:72px;padding:0 20px;gap:12px}
  .kc-public-spacer{height:72px}
  .kc-public-shell .kc-logo svg{height:30px!important;width:140px!important}
  .kc-public-shell .kc-nav,.kc-public-shell .kc-login,.kc-public-shell .kc-right>.kc-header-cta{display:none!important}
  .kc-public-shell .kc-menu{display:inline-flex!important;align-items:center;justify-content:center;width:44px;height:44px;padding:10px;border:1px solid var(--line2);border-radius:12px;background:var(--kc-action-secondary-bg);color:var(--ink)}
  .kc-public-shell.kc-menu-open{height:100vh;height:100dvh;backdrop-filter:none;-webkit-backdrop-filter:none;background:var(--bg)}
  .kc-public-shell.kc-menu-open .kc-menu svg{display:none}
  .kc-public-shell.kc-menu-open .kc-menu::before{content:'×';font-size:32px;font-weight:350;line-height:1}
  .kc-public-shell .kc-mmenu{display:none}
  .kc-public-shell.kc-menu-open .kc-mmenu{display:block;position:fixed;inset:72px 0 0;width:100%;height:calc(100vh - 72px);height:calc(100dvh - 72px);box-sizing:border-box;overflow-y:auto;overscroll-behavior:contain;background:var(--bg);color:var(--ink);border-top:1px solid var(--line2);border-radius:0;box-shadow:none;padding:0;z-index:9991}
  .kc-public-shell .kc-mmenu-inner{width:min(100%,680px);margin:0 auto;padding:clamp(26px,6vh,54px) 24px 28px;min-height:100%;display:flex;flex-direction:column;gap:26px;box-sizing:border-box}
  .kc-public-shell .kc-mmenu-intro{position:relative;padding-bottom:18px;border-bottom:1px solid var(--line2)}
  .kc-public-shell .kc-mmenu-eyebrow{display:block;font-family:'Geist Mono',monospace;font-size:10px;letter-spacing:.14em;font-weight:700;color:var(--muted)}
  .kc-public-shell .kc-mmenu-intro p{margin:12px 0 0;max-width:12ch;font-size:clamp(30px,9vw,48px);font-weight:750;letter-spacing:-.065em;line-height:1.02;color:var(--ink)}
  .kc-public-shell .kc-mmenu-period{color:#2F55D4}
  .kc-public-shell .kc-mmenu-shapes{position:absolute;right:4px;bottom:25px;display:flex;align-items:center;gap:7px}
  .kc-public-shell .kc-mmenu-shapes i{display:block;width:9px;height:9px;border-radius:50%;background:#1E9E62}
  .kc-public-shell .kc-mmenu-shapes i:nth-child(2){background:#2F55D4;border-radius:2px}
  .kc-public-shell .kc-mmenu-shapes i:nth-child(3){background:#E6A01A;border-radius:2px;transform:rotate(45deg)}
  .kc-public-shell .kc-mmenu-shapes i:nth-child(4){background:#D23B32}
  .kc-public-shell .kc-mmenu-main{display:flex;flex-direction:column;gap:0}
  .kc-public-shell .kc-mmenu-main>a{display:flex;align-items:center;gap:18px;min-height:64px;padding:7px 2px;border-bottom:1px solid var(--line2);background:none!important;border-radius:0;color:var(--ink);font-size:clamp(22px,6.5vw,30px);font-weight:650;letter-spacing:-.035em}
  .kc-public-shell .kc-mmenu-main>a[aria-current=page] .kc-mmenu-label{color:var(--link)}
  .kc-public-shell .kc-mmenu-main>a[aria-current=page]{border-bottom-color:var(--link)}
  .kc-public-shell .kc-mmenu-no{flex:0 0 26px;font-size:11px;letter-spacing:0;color:var(--muted);font-family:'Geist Mono',monospace}
  .kc-public-shell .kc-mmenu-arrow{margin-left:auto;font-size:19px;font-weight:400;color:var(--muted)}
  .kc-public-shell .kc-mmenu-secondary{display:flex;flex-direction:column;gap:12px}
  .kc-public-shell .kc-mmenu-secondary nav{display:flex;gap:14px 32px;flex-wrap:wrap}
  .kc-public-shell .kc-mmenu-secondary a{color:var(--ink);font-size:15px;font-weight:500;padding:8px 0}
  .kc-public-shell .kc-mmenu-actions{display:grid;grid-template-columns:1fr 1.5fr;gap:10px;margin-top:2px}
  .kc-public-shell .kc-mmenu-actions>a{min-height:48px;display:flex;align-items:center;justify-content:center;border-radius:12px;border:1px solid var(--line2);background:var(--kc-action-secondary-bg);color:var(--ink);font-weight:600;font-size:13px;padding:0 12px;text-align:center}
  .kc-public-shell .kc-mmenu-actions>.kc-mmenu-primary{border-color:var(--btn);background:var(--btn);color:var(--btn-ink);justify-content:space-between;gap:6px}
  .kc-public-shell .kc-mmenu-foot{display:flex;justify-content:space-between;gap:12px;border-top:1px solid var(--line2);padding-top:15px;margin-top:auto;color:var(--muted);font-size:11px}
  .kc-public-shell .kc-mmenu-foot span:first-child{font-weight:750;letter-spacing:.07em}
}
@media(max-width:360px){.kc-public-shell .kc-mmenu-inner{padding-left:18px;padding-right:18px;gap:20px}.kc-public-shell .kc-mmenu-main>a{min-height:57px}}
@media(prefers-reduced-motion:reduce){.kc-public-shell{transition:none}}

/* KATCODE_PREMIUM_MOBILE_MENU_V1: mobile panel visual design only; no change to header mechanics. */
@media (max-width:1000px) {
  .kc-public-shell.kc-menu-open .kc-mmenu {
    background-color:var(--bg);
    background-image:radial-gradient(ellipse at 88% 98%,rgba(98,73,196,.10),transparent 56%);
  }
  .kc-public-shell .kc-mmenu-inner {
    width:min(100%,600px); margin-inline:auto; min-height:100%;
    padding:clamp(22px,4vh,40px) 22px max(24px,env(safe-area-inset-bottom));
    display:flex; flex-direction:column; gap:24px; box-sizing:border-box;
  }
  .kc-public-shell .kc-mmenu-main {display:flex;flex-direction:column;gap:0}
  .kc-public-shell .kc-mmenu-main > a {
    display:flex;align-items:center;gap:20px;min-height:74px;
    padding:12px 16px;box-sizing:border-box;
    background:transparent!important;border:0!important;border-radius:14px;
    color:var(--ink)!important;text-decoration:none;
    font-family:Geist,Arial,sans-serif;font-size:clamp(21px,5.7vw,27px);
    font-weight:580;letter-spacing:-.035em;line-height:1.22;
    transition:background-color .2s ease;
  }
  .kc-public-shell .kc-mmenu-main > a:not([aria-current="page"]):not(:last-child) {
    border-bottom:1px solid var(--line2)!important;border-radius:0;
  }
  .kc-public-shell .kc-mmenu-main > a[aria-current="page"] {
    background:rgba(125,119,170,.16)!important;
    border:0!important;border-radius:14px;
    color:var(--ink)!important;font-weight:700;
  }
  .kc-public-shell .kc-mmenu-main > a[aria-current="page"] .kc-mmenu-label {
    color:inherit!important;
  }
  .kc-public-shell .kc-mmenu-main > a:hover {background:rgba(125,119,170,.10)!important}
  .kc-public-shell .kc-mmenu-main > a[aria-current="page"]:hover {background:rgba(125,119,170,.20)!important}
  .kc-public-shell .kc-mmenu-icon {
    display:block;flex:0 0 24px;width:24px;height:24px;opacity:.9;
  }
  .kc-public-shell .kc-mmenu-label {display:inline-block;flex:1;min-width:0}
  .kc-public-shell .kc-mmenu-actions {
    display:flex;flex-direction:column;gap:12px;margin-top:auto;
    padding:20px 0 0;border:0;
  }
  .kc-public-shell .kc-mmenu-actions > a {
    box-sizing:border-box;display:flex;align-items:center;justify-content:center;
    min-height:54px;padding:11px 15px;border-radius:14px;
    border:1px solid var(--line2);background:var(--kc-action-secondary-bg);
    color:var(--ink);font:650 14px/1.25 Geist,Arial,sans-serif;
    text-align:center;text-decoration:none;
  }
  .kc-public-shell .kc-mmenu-actions > .kc-mmenu-primary,
  .kc-public-shell .kc-mmenu-actions > a:first-child {
    background:var(--btn);border-color:var(--btn);color:var(--btn-ink);
  }
}
@media (max-width:360px) {
  .kc-public-shell .kc-mmenu-inner {padding-inline:16px;gap:16px}
  .kc-public-shell .kc-mmenu-main > a {min-height:62px;padding:10px 12px;gap:14px}
}

/* KATCODE_HEADER_LOGO_NAV_V2: only desktop navigation links, not buttons or mobile menu. */
@media (min-width: 1001px) {
  .kc-public-shell .kc-nav a:hover,
  .kc-public-shell .kc-nav a[aria-current="page"] {
    text-decoration: none !important;
    border-bottom: 0 !important;
    box-shadow: none !important;
  }
  .kc-public-shell .kc-nav a[aria-current="page"] {
    color: var(--ink) !important;
    font-weight: 750;
  }
}
`; }
function polishLandingDemoMarkup(markup) {
  // Exactly three original mock app windows: Learn, Build, Compete.
  // Change window paint only, never code syntax, geometry, timing or actions.
  function exact(oldText, newText, expected, label) {
    const count = markup.split(oldText).length - 1;
    if (count !== expected) throw new Error(`Landing ${label}: expected ${expected}, found ${count}`);
    markup = markup.replaceAll(oldText, newText);
  }
  exact('box-shadow: 0 50px 90px -45px rgba(30,28,70,0.5), 0 0 0 1px rgba(18,17,42,0.06)',
    'box-shadow: var(--kc-demo-shadow)', 3, 'window frames');
  exact('border-bottom: 1px solid #E8E8F0', 'border-bottom: 1px solid var(--kc-demo-divider)', 3, 'title-bar dividers');
  exact('border-left: 1px solid #EEEEF4', 'border-left: 1px solid var(--kc-demo-divider)', 1, 'Learn pane divider');
  exact('border-right: 1px solid #EEEEF4', 'border-right: 1px solid var(--kc-demo-divider)', 1, 'Build pane divider');
  exact('border-top: 1px solid #EEEEF4', 'border-top: 1px solid var(--kc-demo-divider)', 1, 'Build footer divider');
  exact('box-shadow: 0 0 0 1px #E6E6EF', 'box-shadow: 0 0 0 1px var(--kc-demo-outline)', 4, 'Learn icon outlines');
  exact('background: #EEEEF4', 'background: var(--kc-demo-track)', 1, 'Learn progress track');
  exact('background: #EEF1FD', 'background: var(--kc-demo-selected-bg)', 1, 'Build selected milestone');
  exact('color: #9A9AB0', 'color: var(--kc-demo-disabled)', 1, 'Build pending milestone');
  exact('border: 1.5px solid #C4C4D4', 'border: 1.5px solid var(--kc-demo-disabled)', 2, 'pending indicators');

  // The designer's Learn demo SVG is unique; update only its paint attributes.
  const open = '<svg sc-camel-view-box="0 0 250 360"';
  const at = markup.indexOf(open);
  if (at < 0 || markup.indexOf(open,at+1) >= 0) throw new Error('Landing Learn SVG: cannot identify unique diagram');
  const end = markup.indexOf('</svg>',at);
  if (end < 0) throw new Error('Landing Learn SVG: end tag missing');
  let diagram = markup.slice(at,end+6);
  function replaceDiagram(before,after,count) {
    const n = diagram.split(before).length-1;
    if(n!==count) throw new Error(`Landing Learn SVG: expected ${count} ${before}, found ${n}`);
    diagram=diagram.replaceAll(before,after);
  }
  // Two connector paths: readable in both OS themes without changing paths.
  replaceDiagram('stroke="#12112A" stroke-opacity="0.3"', 'stroke="var(--kc-flow-connector)"',2);
  replaceDiagram('stroke="#12112A"', 'stroke="var(--kc-flow-ink)"',4);
  replaceDiagram('fill="#12112A"', 'fill="var(--kc-flow-ink)"',4);
  replaceDiagram('fill="#FFFFFF"', 'fill="var(--kc-flow-node)"',4);
  replaceDiagram('fill="#6B6B85"', 'fill="var(--muted)"',2);
  markup=markup.slice(0,at)+diagram+markup.slice(end+6);

  // Explicitly approved hero CTA variants: no URL/callback modifications.
  function changeAnchor(label, changes) {
    const actual=[...markup.matchAll(new RegExp(`<a\\b[^>]*>${label}<\\/a>`,'g'))];
    if(actual.length!==1) throw new Error(`Landing CTA ${label}: expected one matching link, found ${actual.length}`);
    let transformed=actual[0][0];
    for (const [from,to] of changes) {
      if(!transformed.includes(from)) throw new Error(`Landing CTA ${label}: missing original style ${from}`);
      transformed=transformed.replace(from,to);
    }
    markup=markup.replace(actual[0][0],transformed);
  }
  changeAnchor('How the method works', [
    ['border: 1px solid rgba(18,17,42,0.16)','border: 1px solid var(--kc-action-secondary-border)'],
    ['background: rgba(255,255,255,0.6)','background: var(--kc-action-secondary-bg)'],
  ]);
  changeAnchor('Get notified', [
    ['box-shadow: 0 12px 24px -12px rgba(18,17,42,0.6)','box-shadow: var(--kc-action-shadow)'],
  ]);
  changeAnchor('Start Module 1 free', [
    ['box-shadow: 0 12px 24px -12px rgba(18,17,42,0.6)','box-shadow: var(--kc-action-shadow)'],
  ]);
  return markup;
}

function themeLandingHeroDiagram(markup) {
  // Scope changes to the original Landing HERO flowchart, not the Learn
  // demo, Build editor or other diagrams. No path geometry is rewritten.
  const marker = '<svg sc-camel-view-box="0 0 110 432"';
  const start = markup.indexOf(marker);
  if (start < 0 || markup.indexOf(marker, start + 1) !== -1)
    throw new Error('Landing hero: expected one flowchart SVG');
  const end = markup.indexOf('</svg>', start);
  if (end < 0) throw new Error('Landing hero: closing SVG missing');
  let svg = markup.slice(start, end + 6);
  function replaceExact(from, to, count, label) {
    const occurrences = svg.split(from).length - 1;
    if (occurrences !== count)
      throw new Error(`Landing hero ${label}: expected ${count}, found ${occurrences}`);
    svg = svg.replaceAll(from, to);
  }
  // Original arrows have dark strokes and deliberately low opacity. Keep
  // light-mode opacity while making them white and clear in dark mode.
  replaceExact('stroke="#12112A" stroke-opacity="0.35"',
    'stroke="var(--kc-hero-connector)" stroke-opacity="var(--kc-hero-connector-soft-opacity)"',
    2, 'main arrows');
  replaceExact('stroke="#12112A" stroke-opacity="0.45"',
    'stroke="var(--kc-hero-connector)" stroke-opacity="var(--kc-hero-connector-branch-opacity)"',
    2, 'decision loop arrows');
  replaceExact('fill="#5A5A75"', 'fill="var(--kc-hero-note)"',
    2, 'repeat/next labels');
  // Keep the intentionally blurred future-step ghost and the active
  // green/blue/yellow/red highlights unchanged.
  return markup.slice(0, start) + svg + markup.slice(end + 6);
}

function themeLandingHeroNodes(logic) {
  // Original inactive values are translucent white (grey in dark mode)
  // with fixed navy outlines. Active state colours remain identical.
  const oldFill = "v['nf_' + k] = on ? COL[k] + '26' : 'rgba(255,255,255,0.55)';";
  const newFill = "v['nf_' + k] = on ? COL[k] + '26' : 'var(--kc-hero-node-fill)';";
  const oldStroke = "v['ns_' + k] = on ? COL[k] : '#12112A';";
  const newStroke = "v['ns_' + k] = on ? COL[k] : 'var(--kc-hero-node-ink)';";
  for (const [from, to] of [[oldFill, newFill], [oldStroke, newStroke]]) {
    if (logic.split(from).length !== 2)
      throw new Error('Landing hero: dynamic node colour source changed');
    logic = logic.replace(from, to);
  }
  return logic;
}

function convertLandingInlinePalette(markup) {
  // Only change theme-dependent colour declarations inside original inline
  // styles. All geometry, typography, animations, bindings and SVG paints stay.
  // The syntax-highlighted laptop code uses different colours and is untouched.
  const replacement = {
    'background:#ecedf3': 'var(--bg)',
    'background:#ffffff': 'var(--kc-landing-surface)',
    'background:#f4f4f9': 'var(--kc-landing-surface-2)',
    'background:#f8f8fc': 'var(--kc-landing-surface-3)',
    'background:#e2f5eb': 'var(--kc-landing-green-soft)',
    'background:#fbf7ef': 'var(--kc-landing-amber-panel)',
    'background:#f3ebdd': 'var(--kc-landing-amber-track)',
    'color:#12112a': 'var(--ink)',
    'color:#5a5a75': 'var(--muted)',
    'color:#6b6b85': 'var(--kc-landing-subtle)',
    'color:#127a4a': 'var(--kc-landing-green)',
    'color:#a86a00': 'var(--kc-landing-amber)',
  };
  let count = 0;
  let updated = markup.replace(/\bstyle="([^"]*)"/g, (match, original) => {
    const hasDarkButton = /(?:^|;)\s*background\s*:\s*#12112a\b/i.test(original)
      && /(?:^|;)\s*color\s*:\s*#ffffff\b/i.test(original);
    const intentionalDarkInk = /(?:^|;)\s*background\s*:\s*#(?:ffc53d|f2a27e|e6a01a)\b/i.test(original);
    let style = original.replace(/(^|;)(\s*)(background|color)(\s*:\s*)(#[a-f0-9]{6})\b/gi,
      (declaration, delimiter, space, property, separator, color) => {
        const key = `${property.toLowerCase()}:${color.toLowerCase()}`;
        let value = replacement[key];
        if (hasDarkButton && key === 'background:#12112a') value = 'var(--btn)';
        if (hasDarkButton && key === 'color:#ffffff') value = 'var(--btn-ink)';
        if (intentionalDarkInk && key === 'color:#12112a') value = null;
        if (!value) return declaration;
        count++;
        return delimiter + space + property + separator + value;
      });
    return 'style="' + style + '"';
  });
  if (count < 55 || !updated.includes('background: var(--bg)') || !updated.includes('color: var(--ink)'))
    throw new Error(`Landing inline theme palette changed; only ${count} conversions identified`);

  // The cinematic's two original white glows must use the SAME root theme
  // variables as its sections. An unchanged white 0.85 glow creates a bright
  // grey cloud in dark mode even when the scene background becomes --bg.
  const cinematicGlows = /radial-gradient\(ellipse 60% 55% at (\d+% \d+%), rgba\(255,255,255,0\.85\) 0%, rgba\(255,255,255,0\) 70%\), radial-gradient\(ellipse 120% 90% at 50% 45%, rgba\(18,17,42,0\) 55%, rgba\(18,17,42,0\.07\) 100%\)/g;
  const glowCount = [...updated.matchAll(cinematicGlows)].length;
  if (glowCount !== 2)
    throw new Error(`Landing: expected 2 cinematic glows, found ${glowCount}`);
  updated = updated.replace(cinematicGlows, (_, position) =>
    `radial-gradient(ellipse 60% 55% at ${position}, var(--kc-landing-glow-centre) 0%, transparent 70%), radial-gradient(ellipse 120% 90% at 50% 45%, transparent 55%, var(--kc-landing-glow-edge) 100%)`
  );

  // Only the Learn-demo dotted grid should be theme-aware; the diagram's
  // geometry, colours denoting shape types and animations remain unchanged.
  const originalGrid = 'radial-gradient(#E3E3EE 1px, transparent 1px)';
  if (updated.split(originalGrid).length !== 2)
    throw new Error('Landing: expected one original Learn-demo grid');
  updated = updated.replace(originalGrid,
    'radial-gradient(var(--kc-landing-grid-dot) 1px, transparent 1px)');

  // FAQ plus/minus SVGs are an exception to the inline style converter:
  // their stroke is an SVG attribute, not a CSS colour declaration.
  // Scope the change to #kc-faq; other designer SVGs stay untouched.
  const faqStart = updated.indexOf('id="kc-faq"');
  const faqEnd = updated.indexOf('</section>', faqStart);
  if (faqStart < 0 || faqEnd < 0) throw new Error('Landing FAQ section missing');
  let faq = updated.slice(faqStart, faqEnd);
  const strokeCount = (faq.match(/stroke="#12112A"/g) || []).length;
  if (strokeCount !== 2)
    throw new Error(`Landing FAQ: expected 2 original ink-colour strokes, found ${strokeCount}`);
  faq = faq.replace(/stroke="#12112A"/g, 'stroke="currentColor"');
  const line = '1px solid rgba(18,17,42,0.12)';
  const lineCount = faq.split(line).length - 1;
  if (lineCount !== 2)
    throw new Error(`Landing FAQ: expected 2 original borders, found ${lineCount}`);
  faq = faq.replaceAll(line, '1px solid var(--kc-landing-faq-line)');
  updated = updated.slice(0, faqStart) + faq + updated.slice(faqEnd);
  return polishLandingDemoMarkup(updated);
}
function convertLandingStylesheet(css) {
  // Convert source CSS declarations in semantic Landing page components.
  // Avoid global colour replacement, which would recolour code tokens,
  // branding, the dark compete block, and video/editor chrome.
  const changes = [
    ['body{margin:0;background:#ECEDF3}', 'body{margin:0;background:var(--bg)}'],
    ['a{color:#12112A}a:hover{color:#12112A}', 'a{color:var(--ink)}a:hover{color:var(--ink)}'],
    ['.kc-cfade-l{left:-4px;background:linear-gradient(90deg,#ECEDF3,rgba(236,237,243,0))}', '.kc-cfade-l{left:-4px;background:linear-gradient(90deg,var(--bg),transparent)}'],
    ['.kc-cfade-r{right:-4px;background:linear-gradient(270deg,#ECEDF3,rgba(236,237,243,0))}', '.kc-cfade-r{right:-4px;background:linear-gradient(270deg,var(--bg),transparent)}'],
    ['.kc-cnb:hover{background:#FFFFFF}', '.kc-cnb:hover{background:var(--kc-landing-surface)}'],
    ['.kc-ccat{font-size:13px;font-weight:600;color:#6B6B85}', '.kc-ccat{font-size:13px;font-weight:600;color:var(--kc-landing-subtle)}'],
    ['.kc-ctitle a{color:#12112A;text-decoration:none}', '.kc-ctitle a{color:var(--ink);text-decoration:none}'],
  ];
  for (const [before, after] of changes) {
    if (css.split(before).length !== 2) throw new Error(`Landing CSS source changed near: ${before.slice(0,50)}`);
    css = css.replace(before,after);
  }
  const rules = {
    '.kc-cnb': s => s.replace('background:rgba(255,255,255,0.6)', 'background:var(--kc-landing-soft-button)').replace('color:#12112A','color:var(--ink)').replace('border:1px solid rgba(18,17,42,0.14)','border:1px solid var(--line2)'),
    '.kc-cmark': s => s.replace('background:rgba(255,255,255,0.85)', 'background:var(--kc-landing-badge)'),
    '.kc-ccard': s => s.replace('background:#FFFFFF', 'background:var(--kc-landing-surface)'),
    '.kc-cblurb': s => s.replace('color:#55556E', 'color:var(--kc-landing-body-muted)'),
    '.kc-clearn': s => s.replace('color:#55556E', 'color:var(--kc-landing-body-muted)'),
    '.kc-cmeta': s => s.replace('color:#55556E', 'color:var(--kc-landing-body-muted)'),
    '.kc-cfoot': s => s.replace('border-top:1px solid #EEEEF4', 'border-top:1px solid var(--line)'),
    '.kc-more': s => s.replace('color:#2F55D4', 'color:var(--link)'),
  };
  for (const [selector, transform] of Object.entries(rules)) {
    const safe = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp('(^|})\\s*('+safe+'\\{)([^}]*)\\}', 'm');
    if (!re.test(css)) throw new Error(`Missing expected Landing CSS rule ${selector}`);
    css = css.replace(re, (whole, boundary, open, body) => boundary + open + transform(body) + '}');
  }
  // Original CTA contains three CSS 3D shapes; keep those on phones, rather
  // than replacing them with the revoked image assets or hiding the artwork.
  if (!css.includes('.kc-ctaart{display:none}') ||
      !css.includes('.kc-cl-sphere{') ||
      !css.includes('.kc-cl-cube{') ||
      !css.includes('.kc-cl-gem{'))
    throw new Error('Landing final CTA art selectors changed in source');
  // The designer hides the animated three-dimensional shape above Learn,
  // Build and Compete at 1060px, even though their mobile scene has room.
  // Keep the originals, including their per-phase animation classes and
  // internal SVG/image layers; only correct their responsive positioning.
  if (css.split('.kc-beatshape{display:none}').length !== 2 ||
      !css.includes('.kc-beat.kc-play .kc-lsph{animation:') ||
      !css.includes('.kc-beat.kc-play .kc-bp{animation-duration:') ||
      !css.includes('.kc-beat.kc-play .kc-cs{animation:'))
    throw new Error('Landing animated Learn/Build/Compete shape source changed');
  css += `
/* Keep the designer's ORIGINAL animated Learn / Build / Compete shapes on phones.
   The unused space above each title is intentional: place the art there without
   adding a tall extra row or interfering with the simulated application. */
@media(max-width:1060px){
  /* Position against the full cinematic phase, not its sometimes-tall text
     column; otherwise a tablet can clip Compete's artwork off-screen. */
  .kc-beatrow .kc-beatshape.kc-fl{
    display:block!important;position:absolute!important;
    top:clamp(104px,14vh,140px)!important;
    right:clamp(20px,8vw,84px)!important;
    width:clamp(112px,16vw,142px)!important;
    height:clamp(112px,16vw,142px)!important;
    max-width:none!important;pointer-events:none;
  }
}
@media(max-width:640px){
  .kc-beatrow .kc-beatshape.kc-fl{
    top:clamp(112px,16vh,140px)!important;
    right:clamp(16px,6vw,26px)!important;
    width:116px!important;height:116px!important;
  }
}
/* Landing-specific controls, using the one shared system palette. */
/* Keep the ORIGINAL floating CSS 3D CTA shapes visible on real phone viewports. */
@media(max-width:640px){
  .kc-ctaart.kc-fr{display:block!important;position:relative!important;width:min(100%,340px)!important;height:230px!important;flex:0 0 auto!important;align-self:center!important;margin:8px auto 4px!important;min-width:0!important;max-width:340px!important}
  .kc-ctaart .kc-cl-shadow{opacity:.75}
}
.kc-beat a:focus-visible,.kc-ccard a:focus-visible,.kc-chips button:focus-visible{outline:2px solid var(--link);outline-offset:3px}
.kc-beat a[style*="min-height: 48px"]:hover{filter:brightness(1.06)}
.kc-ccard .kc-cbtn:hover{filter:brightness(1.07)}
`;
  return css;
}

function normalSizeAvailableLearnCard(markup, css, parse5) {
  // Source-aware exception approved for Learn: the available course must be
  // the same card height/layout as Java Fundamentals. No course data is lost.
  const tree = parse5.parseFragment(markup, { sourceCodeLocationInfo: true });
  const hasClass = (node, name) => attr(node, "class").split(/\s+/).includes(name);
  const one = (tag, parent, name) => required(
    findAll(parent, tag).filter(node => hasClass(node, name)),
    1, `Learn ${name}`
  );
  const available = one("article", tree, "lp-m1");
  const next = one("article", tree, "lp-m2");
  if (available.parentNode !== next.parentNode ||
      !raw(markup, available).includes("Java Foundations") ||
      !raw(markup, next).includes("Java Fundamentals")) {
    throw new Error("Learn module order/layout changed in original source");
  }

  // Preserve every original topic, lesson, binding and callback, but relocate
  // the expanded course outline OUTSIDE the card and keep it closed by default.
  const description = one("p", available, "lp-mlearn");
  const topics = one("div", available, "lp-topics");
  const lessons = one("div", available, "lp-lessons");
  const originalParts = [description, topics, lessons].map(node => raw(markup, node));
  for (const tag of ['sc-for', 'sc-camel-on-click', '{{ lessons }}', '{{ topics }}']) {
    if (!originalParts.join('\n').includes(tag)) {
      throw new Error(`Learn outline is missing its original ${tag} binding`);
    }
  }
  const outline = `
<details class="lp-course-outline" data-rv="">
  <summary>View Java Foundations course outline <span>6 topics · {{ lessonTotal }} lessons</span></summary>
  <div class="lp-course-outline-content">
    ${originalParts.join('\n    ')}
  </div>
</details>`;
  markup = edit(markup, [
    ...[description, topics, lessons].map(node => {
      const [start, end] = range(node);
      return { start, end, value: "" };
    }),
    { start: range(next)[1], end: range(next)[1], value: outline }
  ], "Learn available-course compact card");

  const checks = [
    ".lp-m1,.lp-m2{display:grid;",
    ".lp-m2 .lp-cshape{width:130px;",
    ".lp-m2 .lp-mbody{padding:26px 30px}",
    ".lp-m2 .lp-mtitle{font-size:26px}"
  ];
  for (const snippet of checks) {
    if (!css.includes(snippet))
      throw new Error(`Learn card CSS changed in original source: ${snippet}`);
  }
  css += `
/* Module 1 now matches the existing compact Module 2 card, not a hero. */
.lp-m1 .lp-cshape{width:130px;margin:-74px 0 0 -65px}
.lp-m1 .lp-mbody{padding:26px 30px}
.lp-m1 .lp-mtitle{font-size:26px}
/* Keep topic/lesson explorer available, but never inside the card. */
.lp-course-outline{margin:-4px 0 20px;background:var(--card);border:1px solid var(--line2);border-radius:16px;color:var(--ink)}
.lp-course-outline summary{padding:15px 22px;cursor:pointer;font-size:14px;font-weight:650;display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:center}
.lp-course-outline summary span{font-size:12px;font-weight:450;color:var(--muted)}
.lp-course-outline summary:focus-visible{outline:2px solid var(--link);outline-offset:3px}
.lp-course-outline-content{display:flex;flex-direction:column;gap:18px;padding:0 22px 22px}
.lp-course-outline .lp-mlearn{font-size:14px;line-height:1.55}
@media(max-width:1100px){.lp-m1 .lp-mbody{padding:24px 20px}}
@media(max-width:760px){.lp-m1 .lp-cshape{width:130px;margin:-74px 0 0 -65px}.lp-course-outline summary{padding:14px 16px}.lp-course-outline-content{padding:0 16px 18px}}
`;
  return { markup, css };
}

function headerJS() { return `/* Shared KATCODE public header — one controller on all five public pages.
   Event delegation survives DCLogic re-renders; scroll visibility does not
   depend on whether the mobile button/panel is available. */
(() => {
  if (window.__KATCODE_PUBLIC_MENU_BOUND__) return;
  window.__KATCODE_PUBLIC_MENU_BOUND__ = true;

  const SHELL = '[data-kc-public-shell]';
  const BUTTON = '[data-kc-menu]';
  const PANEL = '#kc-mobile-navigation';
  const mobile = window.matchMedia('(max-width: 1000px)');
  const getShell = () => document.querySelector(SHELL);
  const getMenu = () => {
    const shell = getShell();
    if (!shell) return null;
    const button = shell.querySelector(BUTTON);
    const panel = shell.querySelector(PANEL);
    return button && panel ? { shell, button, panel } : null;
  };

  const setOpen = (value, restoreFocus = false) => {
    const parts = getMenu();
    if (!parts) return;
    const { shell, button, panel } = parts;
    const wasOpen = shell.classList.contains('kc-menu-open');
    const open = Boolean(value && mobile.matches);
    if (open) shell.classList.remove('kc-header-hidden');
    shell.classList.toggle('kc-menu-open', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    panel.setAttribute('aria-hidden', String(!open));
    if (wasOpen && !open && restoreFocus) button.focus();
  };

  // Capture phase handles clicks even if the header is replaced after mount.
  document.addEventListener('click', event => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const button = target.closest(BUTTON);
    if (button && button.closest(SHELL)) {
      event.preventDefault();
      event.stopPropagation();
      const shell = getShell();
      setOpen(!shell?.classList.contains('kc-menu-open'));
      return;
    }
    const menu = getMenu();
    if (!menu || !menu.shell.classList.contains('kc-menu-open')) return;
    if (target.closest(PANEL + ' a') || !menu.shell.contains(target)) setOpen(false);
  }, true);

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && getShell()?.classList.contains('kc-menu-open')) {
      event.preventDefault();
      setOpen(false, true);
    }
  }, true);

  const onBreakpoint = () => {
    if (!mobile.matches) setOpen(false);
  };
  if (mobile.addEventListener) mobile.addEventListener('change', onBreakpoint);
  else mobile.addListener(onBreakpoint);

  // This MUST operate on the shell alone. The previous version required
  // a working hamburger/panel to change header visibility, so a menu DOM
  // issue made the header appear permanently sticky on every page.
  const MIN_DELTA = 4;
  const showForDirection = delta => {
    if (!Number.isFinite(delta) || Math.abs(delta) < MIN_DELTA) return;
    const shell = getShell();
    if (!shell) return;
    if (shell.classList.contains('kc-menu-open')) setOpen(false);
    shell.classList.toggle('kc-header-hidden', delta > 0);
  };

  let lastY = Math.max(0, window.scrollY || 0);
  window.addEventListener('scroll', () => {
    const nextY = Math.max(0, window.scrollY || 0);
    const delta = nextY - lastY;
    lastY = nextY;
    if (nextY <= 2) {
      getShell()?.classList.remove('kc-header-hidden');
    } else {
      showForDirection(delta);
    }
  }, { passive: true, capture: true });

  // Landing's cinematic phases intercept wheel/touch without native scroll.
  window.addEventListener('wheel', event => showForDirection(event.deltaY),
    { passive: true, capture: true });
  let touchY = null;
  window.addEventListener('touchstart', event => {
    touchY = event.touches[0]?.clientY ?? null;
  }, { passive: true, capture: true });
  window.addEventListener('touchmove', event => {
    const y = event.touches[0]?.clientY;
    if (y === undefined || touchY === null) return;
    showForDirection(touchY - y);
    touchY = y;
  }, { passive: true, capture: true });
  window.addEventListener('touchend', () => { touchY = null; }, { passive: true });
})();`; }

function systemThemeOnly(logic, page) {
  // All pages use the same public-theme.js controller. Landing has no source
  // themeVals() and only requires the shared DOM theme plus Landing palette.
  if (page === 'landing') {
    if (extractJSFunction(logic, 'themeVals'))
      throw new Error('landing: unexpected themeVals helper');
    return logic;
  }
  if (page === 'public-profile') {
    const oldInit = "let theme = 'light'; try { theme = localStorage.getItem('katcode-theme') || 'light'; } catch (e) {}";
    const oldSys = "let sys = false; try { sys = window.matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) {}";
    const ctor = "this.state = { theme: theme, sys: sys, owner: true, copied: false, toast: '', shown: false };";
    const unmount = 'componentWillUnmount() { clearTimeout(this.t);';
    for (const marker of [oldInit, oldSys, ctor, unmount])
      if (!logic.includes(marker)) throw new Error('public-profile: theme lifecycle changed in original source');
    logic = logic.replace(oldInit, 'let theme = window.KATCODEPublicTheme.getTheme();');
    logic = logic.replace(oldSys, "let sys = theme === 'dark';");
    logic = logic.replace(ctor, ctor + `
    this.kcThemeUnsubscribe = window.KATCODEPublicTheme.subscribe(theme =>
      this.setState({ theme, sys: theme === 'dark' }));`);
    logic = logic.replace(unmount, 'componentWillUnmount() { this.kcThemeUnsubscribe?.(); clearTimeout(this.t);');
    const profileToggle = /\n\s*v\.flipTheme = \(\) => \{ const t = dark \? 'light' : 'dark';[\s\S]*?\};/;
    if (!profileToggle.test(logic)) throw new Error('public-profile: unexpected theme toggle source');
    return logic.replace(profileToggle, '');
  }
  const original = "if (self.state.theme === undefined) { let t = 'light'; try { t = localStorage.getItem('katcode-theme') || 'light'; } catch (e) {} let sys = false; try { sys = window.matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) {} self.state.theme = t === 'system' ? (sys ? 'dark' : 'light') : t; }";
  const oldToggle = "  v.flipTheme = () => { const t = dark ? 'light' : 'dark'; try { localStorage.setItem('katcode-theme', t); } catch (e) {} self.setState({ theme: t }); };";
  if (!logic.includes(original) || !logic.includes(oldToggle))
    throw new Error(`${page}: original theme helper changed; inspect before modifying`);
  logic = logic.replace(original, `if (self.state.theme === undefined) {
    self.state.theme = window.KATCODEPublicTheme.getTheme();
    if (!self.kcThemeUnsubscribe) {
      self.kcThemeUnsubscribe = window.KATCODEPublicTheme.subscribe(theme =>
        self.setState({ theme }));
    }
  }`);
  logic = logic.replace(oldToggle, '');
  if (logic.includes('componentWillUnmount() {'))
    logic = logic.replace('componentWillUnmount() {', 'componentWillUnmount() { this.kcThemeUnsubscribe?.();');
  else if (logic.includes('renderVals() {'))
    logic = logic.replace('renderVals() {', 'componentWillUnmount() { this.kcThemeUnsubscribe?.(); }\n  renderVals() {');
  else throw new Error(`${page}: cannot register theme subscription cleanup`);
  return logic;
}

function themeLandingCourseControls(logic) {
  // Source contains exactly one chip mapping and one course-card mapping.
  // These are presentation values only; no data, filtering, or events change.
  const pairs = [
    ["bg: c === cat ? '#12112A' : 'rgba(255,255,255,0.6)', fg: c === cat ? '#FFFFFF' : '#12112A', bd: c === cat ? '#12112A' : 'rgba(18,17,42,0.14)'",
     "bg: c === cat ? 'var(--btn)' : 'var(--kc-chip-bg)', fg: c === cat ? 'var(--btn-ink)' : 'var(--ink)', bd: c === cat ? 'var(--btn)' : 'var(--kc-action-secondary-border)'"],
    ["priceC: c.primary ? '#127A4A' : '#6B6B85'",
     "priceC: c.primary ? 'var(--kc-landing-green)' : 'var(--muted)'"],
    ["btnBg: c.primary ? '#12112A' : 'transparent', btnFg: c.primary ? '#FFFFFF' : '#12112A', btnBd: c.primary ? '0 10px 20px -12px rgba(18,17,42,0.6)' : 'inset 0 0 0 1px rgba(18,17,42,0.18)'",
     "btnBg: c.primary ? 'var(--btn)' : 'var(--kc-action-secondary-bg)', btnFg: c.primary ? 'var(--btn-ink)' : 'var(--ink)', btnBd: c.primary ? 'var(--kc-action-shadow)' : 'inset 0 0 0 1px var(--kc-action-secondary-border)'"],
  ];
  for (const [before,after] of pairs) {
    if(logic.split(before).length!==2)throw new Error('Landing carousel presentation mapping changed in original source');
    logic=logic.replace(before,after);
  }
  return logic;
}

function preserveLaptopSourceWhitespace(markup) {
  // The original designer has 29 language-demo code lines AND 4 Build-editor
  // lines. Both use white-space: pre; allowing Prettier to insert whitespace
  // between nested syntax spans makes Java code flow vertically and break.
  // Ignore exactly the complete code-row nodes, leaving their contents intact.
  let count = 0;
  markup = markup.replace(/<div\b[^>]*style="[^"]*white-space:\s*pre(?:;|\s|\")\s*[^>]*>/g,
    match => { count++; return '<!-- prettier-ignore -->\n' + match; });
  if (count !== 33)
    throw new Error(`Expected 33 syntax-highlighted code rows (29 laptop + 4 Build), found ${count}`);
  return markup;
}

function pageKey(title) {
  if (/^Landing: fade beats/.test(title))return "landing";
  if (title === "Learn (public): modules and courses")return "learn";
  if (title === "Projects catalog (public)")return "projects";
  if (title === "Hackathons (public)")return "hackathons";
  if (title === "Public profile (what others see)")return "public-profile";
  return null;
}
(async()=>{
 const parse5 = await import("parse5");
 const original=fs.readFileSync(source,"utf8");
 const license=original.match(/<!--[\s\S]*?SIL OPEN FONT LICENSE[\s\S]*?-->/);
 if(license)output('assets/katcode/FONT-LICENSE.txt',license[0],false);
 const outerManifest=unpack(original,"__bundler/manifest");
 const outerTemplate=unpack(original,"__bundler/template");
 const sections=[...outerTemplate.matchAll(/<section class="board"><h2>([^<]+)<\/h2><iframe src="about:blank#([0-9a-f-]{36})"/g)];
 if(sections.length!==22)throw new Error(`Expected 22 source page labels; found ${sections.length}`);
 const pages={};
 for(const [,title,uuid] of sections){
   const key=pageKey(title);if(!key)continue;
   if(pages[key])throw new Error(`Duplicate page: ${key}`);
   const inner=decodeAsset(outerManifest[uuid]).toString("utf8");
   const manifest=unpack(inner,"__bundler/manifest");
   const tpl=unpack(inner,"__bundler/template");
   const resources=unpack(inner,"__bundler/ext_resources");
   const {urls,runtime}=collectAssets(manifest,key);
   const text=rewriteAssets(tpl,urls);
   const dom=parse5.parse(text,{sourceCodeLocationInfo:true});
   const xdc=required(findAll(dom,"x-dc"),1,`${key} x-dc`);
   const helmet=required(findAll(xdc,"helmet"),1,`${key} helmet`);
   const styles=findAll(helmet,"style");if(styles.length!==2)throw new Error(`${key}: expected exactly two helmet styles`);
   const scripts=findAll(dom,"script").filter(n=>attr(n,"type")==="text/x-dc");
   const logic=required(scripts,1,`${key} DCLogic script`);
   const content=n=>text.slice(n.sourceCodeLocation.startTag.endOffset,n.sourceCodeLocation.endTag.startOffset);
   const body=content(xdc);
   let css=content(styles[1]);
   const fontCSS=content(styles[0]);
   const code=content(logic);
   const head=required(findAll(dom,"head"),1,`${key} head`);
   const headText=raw(text,head);
   const headRuntime=headText.replace(/<script\s+src="[^"]+"\s*><\/script>/,
     `<script>window.__resources = ${JSON.stringify(Object.fromEntries(resources.map(r=>[r.id,urls[r.uuid]]))).replace(/<\//g,"<\\/")};</script>\n<script src="${runtime}"></script>`);
   // Normalize the responsive viewport only where the source lacks it.
   // Without this, mobile browsers create a ~980px layout viewport and
   // shrink Landing or Public Profile, bypassing our shared header breakpoint.
   const hasViewport = /<meta\s+name=["']viewport["']/i.test(headRuntime);
   if (!hasViewport && !['landing','public-profile'].includes(key))
     throw new Error(`${key}: unexpected missing viewport; inspect original head`);
   const normalizedHead = hasViewport ? headRuntime : headRuntime.replace(
     /(<meta\s+charset=["'][^"']+["']\s*\/?\s*>)/i,
     '$1\n<meta name="viewport" content="width=device-width, initial-scale=1">');
   if (!/<meta\s+name=["']viewport["']/i.test(normalizedHead))
     throw new Error(`${key}: unable to normalize mobile viewport`);
   if(!headRuntime.includes('window.__resources'))throw new Error(`${key}: missing head runtime`);
   const roots=findAll(xdc,"header");
   const footers=findAll(xdc,"footer");
   required(roots,1,`${key} header`);required(footers,1,`${key} footer`);
   const patches=[];
   const relOffset= n=>{const [a,b]=range(n);return {start:a-xdc.sourceCodeLocation.startTag.endOffset,end:b-xdc.sourceCodeLocation.startTag.endOffset};};
   const insert=(n,value)=>{const pos=relOffset(n);patches.push({...pos,value});};
   insert(helmet,'<helmet><!--KATCODE_STYLES--></helmet>');
   insert(roots[0],'<!--KATCODE_PUBLIC_HEADER-->');
   insert(footers[0],'<!--KATCODE_PUBLIC_FOOTER-->');
   if(key==='landing'){
     const fixed=findAll(xdc,"div").filter(n=>attr(n,"style").includes('position: fixed')&&attr(n,"style").includes('{{ navY }}'));
     const nav=required(fixed,1,"Landing fixed navigation wrapper");
     const pos=relOffset(nav);
     patches.push({...pos,value:'<!--KATCODE_PUBLIC_HEADER-->'});
     // This would create two header markers: remove the cinematic one instead.
     patches[patches.findIndex(p=>p.start===relOffset(roots[0]).start)].value='';
     const loader=required(findAll(xdc,"div").filter(n=>/\bkc-loader\b/.test(attr(n,"class"))),1,"Landing loader");
     const lc=relOffset(loader);
     patches.push({...lc,value:''});
     output('_includes/fragments/html/loader.html',raw(text,loader));
     const cssLoader=pickCSS(css,t=>/kc-loader|kc-lsh|kc-msg|kc-runA|kc-loading|@keyframes\s+kc(?:PushA|MsgA|LS|LP|LM|LD)\b/.test(t));
     css=cssLoader.rest;
     output('_includes/fragments/css/loader.css',cssLoader.extracted);
     const snippet=code.match(/\/\/ loader: at least one full pass[\s\S]*?this\.loadMax = setTimeout\(finish, 5000\);/);
     if(!snippet)throw new Error('Landing loader lifecycle block changed');
     output('_includes/fragments/js/loader.lifecycle.js',`/* Original DCLogic loader lifecycle; for future explicit integration. */\n${snippet[0]}\n`);
     let next=code.replace(snippet[0],`// Page loader intentionally excluded; start cinematic language cycle directly.\n    this.startT = setTimeout(() => { this.timer = setInterval(() => this.tick(), reduce ? 2600 : 1200); }, reduce ? 0 : 3600);`);
     next=next.replace(/loaded: false/,"loaded: true");
     next=next.replace(/clearTimeout\(this\.loadT\);\s*clearTimeout\(this\.loadMax\);\s*/,"");
     next=next.replace(/\s*v\.loadCl = this\.state\.loaded[\s\S]*?v\.runCl = 'kc-runA';/,"");
     pages[key]={...pages[key],logic:next};
   }
   pages[key]={...pages[key], css,fonts:fontCSS,markup:edit(body,patches,key),logic:pages[key]?.logic||code,
     head:normalizedHead,scriptOpen: text.slice(logic.sourceCodeLocation.startTag.startOffset,logic.sourceCodeLocation.startTag.endOffset),
     footer:raw(text,footers[0]),header:raw(text,roots[0]),sourceUuid:uuid};
   if(pages[key].markup.match(/<!--KATCODE_PUBLIC_HEADER-->/g)?.length!==1)throw new Error(`${key} requires one header placeholder`);
 }
 const keys=['landing','learn','projects','hackathons','public-profile'];
 for (const key of keys) pages[key].logic = systemThemeOnly(pages[key].logic, key);
 pages.landing.logic = themeLandingHeroNodes(themeLandingCourseControls(pages.landing.logic));
 pages.landing.markup = preserveLaptopSourceWhitespace(themeLandingHeroDiagram(convertLandingInlinePalette(pages.landing.markup)));
 pages.landing.css = convertLandingStylesheet(pages.landing.css);
 // Match Java Foundations to the existing normal module-card dimensions.
 ({markup:pages.learn.markup,css:pages.learn.css}=normalSizeAvailableLearnCard(pages.learn.markup,pages.learn.css,parse5));
 for(const key of keys)if(!pages[key])throw new Error(`Missing public source page: ${key}`);
 for(const key of ['projects','hackathons'])if(pages[key].footer!==pages.learn.footer)throw new Error(`Shared footer mismatch: ${key}`);
 // Recover the designer's original /_blob shape references using the
 // explicitly labelled image bindings on Landing and IMG in Learn.
 const shapes={};
 for(const match of pages.landing.markup.matchAll(/<img\s+src="([^"]+)"[^>]*transform:\s*\{\{\s*s_(start|process|decision|end)\s*\}\}/g)) {
   const [,url,shape]=match;
   if(shapes[shape] && shapes[shape]!==url)throw new Error(`Conflicting source image for ${shape}`);
   shapes[shape]=url;
 }
 const blobs={};
 for(const [,shape,url] of pages.learn.logic.matchAll(/\b(start|process|decision|end):\s*['"](\/_blob\/[a-f0-9]+)['"]/g)) {
   if(!shapes[shape])throw new Error(`Cannot link original ${shape} image to source asset`);
   blobs[url]=shapes[shape];
 }
 if(Object.keys(blobs).length!==4)throw new Error('Could not resolve all four original shape image IDs');
 for(const key of keys){
   for(const [oldPath,newPath] of Object.entries(blobs)){
     pages[key].logic=pages[key].logic.split(oldPath).join(newPath);
     pages[key].markup=pages[key].markup.split(oldPath).join(newPath);
   }
 }
 output('_includes/fragments/html/public-header.html',makeHeader(pages.learn.header));
 output('_includes/fragments/html/public-footer.html',pages.learn.footer);
 output('_includes/fragments/html/public-profile-footer.html',pages['public-profile'].footer);
 output('_includes/fragments/html/landing-footer.source.html',pages.landing.footer); // archive, never inserted
 output('_includes/fragments/css/public-theme.css',publicThemeCSS());
 output('_includes/fragments/js/public-theme.js',publicThemeJS());
 output('_includes/fragments/css/public-header.css',headerCSS());
 output('_includes/fragments/js/public-header.js',headerJS());
 // Font definitions are identical after media files are deduplicated by checksum.
 for(const key of keys)if(pages[key].fonts!==pages.learn.fonts)
   throw new Error(`Unexpected font stylesheet difference on ${key}`);
 output('_includes/fragments/css/fonts.css',pages.learn.fonts);
 // JS helpers are extracted only when source text is genuinely identical.
 for(const helper of ['themeVals','faqVals','videoVals']){
   const found=keys.map(key=>({key,match:extractJSFunction(pages[key].logic,helper)})).filter(x=>x.match);
   const same=new Map();
   for(const entry of found){const k=hash(entry.match.text);(same.get(k)||same.set(k,[]).get(k)).push(entry);}
   for(const matches of same.values())if(matches.length>1){
     const rel=`_includes/fragments/js/${helper}-${hash(matches[0].match.text).slice(0,10)}.js`;
     output(rel,matches[0].match.text);
     for(const e of matches){pages[e.key].logic=edit(pages[e.key].logic,[{start:e.match.start,end:e.match.end,value:`/*KATCODE_JS:${rel}*/`}],`${helper} JS`);}
   }
 }
 // Repeated CSS blocks are shared only when identical and in the same order.
 const tokens=Object.fromEntries(keys.map(k=>[k,cssTokens(pages[k].css)]));
 const assigned=Object.fromEntries(keys.map(k=>[k,new Set()]));
 const cssPatches=Object.fromEntries(keys.map(k=>[k,[]]));
 const index=new Map();
 for(const key of keys)tokens[key].forEach((t,i)=>{
   const sig=t.text.trim();if(sig.length<20)return;
   (index.get(sig)||index.set(sig,[]).get(sig)).push({key,i});
 });
 while(true){
   let best=null;
   for(const key of keys)for(let i=0;i<tokens[key].length;i++){
     if(assigned[key].has(i))continue;
     const at=tokens[key][i],seen=index.get(at.text.trim())||[];
     for(const other of seen){
       if(other.key===key||assigned[other.key].has(other.i))continue;
       let len=0,size=0;
       while(i+len<tokens[key].length&&other.i+len<tokens[other.key].length&&
         !assigned[key].has(i+len)&&!assigned[other.key].has(other.i+len)&&
         tokens[key][i+len].text.trim()===tokens[other.key][other.i+len].text.trim()){
         size+=tokens[key][i+len].text.length;len++;
       }
       if(size>=650&&(!best||size>best.size))best={key,i,len,size};
     }
   }
   if(!best)break;
   const sequence=tokens[best.key].slice(best.i,best.i+best.len).map(x=>x.text.trim());
   const rel=`_includes/fragments/css/shared-${hash(sequence.join('\n')).slice(0,12)}.css`;
   const content=tokens[best.key].slice(best.i,best.i+best.len).map(x=>x.text).join('');
   output(rel,content);
   for(const key of keys){
     for(let i=0;i+sequence.length<=tokens[key].length;i++){
       if(sequence.some((s,k)=>assigned[key].has(i+k)||tokens[key][i+k].text.trim()!==s))continue;
       const a=tokens[key][i],b=tokens[key][i+sequence.length-1];
       cssPatches[key].push({start:a.start,end:b.end,value:`\n/*KATCODE_CSS:${rel}*/\n`});
       for(let k=0;k<sequence.length;k++)assigned[key].add(i+k);
       i+=sequence.length-1;
     }
   }
 }
 for(const key of keys){
   pages[key].css=edit(pages[key].css,cssPatches[key],`${key} shared CSS`);
   output(`${key}.markup.html`,pages[key].markup);
   output(`css/${key}.css`,pages[key].css);
   output(`js/${key}.logic.js`,pages[key].logic);
   const shell={head:pages[key].head,scriptOpen:pages[key].scriptOpen,sourceUuid:pages[key].sourceUuid};
   output(`${key}.shell.json`,JSON.stringify(shell,null,2)+"\n",false);
   const permalink=key==='landing'?'/index.html':`/${key}/index.html`;
   output(`${key}.11ty.js`,`"use strict";\nconst construct = require("./construct-public.cjs");\nmodule.exports = class {\n  data() { return { permalink: ${JSON.stringify(permalink)}, eleventyExcludeFromCollections: true }; }\n  render() { return construct(${JSON.stringify(key)}); }\n};\n`);
 }
 output('katcode-public.manifest.json',JSON.stringify({version:1,source:path.resolve(source),pages:keys,
   formatFiles:[...formatFiles].filter(x=>!x.startsWith('assets/')),
   generatedFiles:[...generated], cssFragments:[...draft.keys()].filter(x=>x.startsWith('_includes/fragments/css/shared-'))},null,2)+"\n",false);
 // Preflight: never overwrite previous work silently.
 const collisions=[...draft.keys()].filter(rel=>exists(path.join(SRC,rel)));
 if(collisions.length&&!force){
   console.error('Existing destination files (no changes were made):\n'+collisions.slice(0,25).join('\n'));
   throw new Error(`Refusing to overwrite ${collisions.length} existing files. Review them, then rerun with --force (backups will be made).`);
 }
 const stamp=new Date().toISOString().replace(/[:.]/g,'-');
 for(const [rel,data] of draft){
   const dest=path.join(SRC,rel);fs.mkdirSync(path.dirname(dest),{recursive:true});
   if(exists(dest)&&!Buffer.from(fs.readFileSync(dest)).equals(Buffer.from(data)))
     fs.copyFileSync(dest,dest+`.before-reextract-${stamp}.bak`);
   fs.writeFileSync(dest,data);
 }
 console.log(`Extracted ${keys.length} public pages, ${[...draft].filter(x=>x[0].startsWith('_includes/fragments')).length} fragments/assets, and ${assetCache.size} unique assets.`);
 console.log('Next: node src/script-runner.cjs format');
})().catch(e=>{console.error(e.stack||String(e));process.exitCode=1;});
