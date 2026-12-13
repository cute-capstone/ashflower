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
// 符膽周圍的圖紋
const MOTIF = {
  wave: `<path d="M38 352q10-8 20 0t20 0 20 0 20 0 20 0 6 0" /><path d="M44 364q9-7 18 0t18 0 18 0 18 0 18 0" opacity=".7"/><path d="M52 376q8-6 16 0t16 0 16 0 16 0" opacity=".45"/>`,
  coin: `<g><circle cx="44" cy="214" r="11"/><rect x="40" y="210" width="8" height="8"/></g><g><circle cx="116" cy="214" r="11"/><rect x="112" y="210" width="8" height="8"/></g><path d="M44 225v20M116 225v20" stroke-dasharray="1 3"/><g><circle cx="80" cy="364" r="13"/><rect x="75" y="359" width="10" height="10"/></g>`,
  knot: `<path d="M30 186c26 10 34 40 50 40s24-30 50-40M80 226c-12 18 12 34 0 52s12 34 0 52-10 26 0 40" /><path d="M71 360c-10 6-10 18 9 18s19-12 9-18-18-6-18 0z"/>`,
  stars: `<path d="M38 352 54 340 72 348 88 336 106 344 122 334" stroke-dasharray="none" opacity=".75"/>${[[38, 352], [54, 340], [72, 348], [88, 336], [106, 344], [122, 334]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" class="fill"/>`).join("")}`
};
function talisman(d, i) {
  const t = TALI[d.id], R = rnd(17 + i * 31), W = 160, H = 480, id = "tf" + i;
  // 灰點：細灰從符腳往下散
  let ash = ""; for (let k = 0; k < 70; k++) { const x = 30 + R() * 100, y = 430 + Math.pow(R(), .6) * 44; ash += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(R() * .9 + .25).toFixed(2)}" opacity="${(R() * .5 + .25).toFixed(2)}"/>`; }
  const ch = (s, x, y0, size, gap, cls = "") => [...s].map((c, k) => `<text class="tf-ch ${cls}" x="${x}" y="${y0 + k * gap}" font-size="${size}" style="--k:${k}">${c}</text>`).join("");
  return `<svg class="tf-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${d.name}符：${t.main}">
  <defs>
    <filter id="${id}p" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".55 .035" numOctaves="3" seed="${i + 3}" result="n"/><feColorMatrix in="n" values="0 0 0 0 .55  0 0 0 0 .4  0 0 0 0 .1  0 0 0 .28 0"/><feComposite in2="SourceGraphic" operator="in"/><feBlend in2="SourceGraphic" mode="multiply"/></filter>
    <filter id="${id}b"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" seed="${i + 9}"/><feDisplacementMap in="SourceGraphic" scale="2.2"/></filter>
    <radialGradient id="${id}g" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="#f1da86"/><stop offset=".7" stop-color="#e5c45e"/><stop offset="1" stop-color="#cfa440"/></radialGradient>
  </defs>
  <path d="${deckle(R, W, H)}" fill="url(#${id}g)" filter="url(#${id}p)"/>
  <path d="${deckle(R, W, H)}" fill="none" stroke="#a9852e" stroke-width=".5" opacity=".5"/>
  <rect x="10" y="10" width="${W - 20}" height="${H - 20}" fill="none" stroke="${RED}" stroke-width=".7" opacity=".45"/>
  <rect x="13.5" y="13.5" width="${W - 27}" height="${H - 27}" fill="none" stroke="${RED}" stroke-width=".35" opacity=".35"/>
  <g filter="url(#${id}b)">
    <g class="tf-ink" fill="none" stroke="${RED}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <!-- 符頭：雲頭＋三清三勾 -->
      <path pathLength="1" style="--s:0" d="M40 34c12-12 28-12 40-3 12-9 28-9 40 3"/>
      <path pathLength="1" style="--s:1" d="M62 40v18c0 4-3 6-7 4"/><path pathLength="1" style="--s:2" d="M80 38v22c0 4-3 6-7 4"/><path pathLength="1" style="--s:3" d="M98 40v18c0 4-3 6-7 4"/>
      <!-- 符膽外圈 -->
      <circle pathLength="1" style="--s:6" cx="80" cy="200" r="27"/><circle pathLength="1" style="--s:6.4" cx="80" cy="200" r="22" stroke-width="1"/>
      <!-- 中軸長筆：一筆貫下 -->
      <path pathLength="1" style="--s:9" d="M80 228c-2 30 3 60-1 92" stroke-width="1.4" opacity=".55"/>
      <g class="tf-motif" style="--s:8" stroke-width="1.6">${MOTIF[t.motif].replace(/class="fill"/g, `fill="${RED}" stroke="none"`)}</g>
    </g>
    <g class="tf-txt" fill="${RED}" font-family="Noto Serif TC, serif" font-weight="900" text-anchor="middle">
      ${ch("敕令", 80, 104, 30, 34, "big")}
      <text class="tf-ch g" x="80" y="211" font-size="30" style="--k:2">${t.g}</text>
      ${ch(t.main, 80, 256, 21, 23.5, "mid")}
    </g>
    <g class="tf-side" fill="${RED}" font-family="Noto Serif TC, serif" font-weight="600" font-size="9.5" text-anchor="middle" opacity=".85">
      ${ch("灰燼生花敬奉", 133, 240, 9.5, 12)}${ch(t.side, 27, 240, 9.5, 12)}
    </g>
    <!-- 符腳：以灰入墨 -->
    <g class="tf-ash" fill="none" stroke="${ASHINK}" stroke-width="2.6" stroke-linecap="round">
      <text class="tf-ch" x="80" y="404" font-size="22" fill="${ASHINK}" stroke="none" font-family="Noto Serif TC, serif" font-weight="900" text-anchor="middle" style="--k:6">罡</text>
      <path pathLength="1" style="--s:12" d="M80 414c0 7 11 7 11 0s-22-7-22 4 28 9 28-5M66 436h28M70 444h20"/>
      <path pathLength="1" style="--s:13" d="M80 450c-1 8 1 12 0 18" stroke-width="1.6"/>
    </g>
  </g>
  <g fill="${ASHINK}" class="tf-dust">${ash}</g>
  <!-- 寶印：蓋在敕令上 -->
  <g class="tf-seal" transform="translate(97 132) rotate(-5) scale(.82)"><g class="tf-seal-in">
    <rect x="-21" y="-21" width="42" height="42" rx="2" fill="${RED}" opacity=".8" style="mix-blend-mode:multiply"/>
    <rect x="-17.5" y="-17.5" width="35" height="35" fill="none" stroke="#f3dc8c" stroke-width="1"/>
    <g fill="#f3dc8c" font-family="Noto Serif TC, serif" font-weight="900" font-size="13.5" text-anchor="middle"><text x="7.5" y="-2.5">灰</text><text x="7.5" y="13">燼</text><text x="-7.5" y="-2.5">生</text><text x="-7.5" y="13">花</text></g>
  </g></g>
  <g class="tf-seal2" transform="translate(124 396) rotate(6)"><circle r="12" fill="none" stroke="${RED}" stroke-width="1.4"/><text y="4.5" font-size="11" fill="${RED}" font-family="Noto Serif TC, serif" font-weight="900" text-anchor="middle">${d.name.slice(0, 1)}</text></g>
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
