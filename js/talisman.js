/* 灰燼生花・香灰驅蟲粉符包
   正面：一張完整結構的符（符頭三清→敕令＋寶印→符膽→符腳），朱砂＋以灰入墨兩色，捲進視窗時依筆順「寫」出來。
   背面：半透明符袋，看得到裡面的細灰，附寓意與用法。 */
(() => {
const { $, $$, RM, DEITIES } = window.ASH;
const RED = "#b0241a", ASHINK = "#4d4741";
const TALI = {
  mazu:     { main: "海上護佑", side: "出入平安", g: "護", motif: "wave",  vow: "風平浪靜・人船皆安" },
  caishen:  { main: "招財納福", side: "五路亨通", g: "財", motif: "coin",  vow: "財源廣進・勤者得之" },
  yuelao:   { main: "良緣和合", side: "人和情長", g: "緣", motif: "knot",  vow: "一線相牽・兩心相知" },
  wenchang: { main: "智慧開通", side: "金榜題名", g: "文", motif: "stars", vow: "筆下生花・心明眼亮" }
};
const ORDER = ["mazu", "caishen", "yuelao", "wenchang"].map(id => DEITIES.find(d => d.id === id));

// 可重現的亂數：同一張符每次長得一樣
const rnd = seed => { let s = seed; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); };
// 毛邊紙
function deckle(R, w, h) {
  const pts = [], j = () => (R() - .5) * 1.6;
  for (let x = 0; x <= w; x += 4) pts.push([x, j() + .8]);
  for (let y = 4; y <= h; y += 5) pts.push([w + j() - .8, y]);
  for (let x = w - 4; x >= 0; x -= 4) pts.push([x, h + j() - .8]);
  for (let y = h - 5; y > 0; y -= 5) pts.push([j() + .8, y]);
  return "M" + pts.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L") + "Z";
}
// 符膽周圍的圖紋（160×320 版面）
const MOTIF = {
  wave:  `<path d="M40 262q10-7 20 0t20 0 20 0 20 0 20 0"/><path d="M48 272q8-6 16 0t16 0 16 0 16 0"  opacity=".6"/>`,
  coin:  `<g stroke-width="1"><circle cx="42" cy="150" r="8"/><rect x="39" y="147" width="6" height="6"/><circle cx="118" cy="150" r="8"/><rect x="115" y="147" width="6" height="6"/></g><path d="M42 158v16M118 158v16" stroke-width=".8" stroke-dasharray="1 2.5"/><g stroke-width="1"><circle cx="80" cy="268" r="9"/><rect x="76.5" y="264.5" width="7" height="7"/></g>`,
  knot:  `<path d="M32 128c22 6 28 24 48 22s26-16 48-22" stroke-width="1"/><path d="M80 254c-6 6 4 10 0 16s-10 6-4 10 10 0 4-6" stroke-width="1"/>`,
  stars: `<path d="M44 270 58 260 72 266 88 256 102 263 116 254" stroke-width=".8"/>${[[44, 270], [58, 260], [72, 266], [88, 256], [102, 263], [116, 254]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" class="fill"/>`).join("")}`
};
function talisman(d, i) {
  const t = TALI[d.id], R = rnd(17 + i * 31), W = 160, H = 320, id = "tf" + i;
  let ash = ""; for (let k = 0; k < 60; k++) { const x = 36 + R() * 88, y = 300 + Math.pow(R(), .6) * 12; ash += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(R() * .7 + .2).toFixed(2)}" opacity="${(R() * .5 + .2).toFixed(2)}"/>`; }
  // 紙纖維：細短直線
  let fib = ""; for (let k = 0; k < 90; k++) { const x = R() * W, y = R() * H, l = 4 + R() * 16; fib += `<path d="M${x.toFixed(1)} ${y.toFixed(1)}l${((R() - .5) * 2).toFixed(1)} ${l.toFixed(1)}"/>`; }
  const ch = (s, x, y0, size, gap, cls = "") => [...s].map((c, k) => `<text class="tf-ch ${cls}" x="${x}" y="${y0 + k * gap}" font-size="${size}" style="--k:${k}">${c}</text>`).join("");
  return `<svg class="tf-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${d.name}符：${t.main}">
  <defs>
    <filter id="${id}p" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9 .06" numOctaves="3" seed="${i + 3}" result="n"/><feColorMatrix in="n" values="0 0 0 0 .5  0 0 0 0 .36  0 0 0 0 .1  0 0 0 .16 0"/><feComposite in2="SourceGraphic" operator="in"/><feBlend in2="SourceGraphic" mode="multiply"/></filter>
    <filter id="${id}b" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="${i + 9}" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale=".9" result="d"/><feColorMatrix in="t" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -.9 1.55" result="m"/><feComposite in="d" in2="m" operator="in"/></filter>
    <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ecd690"/><stop offset=".5" stop-color="#e4c873"/><stop offset="1" stop-color="#d6b45c"/></linearGradient>
    <radialGradient id="${id}v" cx="50%" cy="45%" r="70%"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#6b4c12" stop-opacity=".22"/></radialGradient>
  </defs>
  <path d="${deckle(R, W, H)}" fill="url(#${id}g)" filter="url(#${id}p)"/>
  <g stroke="#b18a32" stroke-width=".35" opacity=".35">${fib}</g>
  <path d="${deckle(R, W, H)}" fill="url(#${id}v)"/>
  <path d="M0 ${H * .5}H${W}" stroke="#9c7a2c" stroke-width=".5" opacity=".25"/><path d="M0 ${H * .5 + 1}H${W}" stroke="#fff6d4" stroke-width=".6" opacity=".35"/>
  <rect x="9" y="9" width="${W - 18}" height="${H - 18}" fill="none" stroke="${RED}" stroke-width=".55" opacity=".5"/>
  <g filter="url(#${id}b)">
    <g class="tf-ink" fill="none" stroke="${RED}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path pathLength="1" style="--s:0" d="M46 26c10-9 23-9 34-2 11-7 24-7 34 2"/>
      <path pathLength="1" style="--s:1" d="M64 31v12c0 3-2 4-5 3"/><path pathLength="1" style="--s:2" d="M80 29v15c0 3-2 4-5 3"/><path pathLength="1" style="--s:3" d="M96 31v12c0 3-2 4-5 3"/>
      <circle pathLength="1" style="--s:6" cx="80" cy="150" r="19"/><circle pathLength="1" style="--s:6.4" cx="80" cy="150" r="15.5" stroke-width=".6"/>
      <path pathLength="1" style="--s:9" d="M80 170c-1 22 2 46-1 70" stroke-width=".8" opacity=".5"/>
      <g class="tf-motif" style="--s:8" stroke-width="1.3">${MOTIF[t.motif].replace(/class="fill"/g, `fill="${RED}" stroke="none"`)}</g>
    </g>
    <g class="tf-txt" fill="${RED}" font-family="Noto Serif TC, serif" font-weight="700" text-anchor="middle">
      ${ch("敕令", 80, 80, 24, 27, "big")}
      <text class="tf-ch g" x="80" y="158" font-size="21" style="--k:2">${t.g}</text>
      ${ch(t.main, 80, 192, 15, 17.5, "mid")}
    </g>
    <g class="tf-side" fill="${RED}" font-family="Noto Serif TC, serif" font-weight="500" font-size="7.5" text-anchor="middle" opacity=".85">
      ${ch("灰燼生花敬奉", 132, 186, 7.5, 9.5)}${ch(t.side, 28, 186, 7.5, 9.5)}
    </g>
    <g class="tf-ash" fill="none" stroke="${ASHINK}" stroke-width="1.4" stroke-linecap="round">
      <text class="tf-ch" x="80" y="296" font-size="15" fill="${ASHINK}" stroke="none" font-family="Noto Serif TC, serif" font-weight="700" text-anchor="middle" style="--k:6">罡</text>
      <path pathLength="1" style="--s:12" d="M68 302h24M72 307h16"/>
    </g>
  </g>
  <g fill="${ASHINK}" class="tf-dust">${ash}</g>
  <g class="tf-seal" transform="translate(112 108) rotate(-6) scale(.52)"><g class="tf-seal-in">
    <rect x="-21" y="-21" width="42" height="42" rx="2" fill="${RED}" opacity=".78" style="mix-blend-mode:multiply"/>
    <rect x="-17.5" y="-17.5" width="35" height="35" fill="none" stroke="#f3dc8c" stroke-width="1"/>
    <g fill="#f3dc8c" font-family="Noto Serif TC, serif" font-weight="900" font-size="13.5" text-anchor="middle"><text x="7.5" y="-2.5">灰</text><text x="7.5" y="13">燼</text><text x="-7.5" y="-2.5">生</text><text x="-7.5" y="13">花</text></g>
  </g></g>
  <g class="tf-seal2" transform="translate(126 290) rotate(6)"><circle r="8" fill="none" stroke="${RED}" stroke-width="1"/><text y="3" font-size="8" fill="${RED}" font-family="Noto Serif TC, serif" font-weight="700" text-anchor="middle">${d.name.slice(0, 1)}</text></g>
  </svg>`;
}
function back(d, i) {
  const t = TALI[d.id], R = rnd(91 + i * 7);
  let grains = ""; for (let k = 0; k < 140; k++) grains += `<i style="left:${(R() * 100).toFixed(1)}%;top:${(Math.pow(R(), .7) * 100).toFixed(1)}%;--s:${(R() * 2 + .6).toFixed(1)}px;--o:${(R() * .5 + .3).toFixed(2)}"></i>`;
  return `<div class="tb-pouch">
      <div class="tb-seam"></div>
      <div class="tb-ash">${grains}</div>
      <img src="assets/flower-${d.id}.png" alt="" class="tb-fl">
      <div class="tb-label">
        <small>香灰驅蟲粉・${d.name}</small>
        <b>${t.main}</b>
        <em>${t.vow}</em>
        <dl><dt>內容</dt><dd>細篩香灰（壓不成塊的細粉）</dd><dt>用法</dt><dd>撒在盆栽、花圃周圍一圈</dd><dt>之後</dt><dd>符紙可一起埋入土中</dd></dl>
        <p>${d.flower}・${d.mean}</p>
      </div>
    </div>`;
}
const row = $("#tlRow");
row.innerHTML = ORDER.map((d, i) => `<div class="tl" style="--c:${d.color};--i:${i}">
  <button aria-label="翻到${d.name}符包背面" aria-pressed="false"><div class="tl-in">
    <div class="tl-f">${talisman(d, i)}</div>
    <div class="tl-b">${back(d, i)}</div>
  </div></button>
  <p class="tl-cap"><b>${d.name}</b><span>${TALI[d.id].main}</span></p></div>`).join("");
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("write"); io.unobserve(e.target); } }), { threshold: .45 });
$$(".tl", row).forEach(t => {
  if (RM) t.classList.add("write", "done"); else io.observe(t);
  const b = $("button", t);
  b.addEventListener("click", () => { const on = t.classList.toggle("flip"); b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", `翻到${on ? "正面" : "背面"}`); });
  b.addEventListener("pointermove", e => { if (t.classList.contains("flip")) return; const r = b.getBoundingClientRect(); t.style.setProperty("--rx", ((e.clientY - r.top) / r.height - .5) * -8 + "deg"); t.style.setProperty("--ry", ((e.clientX - r.left) / r.width - .5) * 10 + "deg"); t.style.setProperty("--lx", ((e.clientX - r.left) / r.width * 100) + "%"); });
  b.addEventListener("pointerleave", () => { t.style.setProperty("--rx", "0deg"); t.style.setProperty("--ry", "0deg"); });
});
})();
