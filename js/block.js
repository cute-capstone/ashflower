/* 伍・淨化塊 */
(() => {
const { $, $$, RM, clamp, DEITIES, burst } = window.ASH;
const ORDER = ["mazu", "caishen", "yuelao", "wenchang"].map(id => DEITIES.find(d => d.id === id));

/* ---------- 香灰材質 ---------- */
function ashTexture() {
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d");
  g.fillStyle = "#aaa49a"; g.fillRect(0, 0, 256, 256);
  const im = g.getImageData(0, 0, 256, 256), d = im.data;
  for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - .5) * 38; d[i] += n; d[i + 1] += n; d[i + 2] += n * .9; }
  g.putImageData(im, 0, 0);
  for (let i = 0; i < 260; i++) { g.fillStyle = Math.random() < .7 ? `rgba(60,55,50,${Math.random() * .5})` : `rgba(235,230,220,${Math.random() * .6})`; g.beginPath(); g.arc(Math.random() * 256, Math.random() * 256, Math.random() * 1.6 + .3, 0, 7); g.fill(); }
  for (let i = 0; i < 6; i++) { g.strokeStyle = `rgba(80,70,60,${.15 + Math.random() * .2})`; g.lineWidth = .6; g.beginPath(); let x = Math.random() * 256, y = Math.random() * 256; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (Math.random() - .5) * 30; y += (Math.random() - .5) * 30; g.lineTo(x, y); } g.stroke(); }
  return c.toDataURL("image/jpeg", .8);
}
const cube = $("#cube"); cube.style.setProperty("--tex", `url(${ashTexture()})`);

/* ---------- 方塊轉動 ---------- */
let rx = -22, ry = -34, vx = 0, vy = 0, drag = null, idle = 0;
const stage = $("#cubeStage");
stage.addEventListener("pointerdown", e => { drag = { x: e.clientX, y: e.clientY }; stage.setPointerCapture(e.pointerId); });
stage.addEventListener("pointermove", e => { if (!drag) return; vy = (e.clientX - drag.x) * .5; vx = -(e.clientY - drag.y) * .5; drag = { x: e.clientX, y: e.clientY }; ry += vy; rx = clamp(rx + vx, -80, 80); idle = 0; });
const up = () => { drag = null; }; stage.addEventListener("pointerup", up); stage.addEventListener("pointercancel", up);
(function spin() {
  if (!drag) { vx *= .94; vy *= .94; ry += vy; rx = clamp(rx + vx, -80, 80); if (++idle > 120 && !RM) ry += .12; }
  cube.style.setProperty("--rx", rx + "deg"); cube.style.setProperty("--ry", ry + "deg");
  requestAnimationFrame(spin);
})();
const pick = $("#cubeFlPick"), cubeFl = $("#cubeFl");
/* 押花印：以花圖當遮罩、用神明色加深的墨色壓在每一面 */
$$("#cube .f").forEach((f, i) => { if (i < 5) { const m = document.createElement("b"); m.className = "fm"; f.append(m); } });
function setCubeFlower(d) {
  cube.style.setProperty("--m", `url("${new URL(`assets/flower-${d.id}-stamp.png`, location.href).href}")`);
  cube.style.setProperty("--fc", d.color);
}
setCubeFlower(ORDER[0]);
ORDER.forEach((d, i) => {
  const b = document.createElement("button"); b.setAttribute("role", "radio"); b.setAttribute("aria-checked", i === 0); b.style.setProperty("--c", d.color);
  b.innerHTML = `<img src="assets/flower-${d.id}.png" alt="">${d.flower}`;
  b.addEventListener("click", () => {
    const fls = $$("#cube .f img, #cube .fm");
    $$("button", pick).forEach(x => x.setAttribute("aria-checked", x === b)); fls.forEach(f => f.classList.add("swap"));
    setTimeout(() => { setCubeFlower(d); fls.forEach(f => { if (f.tagName === "IMG") f.src = `assets/flower-${d.id}.png`; f.classList.remove("swap"); }); }, 350);
    vy = 14; burst(cube, 20, { sprite: "light", alpha: .22 });
  });
  pick.append(b);
});

/* ---------- 四款禮盒 ---------- */
const ED = {
  mazu: { cover: "媽祖手持如意的金線肖像，身旁是廟宇、祥雲與海浪；白雛菊從浪花間開出，以青綠色點出海的意象。", open: "翻開盒蓋，廟宇、媽祖與白雛菊以前中後景立起；海浪雲紋托住中央的線香座。", tone: "炭灰紙材・青綠海浪・金線" },
  caishen: { cover: "財神手捧聚寶盆，金色線稿佈滿盒面；橘黃的金盞花與廟宇、祥雲環繞，名牌框起「財神・金盞花」。", open: "紙景以金色勾勒財神與廟宇，金盞花層層綻放，中央線香座承接香灰。", tone: "炭灰紙材・金色線稿・橘黃花色" },
  yuelao: { cover: "月老與紅線的意象，搭配細碎的滿天星，象徵緣分與陪伴，色調以柔和粉色點綴。", open: "立體紙景中，月老、廟宇與滿天星彼此交織，像一條看不見的紅線把場景連在一起。", tone: "炭灰紙材・柔粉點綴・細碎花點" },
  wenchang: { cover: "文昌帝君執筆持卷的金線肖像，廟宇與祥雲在旁；藍色勿忘草開在山巒之間。", open: "深藍綠的紙景裡，文昌帝君立於中央，兩側是廟宇與勿忘草，線香座的煙往上走。", tone: "炭灰紙材・藍綠夜色・勿忘草藍" }
};
const tabs = $("#edTabs"), view = $("#edView"), img = $("#edImg"), lens = $("#lens"), info = $("#edInfo");
ORDER.forEach((d, i) => {
  const b = document.createElement("button"); b.setAttribute("role", "tab"); b.setAttribute("aria-selected", i === 0); b.style.setProperty("--c", d.color);
  b.innerHTML = `${d.name}<small>${d.flower}</small>`; b.addEventListener("click", () => showEd(i)); tabs.append(b);
});
function showEd(i) {
  const d = ORDER[i], e = ED[d.id];
  $$("button", tabs).forEach((b, k) => b.setAttribute("aria-selected", k === i));
  $("#eds").style.setProperty("--c", d.color); $("#edShow").style.setProperty("--c", d.color);
  img.classList.add("fade");
  setTimeout(() => { view.style.setProperty("--img", `url("${new URL(`assets/pack-${d.id}.jpg`, location.href).href}")`); img.setAttribute("aria-label", `${d.name}・${d.flower}款禮盒：封面與展開`); img.classList.remove("fade"); }, 300);
  info.innerHTML = `<small>EDITION 0${i + 1}</small><h3>${d.name}<br>${d.flower}</h3><p class="en">${d.enFull || d.en} × ${d.flowerEn}</p><p class="mean">${d.mean}</p>
    <dl><div><dt>封面</dt><dd>${e.cover}</dd></div><div><dt>展開</dt><dd>${e.open}</dd></div><div><dt>抽屜</dt><dd>以紙帶束起的香灰淨化塊，與印著${d.flower}的花種紙包。</dd></div><div><dt>色調</dt><dd>${e.tone}</dd></div></dl>
    <a href="deities.html#${d.id}">認識${d.name} →</a>`;
}
$$(".ed-modes button").forEach(b => b.addEventListener("click", () => { view.dataset.mode = b.dataset.m; $$(".ed-modes button").forEach(x => x.setAttribute("aria-pressed", x === b)); }));
view.addEventListener("pointermove", e => {
  if (e.pointerType !== "mouse") return;
  const r = view.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  if (e.target.closest(".ed-modes")) { lens.style.opacity = 0; return; } lens.style.opacity = "";
  const cs = getComputedStyle(img), size = parseFloat(cs.backgroundSize) / 100 || 1, Z = 2.4;
  const bw = r.width * size, bh = bw * 1067 / 1600;
  const [px, py] = cs.backgroundPosition.split(" ").map(v => parseFloat(v) / 100);
  const ox = (r.width - bw) * px, oy = (r.height - bh) * py;
  lens.style.left = x - 95 + "px"; lens.style.top = y - 95 + "px";
  lens.style.backgroundSize = `${bw * Z}px ${bh * Z}px`;
  lens.style.backgroundPosition = `${-((x - ox) * Z - 95)}px ${-((y - oy) * Z - 95)}px`;
});
showEd(0);

/* ---------- 拆盒 ---------- */
const unbox = $("#unbox"), slabs = $$(".slab", unbox), ubLi = $$("#ubList li"), pops = $$(".pop", unbox);
const mob = matchMedia("(max-width:900px)");
function ub() {
  const r = unbox.getBoundingClientRect(), p = mob.matches ? .8 : clamp(-r.top / (r.height - innerHeight), 0, 1);
  const e = clamp(p * 1.4, 0, 1), cur = Math.min(4, Math.floor(p * 5));
  const order = [4, 3, 2, 1, 0]; // 由上而下：盒蓋在最上
  slabs.forEach((s, i) => s.style.setProperty("--z", (order[i] * 10 + e * order[i] * 62) + "px"));
  slabs.forEach((s, i) => s.classList.toggle("on", i === cur));
  ubLi.forEach((li, i) => li.classList.toggle("on", mob.matches || i === cur));
  pops.forEach(x => x.style.setProperty("--up", clamp((p - .15) * 5, 0, 1).toFixed(2)));
  placeTags(cur);
}
/* 開盒：每一層旁邊的清楚標示（編號＋名稱＋說明，用引線指到該層） */
const TAGS = [["盒蓋", "燙金標準字・神明線稿"], ["立體紙景", "神明・廟宇・祥雲・花"], ["線香座", "點一炷香，灰落之處"], ["抽屜", "淨化塊＋花種紙包"], ["盒身・花盆", "用完敲碎，種下新花"]];
const tagBox = $("#ubTags"), ubStage = $(".ub-stage", unbox);
tagBox.innerHTML = TAGS.map((t, i) => `<div class="ubt"><i class="ubt-line"></i><b>0${i + 1}</b><span><strong>${t[0]}</strong><small>${t[1]}</small></span></div>`).join("");
const tagEls = $$(".ubt", tagBox);
// 每一層四個角各放一個定位點，取畫面上最右邊的角當引線落點（瀏覽器會算好 3D 投影）
slabs.forEach(s => ["0 0", "0 100%", "100% 0", "100% 100%"].forEach(p => { const u = document.createElement("u"); u.className = "anc"; const [x, y] = p.split(" "); u.style.left = x; u.style.top = y; s.append(u); }));
function placeTags(cur) {
  const sr = ubStage.getBoundingClientRect(); if (!sr.width) return;
  const anchors = slabs.map(s => $$(".anc", s).map(u => u.getBoundingClientRect()).reduce((a, b) => (b.left > a.left ? b : a)));
  const right = Math.max(...slabs.map(s => s.getBoundingClientRect().right)) - sr.left + (mob.matches ? 26 : 56);
  const gap = mob.matches ? 38 : 62;
  const ays = anchors.map(a => a.top - sr.top), ys = []; let prev = -1e9;
  ays.forEach(cy => { const y = Math.max(cy, prev + gap); ys.push(y); prev = y; });
  const shift = ays.reduce((a, b) => a + b, 0) / ays.length - ys.reduce((a, b) => a + b, 0) / ys.length;
  anchors.forEach((a, i) => {
    const ax = a.left - sr.left, cy = ays[i], y = ys[i] + shift;
    const el = tagEls[i]; el.style.left = right + "px"; el.style.top = y + "px";
    const line = el.firstChild, ex = right - 10;                  // 引線右端 = 標籤左側 10px
    line.style.width = Math.max(0, Math.hypot(ex - ax, y - cy)) + "px";
    line.style.transform = `rotate(${Math.atan2(y - cy, ex - ax)}rad)`;
    el.classList.toggle("on", i === cur);
  });
}
addEventListener("resize", ub);
window.ASH.onScroll(ub); ub();

/* ---------- 驅蟲粉 ---------- */
const TALI = { mazu: ["海上護佑", "出入平安", "護"], caishen: ["招財納福", "五路亨通", "財"], yuelao: ["良緣和合", "人和情長", "緣"], wenchang: ["智慧開通", "金榜題名", "文"] };
$("#tlRow").innerHTML = ORDER.map(d => { const t = TALI[d.id]; return `<div class="tl reveal" style="--c:${d.color}"><button aria-label="翻開${d.name}符包"><div class="tl-in">
  <div class="tl-f"><span class="seal">灰燼生花・${d.name}</span><span class="main">${t[0]}</span><span class="stamp">${t[2]}<br>守</span></div>
  <div class="tl-b"><img src="assets/flower-${d.id}.png" alt=""><small>${d.name}・驅蟲粉</small><b>${t[0]}・${t[1]}</b><p>以${d.name}的守護寓意為符面，內裝細篩香灰驅蟲粉，放在盆栽或花圃周圍。${d.flower}象徵${d.mean}。</p></div>
  </div></button></div>`; }).join("");
$$(".tl").forEach(t => { window.ASH.observe(t); $("button", t).addEventListener("click", () => t.classList.toggle("flip")); });

/* ---------- 圖庫 ---------- */
const GAL = [["product.jpg", "淨化塊與包裝情境"], ["pack-mazu.jpg", "媽祖・白雛菊｜封面與展開"], ["pack-caishen.jpg", "財神・金盞花｜封面與展開"], ["pack-yuelao.jpg", "月老・滿天星｜封面與展開"], ["pack-wenchang.jpg", "文昌帝君・勿忘草｜封面與展開"], ["giftbox.jpg", "禮盒外觀"], ["package-back.jpg", "禮盒背面｜成分與循環說明"], ["poster-jin.jpg", "主視覺｜燼"]];
const gg = $("#galGrid"), lb = $("#lb");
gg.innerHTML = GAL.map((g, i) => `<button data-i="${i}" class="reveal"><i class="gi"><img src="assets/${g[0]}" alt="${g[1]}" loading="lazy"></i><span><b>${String(i + 1).padStart(2, "0")}</b>${g[1]}</span></button>`).join("");
let li = 0;
const openLb = i => { li = (i + GAL.length) % GAL.length; $("#lbImg").src = `assets/${GAL[li][0]}`; $("#lbImg").alt = GAL[li][1]; $("#lbCap").textContent = `${li + 1} / ${GAL.length}　${GAL[li][1]}`; if (!lb.open) lb.showModal(); };
$$("button", gg).forEach(b => { window.ASH.observe(b); b.addEventListener("click", () => openLb(+b.dataset.i)); });
$("#lbX").addEventListener("click", () => lb.close()); $("#lbP").addEventListener("click", () => openLb(li - 1)); $("#lbN").addEventListener("click", () => openLb(li + 1));
lb.addEventListener("click", e => { if (e.target === lb) lb.close(); });
addEventListener("keydown", e => { if (!lb.open) return; if (e.key === "ArrowLeft") openLb(li - 1); if (e.key === "ArrowRight") openLb(li + 1); });
})();
