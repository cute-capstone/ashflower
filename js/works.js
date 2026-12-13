/* 陸・印刷作品：三折頁 3D 摺疊、書架＋翻書＋拉頁、三座廟、供桌、參拜路線、禁忌 */
(() => {
const { $, $$, RM, clamp, burst } = window.ASH;
const { P, ASH, TRI, POEM, TABOO, BOOKS } = window.PRINT;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const byId = id => BOOKS.find(b => b.id === id);

/* =====================================================================
   01 三折頁
   ===================================================================== */
const FACES = {
  "A-in": () => `<div class="tfz paper-ivory" style="position:absolute;inset:0">
    <h3 class="tf-k">灰<small>去了哪裡？</small><i>01</i></h3><div class="tf-rule"></div>
    <p class="tf-p"><b>香</b>火承載著人們的祈願與祝福，燃燒後留下的香灰，卻往往隨著祭祀結束而被清理。這些曾經承載心願的灰燼，是否還能擁有新的價值？</p>
    <div class="tf-data"><i class="stick"></i><i class="ember"></i>
      ${TRI.data.map((d, i) => `<div class="tf-dt" style="top:${6 + i * 24}%"><strong>${d.n}<span>${d.u}</span></strong><em>${d.t}</em></div>`).join("")}
    </div></div>`,
  "B-in": () => `<div class="tfz paper-ivory" style="position:absolute;inset:0">
    <h3 class="tf-k">灰<small>如何重塑？</small><i>02</i></h3><div class="tf-rule"></div>
    <div class="tf-steps">${TRI.steps.map((s, i) => `<div class="tf-step"><b>0${i + 1}</b><img src="${s.img}" alt=""><div><h4>${s.k}</h4><p>${s.t}</p></div></div>`).join("")}</div></div>`,
  "C-in": () => `<div class="tfz paper-ivory" style="position:absolute;inset:0">
    <h3 class="tf-k">灰<small>變成什麼？</small><i>03</i></h3><div class="tf-rule"></div>
    <p class="tf-p">本身具備微小的多孔隙結構與天然礦物質，原理類似活性碳與矽藻土，能物理性吸附空氣中的異味分子與多餘濕氣。無需插電、零耗能，只要拆封靜置。</p>
    <img class="tf-cube" src="${P("tri-cube")}" alt="淨化塊">
    <div class="tf-icons">${TRI.uses.map(u => `<span>${u}</span>`).join("")}</div>
    <div class="tf-notes">${TRI.notes.map(n => `<div><b>${n[0]}</b><span>${n[1]}</span></div>`).join("")}</div></div>`,
  "A-out": () => `<div class="tf-cover" style="position:absolute;inset:0"><i class="fl"></i>
    <img class="stick" src="${P("tri-stick")}" alt="">
    <i class="hole" title="模切香孔"></i>
    <span class="cap">一炷香的時間・香灰的一生</span>
    <img class="lg" src="assets/logo-light.png" alt="灰燼生花">
    <span class="en">Ashes into Bloom</span></div>`,
  "B-out": () => `<div class="tfz paper-black" style="position:absolute;inset:0">
    <h3 class="tf-k" style="font-size:1.2em">四神四花<i>Four Deities</i></h3>
    <div class="tf-gods">${TRI.gods.map(g => `<div class="tf-god" style="--c:${g.c}"><b>${g.n}</b><i></i><span>${g.w.join("・")}</span></div>`).join("")}</div>
    <div class="tf-colo"><span>灰燼生花 Ashes into Bloom<br>祭祀廢棄香灰與環境永續議題設計研究<br>視覺傳達設計系 第二十一屆畢業專題</span><span>2026</span></div></div>`,
  "C-out": () => `<div class="paper-black" style="position:absolute;inset:0"><h3>香灰六階・ASH SCALE</h3><div class="tf-spec">
    <div class="rows">${ASH.slice().reverse().map(a => `<div class="r"><div class="tex" style="background-image:url(${a.img})">${a.k}</div><p>${a.t}</p></div>`).join("")}</div>
    <div class="edge">${ASH.slice().reverse().map(a => `<i style="background:${a.hex};color:${["白", "霧"].includes(a.k) ? "#211d19" : "#e9e4da"}">${a.k}</i>`).join("")}</div></div></div>`
};
const HOTS = {
  "A-out": [[58, 16, "模切香孔", "直徑 3 mm 的圓孔，下一層內摺印橘紅。闔上時光從孔裡透出來，像香頭還在燒。"], [34, 86, "燙霧銀標準字", "黑卡上燙霧銀，香灰色在燈下才會亮起來。"]],
  "C-out": [[93, 50, "色票邊", "封面比內頁窄 13 mm，闔上時剛好露出這一條「墨→白」香灰六階。"]],
  "A-in": [[18, 40, "以香為數據軸", "一根香從上燒到下，四個數字依序掛在香身上——讀數據就像看香燒完。"]],
  "B-in": [[50, 92, "含灰紙漿", "建議內頁使用混入少量過篩香灰的手工紙，紙面帶細小灰點；也讓這張摺頁本身就是一件循環設計。"]]
};
const tf = $("#tf"), tfA = $("#tfA"), tfC = $("#tfC"), range = $("#tfRange"), scene = $("#tfScene"), stage = $("#tfStage");
$$(".tff", tf).forEach(f => { f.innerHTML = FACES[f.dataset.face]() + `<i class="shade"></i>`; });
// 熱點
const tip = document.createElement("div"); tip.className = "hs-tip"; stage.append(tip);
function addHots(face, el) {
  (HOTS[face] || []).forEach(([x, y, k, t]) => {
    const b = document.createElement("button"); b.className = "hs"; b.style.left = x + "%"; b.style.top = y + "%"; b.textContent = "+";
    b.setAttribute("aria-label", k);
    const show = () => { const r = b.getBoundingClientRect(), s = stage.getBoundingClientRect(); tip.innerHTML = `<b>${k}</b>${t}`;
      tip.style.left = clamp(r.left - s.left + 24, 0, s.width - 250) + "px"; tip.style.top = (r.top - s.top + 10) + "px"; tip.classList.add("on"); };
    b.addEventListener("mouseenter", show); b.addEventListener("focus", show); b.addEventListener("click", show);
    b.addEventListener("mouseleave", () => tip.classList.remove("on")); b.addEventListener("blur", () => tip.classList.remove("on"));
    el.append(b);
  });
}
$$(".tff", tf).forEach(f => addHots(f.dataset.face, f));
let tfT = 0;
function setFold(v) {
  tfT = v; const t = v / 100, tC = clamp(t * 2, 0, 1), tA = clamp(t * 2 - 1, 0, 1);
  tfC.style.transform = `translateZ(${tC > 0 ? 1 : 0}px) rotateY(${-180 * tC}deg)`;
  tfA.style.transform = `translateZ(${tA > 0 ? 2 : 0}px) rotateY(${180 * tA}deg)`;
  $(".tf-in .shade", tfC).style.opacity = Math.sin(tC * Math.PI) * .35;
  $(".tf-in .shade", tfA).style.opacity = Math.sin(tA * Math.PI) * .35;
  $(".tf-in .shade", $("#tfB")).style.opacity = tC * .15;
  // 闔上時讓整體置中
  const mm = +getComputedStyle(tf).getPropertyValue("--mm") || 2.4;
  const shift = (1 - tA) * ((86 - 96) / 2) * mm * (1 - tC) + 0;
  tf.style.translate = `${-shift}px 0`;
  range.value = v;
}
function sizeTri() {
  const w = stage.clientWidth;
  const mm = Math.max(1.05, Math.min((w * .94) / 281, (innerHeight * .64) / 210, 3.1));
  tf.style.setProperty("--mm", mm.toFixed(3)); scene.style.setProperty("--mm", mm.toFixed(3));
  const fm = Math.min((w * .98) / 281, 4.2);
  $("#tfFlat2").style.setProperty("--fm", fm.toFixed(3));
}
sizeTri(); addEventListener("resize", sizeTri);
range.addEventListener("input", () => setFold(+range.value));
let anim = 0;
function animateTo(target) {
  cancelAnimationFrame(anim); if (RM) return setFold(target);
  const from = tfT, t0 = performance.now(), dur = 1300;
  const step = now => { const k = clamp((now - t0) / dur, 0, 1), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    setFold(from + (target - from) * e); if (k < 1) anim = requestAnimationFrame(step); };
  anim = requestAnimationFrame(step);
}
$$("[data-tf]").forEach(b => b.addEventListener("click", () => animateTo(+b.dataset.tf)));
$("#tfFlip").addEventListener("click", e => { const on = tf.classList.toggle("flip"); e.currentTarget.setAttribute("aria-pressed", on); e.currentTarget.textContent = on ? "翻回正面" : "翻到背面"; });
// 印刷展開圖
const flatW = { A: 86, B: 99, C: 96 };
function flatRow(el, faces) { el.innerHTML = faces.map(f => `<div style="width:calc(var(--fm) * ${flatW[f[0]]}px)">${FACES[f]()}</div>`).join(""); }
flatRow($("#tfRowOut"), ["C-out", "B-out", "A-out"]); flatRow($("#tfRowIn"), ["A-in", "B-in", "C-in"]);
$("#tfFlat").addEventListener("click", e => { const box = $("#tfFlat2"), on = box.hidden; box.hidden = !on; e.currentTarget.setAttribute("aria-pressed", on); });
setFold(100);
// 進場時自動攤開一次
let tfOnce = false;
new IntersectionObserver((es, o) => { es.forEach(en => { if (en.isIntersecting && !tfOnce) { tfOnce = true; setTimeout(() => animateTo(0), 500); o.disconnect(); } }); }, { threshold: .45 }).observe(scene);
$("#triSpec").innerHTML = `
  <div><small>尺寸</small><p>${TRI.size}</p></div>
  <div><small>紙材與加工</small><p>${TRI.stock}</p></div>
  <div><small>摺法</small><p>捲摺：先摺入「灰變成什麼」，再蓋上封面。打開的順序就是閱讀的順序：灰的顏色 → 灰去了哪裡 → 如何重塑 → 變成什麼。</p></div>
  <div><small>這一版改了什麼</small><p>原稿三欄等寬、文字散落。改成封面窄、內摺略窄的「階梯寬」，以一根香做數據軸，步驟加上編號與對齊線。</p></div>
  <div class="cmp"><img src="${P("orig-tri-1")}" alt="原稿外側"><p><small>原稿（12/09 版）</small>保留了組員的插畫、香灰六階、四神字陣與注意事項，重新整理閱讀順序、字級層次與留白。</p></div>`;

/* =====================================================================
   02 書架＋閱讀器
   ===================================================================== */
const shRow = $("#shRow"); let K = 1.08;
const STITCH = { mazu: "st-thread", wenchang: "st-acc", yuelao: "st-red" };
const SWATCH = { mazu: ["#1a1918", "rgba(236,232,225,.35)", "#5fb3c2"], wenchang: ["#121110", "#ebe6dc", "#a8382a"], yuelao: ["#1a1918", "rgba(236,232,225,.5)", "#b3332a"] };
function buildShelf() { K = Math.min(1.08, (shRow.clientWidth - 40) / (148 + 128 + 170 + 40)); const cur = ($(".sh-book.on") || {}).dataset; shRow.innerHTML = BOOKS.map(b => `<button class="sh-book${cur && cur.b === b.id ? " on" : ""}" data-b="${b.id}" style="--c:${b.color}">
  <div class="sh-obj"><div class="sh-side"></div><div class="sh-cv ${STITCH[b.id]}" style="width:${b.mm[0] * K}px;height:${b.mm[1] * K}px;background-image:url(${b.cover});font-size:${Math.min(b.mm[0], b.mm[1]) * K / 9.5}px"><i class="spine"></i><b>${b.glyph}</b><small>${b.sub}</small></div></div>
  <div class="sh-meta"><strong>${b.god}《${b.glyph}》</strong><span>${b.mm[0]} × ${b.mm[1]} mm・${b.label}</span><span>${b.fold}</span>
  <i aria-hidden="true">${SWATCH[b.id].map(c => `<em style="background:${c}"></em>`).join("")}</i></div></button>`).join(""); }
buildShelf(); addEventListener("resize", buildShelf);

// ---- 頁面樣板 ----
const run = (b, side) => `<div class="run">${side === "L" ? `<span>${b.glyph}・${b.god}</span><span></span>` : `<span></span><span>${b.temple}</span>`}</div>`;
const folio = n => `<span class="folio">${String(n).padStart(2, "0")}</span>`;
const vtext = (s, extra = "") => `<p class="vt" style="${extra}">${s}</p>`;
function routePg(b) {
  const n = b.route.length;
  return `<div class="route-pg"><i class="stk"></i><span style="position:absolute;right:6%;top:0;font-family:var(--serif);font-weight:900;font-size:.9em;letter-spacing:.3em">入口</span><span style="position:absolute;left:6%;bottom:0;font-family:var(--serif);font-weight:900;font-size:.9em;letter-spacing:.3em">出口</span>
  ${b.route.map((r, i) => { const t = (i + .7) / (n + .4), y = 6 + t * 84, x = 50 + (0.5 - t) * 38, left = i % 2 === 0;
    return `<div class="stop" style="top:${y}%;${left ? `right:${100 - x + 4}%;text-align:right` : `left:${x + 4}%`}"><b data-n="${i + 1}">${r.k}</b><span style="${left ? "padding-left:0" : ""}">${r.t}</span></div>`; }).join("")}</div>`;
}
function routeSvg(seed, part) {
  // 媽祖拉頁：每次拉開，路線都不一樣（隨機起伏）
  let s = seed; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const pts = []; for (let i = 0; i <= 16; i++) pts.push([i / 16 * 200, 50 + (rnd() - .5) * 70 + Math.sin(i * .9) * 12]);
  const seg = part === 0 ? pts.filter(p => p[0] <= 100.1) : pts.filter(p => p[0] >= 99.9).map(p => [p[0] - 100, p[1]]);
  const d = seg.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  const marks = part === 0 ? [["擲筊定日期", 2], ["走進田野", 5], ["渡溪", 7]] : [["停駕", 2], ["過夜", 4], ["抵達北港", 8]];
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;left:0;right:0;top:30%;width:100%;height:40%;overflow:visible">
    <path d="${d}" fill="none" stroke="#5fb3c2" stroke-width=".7" stroke-dasharray="2 1.6" vector-effect="non-scaling-stroke" style="stroke-width:2px"/>
    ${marks.map(([k, i]) => { const p = seg[Math.min(i, seg.length - 1)]; return `<circle cx="${p[0]}" cy="${p[1]}" r="1.1" fill="#e9e4da"/>`; }).join("")}</svg>
    ${marks.map(([k, i]) => { const p = seg[Math.min(i, seg.length - 1)]; return `<span style="position:absolute;left:${p[0]}%;top:${30 + p[1] * .4 + 4}%;transform:translateX(-50%);font-size:.66em;letter-spacing:.2em;white-space:nowrap;opacity:.85">${k}</span>`; }).join("")}`;
}
let mazuSeed = 7;
function featureSpread(b, n) {
  if (b.id === "mazu") return {
    fold: "h", foldLabel: ["拉開進香路線", "收起拉頁"], foldNote: "每次拉開，路線都不一樣：路由媽祖決定。",
    L: `${run(b, "L")}<div class="pz"><p class="h-sm">${b.featT}</p>${b.feat.map(p => `<p class="para">${p}</p>`).join("")}<div class="tip"><small>小知識</small><p>${b.tidbit}</p></div></div>${folio(n)}`,
    R: `<div class="pz" style="padding-top:12%"><p style="margin:0;font-size:.66em;letter-spacing:.4em;opacity:.6">苗栗通霄　白沙屯　出發</p><p class="vt" style="position:absolute;right:11%;top:12%;margin:0;font-weight:900;font-size:1.6em;letter-spacing:.3em">路由媽祖決定</p><img src="${b.map}" alt="" style="position:absolute;left:8%;bottom:9%;width:58%;opacity:.9"></div><div class="rtA"></div>${folio(n + 1)}`,
    flap: { front: `<div class="pz"><p style="margin:0;text-align:right;font-size:.66em;letter-spacing:.4em;opacity:.6">雲林北港　朝天宮　抵達</p><img src="${P("mz-sedan")}" alt="" style="position:absolute;right:8%;bottom:7%;width:44%;opacity:.95"></div><div class="rtB"></div>${folio(n + 2)}`,
      back: `<div class="bg" style="background:#121110"></div><img src="${b.feature}" alt="媽祖神轎" style="position:absolute;left:10%;top:16%;width:80%"><p style="position:absolute;left:0;right:0;bottom:9%;text-align:center;margin:0;font-size:.72em;letter-spacing:.4em;opacity:.75">「粉紅超跑」　→ 往右拉開</p>` }
  };
  if (b.id === "wenchang") return {
    fold: "v", foldLabel: ["往上拉開文昌塔", "收起拉頁"], foldNote: "塔被摺在書頁裡，往上拉，塔就長高一截：步步高升。",
    L: `${run(b, "L")}<div class="pz"><p class="h-sm">${b.featT}</p>${b.feat.map(p => `<p class="para">${p}</p>`).join("")}<div class="tip"><small>小知識</small><p>${b.tidbit}</p></div></div>${folio(n)}`,
    R: `<div class="bg" style="background:url(${b.pagoda}) 50% 100%/auto 162% no-repeat"></div><p class="vt" style="position:absolute;left:10%;bottom:8%;margin:0;font-size:.8em;letter-spacing:.5em;opacity:.8">一層一層，向上</p>${folio(n + 1)}`,
    flap: { front: `<div class="bg" style="background:url(${b.pagoda}) 50% 0/auto 261% no-repeat"></div><p style="position:absolute;right:10%;top:12%;margin:0;font-family:var(--serif);font-weight:900;font-size:1.5em;letter-spacing:.3em;writing-mode:vertical-rl">步步高升</p>`,
      back: `<div class="bg" style="background:#121110"></div><img src="${b.feature}" alt="硃砂筆" style="position:absolute;left:18%;top:6%;height:78%"><p style="position:absolute;left:0;right:0;bottom:8%;text-align:center;margin:0;font-size:.7em;letter-spacing:.4em;opacity:.75">↑ 往上拉</p>` }
  };
  return {
    fold: "door", foldLabel: ["打開雙門", "闔上雙門"], foldNote: "門上各有一隻手，紅線從左扇牽到右扇；打開門，兩個人才在中間相遇。",
    L: `<div class="wide" style="background-image:url(${b.couple});background-size:auto 100%;background-repeat:no-repeat;background-position:center;background-color:#141312"></div>${run(b, "L")}<div class="pz"><p class="h-sm" style="color:#e9e4da">${b.featT}</p><p class="para" style="max-width:88%">${b.feat[0]}</p></div>${folio(n)}`,
    R: `<div class="wide" style="background-image:url(${b.couple});background-size:auto 100%;background-repeat:no-repeat;background-position:center;background-color:#141312"></div><div class="pz" style="justify-content:flex-end;align-items:flex-end"><p class="para" style="max-width:72%;text-align:right">${b.feat[1]}</p></div>${folio(n + 1)}`,
    doors: { img: b.feature }
  };
}
function spreads(b) {
  const S = [], c = b.color, white = b.id === "wenchang" ? " paper-white" : "";
  const pg = (html, cls = "") => ({ html, cls });
  S.push({ L: null, R: pg(`<div class="bg" style="background-image:url(${b.cover})"></div><i class="cv-acc"></i><b class="cv-glyph">${b.glyph}</b><span class="cv-sub">${b.sub}</span><p class="cv-motto">${b.motto}</p><img class="cv-logo" src="assets/logo-light.png" alt="">`), label: "封面" });
  S.push({ L: pg(`<div class="bg" style="background-image:url(${b.cover});transform:scaleX(-1);opacity:.35"></div><p style="position:absolute;left:11%;bottom:9%;margin:0;font-family:var(--latin);font-style:italic;font-size:.8em;letter-spacing:.14em;opacity:.6">Ashes into Bloom — ${b.god}</p>`),
    R: pg(`<div class="pz" style="align-items:center;justify-content:center">${vtext(b.open, "margin:0;font-size:.95em;height:62%")}</div>${folio(3)}`), label: "扉頁" });
  S.push({ L: pg(`<div class="wide" style="background-image:url(${P("smoke-pile")});background-size:cover;background-position:30% 50%"></div>`),
    R: pg(`<div class="wide" style="background-image:url(${P("smoke-pile")});background-size:cover;background-position:30% 50%"></div><div class="pz" style="align-items:flex-end">${vtext(POEM.join("<br>"), "margin:0;font-size:.82em;line-height:2.3;height:72%")}</div>`), label: "序詩" });
  S.push({ L: pg(`${run(b, "L")}<div class="pz"><p class="big-year">${b.year}<sup>年</sup></p><p class="tname" style="position:absolute;right:11%;top:12%;margin:0">${b.temple}<br><small>${b.place}</small></p><p class="para" style="margin-top:auto;max-width:70%">${b.story[0]}</p></div>${folio(6)}`),
    R: pg(`${run(b, "R")}<div class="pz"><img src="${b.templeImg}" alt="${b.temple}" style="width:100%;filter:brightness(2.2);margin:4% 0 9%">${b.story.slice(1).map(p => `<p class="para">${p}</p>`).join("")}</div>${b.id === "mazu" ? `<button class="vellum" aria-label="翻開描圖紙"><i class="smk"></i><p>描圖紙夾頁・點一下翻開</p></button>` : ""}${folio(7)}`, white), label: "廟誌" });
  const f = featureSpread(b, 8);
  S.push({ L: pg(f.L), R: pg(f.R), fold: f, label: "拉頁" });
  S.push({ L: pg(`${run(b, "L")}<div class="pz"><div class="tip" style="margin-top:auto"><small>小知識</small><p>${b.tidbit2}</p></div></div>${folio(10)}`),
    R: pg(`<div class="bg" style="background-image:url(${b.name});background-color:#000"></div>`), label: b.god });
  S.push({ L: pg(`<div class="wide" style="background-image:url(${b.legend});background-color:#0d0c0b"></div>${folio(12)}`),
    R: pg(`<div class="wide" style="background-image:url(${b.legend});background-color:#0d0c0b"></div><div class="pz" style="left:52%;background:linear-gradient(90deg,transparent,rgba(13,12,11,.92) 22%);padding-left:12%">${b.legendT.map((t, i) => `<p class="h-sm" style="font-size:1.05em">${t}</p><p class="para" style="font-size:.74em">${b.legendP[i] || ""}</p>`).join("")}</div>${folio(13)}`), label: "傳說" });
  S.push({ L: pg(`${run(b, "L")}<div class="pz"><div class="ob-grid">${b.objects.map((o, i) => `<div class="ob"><b>0${i + 1}</b><img src="${o.img}" alt="${o.k}" style="${white ? "filter:invert(1)" : ""}"></div>`).join("")}</div></div>${folio(14)}`, white),
    R: pg(`${run(b, "R")}<div class="pz"><p class="h-sm">行器<span style="font-weight:300;font-size:.6em;letter-spacing:.3em;margin-left:.8em;opacity:.6">信仰裡的四件物</span></p><div class="ob-list">${b.objects.map((o, i) => `<div><b>0${i + 1}</b><h5>${o.k}<span>${o.s}</span></h5><p>${o.t}</p><em>${o.sym}</em></div>`).join("")}</div></div>${folio(15)}`, white), label: "行器" });
  S.push({ L: pg(`${run(b, "L")}<div class="pz"><img class="ttl-img" src="${P("t-offer")}" alt="供品指南"><p style="margin:0 0 .6em;font-size:.62em;letter-spacing:.3em;opacity:.6">宜・OFFERINGS</p><div class="yes-grid">${b.yes.map(y => `<figure><img src="${y.img}" alt=""><figcaption>${y.k}<span>${y.m}</span></figcaption></figure>`).join("")}</div></div>${folio(16)}`),
    R: pg(`${run(b, "R")}<div class="pz"><p class="h-sm" style="font-size:2.6em;margin:0;line-height:1">不宜</p><p style="margin:.3em 0 .6em;font-size:.62em;letter-spacing:.3em;opacity:.6">非所有供品，皆適合陳列</p><div class="no-grid">${b.no.map(y => `<figure><div class="im"><img src="${y.img}" alt=""></div><figcaption>${y.k}<span>${y.m}</span></figcaption></figure>`).join("")}</div></div>${folio(17)}`), label: "供品" });
  S.push({ L: pg(`${run(b, "L")}<div class="pz"><img class="ttl-img" src="${P("t-guide")}" alt="參拜攻略">${routePg(b)}</div>${folio(18)}`, white),
    R: pg(`${run(b, "R")}<div class="pz"><img class="ttl-img" src="${P("t-taboo")}" alt="禁忌" style="height:4.6em"><div class="taboo-ico">${[P("x-mega"), P("x-tank"), P("x-camera")].map(s => `<img src="${s}" alt="" style="${white ? "filter:invert(1)" : ""}">`).join("")}</div><div class="taboo-pg">${TABOO.slice(0, 6).map(t => `<div><b>${t.k}</b><span>${t.t}</span></div>`).join("")}</div></div>${folio(19)}`, white), label: "攻略" });
  S.push({ L: pg(`<div class="pz" style="align-items:center;justify-content:center">${vtext("香灰未盡，生命延續", "margin:0;font-size:1.2em;letter-spacing:.8em")}</div>`),
    R: pg(`<div class="pz" style="align-items:center;justify-content:center"><img src="${P("logo-ash")}" alt="灰燼生花" style="width:36%"></div>`), label: "結語" });
  S.push({ L: pg(`<div class="bg" style="background-image:url(${b.cover});opacity:.55"></div><div class="colo"><h5>讓信仰，延續另一種生命</h5><p>從禮俗出發，探索香灰再生的可能。透過循環設計，讓原本被丟棄的香灰重新轉化為生活中的物件，延續文化，也讓資源再次回到自然。</p><div class="bar"><span>灰燼生花｜循環設計・台灣信仰文化<br>視覺傳達設計系 第二十一屆</span><i></i></div></div>`), R: null, label: "封底" });
  return S;
}

const bk = $("#bk"), wrap = $("#bkWrap");
let book = BOOKS[0], SP = [], cur = 0, busy = false, dims = {};
function pageEl(p, side, extra = "") {
  if (!p) return `<div class="pg empty ${side}"></div>`;
  return `<div class="pg ${side}${p.cls || ""}${extra}" style="--c:${book.color}">${p.html}${book.id === "yuelao" && side === "L" ? "" : ""}</div>`;
}
function thread(i) {
  if (book.id !== "yuelao" || i === 0 || i === SP.length - 1) return "";
  const y1 = 18 + ((i * 37) % 64), y2 = 18 + ((i * 53 + 20) % 64);
  return `<svg style="position:absolute;inset:0;width:100%;height:100%;z-index:7;pointer-events:none;overflow:visible" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true"><path d="M-2 ${y1} C 60 ${y1 + 12}, 140 ${y2 - 12}, 202 ${y2}" fill="none" stroke="#b3332a" stroke-width="1.6" vector-effect="non-scaling-stroke" opacity=".85"/></svg>`;
}
function spreadHTML(i) {
  const s = SP[i];
  let h = `<div class="bk-sp">${pageEl(s.L, "L")}${pageEl(s.R, "R")}</div>${thread(i)}`;
  if (s.fold) {
    const f = s.fold;
    if (f.fold === "h") h += `<div class="flap flap-h" style="left:calc(var(--pw) * 2)"><div class="f pg R">${f.flap.front}</div><div class="f bk2 pg">${f.flap.back}</div></div>`;
    if (f.fold === "v") h += `<div class="flap flap-v" style="left:var(--pw);top:auto;bottom:100%;transform-origin:50% 100%"><div class="f pg">${f.flap.front}</div><div class="f bk2 pg">${f.flap.back}</div></div>`;
    if (f.fold === "door") h += ["dl", "dr"].map(d => `<div class="flap door ${d}"><div class="f fr pg" style="background-image:url(${f.doors.img});background-color:#141312"><i class="knob"></i><p style="position:absolute;${d === "dl" ? "left:10%" : "right:10%"};top:9%;margin:0;font-family:var(--serif);font-weight:900;font-size:1.5em;writing-mode:vertical-rl;letter-spacing:.3em">${d === "dl" ? "一線" : "牽起"}</p></div><div class="f bk2 pg"><div class="pz" style="justify-content:center"><p class="vt" style="margin:0 auto;font-size:1em;letter-spacing:.5em;height:60%">${d === "dl" ? "一球拋出，緣分相繫" : "一線牽起，良緣相遇"}</p></div></div></div>`).join("");
  }
  return h;
}
function layout() {
  const sw = Math.min(wrap.clientWidth, 1200), mh = Math.min(innerHeight * .74, 760);
  let ph = Math.min(mh, (sw * .96 / 2) * book.mm[1] / book.mm[0]);
  const pw = ph * book.mm[0] / book.mm[1];
  dims = { pw, ph };
  const fs = Math.min(ph / 44, pw / 29);
  bk.style.cssText = `--pw:${pw}px;--ph:${ph}px;--fs:${fs}px;width:${pw * 2}px;height:${ph}px`;
  wrap.style.height = (ph + 60) + "px";
  bk.classList.toggle("narrow", book.mm[0] / book.mm[1] < .6);
  applyUnfold(false);
}
function render() {
  bk.innerHTML = spreadHTML(cur);
  bk.classList.remove("unf");
  const s = SP[cur];
  $("#rdCount").textContent = `${String(cur + 1).padStart(2, "0")} / ${String(SP.length).padStart(2, "0")}　${s.label}`;
  $("#rdPrev").disabled = cur === 0; $("#rdNext").disabled = cur === SP.length - 1;
  $$("#rdThumbs button").forEach((b, i) => b.toggleAttribute("aria-current", i === cur));
  const fb = $("#foldBtn");
  if (s.fold) { fb.hidden = false; fb.textContent = s.fold.foldLabel[0]; } else fb.hidden = true;
  const v = $(".vellum", bk); if (v) v.addEventListener("click", () => v.classList.add("lift"));
  if (s.fold && s.fold.fold === "h") fillRoute();
  // 封面／封底只有單頁：置中
  const off = s.L === null ? -dims.pw / 2 : s.R === null ? dims.pw / 2 : 0;
  bk.style.transform = `translateX(${off}px)`;
}
function fillRoute() { const a = $(".rtA", bk), b = $(".rtB", bk); if (a) a.innerHTML = routeSvg(mazuSeed, 0); if (b) b.innerHTML = routeSvg(mazuSeed, 1); }
function applyUnfold(on) {
  const s = SP[cur]; if (!s) return;
  const { pw, ph } = dims;
  let tf = "";
  if (on && s.fold) {
    const avail = wrap.clientWidth * .96;
    if (s.fold.fold === "h") { const sc = Math.min(1, avail / (pw * 3)); tf = `translateX(${-pw / 2 * sc}px) scale(${sc})`; }
    if (s.fold.fold === "v") { const sc = Math.min(1, (ph + 40) / (ph * 1.62)); tf = `translateY(${ph * .31 * sc}px) scale(${sc})`; wrap.style.height = (ph * 1.62 * sc + 80) + "px"; }
    if (s.fold.fold === "door") { const sc = Math.min(1, avail / (pw * 4)); tf = `scale(${sc})`; }
  } else { wrap.style.height = (ph + 60) + "px"; }
  bk.style.transform = tf;
}
$("#foldBtn").addEventListener("click", () => {
  const s = SP[cur]; if (!s.fold) return;
  const on = !bk.classList.contains("unf");
  if (on && s.fold.fold === "h") { mazuSeed = Math.floor(Math.random() * 9999) + 1; fillRoute(); }
  bk.classList.toggle("unf", on); applyUnfold(on);
  $("#foldBtn").textContent = s.fold.foldLabel[on ? 1 : 0];
  if (on) setTimeout(() => burst($("#foldBtn"), 10, { size: 8, alpha: .25 }), 600);
});
function go(n) {
  if (busy || n < 0 || n >= SP.length || n === cur) return;
  if (RM || Math.abs(n - cur) > 1) { cur = n; render(); return; }
  busy = true; const fwd = n > cur, a = SP[cur], b = SP[n];
  bk.classList.remove("unf"); applyUnfold(false);
  const baseL = fwd ? a.L : b.L, baseR = fwd ? b.R : a.R;
  bk.innerHTML = `<div class="bk-sp">${pageEl(baseL, "L")}${pageEl(baseR, "R")}</div>`;
  const leaf = document.createElement("div"); leaf.className = "leaf";
  leaf.style.left = fwd ? "var(--pw)" : "0"; leaf.style.transformOrigin = fwd ? "0 50%" : "100% 50%";
  leaf.innerHTML = fwd ? `${pageEl(a.R, "R")}${pageEl(b.L, "L", " back")}` : `${pageEl(a.L, "L")}${pageEl(b.R, "R", " back")}`;
  $$(".pg", leaf)[0].classList.add("front"); bk.append(leaf);
  const offA = a.L === null ? -dims.pw / 2 : a.R === null ? dims.pw / 2 : 0, offB = b.L === null ? -dims.pw / 2 : b.R === null ? dims.pw / 2 : 0;
  bk.style.transform = `translateX(${offA}px)`;
  requestAnimationFrame(() => requestAnimationFrame(() => { leaf.style.transform = `rotateY(${fwd ? -180 : 180}deg)`; bk.style.transform = `translateX(${offB}px)`; }));
  setTimeout(() => { cur = n; busy = false; render(); }, 880);
}
$("#rdPrev").addEventListener("click", () => go(cur - 1));
$("#rdNext").addEventListener("click", () => go(cur + 1));
bk.addEventListener("click", e => { if (e.target.closest("button,.flap,.vellum")) return; const r = bk.getBoundingClientRect(); go(e.clientX > r.left + r.width / 2 ? cur + 1 : cur - 1); });
addEventListener("keydown", e => { const r = $("#reader").getBoundingClientRect(); if (r.top > innerHeight * .6 || r.bottom < innerHeight * .3) return; if (e.key === "ArrowRight") go(cur + 1); if (e.key === "ArrowLeft") go(cur - 1); });
let sx = null; bk.addEventListener("touchstart", e => sx = e.touches[0].clientX, { passive: true });
bk.addEventListener("touchend", e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) go(dx < 0 ? cur + 1 : cur - 1); sx = null; });

function openBook(id, scroll) {
  book = byId(id) || BOOKS[0]; SP = spreads(book); cur = 0;
  $$(".sh-book").forEach(b => b.classList.toggle("on", b.dataset.b === book.id));
  $("#rdTitle").innerHTML = `<h3><b>${book.glyph}</b>${book.god}書冊</h3><p>${book.mm[0]} × ${book.mm[1]} mm・${book.label}・${SP.length} 個跨頁</p>`;
  $("#rdTabs").innerHTML = BOOKS.map(b => `<button class="pill${b.id === book.id ? " on" : ""}" role="tab" aria-selected="${b.id === book.id}" data-b="${b.id}">${b.glyph}・${b.god}</button>`).join("");
  $("#rdThumbs").innerHTML = SP.map((s, i) => `<button aria-label="第 ${i + 1} 跨頁：${s.label}" class="${s.fold ? "fold" : ""}" data-i="${i}"></button>`).join("");
  $("#rdNotes").innerHTML = `<div><small>尺寸與書形</small><p>${book.mm[0]} × ${book.mm[1]} mm・${book.label}</p></div><div><small>紙材</small><p>${book.stock}</p></div><div><small>裝訂</small><p>${book.bind}</p></div><div><small>拉頁：${book.fold}</small><p>${book.foldT}</p></div>
    <div style="grid-column:1/-1"><small>細節加工</small><ul>${book.craft.map(c => `<li>${c}</li>`).join("")}</ul></div>`;
  $("#reader").style.setProperty("--c", book.color);
  layout(); render();
  if (scroll) $("#reader").scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "start" });
}
$("#rdThumbs").addEventListener("click", e => { const b = e.target.closest("button"); if (b) go(+b.dataset.i); });
$("#rdTabs").addEventListener("click", e => { const b = e.target.closest("button"); if (b) openBook(b.dataset.b); });
shRow.addEventListener("click", e => { const b = e.target.closest(".sh-book"); if (b) openBook(b.dataset.b, true); });
addEventListener("resize", () => { layout(); render(); });

/* =====================================================================
   03 三座廟
   ===================================================================== */
const TL = BOOKS.slice().sort((a, b) => a.year - b.year);
$("#tl").innerHTML = TL.map(b => `<button class="tl-c" data-b="${b.id}" style="--c:${b.color}"><div class="y">${b.year}</div><h3>${b.temple}</h3><p>${b.place}・${b.god}</p><figure><img src="${b.templeImg}" alt="${b.temple} 線稿" loading="lazy"></figure></button>`).join("");
function showTemple(id) {
  const b = byId(id);
  $$(".tl-c").forEach(c => c.classList.toggle("on", c.dataset.b === id));
  $("#tlDetail").style.setProperty("--c", b.color);
  $("#tlDetail").innerHTML = `<div><h4>${b.year}・${b.temple}</h4>${b.story.map(p => `<p class="para">${p}</p>`).join("")}<div class="tip" style="--c:${b.color}"><small>小知識</small><p>${b.tidbit}</p></div>
    <p style="margin-top:22px"><button class="btn" data-open="${b.id}">翻開《${b.glyph}》書冊 →</button></p></div>
    <div class="tl-obj" style="--c:${b.color}"><p class="tl-obj-h">行器・${b.god}身邊的四件物</p>${b.objects.map(o => `<button><img src="${o.img}" alt=""><b>${o.k}</b><small>${o.s}</small><span class="over"><em>${o.sym}</em>${o.t}</span></button>`).join("")}</div>`;
}
$("#tl").addEventListener("click", e => { const c = e.target.closest(".tl-c"); if (c) showTemple(c.dataset.b); });
$("#tlDetail").addEventListener("click", e => { const o = e.target.closest("[data-open]"); if (o) openBook(o.dataset.open, true); const t = e.target.closest(".tl-obj button"); if (t) t.classList.toggle("on"); });
showTemple("yuelao");

/* =====================================================================
   04 供桌
   ===================================================================== */
let alBook = BOOKS[0];
$("#alTabs").innerHTML = BOOKS.map(b => `<button class="pill" role="tab" data-b="${b.id}" style="--c:${b.color}"><i></i>${b.god}</button>`).join("");
function setAltar(id) {
  alBook = byId(id);
  $$("#alTabs .pill").forEach(p => { const on = p.dataset.b === id; p.classList.toggle("on", on); p.setAttribute("aria-selected", on); });
  const items = [...alBook.yes.map(x => ({ ...x, ok: true })), ...alBook.no.map(x => ({ ...x, ok: false }))];
  for (let i = items.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [items[i], items[j]] = [items[j], items[i]]; }
  $("#alTray").innerHTML = items.map((x, i) => `<button class="al-it" data-i="${i}" data-ok="${x.ok}"><img src="${x.img}" alt=""><b>${x.k}</b></button>`).join("");
  $("#alTray").items = items;
  $("#alSlots").innerHTML = `<div class="sl-l"></div><i></i><div class="sl-r"></div>`;
  const m = $("#alMsg"); m.className = "al-msg"; m.innerHTML = `給<b>${alBook.god}</b>擺一桌：共有 ${alBook.yes.length} 樣適合，${alBook.no.length} 樣不宜。`;
}
$("#alTabs").addEventListener("click", e => { const b = e.target.closest(".pill"); if (b) setAltar(b.dataset.b); });
$("#alTray").addEventListener("click", e => {
  const b = e.target.closest(".al-it"); if (!b) return;
  const x = $("#alTray").items[+b.dataset.i], m = $("#alMsg");
  if (x.ok) {
    b.classList.add("used");
    const d = document.createElement("div"); d.className = "on-table"; d.innerHTML = `<img src="${x.img}" alt="${x.k}"><span>${x.k}</span>`;
    const n = $$(".on-table").length; if (n % 2) $(".sl-r").append(d); else $(".sl-l").prepend(d);
    m.className = "al-msg"; m.innerHTML = `<b>${x.k}</b>・${x.m}`;
    const left = $$(".al-it[data-ok=true]:not(.used)").length;
    if (!left) { m.innerHTML = `供桌擺好了。${alBook.god}的桌上沒有一樣放錯。　<a class="btn al-done" href="pray.html">去祈願殿點一炷香 →</a>`; burst($(".al-burner"), 40, { size: 16, life: 200 }); }
  } else {
    b.classList.add("wrong"); m.className = "al-msg bad"; m.innerHTML = `<b>${x.k}</b> 不宜：${x.m}`;
  }
});
setAltar("mazu");

/* =====================================================================
   05 參拜路線
   ===================================================================== */
let roBook = BOOKS[0], roStep = 0;
$("#roTabs").innerHTML = BOOKS.map(b => `<button class="pill" role="tab" data-b="${b.id}" style="--c:${b.color}"><i></i>${b.temple}</button>`).join("");
const A0 = [880, 60], A1 = [150, 500];
const at = t => [A0[0] + (A1[0] - A0[0]) * t, A0[1] + (A1[1] - A0[1]) * t];
function drawRoute() {
  const r = roBook.route, n = r.length, tNow = (roStep + .5) / (n + .3);
  const stops = r.map((s, i) => { const t = (i + .5) / (n + .3), [x, y] = at(t), left = i % 2 === 1;
    const cls = i < roStep ? "done" : i === roStep ? "now" : "";
    return `<g class="stop ${cls}"><circle cx="${x}" cy="${y}" r="8"/><text class="n" x="${left ? x - 22 : x + 22}" y="${y - 8}" text-anchor="${left ? "end" : "start"}">0${i + 1}</text><text x="${left ? x - 22 : x + 22}" y="${y + 18}" text-anchor="${left ? "end" : "start"}">${esc(s.k)}</text></g>`; }).join("");
  const [ex, ey] = at(tNow);
  $("#roSvg").innerHTML = `<line class="stk" x1="${ex}" y1="${ey}" x2="${A1[0]}" y2="${A1[1]}"/><line class="ash" x1="${A0[0]}" y1="${A0[1]}" x2="${ex}" y2="${ey}"/>
    <text class="lab" x="${A0[0] + 20}" y="${A0[1] - 10}">入口</text><text class="lab" x="${A1[0] - 20}" y="${A1[1] + 44}" text-anchor="end">出口</text>${stops}<circle class="emb" cx="${ex}" cy="${ey}" r="6"/>`;
  const s = r[roStep];
  $("#roCard").style.setProperty("--c", roBook.color);
  $("#roCard").innerHTML = `<small>STOP ${String(roStep + 1).padStart(2, "0")} / ${String(n).padStart(2, "0")}　${roBook.temple}</small><h4>${s.k}</h4><p>${s.t}</p>`;
  $("#roBack").disabled = roStep === 0;
  $("#roNext").textContent = roStep === n - 1 ? "重新點一炷" : "下一站";
}
function setRoute(id) { roBook = byId(id); roStep = 0; $$("#roTabs .pill").forEach(p => { const on = p.dataset.b === id; p.classList.toggle("on", on); p.setAttribute("aria-selected", on); }); drawRoute(); }
$("#roTabs").addEventListener("click", e => { const b = e.target.closest(".pill"); if (b) setRoute(b.dataset.b); });
$("#roNext").addEventListener("click", () => { roStep = roStep >= roBook.route.length - 1 ? 0 : roStep + 1; drawRoute(); });
$("#roBack").addEventListener("click", () => { roStep = Math.max(0, roStep - 1); drawRoute(); });
setRoute("mazu");

/* =====================================================================
   06 禁忌
   ===================================================================== */
$("#tbCards").innerHTML = TABOO.filter(t => t.img).map(t => `<button class="tb-c"><b>${t.k}</b><p>${t.t}</p><img src="${t.img}" alt=""></button>`).join("");
$("#tbCards").addEventListener("click", e => { const c = e.target.closest(".tb-c"); if (c) c.classList.toggle("on"); });
$("#tbList").innerHTML = TABOO.filter(t => !t.img).map(t => `<li><b>${t.k}</b>${t.t}</li>`).join("");

/* 由其他頁連進來：works.html?book=yuelao#shelf */
const q = new URLSearchParams(location.search).get("book");
openBook(q && byId(q) ? q : "mazu", false);
if (q) setTimeout(() => $("#reader").scrollIntoView({ block: "start" }), 300);
})();
