/* 灰燼生花 多頁版 — 共用：資料、香煙、頁首頁尾、換頁、游標、浮現 */
(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;

/* ======================= 共用資料 ======================= */
const PAGES = [
  { id: "home", href: "index.html", no: "", name: "首頁", en: "Home" },
  { id: "story", href: "story.html", no: "壹", name: "緣起", en: "Prologue" },
  { id: "deities", href: "deities.html", no: "貳", name: "神明誌", en: "Deities" },
  { id: "pray", href: "pray.html", no: "參", name: "祈願殿", en: "The Shrine" },
  { id: "cycle", href: "cycle.html", no: "肆", name: "循環工坊", en: "Workshop" },
  { id: "block", href: "block.html", no: "伍", name: "淨化塊", en: "The Block" },
  { id: "works", href: "works.html", no: "陸", name: "印刷作品", en: "Print Works" },
  { id: "about", href: "about.html", no: "柒", name: "關於專題", en: "About" }
];
const DEITIES = [
  { id: "mazu", name: "媽祖", en: "Mazu", enFull: "Guardian of the Sea", num: "壹", color: "#5fb3c2",
    short: "平安・守護", duty: "護海・保平安・消災解厄", core: "守護", symbols: "海浪、鳳冠、祥雲、令旗",
    flower: "白雛菊", flowerEn: "Daisy", mean: "純潔、希望與守護", temple: "白沙屯拱天宮", wish: "平安健康" },
  { id: "caishen", name: "財神", en: "Caishen", enFull: "God of Wealth", num: "貳", color: "#d7b43e",
    short: "財運・豐盛", duty: "招財・事業・守護地方", core: "財富", symbols: "銅錢、金元寶、聚寶盆",
    flower: "金盞花", flowerEn: "Marigold", mean: "財富與繁榮", temple: "南山福德宮", wish: "財運事業" },
  { id: "yuelao", name: "月老", en: "Yue Lao", enFull: "Matchmaker under the Moon", num: "參", color: "#e6a9b5",
    short: "姻緣・相遇", duty: "姻緣・感情・人際關係", core: "緣分", symbols: "紅線、結繩、拐杖",
    flower: "滿天星", flowerEn: "Baby's Breath", mean: "緣分與陪伴", temple: "臺北霞海城隍廟", wish: "感情姻緣" },
  { id: "wenchang", name: "文昌帝君", en: "Wenchang", enFull: "Patron of Learning", num: "肆", color: "#3aa08f",
    short: "學業・智慧", duty: "學業・考試・智慧・事業升遷", core: "智慧", symbols: "毛筆、書卷、文星",
    flower: "勿忘草", flowerEn: "Forget-me-not", mean: "智慧與記憶", temple: "臺北市文昌宮", wish: "學業考試" }
];

/* ======================= 香煙粒子 ======================= */
const cv = document.createElement("canvas"); cv.id = "smoke"; cv.setAttribute("aria-hidden", "true");
const grain = document.createElement("div"); grain.className = "grain"; grain.setAttribute("aria-hidden", "true");
document.body.prepend(cv, grain);
const ctx = cv.getContext("2d");
let W = 0, H = 0, DPR = 1, tick = 0;
const parts = [], flecks = [], emitters = new Map();
const mouse = { x: -999, y: -999, vx: 0, vy: 0, t: 0 };
const state = { tone: "dark", ambient: true, flecks: true };
function sprite(rgb) {
  const s = document.createElement("canvas"); s.width = s.height = 128;
  const g = s.getContext("2d"), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, `rgba(${rgb},.55)`); gr.addColorStop(.4, `rgba(${rgb},.22)`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return s;
}
const SP = { light: sprite("226,221,212"), dark: sprite("74,69,64"), fire: sprite("242,160,100") };
function resize() { DPR = 1; /* 煙霧是柔邊，不需高解析 */ W = document.documentElement.clientWidth; H = document.documentElement.clientHeight; cv.style.width = W + "px"; cv.style.height = H + "px"; cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); }
resize(); addEventListener("resize", resize);
function spawn(x, y, o = {}) {
  if (parts.length > 320) return;
  parts.push({ x, y, vx: (o.vx || 0) + (Math.random() - .5) * (o.spread ?? .3), vy: (o.vy ?? -.55) - Math.random() * .5,
    r: (o.size || 10) * (.6 + Math.random() * .8), gr: o.grow ?? .16, life: 0, max: (o.life || 260) * (.7 + Math.random() * .6),
    a: o.alpha ?? .5, st: o.straight || 0, seed: Math.random() * 1000, sp: o.sprite || null, g: o.gravity || 0 });
}
for (let i = 0; i < 60; i++) flecks.push({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, s: Math.random() * 1.6 + .4, vy: Math.random() * .35 + .1, ph: Math.random() * 6.28, a: Math.random() * .5 + .2 });
addEventListener("pointermove", e => {
  const now = performance.now(), dt = Math.max(16, now - mouse.t);
  mouse.vx = (e.clientX - mouse.x) / dt * 16; mouse.vy = (e.clientY - mouse.y) / dt * 16;
  if (mouse.x < -900) mouse.vx = mouse.vy = 0;
  mouse.x = e.clientX; mouse.y = e.clientY; mouse.t = now;
  if (e.pointerType === "mouse" && !RM && Math.hypot(mouse.vx, mouse.vy) > 2 && Math.random() < .5)
    spawn(mouse.x, mouse.y, { size: 7, life: 120, alpha: .26, vx: mouse.vx * .04, vy: -.3, grow: .22 });
}, { passive: true });
function frame() {
  tick++; ctx.clearRect(0, 0, W, H);
  const base = state.tone === "light" ? SP.dark : SP.light;
  emitters.forEach(em => { if (!em.active) return;
    if (em.el && tick % 2 === 0) { const r = em.el.getBoundingClientRect(); em.x = r.left + r.width / 2 + (em.dx || 0); em.y = r.top + r.height / 2 + (em.dy || 0); } em.acc = (em.acc || 0) + em.rate; while (em.acc >= 1) { em.acc--; spawn(em.x + (Math.random() - .5) * (em.jit ?? 2), em.y, em); } });
  if (state.ambient && tick % 24 === 0) spawn(Math.random() * W, H + 40, { size: 40, life: 520, alpha: .09, vy: -.35, grow: .12, spread: .4 });
  const t = tick * .012;
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.life++;
    const k = p.life / p.max;
    if (k >= 1 || p.y < -140 || p.y > H + 200) { parts.splice(i, 1); continue; }
    const curl = Math.sin(p.y * .012 + t + p.seed) * .22 + Math.sin(p.y * .031 - t * 1.7 + p.seed * .5) * .12;
    const calm = p.st ? Math.min(1, p.life / p.st) : 1;
    p.vx += curl * .06 * calm * calm; if (p.st && p.life < p.st) p.vx *= .9;
    const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
    if (d2 < 14000 && (!p.st || p.life > p.st * .6)) { const f = (1 - d2 / 14000) * .09; p.vx += mouse.vx * f * .25 + dx * .0015; p.vy += mouse.vy * f * .25; }
    p.vx *= .985; p.vy = p.vy * .995 - .002 + p.g;
    p.x += p.vx; p.y += p.vy; p.r += p.gr;
    ctx.globalAlpha = Math.max(0, p.a * Math.sin(Math.PI * Math.min(1, k * 1.15)) * (k < .08 ? k / .08 : 1));
    const s = p.r * 2.4; ctx.drawImage(p.sp ? SP[p.sp] : base, p.x - s / 2, p.y - s / 2, s, s);
  }
  if (state.flecks) {
    ctx.fillStyle = state.tone === "light" ? "rgba(74,69,64,.55)" : "rgba(196,190,180,.6)";
    for (const f of flecks) {
      f.ph += .02; f.y += f.vy; f.x += Math.sin(f.ph) * .35 + (Math.abs(f.y - mouse.y) < 120 ? mouse.vx * .01 : 0);
      if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; } if (f.x > W + 5) f.x = -5; if (f.x < -5) f.x = W + 5;
      ctx.globalAlpha = f.a * (.6 + Math.sin(f.ph * 1.7) * .4); ctx.fillRect(f.x, f.y, f.s, f.s * .8);
    }
  }
  ctx.globalAlpha = 1; mouse.vx *= .9; mouse.vy *= .9;
  if (document.hidden) { setTimeout(() => requestAnimationFrame(frame), 400); return; }
  requestAnimationFrame(frame);
}
if (!RM) requestAnimationFrame(frame);
function setEmitter(name, el, opt) {
  if (!el) return; const r = el.getBoundingClientRect(), em = emitters.get(name) || {};
  Object.assign(em, opt, { el, x: r.left + r.width / 2 + (opt.dx || 0), y: r.top + r.height / 2 + (opt.dy || 0) }); emitters.set(name, em);
}
function burst(el, n = 26, o = {}) {
  if (RM || !el) return; const r = el.getBoundingClientRect ? el.getBoundingClientRect() : el;
  for (let i = 0; i < n; i++) spawn(r.left + r.width * (.2 + Math.random() * .6), r.top + r.height * (.2 + Math.random() * .6),
    Object.assign({ size: 14, life: 140, alpha: .35, vy: -.6 - Math.random(), spread: 1.4, grow: .3 }, o));
}

/* ======================= 頁首 / 頁尾 / 轉場 / 游標 ======================= */
const cur = document.body.dataset.page || "home";
const header = document.createElement("header"); header.className = "top"; header.id = "top";
header.innerHTML = `<a class="top-logo" href="index.html" aria-label="灰燼生花 首頁"><img class="lg-l" src="assets/logo-light.png" alt=""><img class="lg-d" src="assets/logo-dark.png" alt=""></a>
<nav class="top-nav" id="topNav" aria-label="主選單">${PAGES.slice(1).map(p => `<a href="${p.href}"${p.id === cur ? ' aria-current="page"' : ""}><b>${p.no}</b>${p.name}</a>`).join("")}</nav>
<button class="top-menu" id="menuBtn" aria-expanded="false" aria-controls="topNav"><span></span><span></span><em>選單</em></button>`;
document.body.prepend(header);
const meter = document.createElement("aside"); meter.className = "meter"; meter.setAttribute("aria-hidden", "true");
meter.innerHTML = `<div class="m-track"><i class="m-ash"></i><i class="m-ember"></i><i class="m-stick"></i></div><span class="m-label">燃 00</span>`;
if (!document.body.hasAttribute("data-nometer")) document.body.append(meter);
const footer = document.createElement("footer"); footer.className = "foot";
footer.innerHTML = `<div class="wrap foot-grid">
  <img src="assets/logo-dark.png" alt="灰燼生花" class="foot-logo">
  <div><p class="ft">以循環設計延續灰燼價值</p><p>祭祀廢棄香灰與環境永續議題設計研究<br>中國科技大學 視覺傳達設計系 第二十一屆畢業專題</p></div>
  <div><p class="ft">灰燼生花 Ashes into Bloom</p><p>李昕璇・俞婷枚・梁妤婕</p></div>
  <nav class="foot-nav" aria-label="頁尾選單">${PAGES.map(p => `<a href="${p.href}">${p.no ? p.no + "　" : ""}${p.name}</a>`).join("")}</nav>
</div><p class="wrap foot-b"><span>ASHES INTO BLOOM · GRADUATION PROJECT 2026</span><span>網站內容與產品為專題設計成果示意，實際以成果展為準</span></p>`;
if (!document.body.hasAttribute("data-nofoot")) document.body.append(footer);

const nav = $("#topNav"), menuBtn = $("#menuBtn");
menuBtn.addEventListener("click", () => { const o = nav.classList.toggle("open"); document.body.classList.toggle("menu-open", o); menuBtn.setAttribute("aria-expanded", o); });

// 換頁：灰燼自點擊處擴散
const pt = document.createElement("div"); pt.className = "pt enter";
const thisPage = PAGES.find(p => p.id === cur);
pt.innerHTML = `<span class="pt-word">${thisPage ? (thisPage.no ? thisPage.no + "・" : "") + thisPage.name : ""}</span>`;
document.body.append(pt);
requestAnimationFrame(() => requestAnimationFrame(() => { pt.classList.remove("enter"); pt.classList.add("leave"); }));
setTimeout(() => { if (pt.classList.contains("enter")) { pt.classList.remove("enter"); pt.classList.add("leave"); } }, 700); // rAF 被暫停（背景／嵌入框）時的保險
document.addEventListener("click", e => {
  const a = e.target.closest("a[href]");
  if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank") return;
  const href = a.getAttribute("href");
  if (!href || href.startsWith("#") || href.startsWith("http") || href.startsWith("mailto")) return;
  const [file] = href.split("#"); if (!file.endsWith(".html")) return;
  e.preventDefault();
  // 連到「同一頁的某一段」：不蓋換頁黑幕，直接捲過去（否則網址只換錨點、頁面不重載，黑幕會一直蓋著）
  const url = new URL(href, location.href);
  if (url.pathname === location.pathname) {
    const t = url.hash && document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (url.hash) history.pushState(null, "", url.hash);
    if (t) t.scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "start" }); else scrollTo({ top: 0, behavior: RM ? "auto" : "smooth" });
    document.dispatchEvent(new CustomEvent("ash:samepage", { detail: url.hash }));
    return;
  }
  if (RM) { location.href = href; return; }
  const to = PAGES.find(p => href.startsWith(p.href));
  pt.querySelector(".pt-word").textContent = to ? (to.no ? to.no + "・" : "") + to.name : "";
  pt.style.setProperty("--px", e.clientX + "px"); pt.style.setProperty("--py", e.clientY + "px");
  pt.classList.remove("leave"); pt.classList.add("cover");
  setTimeout(() => { location.href = href; }, 820);
});
addEventListener("pageshow", e => { if (e.persisted) pt.classList.remove("cover"); });
addEventListener("hashchange", () => pt.classList.remove("cover"));

// 換頁後一律回到頁首（或錨點）：
// 線上版的網頁放在一個嵌入框裡，外層有時會沿用上一頁的捲動位置，
// 所以新頁面打開時，會停在「上一頁捲到的高度」＝看到新頁面的下半段。
// 這裡在載入時把自己（含外層框）捲回頂端；有對應錨點時捲到該區塊。
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
const topMark = document.createElement("i"); topMark.setAttribute("aria-hidden", "true");
topMark.style.cssText = "position:absolute;top:0;left:0;width:1px;height:1px;pointer-events:none";
document.body.prepend(topMark);
function toStart() {
  const id = decodeURIComponent(location.hash.slice(1)), target = id && document.getElementById(id);
  try { (target || topMark).scrollIntoView({ block: "start", behavior: "instant" }); } catch (e) { (target || topMark).scrollIntoView(true); }
  if (!target) scrollTo(0, 0);
}
toStart();
addEventListener("DOMContentLoaded", toStart);
addEventListener("load", () => { toStart(); setTimeout(toStart, 120); });
addEventListener("pageshow", e => { if (e.persisted) toStart(); });

// 游標
const cursor = document.createElement("div"); cursor.className = "cur"; cursor.innerHTML = "<b></b><i></i><em></em>";
document.body.append(cursor);
let cx = -100, cy = -100, rx = -100, ry = -100;
addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; cx = e.clientX; cy = e.clientY; cursor.classList.add("show");
  const h = e.target.closest("a,button,[data-cur],input,textarea,select,label");
  cursor.classList.toggle("hover", !!h); cursor.querySelector("em").textContent = h && h.dataset.cur ? h.dataset.cur : ""; }, { passive: true });
document.addEventListener("mouseleave", () => cursor.classList.remove("show"));
(function cl() { rx = lerp(rx, cx, .2); ry = lerp(ry, cy, .2); cursor.querySelector("i").style.transform = `translate(${cx}px,${cy}px)`;
  cursor.querySelector("b").style.transform = `translate(${rx}px,${ry}px)`; cursor.querySelector("em").style.transform = `translate(${rx}px,${ry}px)`; requestAnimationFrame(cl); })();

/* ======================= 逐字 / 浮現 / 數字 ======================= */
function splitChars(el) {
  let i = 0;
  const walk = node => [...node.childNodes].forEach(n => {
    if (n.nodeType === 3) { const f = document.createDocumentFragment();
      [...n.textContent].forEach(c => { if (!c.trim()) { f.append(c); return; } const s = document.createElement("span"); s.className = "ch"; s.style.setProperty("--i", i++); s.textContent = c; f.append(s); });
      n.replaceWith(f); } else if (n.nodeType === 1 && n.tagName !== "BR") walk(n); });
  walk(el);
}
$$("[data-split]").forEach(splitChars);
const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; e.target.classList.add("in"); io.unobserve(e.target);
  $$("[data-count]", e.target).forEach(countUp); if (e.target.matches("[data-count]")) countUp(e.target);
  e.target.dispatchEvent(new CustomEvent("inview")); }), { threshold: .16, rootMargin: "0px 0px -6% 0px" });
const observe = el => io.observe(el);
$$("[data-split],.reveal,[data-count]").forEach(observe);
function countUp(el) {
  if (el.dataset.done) return; el.dataset.done = 1;
  const to = +el.dataset.count, dec = +(el.dataset.dec || 0), sep = el.hasAttribute("data-sep"), D = 1800, t0 = performance.now();
  const fmt = v => sep ? Math.round(v).toLocaleString("en-US") : v.toFixed(dec);
  if (RM) { el.textContent = fmt(to); return; }
  const f = t => { const p = clamp((t - t0) / D, 0, 1); el.textContent = fmt(to * (1 - Math.pow(1 - p, 4))); if (p < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}
// 灰散字：游標靠近時字如灰飄散
function scatterText(el) {
  const chars = [];
  const walk = node => [...node.childNodes].forEach(n => {
    if (n.nodeType === 3) { const f = document.createDocumentFragment();
      [...n.textContent].forEach(c => { if (!c.trim()) { f.append(c); return; } const s = document.createElement("span"); s.className = "sc"; s.textContent = c; chars.push(s); f.append(s); });
      n.replaceWith(f); } else if (n.nodeType === 1 && n.tagName !== "BR") walk(n); });
  walk(el);
  let raf = 0;
  const blow = e => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0;
    chars.forEach(s => { const r = s.getBoundingClientRect(), dx = r.left + r.width / 2 - e.clientX, dy = r.top + r.height / 2 - e.clientY, d = Math.hypot(dx, dy), R = 150;
      if (d < R) { const k = (1 - d / R); s.style.transform = `translate(${dx / d * k * 40 || 0}px,${(dy / d * k * 40 || 0) - k * 30}px) rotate(${dx * k * .2}deg)`; s.style.opacity = 1 - k * .75; s.style.filter = `blur(${k * 5}px)`; }
      else { s.style.transform = ""; s.style.opacity = ""; s.style.filter = ""; } }); }); };
  const calm = () => chars.forEach(x => { x.style.transform = ""; x.style.opacity = ""; x.style.filter = ""; });
  addEventListener("pointermove", blow, { passive: true });
  el.addEventListener("pointerdown", e => { blow(e); if (e.pointerType !== "mouse") setTimeout(calm, 1100); });
}
$$("[data-scatter]").forEach(scatterText);

/* ======================= 捲動：頁首、香、明暗 ======================= */
const mStick = $(".m-stick", meter), mAsh = $(".m-ash", meter), mEmber = $(".m-ember", meter), mLabel = $(".m-label", meter);
let lastY = 0;
const scrollHooks = [];
function onScroll() {
  const y = scrollY, max = Math.max(1, document.documentElement.scrollHeight - innerHeight), p = clamp(y / max, 0, 1);
  header.classList.toggle("scrolled", y > 40);
  header.classList.toggle("hide", y > 400 && y > lastY + 4 && !nav.classList.contains("open"));
  if (y < lastY - 4) header.classList.remove("hide");
  lastY = y;
  mStick.style.top = mEmber.style.top = (p * 100) + "%";
  mAsh.style.height = Math.min(p * 100, 22) + "%"; mAsh.style.top = Math.max(0, p * 100 - 22) + "%";
  mLabel.textContent = "燃 " + String(Math.round(p * 100)).padStart(2, "0");
  const mid = innerHeight * .45; let tone = document.body.dataset.tone || "dark";
  for (const s of $$("[data-tone]")) { if (s === document.body) continue; const r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) tone = s.dataset.toneLive || s.dataset.tone; }
  state.tone = tone; document.body.classList.toggle("on-light", tone === "light");
  scrollHooks.forEach(f => f(y));
}
addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll);
requestAnimationFrame(onScroll);

/* ======================= 匯出 ======================= */
window.ASH = { $, $$, RM, clamp, lerp, DEITIES, PAGES, spawn, burst, setEmitter, emitters, state, observe, splitChars, scatterText, countUp, onScroll: f => scrollHooks.push(f), refresh: onScroll, mouse };

/* 全站的香：左下角一炷會燒完的香（js/incense.js） */
if (!document.body.hasAttribute("data-noincense")) { const s = document.createElement("script"); s.src = "js/incense.js?v=1214g"; s.defer = true; document.body.append(s); }
})();
