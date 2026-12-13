/* 灰燼生花・線稿圖：廟宇平面參拜路線（三本書共用）＋媽祖進香路線圖
   window.PLAN.temple(book, { ink, accent, step, small }) → SVG 字串（viewBox 600×800）
   window.PLAN.voyage(seed, { ink, accent }) → { svg(x0, w) } 1000×700 長卷，拉頁左右兩頁各取一半 */
window.PLAN = (() => {
const f = n => Math.round(n * 10) / 10;

/* ---------------- 廟宇平面 ---------------- */
const SPOT = {
  gate: [300, 748], heaven: [300, 598], censer: [300, 462], main: [300, 268], left: [204, 318], right: [396, 318],
  divine: [418, 392], burner: [506, 690], rear: [300, 136], wingL: [114, 430], wingR: [486, 430], exit: [356, 748]
};
const ROUTE_SPOTS = {
  mazu: ["heaven", "main", "left", "censer", "divine", "burner"],
  wenchang: ["heaven", "main", "left", "right", "rear"],
  yuelao: ["heaven", "main", "wingL", "rear", "wingR", "heaven"]
};
// 兩點之間的過門點：進出正殿走前廊，進後殿走側廊
function via(a, b) {
  const inHall = s => ["main", "left", "right", "divine"].includes(s), out = s => ["heaven", "censer", "burner", "gate", "exit"].includes(s);
  const w = [];
  if ((out(a) && inHall(b)) || (inHall(a) && out(b))) w.push([300, 430]);
  if (b === "rear" || a === "rear") w.push([a === "rear" ? 150 : 450, 190]);
  if ((b === "wingL" || a === "wingL") && a !== "heaven" && b !== "heaven") w.push([160, 440]);
  if ((b === "wingR" || a === "wingR") && a !== "heaven" && b !== "heaven") w.push([440, 440]);
  if (a === "wingL" && b === "rear") w.splice(0, w.length, [114, 200], [180, 160]);
  if (a === "rear" && b === "wingR") w.splice(0, w.length, [420, 160], [486, 200]);
  if (a === "wingR" && b === "heaven") w.splice(0, w.length, [430, 560]);
  return w;
}
function smooth(pts) { // Catmull-Rom → Bézier
  if (pts.length < 2) return "";
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2, t = .5 / 3 * 2;
    d += ` C${f(p1[0] + (p2[0] - p0[0]) * t / 2)} ${f(p1[1] + (p2[1] - p0[1]) * t / 2)} ${f(p2[0] - (p3[0] - p1[0]) * t / 2)} ${f(p2[1] - (p3[1] - p1[1]) * t / 2)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}
function routePts(id, upto) {
  const sp = ["gate", ...ROUTE_SPOTS[id], "exit"], pts = [SPOT.gate];
  const last = upto == null ? sp.length - 1 : Math.min(sp.length - 1, upto + 1);
  for (let i = 1; i <= last; i++) { via(sp[i - 1], sp[i]).forEach(p => pts.push(p)); pts.push(SPOT[sp[i]]); }
  return pts;
}
function pillars(x0, y0, x1, y1, nx, ny) { let s = ""; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) s += `<circle cx="${f(x0 + (x1 - x0) * i / (nx - 1))}" cy="${f(y0 + (y1 - y0) * j / (ny - 1))}" r="2.6"/>`; return s; }
function hatch(x0, y0, x1, y1, gap) { let s = ""; for (let y = y0; y <= y1; y += gap) s += `M${x0} ${y}H${x1}`; return s; }
function temple(book, o = {}) {
  const ink = o.ink || "#e9e4da", ac = o.accent || book.color, id = book.id, stops = ROUTE_SPOTS[id];
  const sp = ["gate", ...stops, "exit"], full = smooth(routePts(id));
  const step = o.step == null ? -1 : o.step, done = step >= 0 ? smooth(routePts(id, step)) : "";
  const label = (k, x, y, a = "middle", sz = 13) => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${sz}">${k}</text>`;
  const hallName = { mazu: "正殿・媽祖", wenchang: "正殿・文昌帝君", yuelao: "正殿・城隍爺 月老" }[id];
  // 站點編號（同一點重複時往旁邊錯開）
  const seen = {};
  const marks = stops.map((s, i) => { const [x, y] = SPOT[s], k = (seen[s] = (seen[s] || 0) + 1) - 1, dx = k * 26;
    const st = i < step ? "done" : i === step ? "now" : "";
    return `<g class="pl-st ${st}" transform="translate(${x + dx} ${y})"><circle r="13" class="pl-ring"/><text y="4.6" text-anchor="middle" font-size="13" class="pl-n">${i + 1}</text></g>`; }).join("");
  return `<svg class="tplan" viewBox="0 0 600 800" role="img" aria-label="${book.temple} 參拜路線平面示意">
  <defs><marker id="ar-${id}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 1 L9 5 L0 9" fill="none" stroke="${ac}" stroke-width="1.4"/></marker>
  <pattern id="tile-${id}" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 8 L8 0" stroke="${ink}" stroke-width=".35" opacity=".35"/></pattern></defs>
  <g fill="none" stroke="${ink}" stroke-width="1" stroke-linejoin="round" class="pl-arch">
    <rect x="56" y="56" width="488" height="708" opacity=".9"/><rect x="62" y="62" width="476" height="696" stroke-width=".5" opacity=".55"/>
    <!-- 後殿 -->
    <rect x="176" y="92" width="248" height="94"/><path d="M176 104 H424" stroke-width=".5" opacity=".5"/>
    <g fill="${ink}" stroke="none" opacity=".7">${pillars(196, 118, 404, 170, 6, 2)}</g>
    <!-- 正殿 -->
    <rect x="148" y="204" width="304" height="216"/><rect x="156" y="212" width="288" height="200" stroke-width=".5" opacity=".5"/>
    <rect x="246" y="222" width="108" height="30" fill="url(#tile-${id})"/><path d="M246 252 H354" />
    <g fill="${ink}" stroke="none" opacity=".75">${pillars(176, 280, 424, 400, 5, 3)}</g>
    <!-- 拜亭／前廊與台階 -->
    <rect x="214" y="420" width="172" height="26" stroke-width=".6"/><path d="${hatch(226, 448, 374, 470, 5.5)}" stroke-width=".45" opacity=".7"/>
    <!-- 兩側護龍 -->
    <rect x="76" y="204" width="72" height="440"/><rect x="452" y="204" width="72" height="440"/>
    <path d="M76 312 H148 M76 420 H148 M76 528 H148 M452 312 H524 M452 420 H524 M452 528 H524" stroke-width=".5" opacity=".6"/>
    <!-- 中庭鋪面 -->
    <rect x="168" y="486" width="264" height="168" stroke-width=".4" opacity=".5" stroke-dasharray="2 4"/>
    <!-- 三川門 -->
    <path d="M160 664 H262 M338 664 H440 M160 664 V730 H262 M338 730 H440 V664" />
    <g fill="${ink}" stroke="none" opacity=".75">${pillars(178, 680, 424, 714, 6, 2)}</g>
    <path d="M262 730 V744 M338 730 V744" stroke-width=".6"/>
    <!-- 天公爐 -->
    <circle cx="300" cy="598" r="17"/><circle cx="300" cy="598" r="11" stroke-width=".5"/><path d="M286 612 l-5 7 M314 612 l5 7 M300 615 v8" stroke-width=".8"/>
    <!-- 主爐 -->
    <circle cx="300" cy="462" r="9"/><circle cx="300" cy="462" r="4" stroke-width=".5"/>
    <!-- 籤筒／筊桌 -->
    <rect x="404" y="378" width="30" height="20" stroke-width=".7"/>
    <!-- 金爐 -->
    <rect x="490" y="672" width="32" height="36"/><path d="M496 672 V660 H516 V672 M500 660 V652 H512 V660" stroke-width=".7"/>
  </g>
  <g fill="${ink}" class="pl-lab" font-family="Noto Serif TC, serif" letter-spacing="3">
    ${label("後殿", 300, 82, "middle", 12)}${label(hallName, 300, 196, "middle", 13)}
    ${label("神龕", 300, 241, "middle", 10)}
    ${label("中庭", 300, 520, "middle", 11)}${label("天公爐", 340, 603, "start", 12)}
    ${label("三川門", 300, 702, "middle", 12)}${label("金爐", 506, 724, "middle", 11)}
    ${label("籤筒・筊", 419, 416, "middle", 10)}
    <text x="112" y="196" text-anchor="middle" font-size="11">龍邊</text><text x="488" y="196" text-anchor="middle" font-size="11">虎邊</text>
    ${label("入口", 282, 786, "end", 14)}${label("出口", 374, 786, "start", 14)}
  </g>
  <g class="pl-scale" fill="none" stroke="${ink}" stroke-width=".7" opacity=".7"><path d="M60 790 H120 M60 786 V794 M90 788 V792 M120 786 V794"/></g>
  <text x="128" y="794" font-size="9" fill="${ink}" opacity=".7" font-family="Cormorant Garamond, serif" letter-spacing="1">示意 · not to scale</text>
  <path d="${full}" fill="none" stroke="${ac}" stroke-width="1.6" stroke-dasharray="1.5 6" stroke-linecap="round" opacity="${step >= 0 ? .45 : .95}" marker-end="url(#ar-${id})"/>
  ${done ? `<path d="${done}" fill="none" stroke="${ac}" stroke-width="2.6" stroke-linecap="round" class="pl-done"/>` : ""}
  ${marks}
  </svg>`;
}

/* ---------------- 媽祖進香路線（北在左、海在下） ---------------- */
const TOWNS = [
  ["白沙屯", 54, 470, "苗栗通霄"], ["苑裡", 150, 452], ["大甲", 232, 420], ["清水", 318, 430], ["彰化", 470, 318],
  ["員林", 566, 292], ["溪州", 650, 330], ["西螺", 712, 362], ["土庫", 806, 392], ["北港", 920, 450, "朝天宮"]
];
const RIVERS = [["大安溪", 108], ["大甲溪", 270], ["大肚溪", 404], ["濁水溪", 682], ["北港溪", 868]];
function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function coast() { // 海岸線：y≈540，北邊離岸近、南邊略外凸
  let d = "M-10 560"; for (let x = 0; x <= 1010; x += 10) { const y = 548 + Math.sin(x / 70) * 6 + Math.sin(x / 23) * 2.2 + (x > 600 ? (x - 600) * .02 : 0); d += ` L${x} ${f(y)}`; } return d;
}
function river(x0) { let d = `M${x0 - 30} 40`; let x = x0 - 30; for (let y = 40; y <= 560; y += 12) { x += Math.sin(y / 37 + x0) * 3.4 + .6; d += ` L${f(x)} ${y}`; } return d; }
function voyage(seed, o = {}) {
  const ink = o.ink || "#e9e4da", ac = o.accent || "#5fb3c2", R = rng(seed);
  // 今年：每兩鎮之間隨機繞路（走進田野、渡溪、停駕）
  const mk = (rr, amp) => { const pts = [[TOWNS[0][1], TOWNS[0][2]]]; for (let i = 1; i < TOWNS.length; i++) {
    const [, x1, y1] = TOWNS[i - 1], [, x2, y2] = TOWNS[i], k = 1 + Math.floor(rr() * 2);
    for (let j = 1; j <= k; j++) { const t = j / (k + 1); pts.push([x1 + (x2 - x1) * t + (rr() - .5) * 30 * amp, y1 + (y2 - y1) * t + (rr() - .5) * 90 * amp]); }
    pts.push([x2, y2]); } return pts; };
  const main = mk(R, 1), ghosts = [rng(seed * 7 + 3), rng(seed * 13 + 5), rng(seed * 29 + 11)].map(r => mk(r, 1.3));
  const days = []; const every = Math.floor(main.length / 7);
  for (let i = every; i < main.length - 2; i += every) days.push(main[i]);
  const cn = "一二三四五六七八九";
  // 本次特別事件
  const evs = ["走進田野", "渡溪", "停駕民宅", "夜宿廟埕", "轉彎回頭"], ev = [];
  for (let i = 0; i < 3; i++) { const p = main[2 + Math.floor(R() * (main.length - 4))]; ev.push([evs[Math.floor(R() * evs.length)], p]); }
  let sea = ""; for (let y = 576; y < 700; y += 9) { let d = `M-10 ${y}`; for (let x = 0; x <= 1010; x += 14) d += ` Q${x + 7} ${y + (x / 14 % 2 ? 2.2 : -2.2)} ${x + 14} ${y}`; sea += `<path d="${d}" opacity="${f(.45 - (y - 576) / 400)}"/>`; }
  let mtn = ""; for (let i = 0; i < 46; i++) { const x = 20 + i * 22 + (i % 3) * 4, y = 46 + (i % 4) * 9; mtn += `M${x} ${y + 10} L${x + 8} ${y} L${f(x + 16)} ${y + 10}`; }
  // 北在右、海在上：幾何整組轉 180°，文字另算位置保持正立（路線從書脊那側出發，往左拉開一路到北港）
  const M = (x, y) => [f(1000 - x), f(700 - y)];
  let paddy = ""; const PR = rng(seed * 3 + 1);
  for (let i = 0; i < 70; i++) { const x = 40 + PR() * 920, y = 230 + PR() * 290, w = 14 + PR() * 18, h = 8 + PR() * 10; paddy += `M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}z`; }
  const roof = (x, y, c) => `<g transform="translate(${x} ${y})" fill="none" stroke="${c}" stroke-width="1.1"><path d="M-14 0 Q-7 -3 0 -9 Q7 -3 14 0M-10 0v8h20v-8M-3 8v-5h6v5"/></g>`;
  const svg = (x0, w, y0 = 0, h = 700) => `<svg class="voyage" viewBox="${f(x0)} ${f(y0)} ${f(w)} ${f(h)}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="白沙屯媽祖進香路線示意">
    <g fill="none" stroke="${ink}" stroke-linecap="round" transform="rotate(180 500 350)">
      <path d="${mtn}" stroke-width=".6" opacity=".35"/>
      <path d="${paddy}" stroke-width=".3" opacity=".09"/>
      ${RIVERS.map(([n, x]) => `<path d="${river(x)}" stroke-width=".7" opacity=".5"/><path d="${river(x)}" transform="translate(3 0)" stroke-width=".35" opacity=".3"/>`).join("")}
      <path d="${coast()}" stroke-width="1.1" opacity=".85"/><path d="${coast()}" transform="translate(0 6)" stroke-width=".4" opacity=".4"/><path d="${coast()}" transform="translate(0 12)" stroke-width=".3" opacity=".25"/>
      <g stroke-width=".5">${sea}</g>
      ${ghosts.map(g => `<path d="${smooth(g)}" stroke-width=".6" opacity=".26" stroke-dasharray="1 3"/>`).join("")}
      <path d="${smooth(main)}" stroke="${ac}" stroke-width="5" opacity=".12"/>
      <path d="${smooth(main)}" stroke="${ac}" stroke-width="1.8" stroke-dasharray="1.2 5" class="vy-main"/>
    </g>
    <g font-family="Noto Serif TC, serif" fill="${ink}">
      ${RIVERS.map(([n, x]) => { const [X, Y] = M(x - 20, 470); return `<text x="${X}" y="${Y}" font-size="10.5" opacity=".55" style="writing-mode:vertical-rl" letter-spacing="4">${n}</text>`; }).join("")}
      ${TOWNS.map(([n, x, y, sub], i) => { const [X, Y] = M(x, y), big = i === 0 || i === TOWNS.length - 1;
        return `${big ? `<circle cx="${X}" cy="${Y}" r="10" fill="none" stroke="${ac}" stroke-width=".8"/>${roof(X, Y - 34, ac)}` : ""}<circle cx="${X}" cy="${Y}" r="${big ? 5 : 2.6}" fill="${big ? ac : ink}"/>
        <text x="${X - 10}" y="${Y + 22}" text-anchor="end" font-size="${big ? 17 : 12.5}" font-weight="${big ? 900 : 400}" letter-spacing="3">${n}</text>${sub ? `<text x="${X - 10}" y="${Y + 38}" text-anchor="end" font-size="9.5" opacity=".7" letter-spacing="2">${sub}</text>` : ""}`; }).join("")}
      ${days.map((p, i) => { const [X, Y] = M(p[0], p[1]); return `<g transform="translate(${X} ${Y})"><path d="M0 6 V26" stroke="${ink}" stroke-width=".5"/><circle r="1.6" fill="${ink}"/><text y="38" font-size="9.5" text-anchor="middle" letter-spacing="2" opacity=".85">第${cn[i] || i + 1}日</text></g>`; }).join("")}
      ${ev.map(([k, p]) => { const [X, Y] = M(p[0], p[1]); return `<g transform="translate(${X} ${Y})"><circle r="4.5" fill="none" stroke="${ac}" stroke-width="1"/><text x="-8" y="-9" text-anchor="end" font-size="10.5" fill="${ac}" letter-spacing="2">${k}</text></g>`; }).join("")}
      <text x="960" y="72" text-anchor="end" font-size="12" letter-spacing="12" opacity=".5">臺　灣　海　峽</text>
      <g transform="translate(46 452)" opacity=".8"><path d="M-22 0 H30 M30 0 l-8 -4 M30 0 l-8 4" stroke="${ink}" stroke-width=".8" fill="none"/><text x="38" y="4" font-size="12">北</text></g>
      <g transform="translate(120 456)" opacity=".7"><path d="M0 0 H80 M0 -4 V4 M40 -3 V3 M80 -4 V4" stroke="${ink}" stroke-width=".7"/><text x="40" y="18" font-size="9.5" text-anchor="middle" letter-spacing="2">約十公里・示意</text></g>
    </g></svg>`;
  return { svg, events: ev.map(e => e[0]) };
}
return { temple, voyage, ROUTE_SPOTS, SPOT };
})();
