/* 肆・循環工坊 */
(() => {
const { $, $$, RM, clamp, DEITIES, spawn, burst } = window.ASH;

/* ---------- 環圖 ---------- */
const LOOP = [
  ["焚香", "Burn", "信仰儀式是起點。香點燃，心願隨煙升起；燃盡之後，留下細灰。"],
  ["收灰", "Collect", "以線香座承接，並與廟宇合作集中收集，灰不再被倒掉。"],
  ["再製", "Remake", "篩去香腳與紙屑，調配、壓製成 7 公分見方的淨化塊。"],
  ["日常", "Daily", "放進衣櫃、鞋櫃、書桌或車內，吸附氣味、調節濕氣。"],
  ["回歸", "Return", "用完敲碎，混入土中，成為植物的養分。"],
  ["生花", "Bloom", "禮盒化為花盆，花開之時，又是新的祈願。"]
];
const ring = $("#ring"), R = 40;
ring.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><circle class="r-track" cx="50" cy="50" r="${R}"/><circle class="r-run" cx="50" cy="50" r="${R}" pathLength="560"/><path class="r-dead" d="M${50 + R * Math.cos(-Math.PI / 2 + .25)} ${50 + R * Math.sin(-Math.PI / 2 + .25)} Q 99 22 95 80"/></svg>
<div class="ring-c" id="ringC"><small>灰燼生花</small><strong>灰的六個站</strong><p>停在節點上看看</p></div>
<div class="dead"><b>倒掉・掩埋</b>原本的路</div>`;
LOOP.forEach((l, i) => {
  const a = -Math.PI / 2 + i / LOOP.length * Math.PI * 2, n = document.createElement("button");
  n.className = "node"; n.style.setProperty("--x", (50 + R * Math.cos(a)) + "%"); n.style.setProperty("--y", (50 + R * Math.sin(a)) + "%");
  n.innerHTML = `<b>${l[0]}</b><em>${l[1]}</em>`;
  const show = () => { $$(".node", ring).forEach(x => x.classList.toggle("on", x === n)); $("#ringC").innerHTML = `<small>0${i + 1} ・ ${l[1]}</small><strong>${l[0]}</strong><p>${l[2]}</p>`; };
  n.addEventListener("mouseenter", show); n.addEventListener("focus", show); n.addEventListener("click", () => { show(); if (i >= 1 && i <= 5) { go(Math.min(i === 1 ? 0 : i === 2 ? 1 : i === 3 ? 5 : 6, maxStep)); $("#ws").scrollIntoView({ behavior: RM ? "auto" : "smooth" }); } });
  ring.append(n);
});
const nodes = $$(".node", ring);
function markLoop() { const map = [0, 1, 2, 2, 2, 3, 4]; nodes.forEach((n, i) => n.classList.toggle("done", i === 0 || i <= map[Math.min(maxStep, 6)] || (done && i === 5))); }

/* ---------- 狀態 ---------- */
const W = { g: 0, fine: 0, ash: 72, bind: 18, water: 10, fl: 0, psi: 0, day: 0, room: "", bloom: false };
let step = 0, maxStep = 0, done = false;
const copy = $("#wsCopy"), stepsLi = $$("#wsSteps li"), sts = $$(".st");
const fl = () => DEITIES[W.fl];

const COPY = [
  { no: "工序一・收灰", t: "從香爐裡，<br><strong>把灰收回來。</strong>", p: "點選四座廟的香爐，每一爐可以舀三次。收集到 300 公克以上，就能進入下一道工序。", f: ["為什麼", "一般寺廟的香灰在清爐後多半被當成垃圾處理。灰燼生花與廟宇合作，以線香座集中承接。"] },
  { no: "工序二・過篩", t: "左右搖動篩子，<br><strong>留下最細的灰。</strong>", p: "按住篩子左右拖曳。細灰會落到下面的盤子，香腳、紙屑與未燃盡的雜質則留在篩網上。", f: ["為什麼", "雜質會讓塊體鬆散、出現孔洞；越細的灰，壓出來的表面越溫潤。"] },
  { no: "工序三・調配", t: "找到剛好的比例，<br><strong>再放一朵花。</strong>", p: "調整香灰、天然黏合劑與水的比例，讓狀態變成「可以壓製」。再挑一朵神明的代表花，壓進塊體表面。", f: ["示意", "比例範圍為互動示意，用來說明材料之間的平衡，不是實際配方。"] },
  { no: "工序四・壓製", t: "按住加壓，<br><strong>在綠色區放手。</strong>", p: "壓力不夠，塊體會鬆散；壓過頭，會出現裂痕。看著儀表，在綠色區間放開。", f: ["成品尺寸", "淨化塊為 7 × 7 公分見方，簡約方形讓它安靜地融入任何空間。"] },
  { no: "工序五・陰乾", t: "轉動時間，<br><strong>等它慢慢乾。</strong>", p: "沿著圓環拖曳光點，讓日子一天一天過去。濕的灰是深色的，乾燥後會變成溫潤的淺灰。", f: ["為什麼陰乾", "避免日曬造成表面龜裂，讓水氣均勻散去，塊體才會結實。"] },
  { no: "工序六・使用", t: "把它放進<br><strong>生活的角落。</strong>", p: "選一個地方放下淨化塊，看看那個角落的氣味與濕氣怎麼變化。", f: ["示意", "效果視空間大小與環境而定；畫面中的數值變化為互動示意。"] },
  { no: "工序七・回歸", t: "敲碎它，<br><strong>讓它生出花。</strong>", p: "點三下淨化塊把它敲碎，讓灰混進土裡。接著播下種子、長按澆水。", f: ["回到土裡", "香灰含鉀、磷、鈣等礦物質，可作為土壤的養分（請依產品安全說明處理）。"] }
];

function go(n) {
  step = n; maxStep = Math.max(maxStep, n);
  stepsLi.forEach((li, i) => { li.classList.toggle("on", i === n); li.classList.toggle("done", i < maxStep && i !== n); });
  sts.forEach(s => s.classList.toggle("on", +s.dataset.s === n));
  const c = COPY[n];
  copy.innerHTML = `<p class="no">${c.no}</p><h2>${c.t}</h2><p>${c.p}</p><div class="ctl" id="ctl"></div><p class="fact"><b>${c.f[0]}</b><span>${c.f[1]}</span></p>`;
  SETUP[n](); markLoop(); card(); window.ASH.ipSet($("#wsIp"), n, 6);
}
stepsLi.forEach((li, i) => li.addEventListener("click", () => { if (i <= maxStep) go(i); }));
const ctl = () => $("#ctl");
const msg = t => { let m = $(".msg", copy); if (!m) { m = document.createElement("p"); m.className = "msg"; ctl().append(m); } m.textContent = t; };
const nextBtn = (label, to, enabled = true) => { const b = document.createElement("button"); b.className = "btn btn-fill"; b.textContent = label; b.disabled = !enabled; b.addEventListener("click", () => go(to)); return b; };

function card() {
  const rows = [["香灰", W.g ? W.g + " g" : "—"], ["細灰", W.fine >= 100 ? Math.round(W.g * .82) + " g" : "—"], ["押花", maxStep >= 2 ? fl().flower : "—"],
    ["壓製", W.psi ? (W.psi >= 60 && W.psi <= 85 ? "剛好" : "—") : "—"], ["陰乾", W.day ? W.day + " 天" : "—"], ["放在", W.room || "—"], ["結局", W.bloom ? fl().flower + "開了" : "—"]];
  $("#cardDl").innerHTML = rows.map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join("");
}

/* ---------- 0 收灰 ---------- */
// 廟裡的三足圓爐：爐口、雙耳、回紋帶、獅爪足；爐內灰堆＋三炷香（香腳紅、香頭有火）
function censerSVG(i, c) {
  const id = "cz" + i;
  const key = Array.from({ length: 13 }, (_, k) => { const x = 34 + k * 7.4; return `M${x} 66.5h4v-3.2h-2.4v1.6`; }).join("");
  return `<svg viewBox="0 0 160 132" aria-hidden="true">
  <defs>
    <linearGradient id="${id}b" x1="0" x2="1"><stop offset="0" stop-color="#2a2622"/><stop offset=".32" stop-color="#5a524a"/><stop offset=".5" stop-color="#6e655b"/><stop offset=".75" stop-color="#3d3732"/><stop offset="1" stop-color="#211e1b"/></linearGradient>
    <radialGradient id="${id}a" cx=".5" cy="1" r=".9"><stop offset="0" stop-color="#b9b2a6"/><stop offset=".7" stop-color="#8b847a"/><stop offset="1" stop-color="#6f695f"/></radialGradient>
    <radialGradient id="${id}g" r=".5"><stop offset="0" stop-color="#ffe2b0"/><stop offset=".35" stop-color="#f29a4a"/><stop offset="1" stop-color="#f29a4a" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse cx="80" cy="126" rx="52" ry="4" fill="#000" opacity=".45"/>
  <g class="smk" fill="none" stroke="rgba(236,232,225,.35)" stroke-width=".7" stroke-linecap="round">
    <path d="M62 14c-4-5 3-8 -1-13"/><path d="M80 8c4-5-3-8 1-13" /><path d="M98 16c-4-5 3-8-1-13"/>
  </g>
  <g class="sticks">
    <path d="M62 50V16M80 48V10M98 50V18" stroke="#7b4a2c" stroke-width="1.5"/>
    <path d="M62 50v-9M80 48v-9M98 50v-9" stroke="#b2302a" stroke-width="1.9"/>
    <circle cx="62" cy="16" r="4.5" fill="url(#${id}g)"/><circle cx="80" cy="10" r="4.5" fill="url(#${id}g)"/><circle cx="98" cy="18" r="4.5" fill="url(#${id}g)"/>
    <circle cx="62" cy="16" r="1" fill="#ffd7a0"/><circle cx="80" cy="10" r="1" fill="#ffd7a0"/><circle cx="98" cy="18" r="1" fill="#ffd7a0"/>
  </g>
  <g class="heap"><path d="M30 52 Q52 34 80 36 Q108 34 130 52Z" fill="url(#${id}a)"/>
    <g fill="#d8d2c6" opacity=".55">${Array.from({ length: 22 }, (_, k) => `<circle cx="${38 + (k * 37) % 86}" cy="${45 + (k * 13) % 7}" r=".55"/>`).join("")}</g></g>
  <path d="M18 51c-8-1-12-6-10-12 1-3 5-4 7-2" fill="none" stroke="#8d8378" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M142 51c8-1 12-6 10-12-1-3-5-4-7-2" fill="none" stroke="#8d8378" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M24 54C22 80 44 104 80 104S138 80 136 54Z" fill="url(#${id}b)"/>
  <path d="M24 54C22 80 44 104 80 104S138 80 136 54" fill="none" stroke="rgba(236,232,225,.35)" stroke-width=".7"/>
  <ellipse cx="80" cy="52.5" rx="60" ry="5.2" fill="#4a433c" stroke="#a69c8f" stroke-width=".9"/>
  <ellipse cx="80" cy="52" rx="51" ry="3.2" fill="#1b1816"/>
  <path d="M28 62Q80 70 132 62M30 70Q80 78 130 70" fill="none" stroke="${c}" stroke-width=".8" opacity=".8"/>
  <path d="${key}" fill="none" stroke="#c9bfb2" stroke-width=".55" opacity=".6"/>
  <path d="M56 82q24 10 48 0" fill="none" stroke="rgba(236,232,225,.18)" stroke-width=".6"/>
  <g fill="url(#${id}b)" stroke="rgba(236,232,225,.3)" stroke-width=".6">
    <path d="M40 94c-2 10-6 18-12 24h14c2-6 4-14 6-20z"/><path d="M120 94c2 10 6 18 12 24h-14c-2-6-4-14-6-20z"/><path d="M74 103c0 8-2 14-5 17h22c-3-3-5-9-5-17z"/>
  </g>
  <path d="M28 118h14M118 118h14M69 120h22" stroke="#a69c8f" stroke-width="1"/>
  <path d="M38 60c10 8 20 10 26 10" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="3" stroke-linecap="round"/>
</svg>`;
}
const censers = $("#censers"), jarAsh = $("#jarAsh"), jarG = $("#jarG");
const scoops = [3, 3, 3, 3];
DEITIES.forEach((d, i) => {
  const b = document.createElement("button"); b.className = "cs";
  b.innerHTML = censerSVG(i, d.color) + `<b>${d.temple.replace(/^(臺北市|台北市)/, "")}</b><small>${d.name}</small>`;
  b.insertAdjacentHTML("beforeend", `<span class="cs-dots" aria-label="還可以舀三匙"><i></i><i></i><i></i></span>`); b.setAttribute("data-cur", "舀一匙");
  b.addEventListener("click", () => scoop(i, b));
  censers.append(b);
});
/* 收灰：一匙香灰從爐裡舀起，沿弧線灑進罐子，落在罐底堆成一座小灰丘 */
const GREY = ["#c9c2b5", "#b5aea2", "#a39c90", "#8f897f", "#7a746c", "#d8d2c6", "#6a655e"];
const FX = document.createElement("canvas"); FX.className = "ash-fx"; document.body.append(FX);
let fxT = 0; const fx = FX.getContext("2d"); let FXd = 1, P = [], D = [], fxRaf = 0;
function fxSize() { FXd = Math.min(2, devicePixelRatio || 1); FX.width = innerWidth * FXd; FX.height = innerHeight * FXd; }
fxSize(); addEventListener("resize", fxSize);
// 罐內灰丘：高度圖＋休止角滑落
const jarEl = $("#jar"), JC = document.createElement("canvas"); JC.className = "jar-cv"; jarEl.insertBefore(JC, jarEl.querySelector("svg"));
const jc = JC.getContext("2d"); let JW = 0, JH = 0, Jd = 1, cols = [], COLW = 1.5;
const IN = { l: 15 / 160, r: 145 / 160, b: 189 / 200, mouth: 22 / 200 };   // 罐內壁（viewBox 比例）
function jarSize() { const r = jarEl.getBoundingClientRect(); Jd = Math.min(2, devicePixelRatio || 1); JW = r.width; JH = r.height; JC.width = JW * Jd; JC.height = JH * Jd;
  const n = Math.round((IN.r - IN.l) * JW / COLW); if (cols.length !== n) { const old = cols; cols = new Array(n).fill(0).map((_, i) => old[Math.floor(i / n * old.length)] || 0); } drawJar(); }
const grain = (() => { const c = document.createElement("canvas"); c.width = c.height = 96; const g = c.getContext("2d");
  g.fillStyle = "#8d877d"; g.fillRect(0, 0, 96, 96);
  for (let k = 0; k < 2600; k++) { g.fillStyle = GREY[k % GREY.length]; g.globalAlpha = .35 + Math.random() * .6; const z = Math.random() < .85 ? 1 : 2; g.fillRect(Math.random() * 96, Math.random() * 96, z, z); }
  g.globalAlpha = .8; for (let k = 0; k < 26; k++) { g.fillStyle = Math.random() < .5 ? "#3f342c" : "#5a4a3c"; g.fillRect(Math.random() * 96, Math.random() * 96, 1, 1); }
  return c; })();
let grainPat = null;
function drawJar() {
  if (!JW) return; jc.setTransform(Jd, 0, 0, Jd, 0, 0); jc.clearRect(0, 0, JW, JH);
  const x0 = IN.l * JW, yb = IN.b * JH; if (!cols.some(h => h > .2)) return;
  grainPat = grainPat || jc.createPattern(grain, "repeat");
  jc.save(); jc.beginPath(); jc.moveTo(x0, yb);
  cols.forEach((h, i) => jc.lineTo(x0 + (i + .5) * COLW, yb - h)); jc.lineTo(x0 + cols.length * COLW, yb); jc.closePath();
  jc.fillStyle = grainPat; jc.fill();
  const sh = jc.createLinearGradient(0, yb - Math.max(...cols), 0, yb); sh.addColorStop(0, "rgba(255,250,240,.10)"); sh.addColorStop(1, "rgba(0,0,0,.35)"); jc.fillStyle = sh; jc.fill();
  jc.restore();
  jc.beginPath(); cols.forEach((h, i) => { const x = x0 + (i + .5) * COLW; i ? jc.lineTo(x, yb - h) : jc.moveTo(x, yb - h); }); jc.strokeStyle = "rgba(230,224,212,.35)"; jc.lineWidth = .6; jc.stroke();
}
function relax() { for (let it = 0; it < 3; it++) for (let i = 0; i < cols.length - 1; i++) { const d = cols[i] - cols[i + 1]; if (Math.abs(d) > 1.1) { const m = (Math.abs(d) - 1.1) * .45 * Math.sign(d); cols[i] -= m; cols[i + 1] += m; } } }
let JR = null;
const settle = (sx, amt) => { const r = JR; const i = Math.floor((sx - r.left - IN.l * JW) / COLW); if (i >= 0 && i < cols.length) cols[i] += amt; };
const surfY = sx => { const r = JR; const i = Math.max(0, Math.min(cols.length - 1, Math.floor((sx - r.left - IN.l * JW) / COLW))); return r.top + IN.b * JH - (cols[i] || 0); };
function fxLoop() {
  fx.setTransform(FXd, 0, 0, FXd, 0, 0); fx.clearRect(0, 0, innerWidth, innerHeight);
  const jr = JR = jarEl.getBoundingClientRect(), wl = jr.left + IN.l * JW + 2, wr = jr.left + IN.r * JW - 2;
  for (let k = P.length - 1; k >= 0; k--) { const p = P[k]; p.t++;
    if (p.t < p.delay) continue;
    p.vy += .32; p.vx *= p.in ? .9 : .995; p.x += p.vx + (p.in ? 0 : Math.sin(p.t * .3 + p.ph) * .08); p.y += p.vy;
    if (!p.in && p.y > jr.top + IN.mouth * JH && p.x > wl && p.x < wr) p.in = true;
    if (p.in) { p.x = Math.max(wl, Math.min(wr, p.x)); const sy = surfY(p.x); if (p.y >= sy) { settle(p.x, p.v); if (Math.random() < .025) D.push({ x: p.x, y: sy - 2, r: 3 + Math.random() * 5, a: .09, vy: -.25 }); P.splice(k, 1); continue; } }
    if (p.y > innerHeight + 20) { P.splice(k, 1); continue; }
    fx.globalAlpha = p.a; fx.fillStyle = p.c; if (p.stick) { fx.save(); fx.translate(p.x, p.y); fx.rotate(p.t * .1); fx.fillRect(-2, -.5, 4, 1); fx.restore(); } else fx.fillRect(p.x, p.y, p.s, p.s);
  }
  for (let k = D.length - 1; k >= 0; k--) { const d = D[k]; d.y += d.vy; d.x += Math.sin(d.y * .05) * .2; d.r += .12; d.a -= .0016; if (d.a <= 0) { D.splice(k, 1); continue; }
    const gr = fx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r); gr.addColorStop(0, `rgba(200,194,184,${d.a})`); gr.addColorStop(1, "rgba(200,194,184,0)"); fx.globalAlpha = 1; fx.fillStyle = gr; fx.beginPath(); fx.arc(d.x, d.y, d.r, 0, 7); fx.fill(); }
  fx.globalAlpha = 1; if ((fxT = (fxT + 1) % 2) === 0) { relax(); drawJar(); }
  if (P.length || D.length) fxRaf = requestAnimationFrame(fxLoop); else fxRaf = 0;
}
function dots(b, n) { const d = $(".cs-dots", b); d.setAttribute("aria-label", n ? `還可以舀${"一二三"[n - 1]}匙` : "已經舀完"); $$("i", d).forEach((x, k) => x.classList.toggle("off", k >= n)); }
function scoop(i, b) {
  if (scoops[i] <= 0) return; scoops[i]--;
  if (!JW) jarSize();
  const heap = $(".heap", b).getBoundingClientRect(), jr = jarEl.getBoundingClientRect();
  $(".heap", b).style.setProperty("--k", (.2 + scoops[i] * .27).toFixed(2)); if (!scoops[i]) b.classList.add("empty"); dots(b, scoops[i]);
  const add = 34 + Math.round(Math.random() * 8), area = add / 480 * .86 * (IN.b - IN.mouth) * JH * (IN.r - IN.l) * JW, N = RM ? 0 : 320;
  if (RM) { const per = area / cols.length; cols = cols.map(h => h + per); drawJar(); }
  for (let k = 0; k < N; k++) {
    const sx = heap.left + heap.width * (.3 + Math.random() * .4), sy = heap.top + heap.height * (.2 + Math.random() * .5);
    const tx = jr.left + JW * (.5 + (Math.random() - .5) * .34), ty = jr.top + IN.mouth * JH, T = 26 + Math.random() * 10;
    const vx = (tx - sx) / T, vy = (ty - sy - .5 * .32 * T * T) / T;
    const dark = Math.random(), stick = dark < .012;
    P.push({ x: sx, y: sy, vx: vx * (.96 + Math.random() * .08), vy: vy * (.96 + Math.random() * .08), t: 0, delay: Math.floor(Math.pow(Math.random(), 1.6) * 22), ph: Math.random() * 6,
      s: Math.random() < .8 ? .9 + Math.random() * .7 : 1.8 + Math.random(), a: .55 + Math.random() * .45, c: stick ? "#8e3a2a" : dark < .05 ? "#3f342c" : GREY[(Math.random() * GREY.length) | 0], stick, v: area / N / COLW });
  }
  for (let k = 0; k < 14; k++) D.push({ x: heap.left + heap.width * (.25 + Math.random() * .5), y: heap.top + heap.height * .4, r: 4 + Math.random() * 8, a: .08 + Math.random() * .05, vy: -.3 - Math.random() * .4 });
  window.ASH.sound && window.ASH.sound("ash");
  if (!fxRaf && !RM) fxRaf = requestAnimationFrame(fxLoop);
  setTimeout(() => { W.g += add; jarG.textContent = W.g + " g"; upd0(); card(); }, RM ? 0 : 900);
}
function jarReset() { cols = cols.map(() => 0); drawJar(); }
addEventListener("resize", () => JW && jarSize());
function upd0() { const b = $("#ctl button"); if (b) b.disabled = W.g < 300; jarEl.style.setProperty("--fill", Math.min(1, W.g / 300)); jarEl.classList.toggle("full", W.g >= 300);
  msg(W.g >= 300 ? `已收 ${W.g} 公克，夠做一塊了。按「去過篩」進下一步。` : W.g ? `已收 ${W.g} 公克，還差 ${300 - W.g} 公克。繼續點還有灰的香爐。` : "點任一座香爐，舀一匙灰倒進罐子。"); }

/* ---------- 1 過篩 ---------- */
const scv = $("#sieveCv"), sg = scv.getContext("2d"), sieve = $("#sieve"), debris = $("#debris"), trayAsh = $("#trayAsh");
for (let i = 0; i < 14; i++) { const d = document.createElement("i"); d.style.cssText = `--x:${Math.random() * 90}%;--y:${Math.random() * 80}%;--w:${8 + Math.random() * 24}px;--a:${(Math.random() - .5) * 120}deg;--c:${["#7a5a3a", "#a8382a", "#5b2a1e", "#c9a865"][i % 4]}`; debris.append(d); }
let sx = 0, sdrag = null, grains = [], sRaf = 0;
function sizeS() { const r = scv.getBoundingClientRect(); scv.width = r.width; scv.height = r.height; }
function sieveShake(dx) {
  if (W.fine >= 100) return;
  sx = clamp(sx + dx, -90, 90); sieve.style.setProperty("--sx", sx + "px"); sieve.style.setProperty("--sr", (dx * .3) + "deg");
  W.fine = clamp(W.fine + Math.abs(dx) * .09, 0, 100);
  const cr = scv.getBoundingClientRect(), sr = sieve.getBoundingClientRect();
  const n = Math.min(12, Math.abs(dx) * .6 | 0);
  for (let i = 0; i < n; i++) grains.push({ x: sr.left - cr.left + sr.width * (.12 + Math.random() * .76), y: sr.bottom - cr.top - 14, vy: Math.random() * .6, vx: (Math.random() - .5) * .4, r: Math.random() * 1.4 + .4 });
  if (!sRaf) sRaf = requestAnimationFrame(drawGrains);
  $(".prog i", copy) && ($(".prog i", copy).style.width = W.fine + "%");
  trayAsh.style.setProperty("--h", (W.fine / 100 * 12) + "px");
  debris.classList.toggle("show", W.fine > 25);
  if (W.fine >= 100) { sieve.style.setProperty("--sr", "0deg"); msg(`篩出細灰約 ${Math.round(W.g * .82)} 公克，挑出香腳與紙屑。`); $("#ctl .btn-fill").disabled = false; card(); }
}
function drawGrains() {
  sg.clearRect(0, 0, scv.width, scv.height); const floor = scv.height - 48;
  grains = grains.filter(p => { p.vy += .18; p.x += p.vx; p.y += p.vy; return p.y < floor; });
  sg.fillStyle = "rgba(210,204,194,.85)"; grains.forEach(p => { sg.beginPath(); sg.arc(p.x, p.y, p.r, 0, 7); sg.fill(); });
  sRaf = grains.length ? requestAnimationFrame(drawGrains) : 0;
}
sieve.addEventListener("pointerdown", e => { sdrag = e.clientX; sieve.setPointerCapture(e.pointerId); });
sieve.addEventListener("pointermove", e => { if (sdrag === null) return; const dx = e.clientX - sdrag; sdrag = e.clientX; sieveShake(dx); });
const endS = () => { sdrag = null; sieve.style.setProperty("--sr", "0deg"); };
sieve.addEventListener("pointerup", endS); sieve.addEventListener("pointercancel", endS);

/* ---------- 2 調配 ---------- */
const mix = $("#mix"), ratio = $("#ratio");
function mixState() {
  const tot = W.ash + W.bind + W.water, a = W.ash / tot * 100, b = W.bind / tot * 100, w = W.water / tot * 100;
  ratio.innerHTML = `<i style="flex:${a};background:#a49e95"></i><i style="flex:${b};background:#c9a865"></i><i style="flex:${w};background:#7fb0c4"></i>`;
  const L = 62 - w * 1.4; mix.style.setProperty("--mc", `hsl(30 6% ${L}%)`);
  let s = "可以壓製", ok = true;
  if (w > 16) { s = "太濕了，會塌"; ok = false; } else if (w < 8) { s = "太乾，壓不成形"; ok = false; }
  else if (b < 12) { s = "黏合劑不足，容易碎"; ok = false; } else if (b > 26) { s = "黏合劑太多，灰的質感不見了"; ok = false; }
  else if (a < 62) { s = "香灰比例太低"; ok = false; }
  return { ok, s, a, b, w };
}
function upd2() {
  const st = mixState(); const el = $(".status", copy); if (el) { el.textContent = `狀態：${st.s}`; el.classList.toggle("ok", st.ok); }
  $$(".sl output", copy).forEach(o => { const k = o.dataset.k; o.textContent = Math.round(st[k]) + "%"; });
  const b = $("#ctl .btn-fill"); if (b) b.disabled = !st.ok;
}

/* ---------- 3 壓製 ---------- */
let pressing = false, pRaf = 0;
function setPsi(p) {
  W.psi = p; $("#needle").style.setProperty("--n", (-90 + p * 1.8) + "deg"); $("#psi").textContent = Math.round(p); const pb = $("#pressBtn"); if (pb) window.ASH.holdSet(pb, p / 100);
  $("#ram").style.setProperty("--rh", (60 + p * 1.2) + "px"); $("#cake").style.setProperty("--ch", (96 - p * .4) + "px");
}
let pT = 0;
function pressLoop(now) { if (!pressing) return; const dt = pT ? Math.min(50, now - pT) : 16; pT = now; setPsi(Math.min(100, W.psi + dt * .034)); if (W.psi > 92) release(); else pRaf = requestAnimationFrame(pressLoop); }
function release() {
  if (!pressing) return; pressing = false; pT = 0; cancelAnimationFrame(pRaf);
  const p = W.psi, cake = $("#cake"), b = $("#ctl .btn-fill");
  if (p >= 60 && p <= 85) { msg("剛剛好！塊體紮實，表面平整。"); window.ASH.stamp($("#press"), { x: 78, y: 70, life: 2600 }); burst(cake, 26, { sprite: "light", alpha: .25 }); b.disabled = false; $("#pressBtn").disabled = true; card(); }
  else if (p > 85) { cake.classList.add("crack"); msg("壓過頭，裂開了。重新填料再試一次。"); burst(cake, 30, { sprite: "dark", alpha: .35, vy: -.2 }); setTimeout(() => { cake.classList.remove("crack"); setPsi(0); }, 1600); }
  else if (p > 5) msg(`壓力 ${Math.round(p)}，還太鬆。繼續按住加壓。`);
}

/* ---------- 4 陰乾 ---------- */
const dial = $("#dial"), knob = $("#knob");
$("#days").innerHTML = Array.from({ length: 7 }, (_, i) => `<span style="--a:${(i + 1) / 7 * 360}deg">${"一二三四五六七"[i]}</span>`).join("");
let dAng = 0, ddrag = false;
function setDay(ang) {
  dAng = clamp(ang, 0, 360); knob.style.setProperty("--ka", dAng + "deg");
  $("#dialArc").setAttribute("stroke-dasharray", `${dAng / 360 * 817} 820`);
  const day = Math.floor(dAng / 360 * 7 + .001); W.day = day;
  $$("#days span").forEach((s, i) => s.classList.toggle("on", i < day));
  const k = dAng / 360, hum = Math.round(38 - k * 30);
  $("#dryCake").style.setProperty("--dc", `hsl(32 ${6 - k * 2}% ${28 + k * 46}%)`); $("#dryCake").style.setProperty("--sheen", 1 - k);
  $("#humV").textContent = hum + "%"; $("#humBar").style.setProperty("--w", (hum / 38 * 100) + "%");
  const b = $("#ctl .btn-fill"); if (b) b.disabled = day < 7;
  if (day >= 7) msg("第七天，含水率降到 8%。它乾了，顏色變成溫潤的淺灰。"); card();
}
function angFrom(e) { const r = dial.getBoundingClientRect(); let a = Math.atan2(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - r.height / 2)) * 180 / Math.PI; if (a < 0) a += 360; return a; }
dial.addEventListener("pointerdown", e => { ddrag = true; dial.setPointerCapture(e.pointerId); const a = angFrom(e); if (Math.abs(a - dAng) < 70) setDay(a); });
dial.addEventListener("pointermove", e => { if (!ddrag) return; let a = angFrom(e); if (dAng > 300 && a < 60) a = 360; if (Math.abs(a - dAng) < 90) setDay(a); });
dial.addEventListener("pointerup", () => ddrag = false); dial.addEventListener("pointercancel", () => ddrag = false);

/* ---------- 5 使用 ---------- */
const ROOMS = {
  "衣櫃": ["衣物收納處容易悶濕，淨化塊吸附異味、調節濕氣，讓衣物保持乾爽。", '<defs><linearGradient id="caShade" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".45" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient></defs><rect width="130" height="100" fill="#141211"/><path d="M18 8h94v80H18z" fill="url(#caWoodH)" opacity=".55"/><path d="M18 8h94v80H18z" fill="url(#caGrainW)" opacity=".6"/><path d="M0 0L18 8V88L0 100Z" fill="#100e0d"/><path d="M130 0L112 8V88L130 100Z" fill="#0d0c0b"/><path d="M0 0H130L112 8H18Z" fill="#0b0a09"/><path d="M18 88H112L130 100H0Z" fill="#2a2019"/><path d="M18 66H112L116 69H14Z" fill="#4e3a2b"/><path d="M14 69H116v1.6H14Z" fill="#241a13"/><path d="M18 66H112" stroke="#9c7b58" stroke-opacity=".5" stroke-width=".4"/><path d="M21 17.5H109" stroke="url(#caSteelV)" stroke-width="1.4"/><path d="M30 18q0-2.6 1.8-2.6M23 25L30 20L37 25" fill="none" stroke="#8d877e" stroke-width=".55"/><path d="M22 25l-3 5 2.4 2v26h17.2v-26l2.4-2-3-5q-6 3-8-1q-6 4-8 1Z" fill="#3d4543"/><path d="M22 25l-3 5 2.4 2v26h17.2v-26l2.4-2-3-5q-6 3-8-1q-6 4-8 1Z" fill="url(#caShade)" /><path d="M45 18q0-2.6 1.8-2.6M38 25L45 20L52 25" fill="none" stroke="#8d877e" stroke-width=".55"/><path d="M37 25l-3 5 2.4 2v20h17.2v-20l2.4-2-3-5q-6 3-8-1q-6 4-8 1Z" fill="#5b4e42"/><path d="M37 25l-3 5 2.4 2v20h17.2v-20l2.4-2-3-5q-6 3-8-1q-6 4-8 1Z" fill="url(#caShade)" /><path d="M60 18q0-2.6 1.8-2.6M53 25L60 20L67 25" fill="none" stroke="#8d877e" stroke-width=".55"/><path d="M52 25l-3 5 2.4 2v28h17.2v-28l2.4-2-3-5q-6 3-8-1q-6 4-8 1Z" fill="#2f2c2a"/><path d="M52 25l-3 5 2.4 2v28h17.2v-28l2.4-2-3-5q-6 3-8-1q-6 4-8 1Z" fill="url(#caShade)" /><path d="M75 18q0-2.6 1.8-2.6M68 25L75 20L82 25" fill="none" stroke="#8d877e" stroke-width=".55"/><path d="M67 25l-3 5 2.4 2v18h17.2v-18l2.4-2-3-5q-6 3-8-1q-6 4-8 1Z" fill="#6d6458"/><path d="M67 25l-3 5 2.4 2v18h17.2v-18l2.4-2-3-5q-6 3-8-1q-6 4-8 1Z" fill="url(#caShade)" /><path d="M90 18q0-2.6 1.8-2.6M83 25L90 20L97 25" fill="none" stroke="#8d877e" stroke-width=".55"/><path d="M82 25l-3 5 2.4 2v24h17.2v-24l2.4-2-3-5q-6 3-8-1q-6 4-8 1Z" fill="#3c3530"/><path d="M82 25l-3 5 2.4 2v24h17.2v-24l2.4-2-3-5q-6 3-8-1q-6 4-8 1Z" fill="url(#caShade)" /><path d="M103 18q0-2.6 1.8-2.6M96 25L103 20L110 25" fill="none" stroke="#8d877e" stroke-width=".55"/><path d="M95 25l-3 5 2.4 2v16h17.2v-16l2.4-2-3-5q-6 3-8-1q-6 4-8 1Z" fill="#4f4a44"/><path d="M95 25l-3 5 2.4 2v16h17.2v-16l2.4-2-3-5q-6 3-8-1q-6 4-8 1Z" fill="url(#caShade)" /><path d="M22 64h22v-3H22zM23 61h20v-3H23zM22 58h21v-3H22z" fill="#504840"/><path d="M22 61h22M23 58h20" stroke="#000" stroke-opacity=".5" stroke-width=".5"/><path d="M23 61.6h20M22 58.6h21M22 55.6h21" stroke="#fff" stroke-opacity=".1" stroke-width=".4"/><ellipse cx="65" cy="30" rx="60" ry="34" fill="url(#caCool)"/>', 80, 85, 70, 31],
  "鞋櫃": ["鞋櫃是氣味最集中的角落，一塊淨化塊，就能讓開門時少一點尷尬。", '<defs><linearGradient id="caShade" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".45" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient></defs><rect width="130" height="100" fill="#141211"/><path d="M18 8h94v80H18z" fill="url(#caWoodH)" opacity=".55"/><path d="M18 8h94v80H18z" fill="url(#caGrainW)" opacity=".6"/><path d="M0 0L18 8V88L0 100Z" fill="#100e0d"/><path d="M130 0L112 8V88L130 100Z" fill="#0d0c0b"/><path d="M0 0H130L112 8H18Z" fill="#0b0a09"/><path d="M18 88H112L130 100H0Z" fill="#2a2019"/><path d="M18 38H112L116 41H14Z" fill="#4e3a2b"/><path d="M14 41H116v1.6H14Z" fill="#241a13"/><path d="M18 38H112" stroke="#9c7b58" stroke-opacity=".5" stroke-width=".4"/><path d="M18 63H112L116 66H14Z" fill="#4e3a2b"/><path d="M14 66H116v1.6H14Z" fill="#241a13"/><path d="M18 63H112" stroke="#9c7b58" stroke-opacity=".5" stroke-width=".4"/><ellipse cx="65" cy="40" rx="60" ry="40" fill="url(#caCool)"/><g transform="translate(22 38) scale(0.95)"><path d="M0 0h15q2.4 0 2.2-2.2l-.6-2q-4.6-.6-7.2-4.4q-1-1-2.4-.6l-2 .8q-1.6.4-3 0Q.2-8.6-.2-6Z" fill="#3a3632"/><path d="M0 0h17.2" stroke="#d8d2c6" stroke-opacity=".55" stroke-width="1.1"/><path d="M6 -7.6l2.4 3M8.2 -8l2 2.6" stroke="#000" stroke-opacity=".35" stroke-width=".45"/></g><g transform="translate(40 38) scale(0.95)"><path d="M0 0h15q2.4 0 2.2-2.2l-.6-2q-4.6-.6-7.2-4.4q-1-1-2.4-.6l-2 .8q-1.6.4-3 0Q.2-8.6-.2-6Z" fill="#3a3632"/><path d="M0 0h17.2" stroke="#d8d2c6" stroke-opacity=".55" stroke-width="1.1"/><path d="M6 -7.6l2.4 3M8.2 -8l2 2.6" stroke="#000" stroke-opacity=".35" stroke-width=".45"/></g><g transform="translate(70 38) scale(0.95)"><path d="M0 0h15q2.4 0 2.2-2.2l-.6-2q-4.6-.6-7.2-4.4q-1-1-2.4-.6l-2 .8q-1.6.4-3 0Q.2-8.6-.2-6Z" fill="#5a4c40"/><path d="M0 0h17.2" stroke="#d8d2c6" stroke-opacity=".55" stroke-width="1.1"/><path d="M6 -7.6l2.4 3M8.2 -8l2 2.6" stroke="#000" stroke-opacity=".35" stroke-width=".45"/></g><g transform="translate(88 38) scale(0.95)"><path d="M0 0h15q2.4 0 2.2-2.2l-.6-2q-4.6-.6-7.2-4.4q-1-1-2.4-.6l-2 .8q-1.6.4-3 0Q.2-8.6-.2-6Z" fill="#5a4c40"/><path d="M0 0h17.2" stroke="#d8d2c6" stroke-opacity=".55" stroke-width="1.1"/><path d="M6 -7.6l2.4 3M8.2 -8l2 2.6" stroke="#000" stroke-opacity=".35" stroke-width=".45"/></g><g transform="translate(22 63) scale(0.95)"><path d="M0 0h15q2.4 0 2.2-2.2l-.6-2q-4.6-.6-7.2-4.4q-1-1-2.4-.6l-2 .8q-1.6.4-3 0Q.2-8.6-.2-6Z" fill="#2c3134"/><path d="M0 0h17.2" stroke="#d8d2c6" stroke-opacity=".55" stroke-width="1.1"/><path d="M6 -7.6l2.4 3M8.2 -8l2 2.6" stroke="#000" stroke-opacity=".35" stroke-width=".45"/></g><g transform="translate(36 63) scale(0.95)"><path d="M0 0h15q2.4 0 2.2-2.2l-.6-2q-4.6-.6-7.2-4.4q-1-1-2.4-.6l-2 .8q-1.6.4-3 0Q.2-8.6-.2-6Z" fill="#2c3134"/><path d="M0 0h17.2" stroke="#d8d2c6" stroke-opacity=".55" stroke-width="1.1"/><path d="M6 -7.6l2.4 3M8.2 -8l2 2.6" stroke="#000" stroke-opacity=".35" stroke-width=".45"/></g><g transform="translate(86 63) scale(0.95)"><path d="M0 0h15q2.4 0 2.2-2.2l-.6-2q-4.6-.6-7.2-4.4q-1-1-2.4-.6l-2 .8q-1.6.4-3 0Q.2-8.6-.2-6Z" fill="#6a6156"/><path d="M0 0h17.2" stroke="#d8d2c6" stroke-opacity=".55" stroke-width="1.1"/><path d="M6 -7.6l2.4 3M8.2 -8l2 2.6" stroke="#000" stroke-opacity=".35" stroke-width=".45"/></g><g transform="translate(100 63) scale(0.95)"><path d="M0 0h15q2.4 0 2.2-2.2l-.6-2q-4.6-.6-7.2-4.4q-1-1-2.4-.6l-2 .8q-1.6.4-3 0Q.2-8.6-.2-6Z" fill="#6a6156"/><path d="M0 0h17.2" stroke="#d8d2c6" stroke-opacity=".55" stroke-width="1.1"/><path d="M6 -7.6l2.4 3M8.2 -8l2 2.6" stroke="#000" stroke-opacity=".35" stroke-width=".45"/></g><g transform="translate(30 88) scale(0.95)"><path d="M0 0h15q2.4 0 2.2-2.2l-.6-2q-4.6-.6-7.2-4.4q-1-1-2.4-.6l-2 .8q-1.6.4-3 0Q.2-8.6-.2-6Z" fill="#463c33"/><path d="M0 0h17.2" stroke="#d8d2c6" stroke-opacity=".55" stroke-width="1.1"/><path d="M6 -7.6l2.4 3M8.2 -8l2 2.6" stroke="#000" stroke-opacity=".35" stroke-width=".45"/></g><g transform="translate(48 88) scale(0.95)"><path d="M0 0h15q2.4 0 2.2-2.2l-.6-2q-4.6-.6-7.2-4.4q-1-1-2.4-.6l-2 .8q-1.6.4-3 0Q.2-8.6-.2-6Z" fill="#463c33"/><path d="M0 0h17.2" stroke="#d8d2c6" stroke-opacity=".55" stroke-width="1.1"/><path d="M6 -7.6l2.4 3M8.2 -8l2 2.6" stroke="#000" stroke-opacity=".35" stroke-width=".45"/></g><g transform="translate(78 88) scale(0.95)"><path d="M0 0h15q2.4 0 2.2-2.2l-.6-2q-4.6-.6-7.2-4.4q-1-1-2.4-.6l-2 .8q-1.6.4-3 0Q.2-8.6-.2-6Z" fill="#33302d"/><path d="M0 0h17.2" stroke="#d8d2c6" stroke-opacity=".55" stroke-width="1.1"/><path d="M6 -7.6l2.4 3M8.2 -8l2 2.6" stroke="#000" stroke-opacity=".35" stroke-width=".45"/></g><g transform="translate(96 88) scale(0.95)"><path d="M0 0h15q2.4 0 2.2-2.2l-.6-2q-4.6-.6-7.2-4.4q-1-1-2.4-.6l-2 .8q-1.6.4-3 0Q.2-8.6-.2-6Z" fill="#33302d"/><path d="M0 0h17.2" stroke="#d8d2c6" stroke-opacity=".55" stroke-width="1.1"/><path d="M6 -7.6l2.4 3M8.2 -8l2 2.6" stroke="#000" stroke-opacity=".35" stroke-width=".45"/></g>', 95, 70, 52, 35],
  "書桌": ["放在書桌一角，既是除味的小物，也是提醒自己靜心的日常儀式。", '<rect width="130" height="100" fill="#171513"/><rect width="130" height="62" fill="#1d1b19"/><rect x="80" y="12" width="30" height="22" fill="#141210" stroke="#4a443d" stroke-width=".8"/><path d="M83 30l8-9 6 6 4-4 6 7Z" fill="#2e2a26"/><path d="M6 62H124L130 78H0Z" fill="url(#caWood)"/><path d="M6 62H124L130 78H0Z" fill="url(#caGrainW)"/><path d="M0 78H130v4H0Z" fill="#20170f"/><path d="M6 62H124" stroke="#c49a6c" stroke-opacity=".45" stroke-width=".5"/><ellipse cx="44" cy="58" rx="46" ry="30" fill="url(#caWarm)"/><ellipse cx="22" cy="64" rx="7" ry="1.8" fill="#2a2724"/><path d="M22 63L28 38L44 31" fill="none" stroke="url(#caSteelV)" stroke-width="1.4"/><circle cx="28" cy="38" r="1.3" fill="#7d786f"/><path d="M38 27l14-4 4 9-15 5Z" fill="#3a3632"/><path d="M41 36.5l14.5-4.5" stroke="#f2b27a" stroke-opacity=".9" stroke-width="1"/><path d="M42 37l15-5 20 30H30Z" fill="#f2b27a" opacity=".05"/><path d="M96 66h26v-4H96zM97 62h24v-4H97zM95 58h27v-5H95z" fill="#4a3f37"/><path d="M96 66h26v-4H96z" fill="#3b4a48"/><path d="M95 58h27v-5H95z" fill="#6a5a49"/><path d="M96 64.6h26M97 60.4h24M95 56.4h27" stroke="#e8e2d6" stroke-opacity=".22" stroke-width=".4"/><path d="M78 70h9v-8h-9z" fill="#3a3631"/><path d="M87 64q3 0 3 2.4t-3 2.4" fill="none" stroke="#3a3631" stroke-width="1.2"/><ellipse cx="82.5" cy="62" rx="4.5" ry="1" fill="#1a1715"/><path d="M14 72l22-1 4 4-22 1z" fill="#d8d2c6" opacity=".55"/><path d="M16 72.6l20-.9" stroke="#000" stroke-opacity=".2" stroke-width=".3"/>', 50, 60, 52, 22],
  "車內": ["車內空間小、溫差大，淨化塊幫助吸附氣味與濕氣，讓每段路程更清爽。", '<defs><linearGradient id="cvSeatL" x1="0" x2="1"><stop offset="0" stop-color="#121110"/><stop offset=".7" stop-color="#2a2623"/><stop offset="1" stop-color="#1a1816"/></linearGradient><linearGradient id="cvSeatR" x1="1" x2="0"><stop offset="0" stop-color="#121110"/><stop offset=".7" stop-color="#2a2623"/><stop offset="1" stop-color="#1a1816"/></linearGradient><linearGradient id="cvCon" x1="0" x2="1"><stop offset="0" stop-color="#1a1816"/><stop offset=".5" stop-color="#2e2a26"/><stop offset="1" stop-color="#1a1816"/></linearGradient><linearGradient id="cvDash" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2724"/><stop offset="1" stop-color="#151312"/></linearGradient><linearGradient id="cvWin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#262b2f"/><stop offset="1" stop-color="#3a3a36"/></linearGradient><linearGradient id="cvTrim" x1="0" x2="1"><stop offset="0" stop-color="#3a2a1d"/><stop offset=".5" stop-color="#6b4e37"/><stop offset="1" stop-color="#3a2a1d"/></linearGradient></defs><rect width="130" height="100" fill="#0f0e0d"/><path d="M0 0H130V14Q65 8 0 14Z" fill="url(#cvWin)"/><path d="M0 14Q65 8 130 14" fill="none" stroke="#e8e2d6" stroke-opacity=".12" stroke-width=".5"/><path d="M0 14Q65 8 130 14V34Q65 28 0 34Z" fill="url(#cvDash)"/><path d="M0 34Q65 28 130 34" fill="none" stroke="#e8e2d6" stroke-opacity=".14" stroke-width=".4"/><path d="M0 30Q65 24.6 130 30V32Q65 26.6 0 32Z" fill="url(#cvTrim)" opacity=".8"/><rect x="49" y="17" width="32" height="8" rx="1.2" fill="#121110" stroke="#4a443d" stroke-width=".4"/><g stroke="#5d5852" stroke-width=".45"><path d="M51.5 18.4v5.2"/><path d="M53.7 18.4v5.2"/><path d="M55.9 18.4v5.2"/><path d="M58.1 18.4v5.2"/><path d="M60.3 18.4v5.2"/><path d="M62.5 18.4v5.2"/><path d="M64.7 18.4v5.2"/><path d="M66.9 18.4v5.2"/><path d="M69.1 18.4v5.2"/><path d="M71.3 18.4v5.2"/><path d="M73.5 18.4v5.2"/><path d="M75.7 18.4v5.2"/><path d="M77.9 18.4v5.2"/></g><path d="M0 40Q14 36 26 40L32 100H0Z" fill="url(#cvSeatL)"/><path d="M130 40Q116 36 104 40L98 100H130Z" fill="url(#cvSeatR)"/><path d="M4 44Q14 41 23 44L28 100M126 44Q116 41 107 44L102 100" fill="none" stroke="#a49a8c" stroke-opacity=".35" stroke-width=".3" stroke-dasharray=".8 .6"/><path d="M0 62Q13 60 27 63M0 82Q13 80 29 83M130 62Q117 60 103 63M130 82Q117 80 101 83" fill="none" stroke="#000" stroke-opacity=".45" stroke-width=".8"/><path d="M0 61.4Q13 59.4 27 62.4M130 61.4Q117 59.4 103 62.4" fill="none" stroke="#e8e2d6" stroke-opacity=".08" stroke-width=".4"/><path d="M36 100L42 34Q65 31 88 34L94 100Z" fill="url(#cvCon)"/><path d="M42 34Q65 31 88 34" fill="none" stroke="#e8e2d6" stroke-opacity=".22" stroke-width=".45"/><path d="M38.6 100L44 36.4M91.4 100L86 36.4" fill="none" stroke="#a49a8c" stroke-opacity=".3" stroke-width=".3" stroke-dasharray=".8 .6"/><path d="M43.4 44Q65 42 86.6 44L87 47Q65 45 43 47Z" fill="url(#cvTrim)"/><path d="M43.4 44Q65 42 86.6 44" fill="none" stroke="#e8cf9e" stroke-opacity=".3" stroke-width=".3"/><path d="M45 50Q65 48 85 50L86 64Q65 62.4 44 64Z" fill="#0c0b0a"/><path d="M45 50Q65 48 85 50L85.2 52.4Q65 50.4 44.8 52.4Z" fill="#000" opacity=".5"/><path d="M44 64Q65 62.4 86 64" fill="none" stroke="#e8e2d6" stroke-opacity=".18" stroke-width=".4"/><ellipse cx="65" cy="57" rx="20" ry="7" fill="#f2b27a" opacity=".06"/><ellipse cx="56" cy="72" rx="6" ry="2.8" fill="#0b0a09" stroke="#55504a" stroke-width=".4"/><ellipse cx="74" cy="72" rx="6" ry="2.8" fill="#0b0a09" stroke="#55504a" stroke-width=".4"/><ellipse cx="56" cy="72.6" rx="4.4" ry="1.8" fill="none" stroke="#000" stroke-opacity=".6" stroke-width=".6"/><ellipse cx="74" cy="72.6" rx="4.4" ry="1.8" fill="none" stroke="#000" stroke-opacity=".6" stroke-width=".6"/><ellipse cx="65" cy="92" rx="8" ry="2.6" fill="#141211" stroke="#4a443d" stroke-width=".4"/><path d="M62.4 92Q62 84 63.2 82H66.8Q68 84 67.6 92Z" fill="url(#caSteel)"/><ellipse cx="65" cy="81.6" rx="3" ry="1.8" fill="#2a2724" stroke="#8d877e" stroke-width=".35"/><path d="M63.6 81.2Q65 80.6 66.4 81.2" fill="none" stroke="#e8e2d6" stroke-opacity=".4" stroke-width=".3"/><ellipse cx="65" cy="50" rx="40" ry="26" fill="url(#caWarm)" opacity=".55"/>', 75, 65, 50, 41]
};
const rooms = $("#rooms"), odor = $("#odor");
Object.keys(ROOMS).forEach(k => { const b = document.createElement("button"); b.textContent = k; b.setAttribute("aria-pressed", "false"); b.addEventListener("click", () => useIn(k)); rooms.append(b); });
function fillOdor() { odor.innerHTML = Array.from({ length: 16 }, () => `<i style="--x:${Math.random() * 90}%;--y:${Math.random() * 80}%;--s:${30 + Math.random() * 60}px;--d:${-Math.random() * 6}s;--tx:${(Math.random() - .5) * 200}px;--ty:${60 + Math.random() * 80}px"></i>`).join(""); }
function useIn(k) {
  W.room = k; $$("button", rooms).forEach(b => b.setAttribute("aria-pressed", b.textContent === k));
  const [txt, svg, o, h, ux, uy] = ROOMS[k]; $("#useCake").style.setProperty("--ux", ux + "%"); $("#useCake").style.setProperty("--uy", uy + "%");
  $(".room svg.rm", $("#room"))?.remove();
  $("#room").insertAdjacentHTML("afterbegin", `<svg class="rm" viewBox="0 0 130 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${svg}</svg>`);
  fillOdor(); $("#mOdor").style.setProperty("--w", o + "%"); $("#mHum").style.setProperty("--w", h + "%");
  setTimeout(() => { $$("i", odor).forEach((x, i) => setTimeout(() => x.classList.add("gone"), i * 120)); $("#mOdor").style.setProperty("--w", Math.round(o * .3) + "%"); $("#mHum").style.setProperty("--w", Math.round(h * .6) + "%"); }, 600);
  msg(txt); const b = $("#ctl .btn-fill"); if (b) b.disabled = false; card();
}

/* ---------- 6 回歸 ---------- */
let fps = 60; { let c = 0, t0 = performance.now(); const f = t => { c++; if (t - t0 < 500) requestAnimationFrame(f); else fps = c * 2; }; requestAnimationFrame(f); }
let hits = 0, seeded = false, water = 0, wRaf = 0, watering = false;
const crush = $("#crush"), soil = $("#soil"), sprout = $("#sprout");
crush.addEventListener("click", () => {
  if (hits >= 3) return; hits++; crush.classList.add("c" + Math.min(hits, 2));
  burst(crush, 16, { sprite: "light", alpha: .3 });
  if (hits === 1) msg("出現裂紋了。");
  if (hits === 2) msg("再一下。");
  if (hits === 3) { crush.classList.add("fall"); setTimeout(() => { crush.classList.add("gone"); soil.classList.add("mixed"); soil.style.setProperty("--sh", "40px"); burst(soil, 30, { sprite: "light", alpha: .25 }); msg("灰混進土裡了。接著播下種子。"); $("#seedBtn").disabled = false; }, 1000); }
});
function plantSeed() {
  if (seeded) return; seeded = true; $("#seedBtn").disabled = true;
  const pot = $("#pot"), s = document.createElement("i"); s.className = "seed"; s.style.left = "50%"; s.style.top = "40px"; pot.append(s);
  requestAnimationFrame(() => s.style.transform = "translateY(270px) scale(.6)");
  setTimeout(() => { s.remove(); msg("種子入土。長按「澆水」，讓它長大。"); $("#waterBtn").disabled = false; }, 1000);
}
function waterLoop() {
  if (!watering || W.bloom) return;
  water = Math.min(100, water + 1.2 * (60 / Math.max(30, fps))); soil.classList.add("wet");
  if (Math.random() < .5) { const d = document.createElement("i"); d.className = "drop"; d.style.left = (40 + Math.random() * 20) + "%"; d.style.top = "30px"; $("#pot").append(d); setTimeout(() => d.remove(), 900); }
  sprout.style.setProperty("--st", (water * 1.7) + "px");
  if (water >= 100) bloom(); else wRaf = requestAnimationFrame(waterLoop);
}
function bloom() {
  W.bloom = true; done = true; watering = false;
  $("#bloomImg").src = `assets/flower-${fl().id}.png`; sprout.style.setProperty("--bs", 1);
  const r = $("#bloomImg").getBoundingClientRect(); setTimeout(() => burst($("#bloomImg"), 50, { sprite: "fire", alpha: .35, size: 6, vy: -.8 }), 600);
  msg(`${fl().flower}開了——${fl().mean}。灰燼生花，循環再啟。`);
  $("#waterBtn").hidden = true; $("#seedBtn").hidden = true;
  const box = ctl(); box.insertAdjacentHTML("beforeend", `<div class="act"><a class="btn btn-fill" href="block.html">看看淨化塊的設計 →</a><button class="btn" id="redo">再做一塊</button></div>`);
  $("#redo").addEventListener("click", reset); markLoop(); card();
}
function reset() {
  Object.assign(W, { g: 0, fine: 0, psi: 0, day: 0, room: "", bloom: false }); maxStep = 0; done = false; hits = 0; seeded = false; water = 0;
  scoops.fill(3); $$(".cs").forEach(b => { b.classList.remove("empty"); $(".heap", b).style.setProperty("--k", 1); });
  jarReset(); jarG.textContent = "0 g"; trayAsh.style.setProperty("--h", "0px"); debris.classList.remove("show"); sx = 0; sieve.style.setProperty("--sx", "0px");
  setPsi(0); setDay(0); crush.className = "crush"; soil.className = "soil"; soil.style.setProperty("--sh", "26px"); sprout.style.setProperty("--st", "0px"); sprout.style.setProperty("--bs", 0);
  W.room = ""; $$("button", rooms).forEach(b => b.setAttribute("aria-pressed", "false"));
  go(0);
}

/* ---------- 每一步的控制 ---------- */
const SETUP = [
  () => { ctl().append(nextBtn("去過篩 →", 1, W.g >= 300)); upd0(); },
  () => {
    sizeS();
    ctl().insertAdjacentHTML("beforeend", `<div class="prog"><i style="width:${W.fine}%"></i></div><div class="act"><button class="btn" id="autoS">不方便拖曳？自動搖篩</button></div>`);
    $(".act", ctl()).append(nextBtn("去調配 →", 2, W.fine >= 100));
    $("#autoS").addEventListener("click", () => { let k = 0; const t = setInterval(() => { sieveShake(k % 2 ? -40 : 40); if (++k > 30 || W.fine >= 100) { clearInterval(t); endS(); } }, 90); });
  },
  () => {
    const c = ctl();
    c.innerHTML = `<div class="sliders">
      <label class="sl"><span>香灰</span><input type="range" min="40" max="95" value="${W.ash}" data-v="ash"><output data-k="a"></output></label>
      <label class="sl"><span>黏合劑</span><input type="range" min="2" max="40" value="${W.bind}" data-v="bind"><output data-k="b"></output></label>
      <label class="sl"><span>水</span><input type="range" min="2" max="35" value="${W.water}" data-v="water"><output data-k="w"></output></label></div>
      <p class="status"></p><p style="margin:14px 0 6px;font-size:12px;letter-spacing:.2em;color:var(--ash)">押進表面的花</p><div class="fl-pick" id="flPick"></div><div class="act"></div>`;
    $$("input", c).forEach(i => i.addEventListener("input", () => { W[i.dataset.v] = +i.value; upd2(); }));
    DEITIES.forEach((d, i) => { const b = document.createElement("button"); b.style.setProperty("--c", d.color); b.setAttribute("aria-pressed", i === W.fl); b.title = `${d.name}・${d.flower}`; b.innerHTML = `<img src="assets/flower-${d.id}.png" alt="${d.flower}">`;
      b.addEventListener("click", () => { W.fl = i; $$("#flPick button").forEach((x, k) => x.setAttribute("aria-pressed", k === i)); $("#mixFlower").src = $("#dryFlower").src = `assets/flower-${d.id}.png`; card(); }); $("#flPick").append(b); });
    $(".act", c).append(nextBtn("去壓製 →", 3)); upd2();
  },
  () => {
    $("#cake").style.setProperty("--mc", mix.style.getPropertyValue("--mc") || "#8b867e");
    ctl().innerHTML = `<div class="act"><button class="hold" id="pressBtn"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="37" class="hold-bg"/><circle cx="40" cy="40" r="37" class="hold-zone"/><circle cx="40" cy="40" r="37" class="hold-fg"/></svg><span>按住<br>加壓</span></button></div>`;
    $(".act", ctl()).append(nextBtn("去陰乾 →", 4, W.psi >= 60 && W.psi <= 85));
    const pb = $("#pressBtn"); window.ASH.holdZone(pb, .6, .85); window.ASH.holdSet(pb, W.psi / 100); if (W.psi >= 60 && W.psi <= 85) pb.disabled = true;
    pb.addEventListener("pointerdown", e => { e.preventDefault(); if (pressing || pb.disabled) return; pressing = true; pRaf = requestAnimationFrame(pressLoop); });
    pb.addEventListener("pointerup", release); pb.addEventListener("pointerleave", release);
    pb.addEventListener("keydown", e => { if ((e.key === " " || e.key === "Enter") && !e.repeat && !pressing) { e.preventDefault(); pressing = true; pRaf = requestAnimationFrame(pressLoop); } });
    pb.addEventListener("keyup", e => { if (e.key === " " || e.key === "Enter") release(); });
  },
  () => {
    ctl().innerHTML = `<div class="act"><button class="btn" id="ffBtn">快轉七天</button></div>`;
    $(".act", ctl()).append(nextBtn("拿去用 →", 5, W.day >= 7));
    $("#ffBtn").addEventListener("click", () => { let a = dAng; const t = setInterval(() => { a += 8; setDay(Math.min(a, 360)); if (a >= 360) clearInterval(t); }, 30); });
    setDay(dAng);
  },
  () => { ctl().innerHTML = `<div class="act"></div>`; $(".act", ctl()).append(nextBtn("用完了，讓它回歸 →", 6, !!W.room)); if (W.room) useIn(W.room); },
  () => {
    ctl().innerHTML = `<div class="act"><button class="btn" id="seedBtn" ${hits >= 3 && !seeded ? "" : "disabled"}>播下種子</button><button class="btn btn-fill" id="waterBtn" ${seeded && !W.bloom ? "" : "disabled"}>長按澆水</button></div>`;
    $("#seedBtn").addEventListener("click", plantSeed);
    const wb = $("#waterBtn");
    wb.addEventListener("pointerdown", e => { e.preventDefault(); if (wb.disabled) return; watering = true; wRaf = requestAnimationFrame(waterLoop); });
    const stop = () => { watering = false; cancelAnimationFrame(wRaf); }; wb.addEventListener("pointerup", stop); wb.addEventListener("pointerleave", stop);
    wb.addEventListener("keydown", e => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); watering = true; wRaf = requestAnimationFrame(waterLoop); } });
    wb.addEventListener("keyup", stop);
    if (hits < 3) msg("點淨化塊三下，把它敲碎。");
  }
];
addEventListener("resize", () => { if (step === 1) sizeS(); });
go(0);
})();
