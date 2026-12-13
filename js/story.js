/* 緣起：一炷香的一生、一年的灰、信仰環圈、翻卡、灰的去向 */
(() => {
const { $, $$, RM, clamp, onScroll, setEmitter, emitters, observe, DEITIES } = window.ASH;

/* ---------- 一炷香的一生 ---------- */
const life = $("#life"), steps = $$(".ls"), stick = $("#stick"), body = $("#stBody"), ash = $("#stAsh"), tip = $("#stTip");
const censerAsh = $("#censerAsh"), pct = $("#lifePct"), wishes = $("#wishes");
let ashLen = 0, lastBody = 100, lastStep = -1;
onScroll(() => {
  const r = life.getBoundingClientRect(), total = life.offsetHeight - innerHeight;
  const p = clamp(-r.top / total, 0, 1);
  const step = Math.min(steps.length - 1, Math.floor(p * steps.length));
  if (step !== lastStep) { steps.forEach((s, i) => { s.classList.toggle("on", i === step); s.classList.toggle("past", i < step); }); lastStep = step; }
  const burnP = clamp(p / .66, 0, 1);              // 前 2/3 是燃燒
  const bodyPct = 100 - burnP * 92;
  body.parentElement.style.setProperty("--body", bodyPct + "%");
  pct.textContent = Math.round(burnP * 100);
  stick.classList.toggle("out", burnP >= 1);
  wishes.classList.toggle("on", step === 1 || step === 2);
  // 香灰柱：燒越多越長，長到一定就斷落
  const dPx = (lastBody - bodyPct) / 100 * stick.offsetHeight;
  if (dPx > 0) { ashLen += dPx * .5; if (ashLen > 26 && !RM) dropAsh(); }
  else if (dPx < 0) ashLen = Math.max(0, ashLen + dPx * .5);
  lastBody = bodyPct;
  ash.style.setProperty("--ash", Math.min(ashLen, 30) + "px");
  stick.style.setProperty("--ash", Math.min(ashLen, 30) + "px");
  censerAsh.style.setProperty("--h", (3 + burnP * 22 + clamp((p - .66) / .2, 0, 1) * 6) + "px");
  const active = r.top < innerHeight * .2 && r.bottom > innerHeight * .8 && burnP < 1;
  // 煙從灰柱頂端冒出：先是一條直直的細煙，升高後才散開
  const ashTop = -Math.min(ashLen, 30) - 2;
  setEmitter("life", tip, { active, rate: .8, size: 9, life: 320, alpha: .5, vy: -1.1, vx: 0, spread: .04, grow: .2, straight: 70, jit: .6, dy: ashTop });
  setEmitter("lifeThin", tip, { active, rate: .6, size: 2.6, life: 70, alpha: .55, vy: -1.3, vx: 0, spread: .01, grow: .05, straight: 90, jit: 0, dy: ashTop });
});
function dropAsh() {
  const d = document.createElement("i"); d.className = "drop";
  const h = Math.min(ashLen, 30); ashLen = 0;
  d.style.height = h + "px";
  d.style.bottom = `calc(${getComputedStyle(stick).getPropertyValue("--body") || "100%"})`;
  const sr = stick.getBoundingClientRect(), cr = $(".censer").getBoundingClientRect();
  d.style.setProperty("--dy", (cr.top - sr.top) * .9 + "px");
  stick.append(d); setTimeout(() => d.remove(), 1200);
}

/* ---------- 一年的灰：灰堆模擬 ---------- */
const cv = $("#yrCv"), g = cv.getContext("2d"), range = $("#yrRange");
let CW, CH, cols, heights, falling = [], settled = 0, target = 0, CELL = 3, palette = [];
function sizeYear() {
  const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
  CW = r.width; CH = r.height; cv.width = CW * dpr; cv.height = CH * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
  cols = Math.floor(CW / CELL); heights = new Array(cols).fill(0); palette = [];
  for (let i = 0; i < cols; i++) palette.push([]);
  falling = []; const t = target; settled = 0; target = 0; setTarget(t, true);
}
const GRAINS_PER_MONTH = () => Math.floor(cols * 6.5);
function setTarget(months, instant) {
  const tgt = Math.round(months * GRAINS_PER_MONTH());
  if (tgt < settled) { heights.fill(0); palette.forEach(p => p.length = 0); falling = []; settled = 0; instant = true; }
  target = tgt;
  if (instant || RM) { while (settled < target) settle(dropX()); }
  $("#yrMonths").textContent = months; $("#yrTons").textContent = Math.round(months * 250 / 12);
}
function dropX() { // 從中間倒下，帶一點散佈
  const c = cols / 2 + (Math.random() + Math.random() + Math.random() - 1.5) * cols * .22;
  return clamp(Math.round(c), 0, cols - 1);
}
function settle(c) {
  // 灰會往較低的一側滑落
  for (let k = 0; k < 40; k++) {
    const l = c > 0 ? heights[c - 1] : 1e9, r = c < cols - 1 ? heights[c + 1] : 1e9, h = heights[c];
    if (l < h - 1 && (r >= l || Math.random() < .5)) c--; else if (r < h - 1) c++; else break;
  }
  heights[c]++; settled++;
  const v = 120 + Math.random() * 80 | 0; palette[c].push(Math.random() < .01 ? -1 : v);
}
function yearLoop() {
  g.clearRect(0, 0, CW, CH);
  // 正在落下的灰
  const need = target - settled - falling.length;
  for (let i = 0; i < Math.min(need, 26); i++) falling.push({ c: dropX(), y: -Math.random() * 60, v: 2 + Math.random() * 2 });
  g.fillStyle = "rgba(196,190,180,.8)";
  for (let i = falling.length - 1; i >= 0; i--) {
    const f = falling[i]; f.y += f.v; f.v += .25;
    const surf = CH - heights[f.c] * CELL;
    if (f.y >= surf) { settle(f.c); falling.splice(i, 1); continue; }
    g.fillRect(f.c * CELL, f.y, CELL - .5, CELL - .5);
  }
  // 灰堆
  for (let c = 0; c < cols; c++) {
    const col = palette[c];
    for (let j = 0; j < col.length; j++) {
      const v = col[j];
      g.fillStyle = v < 0 ? "rgba(242,178,122,.9)" : `rgb(${v},${v - 5},${v - 12})`;
      g.fillRect(c * CELL, CH - (j + 1) * CELL, CELL, CELL);
    }
  }
  requestAnimationFrame(yearLoop);
}
range.addEventListener("input", () => setTarget(+range.value));
let yearStarted = false;
new IntersectionObserver(es => { if (es[0].isIntersecting && !yearStarted) { yearStarted = true; sizeYear();
  if (!RM) requestAnimationFrame(yearLoop); else { setTarget(3, true); yearLoop(); }
  // 第一次看到時，自動倒進三個月的灰
  setTimeout(() => { if (+range.value === 0) { range.value = 3; setTarget(3); } }, 600); } }, { threshold: .3 }).observe(cv);
addEventListener("resize", () => { if (yearStarted) sizeYear(); });

/* ---------- 信仰環圈 ---------- */
const DATA = [
  { k: "傳統民俗宗教", v: 27.9, c: "#a8382a" }, { k: "佛教", v: 19.8, c: "#8b867e" },
  { k: "道教", v: 18.7, c: "#4a4540" }, { k: "其他／無宗教", v: 33.6, c: "#c4beb4" }
];
const svg = $("#donut"), legend = $("#dnLegend"), dnVal = $("#dnVal"), dnLab = $("#dnLab");
let a0 = -Math.PI / 2;
const arc = (a, b, R, r) => { const p = (ang, rad) => [150 + Math.cos(ang) * rad, 150 + Math.sin(ang) * rad]; const L = b - a > Math.PI ? 1 : 0;
  const [x1, y1] = p(a, R), [x2, y2] = p(b, R), [x3, y3] = p(b, r), [x4, y4] = p(a, r);
  return `M${x1} ${y1}A${R} ${R} 0 ${L} 1 ${x2} ${y2}L${x3} ${y3}A${r} ${r} 0 ${L} 0 ${x4} ${y4}Z`; };
DATA.forEach((d, i) => {
  const a1 = a0 + d.v / 100 * Math.PI * 2;
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", arc(a0 + .012, a1 - .012, 140, 96)); path.setAttribute("fill", d.c); path.dataset.i = i;
  svg.append(path); a0 = a1;
  const li = document.createElement("li"); li.dataset.i = i;
  li.innerHTML = `<i style="background:${d.c}"></i><span>${d.k}</span><b>${d.v}%</b>`; legend.append(li);
});
function hl(i) {
  svg.classList.toggle("hov", i != null);
  $$("path", svg).forEach(p => p.classList.toggle("on", +p.dataset.i === i));
  $$("li", legend).forEach(l => l.classList.toggle("on", +l.dataset.i === i));
  if (i == null) { dnVal.innerHTML = '80<small>%</small>'; dnLab.textContent = "具有多重信仰"; }
  else { dnVal.innerHTML = DATA[i].v + '<small>%</small>'; dnLab.textContent = DATA[i].k; }
}
[...$$("path", svg), ...$$("li", legend)].forEach(el => {
  el.addEventListener("mouseenter", () => hl(+el.dataset.i)); el.addEventListener("mouseleave", () => hl(null));
  el.addEventListener("click", () => hl(+el.dataset.i));
});

/* ---------- 年輕世代翻卡 ---------- */
const CARDS = [
  { k: "求感情", d: 2, t: "月老信仰受到大學生與年輕上班族歡迎，求的是一段好的相遇。" },
  { k: "求學業", d: 3, t: "考試季前往文昌帝君廟宇祈福，帶上准考證，也帶上一點安心。" },
  { k: "求工作與財運", d: 1, t: "剛進入職場的人，常去拜土地公與財神，祈求工作順利。" },
  { k: "文化體驗", d: 0, t: "參與進香、遶境等民俗活動，把信仰當成走讀與認識家鄉的方式。" },
  { k: "社群分享", d: null, t: "把參拜、求籤、進香的過程分享到社群媒體，成為新的日常記錄。" },
  { k: "心理慰藉", d: null, t: "在壓力大或迷惘的時候，廟宇成為一個可以安靜下來的地方。" }
];
const cards = $("#cards");
CARDS.forEach((c, i) => {
  const d = c.d != null ? DEITIES[c.d] : null;
  const b = document.createElement("button"); b.className = "card reveal"; b.style.transitionDelay = i * .06 + "s";
  if (d) b.style.setProperty("--c", d.color);
  b.setAttribute("aria-label", c.k + "：" + c.t); b.dataset.cur = "翻開";
  b.innerHTML = `<div class="c-front"><small>0${i + 1}</small><strong>${c.k}</strong><em>點一下翻開</em></div>
  <div class="c-back"><span>${d ? "相關神明・" + d.name : "表一・年輕世代參與祭祀"}</span><p>${c.t}</p>${d ? `<img src="assets/deity-${d.id}.png" alt="">` : ""}</div>`;
  b.addEventListener("click", () => b.classList.toggle("flip"));
  cards.append(b); observe(b);
});

/* ---------- 灰的去向 ---------- */
observe($("#fateMap"));
})();
