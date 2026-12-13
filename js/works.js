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
`;

/* =====================================================================
   02 書架＋閱讀器
   ===================================================================== */
const shRow = $("#shRow"); let K = 1.08;
const THICK = { mazu: 7, wenchang: 11, yuelao: 8 };       // 書背厚度（公釐）
const SWATCH = { mazu: ["#1a1918", "rgba(236,232,225,.35)", "#5fb3c2"], wenchang: ["#121110", "#ebe6dc", "#a8382a"], yuelao: ["#1a1918", "rgba(236,232,225,.5)", "#b3332a"] };
const BIND = {
  mazu: `<i class="sx-stitch">${"<i></i>".repeat(5)}</i>`,
  wenchang: `<i class="sx-band"><span>落筆成字</span><span>由墨成章</span></i>`,
  yuelao: `<i class="sx-stitch red">${"<i></i>".repeat(4)}</i><i class="sx-tail"></i>`
};
function buildShelf() {
  K = Math.min(1.25, (shRow.clientWidth - 80) / (148 + 128 + 170 + 60));
  const cur = ($(".sh-book.on") || {}).dataset;
  shRow.innerHTML = BOOKS.map(b => { const w = b.mm[0] * K, h = b.mm[1] * K, t = THICK[b.id] * K * 1.5;
    return `<button class="sh-book${cur && cur.b === b.id ? " on" : ""}" data-b="${b.id}" style="--c:${b.color}">
  <div class="sh-sc"><div class="sx ${b.id}" style="--w:${w}px;--h:${h}px;--t:${t}px;font-size:${Math.min(w, h) / 9.5}px">
    <div class="sx-f sx-back"></div>
    <div class="sx-f sx-edge"></div>
    <div class="sx-f sx-top"></div>
    <div class="sx-f sx-spine"><i></i></div>
    <div class="sx-f sx-front" style="background-image:url(${b.cover})">
      <div class="sx-label"><b>${b.glyph}</b><span>${b.god}書冊</span></div>${BIND[b.id]}<i class="sx-sheen"></i>
    </div>
  </div><i class="sx-shadow" style="--w:${w}px"></i></div>
  <div class="sh-meta"><strong>${b.god}《${b.glyph}》</strong><span>${b.mm[0]} × ${b.mm[1]} mm・${b.label}</span><span>${b.fold}</span>
  <i aria-hidden="true">${SWATCH[b.id].map(c => `<em style="background:${c}"></em>`).join("")}</i></div></button>`; }).join("");
}
buildShelf(); addEventListener("resize", buildShelf);

const openBook = (id, scroll) => window.BOOK.open(id, scroll);
shRow.addEventListener("click", e => { const b = e.target.closest(".sh-book"); if (b) { $$(".sh-book").forEach(x => x.classList.toggle("on", x === b)); openBook(b.dataset.b, true); } });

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
  // 盤子：左右對稱擺開，中間留給香爐
  const n = alBook.yes.length, c = Math.floor(n / 2), seq = [];
  for (let d = 1; seq.length < n; d++) { if (c - d >= 0) seq.push(c - d); if (c + d <= n && seq.length < n) seq.push(c + d); }
  $("#alSlots").style.setProperty("--n", n + 1);
  $("#alSlots").innerHTML = Array.from({ length: n + 1 }, (_, i) => i === c ? `<div class="pl mid"></div>` : `<div class="pl" data-o="${seq.indexOf(i)}"><i class="dish"></i></div>`).join("");
  $("#alGlyph").textContent = alBook.glyph; $("#alGod").textContent = { mazu: "天上聖母", wenchang: "文昌帝君", yuelao: "月下老人" }[alBook.id] || alBook.god;
  $("#alTable").style.setProperty("--c", alBook.color);
  const m = $("#alMsg"); m.className = "al-msg"; m.innerHTML = `給<b>${alBook.god}</b>擺一桌：共有 ${alBook.yes.length} 樣適合，${alBook.no.length} 樣不宜。`;
}
$("#alTabs").addEventListener("click", e => { const b = e.target.closest(".pill"); if (b) setAltar(b.dataset.b); });
$("#alTray").addEventListener("click", e => {
  const b = e.target.closest(".al-it"); if (!b) return;
  const x = $("#alTray").items[+b.dataset.i], m = $("#alMsg");
  if (x.ok) {
    b.classList.add("used");
    const k = $$(".on-table").length, pl = $(`#alSlots .pl[data-o="${k}"]`);
    if (pl) pl.insertAdjacentHTML("beforeend", `<div class="on-table"><img src="${x.img}" alt="${x.k}"><span>${x.k}</span></div>`);
    m.className = "al-msg"; m.innerHTML = `<b>${x.k}</b>・${x.m}`;
    const left = $$(".al-it[data-ok=true]:not(.used)").length;
    if (!left) { m.innerHTML = `供桌擺好了。${alBook.god}的桌上沒有一樣放錯。　<a class="btn al-done" href="pray.html">去祈願殿點一炷香 →</a>`; burst($(".al-burner"), 40, { size: 16, life: 200 }); window.ASH.stamp($("#alTable"), { x: 88, y: 18 }); }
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
function drawRoute() {
  const r = roBook.route, n = r.length, spots = window.PLAN.ROUTE_SPOTS[roBook.id];
  $("#roPlan").innerHTML = window.PLAN.temple(roBook, { ink: "#2a2622", accent: roBook.id === "yuelao" ? "#b3332a" : roBook.id === "mazu" ? "#2f8796" : "#2b7a6c", step: roStep });
  // 香頭的火光停在目前這一站（同一站重複時往旁邊錯開，和平面圖號碼一致）
  const sp = spots[roStep], dup = spots.slice(0, roStep).filter(x => x === sp).length, [x, y] = window.PLAN.SPOT[sp];
  $("#roPlan svg").insertAdjacentHTML("beforeend", `<g class="ro-ember" transform="translate(${x + dup * 26} ${y})"><circle r="22" class="halo"/><circle r="5"/></g>`);
  const left = 1 - roStep / (n - 1);
  $("#roCard").style.setProperty("--c", roBook.color);
  $("#roCard").innerHTML = `<div class="ro-stick" style="--left:${left}" aria-hidden="true"><i class="body"></i><i class="ash"></i><i class="tip"></i></div>
    <div class="ro-txt"><small>第 ${roStep + 1} 站 ／ 共 ${n} 站　${roBook.temple}</small><h4>${r[roStep].k}</h4><p>${r[roStep].t}</p>
    <ol class="ro-list">${r.map((x, i) => `<li class="${i < roStep ? "done" : i === roStep ? "now" : ""}"><button data-i="${i}">${x.k}</button></li>`).join("")}</ol></div>`;
  $("#roBack").disabled = roStep === 0;
  $("#roNext").textContent = roStep === n - 1 ? "重新點一炷" : "下一站";
}
$("#roCard").addEventListener("click", e => { const b = e.target.closest("[data-i]"); if (b) { roStep = +b.dataset.i; drawRoute(); } });
function setRoute(id) { roBook = byId(id); roStep = 0; $$("#roTabs .pill").forEach(p => { const on = p.dataset.b === id; p.classList.toggle("on", on); p.setAttribute("aria-selected", on); }); drawRoute(); }
$("#roTabs").addEventListener("click", e => { const b = e.target.closest(".pill"); if (b) setRoute(b.dataset.b); });
$("#roNext").addEventListener("click", () => { roStep = roStep >= roBook.route.length - 1 ? 0 : roStep + 1; drawRoute(); });
$("#roBack").addEventListener("click", () => { roStep = Math.max(0, roStep - 1); drawRoute(); });
setRoute("mazu");

/* =====================================================================
   06 禁忌
   ===================================================================== */
$("#tbCards").innerHTML = TABOO.filter(t => t.img).map((t, i) => `<button class="tb-c" aria-pressed="false"><span class="tb-no">${"一二三"[i]}</span><b>${t.k}</b><figure><img src="${t.img}" alt="">${t.img2 ? `<img class="i2" src="${t.img2}" alt="">` : ""}</figure><p>${t.t}</p><i class="tb-seal" aria-hidden="true">戒</i></button>`).join("");
$("#tbCards").addEventListener("click", e => { const c = e.target.closest(".tb-c"); if (c) { const on = c.classList.toggle("on"); c.setAttribute("aria-pressed", on); } });
$("#tbList").innerHTML = TABOO.filter(t => !t.img).map((t, i) => `<li><button aria-pressed="false"><span class="n">${"四五六七八"[i]}</span><b>${t.k}</b><small>${t.t}</small></button></li>`).join("");
$("#tbList").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { const on = b.classList.toggle("on"); b.setAttribute("aria-pressed", on); } });

/* 由其他頁連進來：works.html?book=yuelao#shelf */
const q = new URLSearchParams(location.search).get("book");
openBook(q && byId(q) ? q : "mazu", false);
if (q) addEventListener("load", () => setTimeout(() => window.BOOK.scrollToBook(), 400));
})();
