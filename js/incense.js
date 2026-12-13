/* 灰燼生花・全站的香：一炷真的會燒完的香
   - 左下角小香爐：讀網頁的時間裡香一直在燒（跨頁接續），灰落進香爐
   - 燒完：灰裡開出一朵花，抽一支籤；灰量存起來，帶到「淨化塊」頁變成你那一塊的原料
   - 資料只存在本機 localStorage（ash.incense） */
(() => {
"use strict";
if (document.body.hasAttribute("data-noincense") || window.__incense) return;
window.__incense = true;
const KEY = "ash.incense", BURN_SEC = 150, PER_STICK = 0.4; // 一炷香約 2.5 分鐘燒完、留下 0.4 g 灰（示意）
const GODS = [
  { id: "mazu", name: "媽祖", flower: "白雛菊", c: "#5fb3c2" }, { id: "caishen", name: "財神", flower: "金盞花", c: "#d7b43e" },
  { id: "yuelao", name: "月老", flower: "滿天星", c: "#e6a9b5" }, { id: "wenchang", name: "文昌帝君", flower: "勿忘草", c: "#3aa08f" }
];
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const load = () => { try { return Object.assign({ p: 0, g: 0, n: 0, god: "mazu", slips: [], done: false }, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { return { p: 0, g: 0, n: 0, god: "mazu", slips: [], done: false }; } };
const S = load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const god = () => GODS.find(g => g.id === S.god) || GODS[0];
const fmt = g => g < 10 ? g.toFixed(2) : g.toFixed(1);

/* 籤詩（祈願殿共用） */
function poems() { return new Promise(res => {
  if (window.ASH_POEMS) return res(window.ASH_POEMS);
  const s = document.createElement("script"); s.src = "js/poems.js"; s.onload = () => res(window.ASH_POEMS || {}); s.onerror = () => res({}); document.head.append(s);
}); }

/* ---------- DOM ---------- */
const css = document.createElement("link"); css.rel = "stylesheet"; css.href = "css/incense.css"; document.head.append(css);
const box = document.createElement("aside"); box.className = "ic"; box.setAttribute("aria-label", "一炷香");
box.innerHTML = `
  <button class="ic-btn" id="icBtn" aria-expanded="false" aria-controls="icPanel" data-cur="香爐">
    <canvas id="icCv" width="64" height="120" aria-hidden="true"></canvas>
    <span class="ic-g"><b id="icG">0</b> g</span>
  </button>
  <div class="ic-panel" id="icPanel" role="dialog" aria-label="你的一炷香" hidden>
    <button class="ic-x" id="icX" aria-label="關閉">×</button>
    <div class="ic-view" id="icView"></div>
  </div>`;
document.body.append(box);
const cv = box.querySelector("#icCv"), DPR = Math.min(3, Math.max(2, devicePixelRatio || 1)), g = (cv.width = 64 * DPR, cv.height = 120 * DPR, cv.style.width = "64px", cv.style.height = "120px", cv.getContext("2d")), btn = box.querySelector("#icBtn"), panel = box.querySelector("#icPanel"), view = box.querySelector("#icView");

/* ---------- 小香爐繪製 ---------- */
const smoke = []; let pile = null, blow = false;
function drawSmall(dt) {
  const W = 64, H = 120, cx = 32, bowlY = 98, top = 10, len = bowlY - top - 8;
  if (!pile) pile = new Array(20).fill(0).map((_, i) => Math.max(0, 1 - Math.abs(i - 9.5) / 10) * Math.min(14, 2 + S.g * 1.2));
  g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, W, H);
  const tipY = top + len * S.p;
  // smoke
  if (!S.done && !RM) { if (Math.random() < (blow ? .9 : .45)) smoke.push({ x: cx, y: tipY - 2, vx: (Math.random() - .5) * .25 + (blow ? .35 : 0), vy: -.35 - Math.random() * .3, a: .5, r: 1.2 }); }
  for (let i = smoke.length - 1; i >= 0; i--) { const s = smoke[i]; s.x += s.vx + Math.sin(s.y / 9) * .12; s.y += s.vy; s.r += .045; s.a -= .006; if (s.a <= 0 || s.y < -4) { smoke.splice(i, 1); continue; }
    g.fillStyle = `rgba(196,190,180,${s.a * .45})`; g.beginPath(); g.arc(s.x, s.y, s.r, 0, 7); g.fill(); }
  // stick
  if (!S.done) {
    g.fillStyle = "#8e4a33"; g.fillRect(cx - 1.2, tipY, 2.4, bowlY - tipY - 10);
    g.fillStyle = "#c9a77a"; g.fillRect(cx - .8, bowlY - 16, 1.6, 12);
    g.fillStyle = "#9b958c"; g.fillRect(cx - 1.2, tipY - 3, 2.4, 3);
    const fl = .8 + Math.sin(performance.now() / 160) * .2;
    g.fillStyle = blow ? "#ffb070" : "#f28a4a"; g.shadowColor = "#f2862f"; g.shadowBlur = blow ? 10 : 6 * fl;
    g.beginPath(); g.arc(cx, tipY, blow ? 2.3 : 1.8, 0, 7); g.fill(); g.shadowBlur = 0;
  } else {
    // 灰裡開出一朵花：和書冊插畫同一種白色細線稿，只有花心帶一點神明色
    const base = bowlY - 4 - Math.max(...pile), fy = base - 30, t = performance.now(), sw = RM ? 0 : Math.sin(t / 1800) * 1.2, hx = cx + sw, id = god().id;
    g.save(); g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "rgba(236,232,225,.82)"; g.lineWidth = .7;
    g.beginPath(); g.moveTo(cx, base); g.bezierCurveTo(cx + 2, base - 10, hx - 3, fy + 12, hx, fy + 3); g.stroke();             // 莖
    g.beginPath(); g.moveTo(cx + .6, base - 9); g.quadraticCurveTo(cx + 9, base - 15, cx + 12, base - 11); g.quadraticCurveTo(cx + 7, base - 8, cx + .6, base - 9); g.stroke(); // 葉
    g.beginPath(); g.moveTo(cx + .2, base - 16); g.quadraticCurveTo(cx - 8, base - 21, cx - 10, base - 17); g.quadraticCurveTo(cx - 5, base - 14, cx + .2, base - 16); g.stroke();
    if (id === "yuelao") { // 滿天星：一簇細枝小花
      [[-7, -3], [-3, -7], [2, -8], [6, -4], [0, -2], [-4, 1], [4, 1]].forEach(([dx, dy]) => { g.beginPath(); g.moveTo(hx, fy + 3); g.lineTo(hx + dx, fy + dy); g.stroke(); g.beginPath(); g.arc(hx + dx, fy + dy, 1.6, 0, 7); g.stroke(); });
    } else {
      const n = { mazu: 12, caishen: 14, wenchang: 5 }[id] || 8, R = id === "wenchang" ? 4.2 : 7, w = id === "wenchang" ? 2.6 : 1.5;
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + (id === "caishen" ? (i % 2) * .2 : 0); g.save(); g.translate(hx, fy); g.rotate(a); g.beginPath(); g.ellipse(R * .55 + 1.4, 0, R * .55, w, 0, 0, 7); g.stroke(); g.restore(); }
      if (id === "caishen") for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28 + .4; g.save(); g.translate(hx, fy); g.rotate(a); g.beginPath(); g.ellipse(3.4, 0, 2.6, 1.3, 0, 0, 7); g.stroke(); g.restore(); }
    }
    g.fillStyle = god().c; g.globalAlpha = .75; g.beginPath(); g.arc(hx, fy, id === "yuelao" ? 1 : 1.6, 0, 7); g.fill(); g.globalAlpha = 1;
    g.restore();
  }
  // bowl + pile
  g.fillStyle = "#b9b2aa"; g.beginPath(); g.moveTo(10, bowlY - 2);
  pile.forEach((h, i) => g.lineTo(10 + i / 19 * 44, bowlY - 2 - h)); g.lineTo(54, bowlY - 2); g.closePath(); g.fill();
  g.fillStyle = "#4a4540"; g.beginPath(); g.moveTo(6, bowlY - 2); g.lineTo(58, bowlY - 2); g.lineTo(52, bowlY + 16); g.lineTo(12, bowlY + 16); g.closePath(); g.fill();
  g.fillStyle = "#6c655d"; g.fillRect(4, bowlY - 4, 56, 3);
}
function grow() { if (!pile) return; const i = 7 + Math.floor(Math.random() * 6); for (let k = -5; k <= 5; k++) { const j = i + k; if (pile[j] !== undefined) pile[j] = Math.min(22, pile[j] + (6 - Math.abs(k)) * .09); } }

/* ---------- 燃燒 ---------- */
let last = performance.now(), lastSave = 0, lastFall = S.p, scrollBoost = 0;
addEventListener("scroll", () => { scrollBoost = Math.min(1, scrollBoost + .02); }, { passive: true });
function tick(now) {
  const dt = Math.min(.25, (now - last) / 1000); last = now;
  if (!document.hidden && !S.done) {
    const before = S.p;
    S.p = Math.min(1, S.p + dt / BURN_SEC * (blow ? 5 : 1) * (1 + scrollBoost * .6));
    S.g += (S.p - before) * PER_STICK; scrollBoost *= .97;
    if (S.p - lastFall > .04) { lastFall = S.p; grow(); }
    if (S.p >= 1) finish();
    if (now - lastSave > 2000) { lastSave = now; save(); }
  }
  box.querySelector("#icG").textContent = fmt(S.g);
  drawSmall(dt);
  if (!panel.hidden) liveUpdate();
  requestAnimationFrame(tick);
}
async function finish() {
  S.done = true; S.n += 1;
  const P = await poems(), pool = P[S.god] || [], k = Math.floor(Math.random() * Math.max(1, pool.length)), poem = pool[k] || ["灰燼生花", "一炷清香寄心願|灰落之處有新芽|今日放下昨日事|明朝自會又開花", "把心放輕，好事會慢慢長出來。"];
  S.slips.unshift({ god: S.god, t: poem[0], p: poem[1], e: poem[2], at: Date.now(), n: S.n }); S.slips = S.slips.slice(0, 12);
  save(); box.classList.add("bloom");
  openPanel("done");
  if (window.ASH && window.ASH.burst) window.ASH.burst(btn, 26, { size: 12, life: 160 });
}

/* ---------- 面板 ---------- */
function cells(gr) { return Math.min(343, Math.floor(gr)); } // 示意：1 cm³ ≈ 1 g，7×7×7 cm 的淨化塊＝343 格
function burnView() {
  const gd = god(), pct = Math.round(S.p * 100);
  return `<p class="ic-eye">一炷香的時間</p>
  <h3>你讀網頁的時候，<br>香一直在燒。</h3>
  <div class="ic-bar"><i id="icBar" style="width:${pct}%"></i></div>
  <p class="ic-sm" id="icPct">已燒 ${pct}%・換頁也會接著燒・燒完會開花、抽一支籤</p>
  <div class="ic-gods" role="radiogroup" aria-label="這炷香敬給">${GODS.map(x => `<button role="radio" aria-checked="${x.id === S.god}" data-g="${x.id}" style="--c:${x.c}"><i></i>${x.name}</button>`).join("")}</div>
  <button class="ic-blow" id="icBlow">按住，吹一口氣</button>
  ${stats()}`;
}
function stats() {
  const c = cells(S.g);
  return `<div class="ic-stats"><div><b id="icG2">${fmt(S.g)}</b><span>公克香灰</span></div><div><b>${S.n}</b><span>炷香燒完</span></div><div><b>${c}</b><span>/ 343 格淨化塊</span></div></div>
  <a class="ic-link" href="block.html#mine">看你的灰，變成淨化塊的哪一格 →</a>`;
}
function doneView() {
  const s = S.slips[0], gd = GODS.find(x => x.id === s.god) || GODS[0], lines = s.p.split("|");
  return `<p class="ic-eye">香燒完了</p>
  <div class="ic-slip" style="--c:${gd.c}">
    <img src="assets/flower-${gd.id}.png" alt="${gd.flower}">
    <div class="ic-poem"><small>${gd.name}・第 ${s.n} 炷・${s.t}</small>${lines.map(l => `<span>${l}</span>`).join("")}</div>
  </div>
  <p class="ic-exp">${s.e}</p>
  <p class="ic-sm">灰裡開出了一朵${gd.flower}。這炷香留下約 ${PER_STICK} g 的灰，已經存進你的淨化塊。</p>
  ${stats()}
  <div class="ic-acts"><button class="ic-again" id="icAgain">再點一炷</button>${S.slips.length > 1 ? `<button class="ic-ghost" id="icHist">我收過的籤（${S.slips.length}）</button>` : ""}</div>`;
}
function histView() {
  return `<p class="ic-eye">我收過的籤</p><ol class="ic-hist">${S.slips.map(s => { const gd = GODS.find(x => x.id === s.god) || GODS[0];
    return `<li style="--c:${gd.c}"><b>${s.t}</b><span>${gd.name}・第 ${s.n} 炷</span><em>${s.p.split("|").join("，")}</em></li>`; }).join("")}</ol>
    <div class="ic-acts"><button class="ic-ghost" id="icBack">回到香爐</button></div>`;
}
let mode = "burn";
function openPanel(m) {
  mode = m || (S.done ? "done" : "burn");
  view.innerHTML = mode === "done" ? doneView() : mode === "hist" ? histView() : burnView();
  panel.hidden = false; btn.setAttribute("aria-expanded", "true"); box.classList.add("open");
}
function closePanel() { panel.hidden = true; btn.setAttribute("aria-expanded", "false"); box.classList.remove("open"); }
function liveUpdate() {
  if (mode !== "burn") return;
  const b = view.querySelector("#icBar"), t = view.querySelector("#icPct"), g2 = view.querySelector("#icG2"), pct = Math.round(S.p * 100);
  if (b) b.style.width = pct + "%"; if (t) t.textContent = `已燒 ${pct}%・換頁也會接著燒・燒完會開花、抽一支籤`; if (g2) g2.textContent = fmt(S.g);
}
btn.addEventListener("click", () => panel.hidden ? openPanel() : closePanel());
box.querySelector("#icX").addEventListener("click", closePanel);
document.addEventListener("ash:samepage", closePanel);
addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden) closePanel(); });
view.addEventListener("click", e => {
  const gb = e.target.closest("[data-g]");
  if (gb) { S.god = gb.dataset.g; save(); view.querySelectorAll("[data-g]").forEach(x => x.setAttribute("aria-checked", x === gb)); }
  if (e.target.closest("#icAgain")) { S.p = 0; S.done = false; lastFall = 0; box.classList.remove("bloom"); save(); openPanel("burn"); }
  if (e.target.closest("#icHist")) openPanel("hist");
  if (e.target.closest("#icBack")) openPanel();
});
const bOn = e => { if (!e.target.closest("#icBlow")) return; e.preventDefault(); blow = true; e.target.closest("#icBlow").classList.add("on"); };
const bOff = () => { blow = false; const b = view.querySelector("#icBlow"); if (b) b.classList.remove("on"); };
view.addEventListener("pointerdown", bOn); addEventListener("pointerup", bOff); addEventListener("pointercancel", bOff);
view.addEventListener("keydown", e => { if ((e.key === " " || e.key === "Enter") && e.target.id === "icBlow") { e.preventDefault(); blow = true; } });
view.addEventListener("keyup", e => { if (e.target.id === "icBlow") blow = false; });
addEventListener("pagehide", save); document.addEventListener("visibilitychange", () => { if (document.hidden) save(); });

if (S.done) box.classList.add("bloom");
requestAnimationFrame(tick);

/* 給其他頁使用：淨化塊頁讀灰量、祈願殿點香時加灰 */
window.INCENSE = {
  get: () => ({ grams: S.g, sticks: S.n, cells: cells(S.g), slips: S.slips.slice(), progress: S.p, god: S.god, perStick: PER_STICK }),
  add(grams) { S.g += grams; save(); pile = null; },
  open: openPanel
};
document.dispatchEvent(new CustomEvent("incense:ready"));
})();
