/* 柒・關於專題：每個區塊都可以操作 */
(() => {
const { $, $$, DEITIES, burst, RM } = window.ASH;
const P = "assets/print/";
const U = p => new URL(p, location.href).href; /* CSS 變數裡的 url() 會以 css/ 為基準，要用絕對網址 */
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* 灰之六色（名、英、意義、色、字色、用在哪裡） */
const SH = [
  ["墨", "Ink", "未燃之前，一切靜默。", "#141312", "#cfc9bf", "首頁、祈願殿的夜色底；禮盒外盒的主色。"],
  ["炭", "Charcoal", "火的中心，心願被點燃。", "#2A2724", "#d9d3c9", "深色卡片、頁尾以外的面板；書冊封面的暗部。"],
  ["燼", "Ember", "將滅未滅，介於消逝與重生。", "#4A4540", "#ece8e1", "主視覺「燼」字的過渡色；分隔線與次要按鈕。"],
  ["灰", "Ash", "完成使命，仍保有可能。", "#8B867E", "#141312", "輔助文字、說明小字；淨化塊本身的顏色。"],
  ["霧", "Mist", "香煙繚繞，人與神的距離。", "#C4BEB4", "#141312", "深底上的內文；三折頁的煙霧插畫。"],
  ["白", "Bloom", "化為土壤，孕育新的花。", "#ECE8E1", "#141312", "淺色章節的紙底；書冊內頁與禮盒內襯。"]
];
const lum = hex => { const c = hex.replace("#", "").match(/../g).map(h => { const v = parseInt(h, 16) / 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };

/* ===== 一、循環一覽 ===== */
const LP = [
  { t: "祈願", en: "Pray", img: ["tri-incense2"], d: "點一炷香，把心願交給神明。香燒完，任務就完成了——但它留下的灰，才是這個專題的起點。", a: ["pray.html", "到祈願殿走一遍"] },
  { t: "收灰", en: "Collect", img: ["tri-sieve"], d: "從廟宇香爐收集香灰，先過篩，挑掉沒燒完的香腳與紙屑，只留下細緻的灰。", a: ["cycle.html", "到循環工坊收灰"] },
  { t: "調配", en: "Blend", img: ["tri-bowl"], d: "調整香灰、天然黏合劑與水的比例，讓鬆散的灰可以壓製成形；再挑一朵神明的代表花，壓進表面。", a: ["cycle.html", "看調配工序"] },
  { t: "壓製", en: "Press", img: ["tri-stack"], d: "壓進模具成為 7 × 7 公分的方塊，再慢慢陰乾。一塊一塊疊起來，就是一份可以帶回家的祝福。", a: ["cycle.html", "看壓製與陰乾"] },
  { t: "使用", en: "Use", img: ["tri-cube"], d: "放進衣櫃、鞋櫃、書桌或車內，安靜地除味、調濕。香灰從廟裡，走進了日常生活。", a: ["block.html", "看淨化塊"] },
  { t: "生花", en: "Bloom", img: ["../flowers-four.png"], d: "用完之後敲碎回到土裡，成為養分。四位神明各對應一種花——灰燼，在這裡開成了花。", a: ["deities.html", "看四神四花"] }
];
const lp = $("#lp"), lpR = $("#lpR"), figs = $("#lpFigs"), steps = $("#lpSteps");
figs.innerHTML = LP.map((s, i) => `<img src="${s.img[0].startsWith("../") ? "assets/" + s.img[0].slice(3) : P + s.img[0] + ".webp"}" alt="${s.t}插圖" data-i="${i}" loading="lazy">`).join("") + `<i class="lp-ring" aria-hidden="true"></i>`;
steps.innerHTML = LP.map((s, i) => `<li><button data-i="${i}" style="--c:${SH[i][3]}"><i></i><b>${s.t}</b><small>${SH[i][0]}</small></button></li>`).join("");
let lpI = -1;
function lpSet(i, fx) {
  i = +i; if (i === lpI) return; lpI = i; const s = LP[i], c = SH[i];
  lp.style.setProperty("--bg", c[3]); lp.style.setProperty("--fg", c[4]); lp.classList.toggle("is-light", i >= 3);
  $$("img", figs).forEach(m => m.classList.toggle("on", +m.dataset.i === i));
  figs.style.setProperty("--p", (i + 1) / 6);
  $("#lpNo").textContent = "0" + (i + 1); $("#lpShade").textContent = c[0] + "　" + c[3]; $("#lpEn").textContent = s.en;
  $("#lpT").textContent = s.t; $("#lpD").textContent = s.d; $("#lpA").href = s.a[0]; $("#lpA").textContent = s.a[1] + " →";
  $$("button", steps).forEach(b => b.classList.toggle("on", +b.dataset.i <= i));
  if (+lpR.value !== i) lpR.value = i;
  if (fx) burst(figs, 10, { sprite: i >= 3 ? "dark" : "light", alpha: .18 });
}
lpR.addEventListener("input", () => { stopPlay(); lpSet(lpR.value, 1); });
$$("button", steps).forEach(b => b.addEventListener("click", () => { stopPlay(); lpSet(b.dataset.i, 1); }));
let timer = 0; const play = $("#lpPlay");
function stopPlay() { clearInterval(timer); timer = 0; play.textContent = "▶ 自動播放"; play.setAttribute("aria-pressed", "false"); }
play.addEventListener("click", () => {
  if (timer) return stopPlay();
  play.textContent = "❚❚ 暫停"; play.setAttribute("aria-pressed", "true");
  if (lpI === 5) lpSet(0, 1);
  timer = setInterval(() => { if (lpI >= 5) return stopPlay(); lpSet(lpI + 1, 1); }, 2600);
});
lpSet(0);

/* ===== 二、名字 ===== */
const NM = [
  { k: "灰", c: 3, img: [P + "smoke-pile.webp"], h: "完成使命的香", d: "香燒完留下的灰，在多數廟宇只是定期清運的廢棄物。我們換一個角度看：它是一炷炷心願的「最後形狀」，值得被好好收下。", a: ["story.html", "壹・緣起"] },
  { k: "燼", c: 2, img: ["assets/poster-jin.jpg"], h: "將滅未滅的餘溫", d: "「燼」是火剛熄、還有溫度的時刻。品牌的主視覺就是一個正在燃燒的「燼」字，它站在消逝與重生的交界，也是灰之六色裡的第三色。", a: ["block.html", "伍・淨化塊（含主視覺）"] },
  { k: "生", c: 4, img: [P + "tri-sieve.webp", P + "tri-stack.webp"], h: "第二段生命", d: "過篩、調配、壓製、陰乾——香灰經過四道工序，變成可以除味調濕的淨化塊，從廟裡走進衣櫃、鞋櫃與書桌。", a: ["cycle.html", "肆・循環工坊"] },
  { k: "花", c: 5, img: ["assets/flowers-four.png"], h: "開成下一份祝福", d: "用完的淨化塊回到土裡成為養分。媽祖白雛菊、財神金盞花、月老滿天星、文昌勿忘草——四神四花，是循環的終點，也是下一次祈願的起點。", a: ["deities.html", "貳・神明誌"] }
];
const nmBtns = $$("#nm button"), nmP = $("#nmPanel");
function nmSet(i) {
  const n = NM[i]; nmBtns.forEach(b => b.classList.toggle("on", +b.dataset.i === i));
  nmP.innerHTML = `<div class="nm-figs n${n.img.length}">${n.img.map(s => `<img src="${s}" alt="">`).join("")}</div>
  <div class="nm-tx"><p class="nm-big">${n.k}</p><h3>${n.h}</h3><p>${n.d}</p>
  <p class="nm-c"><i style="background:${SH[n.c][3]}"></i>對應色　${SH[n.c][0]} ${SH[n.c][3]}</p>
  <a href="${n.a[0]}">延伸閱讀：${n.a[1]} →</a></div>`;
  nmP.classList.remove("in"); void nmP.offsetWidth; nmP.classList.add("in");
}
nmBtns.forEach(b => b.addEventListener("click", () => nmSet(+b.dataset.i)));
nmSet(0);

/* 標誌試色 */
const lgSt = $("#lgStage"), lgImg = $("#lgImg"), lgChips = $("#lgChips"), lgNote = $("#lgNote");
lgChips.innerHTML = SH.map((s, i) => `<button style="--c:${s[3]}" data-i="${i}" aria-label="${s[0]}"><i></i>${s[0]}</button>`).join("");
function lgSet(i) {
  const s = SH[i], light = i >= 3; lgSt.style.background = s[3];
  lgImg.src = light ? "assets/logo-dark.png" : "assets/logo-light.png";
  $$("button", lgChips).forEach(b => b.classList.toggle("on", +b.dataset.i === i));
  const r = ratio(light ? "#2a2523" : "#ece8e1", s[3]).toFixed(1);
  lgNote.innerHTML = `底色「${s[0]}」→ 使用<b>${light ? "深色" : "反白"}</b>標誌，對比 ${r} : 1。${i === 2 || i === 3 ? "中間灰階對比最低，標誌要放大或避免用在小尺寸。" : "對比充足，小尺寸也清楚。"}`;
}
$$("button", lgChips).forEach(b => b.addEventListener("click", () => lgSet(+b.dataset.i)));
lgSet(0);

/* 海報放大鏡 */
const lens = $("#lens"), lg = $(".lens-g", lens);
lg.style.backgroundImage = `url(${U("assets/poster-jin.jpg")})`;
const lensMove = e => {
  const r = lens.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, Z = 2.6;
  lg.style.left = x + "px"; lg.style.top = y + "px";
  lg.style.backgroundSize = r.width * Z + "px " + r.height * Z + "px";
  lg.style.backgroundPosition = `${-(x * Z - lg.offsetWidth / 2)}px ${-(y * Z - lg.offsetHeight / 2)}px`;
};
lens.addEventListener("pointermove", e => { lens.classList.add("on"); lensMove(e); });
lens.addEventListener("pointerleave", () => lens.classList.remove("on"));
lens.addEventListener("pointerdown", e => { lens.classList.add("on"); lensMove(e); });

/* ===== 三、色彩 ===== */
const sp = $("#spec6");
sp.innerHTML = SH.map((s, i) => `<button class="s6${i === 3 ? " on" : ""}" style="--c:${s[3]};--t:${s[4]};--tx:url(${U(P + "ash-" + i + ".webp")})"><span><span class="n">${s[0]}</span><br><span class="e">${s[1]}</span></span><span class="d">${s[2]}<br><small>${s[5]}</small></span><span class="h">${s[3]}<em>點一下複製</em></span></button>`).join("");
$$(".s6", sp).forEach(b => b.addEventListener("click", () => {
  if (!b.classList.contains("on")) { $$(".s6", sp).forEach(x => x.classList.toggle("on", x === b)); return; }
  const hex = b.querySelector(".h").firstChild.textContent, em = b.querySelector(".h em");
  const ok = () => { em.textContent = "已複製"; setTimeout(() => em.textContent = "點一下複製", 1400); };
  try { navigator.clipboard.writeText(hex).then(ok, () => { em.textContent = hex; }); } catch (e) { em.textContent = hex; }
  burst(b, 16, { sprite: "light", alpha: .2 });
}));

/* 配色試穿台 */
const fit = { s: 0, d: 0 };
$("#fitSh").innerHTML = SH.map((s, i) => `<button style="--c:${s[3]}" data-i="${i}" aria-label="${s[0]}"><i></i>${s[0]}</button>`).join("");
$("#fitDc").innerHTML = DEITIES.map((d, i) => `<button style="--c:${d.color}" data-i="${i}"><img src="assets/deity-${d.id}.png" alt=""><span><b>${d.name}</b><small>${d.flower}　${d.color.toUpperCase()}</small></span></button>`).join("");
function fitSet() {
  const s = SH[fit.s], d = DEITIES[fit.d], tag = $("#tag"), light = fit.s >= 3;
  tag.style.setProperty("--bg", s[3]); tag.style.setProperty("--fg", s[4]); tag.style.setProperty("--c", d.color);
  $("#tagLg").src = light ? "assets/logo-dark.png" : "assets/logo-light.png";
  $("#tagFl").style.setProperty("--m", `url(${U("assets/flower-" + d.id + "-stamp.png")})`);
  $("#tagK").textContent = `${d.name}・${d.flower}`; $("#tagS").textContent = `${d.short}　7 × 7 cm`;
  $$("#fitSh button").forEach(b => b.classList.toggle("on", +b.dataset.i === fit.s));
  $$("#fitDc button").forEach(b => b.classList.toggle("on", +b.dataset.i === fit.d));
  const r1 = ratio(s[4], s[3]), r2 = ratio(d.color, s[3]);
  const lv = r => r >= 7 ? ["AAA", "ok"] : r >= 4.5 ? ["AA", "ok"] : r >= 3 ? ["大字可", "mid"] : ["不足", "no"];
  const a = lv(r1), b = lv(r2);
  $("#cr").innerHTML = `<div><span>內文 × 底色</span><b>${r1.toFixed(1)}<small>:1</small></b><em class="${a[1]}">${a[0]}</em></div>
  <div><span>${d.name}色 × 底色</span><b>${r2.toFixed(1)}<small>:1</small></b><em class="${b[1]}">${b[0]}</em></div>
  <p>${r2 < 3 ? `${d.name}色在「${s[0]}」上太接近，只適合當大面積色塊，不要拿來印小字。` : r2 < 4.5 ? `${d.name}色適合用在標題、花紋與線條，小字仍建議用內文色。` : `${d.name}色在「${s[0]}」上很清楚，連小字都可以用。`}</p>`;
}
$$("#fitSh button").forEach(b => b.addEventListener("click", () => { fit.s = +b.dataset.i; fitSet(); }));
$$("#fitDc button").forEach(b => b.addEventListener("click", () => { fit.d = +b.dataset.i; fitSet(); burst(b, 10, { sprite: "light", alpha: .18 }); }));
fitSet();

/* ===== 四、字體 ===== */
const wt = $("#wt"), big = $("#tyBig"), sc = $("#tyScale"), demo = $("#tyDemo");
const say = w => w <= 300 ? "像剛升起的煙：輕、透，適合大字與留白。" : w <= 500 ? "像燒到一半的香：清楚又不搶，適合副標。" : "像落定的灰：沉、穩，適合品牌名與章節標題。";
const renderScale = () => { const t = ($("#tyIn").value.trim() || "灰").slice(0, 1); sc.innerHTML = [200, 300, 400, 600, 900].map(w => `<span style="font-weight:${w}" data-w="${w}">${esc(t)}<small>${w}</small></span>`).join(""); bindScale(); };
const setW = v => { big.style.setProperty("--w", v); $("#wtV").textContent = v; demo.classList.toggle("smoky", +v <= 300); $("#wtSay").textContent = say(+v); $$("span", sc).forEach(s => s.classList.toggle("on", +s.dataset.w === +v)); };
function bindScale() { $$("span", sc).forEach(s => { const f = () => { wt.value = s.dataset.w; setW(s.dataset.w); }; s.addEventListener("mouseenter", f); s.addEventListener("click", f); }); }
wt.addEventListener("input", () => setW(wt.value));
$("#tyIn").addEventListener("input", e => { big.textContent = e.target.value.trim() || "灰燼生花"; renderScale(); setW(wt.value); });
const TF = {
  serif: ["var(--serif)", "思源宋體 Noto Serif TC　200–900", "章節標題、品牌名、書冊題簽。宋體的起筆收筆像筆墨，和廟宇匾額、籤詩有同一種文化感。"],
  latin: ["var(--latin)", "Cormorant Garamond Italic", "英文副標與數字。細長的斜體像一縷往上飄的煙，跟中文宋體的筆勢相呼應。"],
  sans: ["var(--sans)", "思源黑體 Noto Sans TC　300–500", "內文與說明。黑體在小字最清楚，讓長段落讀起來不累，把表現力留給標題。"]
};
$$("#tyTabs button").forEach(b => b.addEventListener("click", () => {
  $$("#tyTabs button").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-selected", x === b); });
  const f = TF[b.dataset.f]; big.style.fontFamily = f[0]; big.classList.toggle("is-latin", b.dataset.f === "latin");
  if (b.dataset.f === "latin" && /^[^\x00-\x7f]+$/.test(big.textContent)) big.textContent = "Ashes into Bloom";
  else if (b.dataset.f !== "latin" && big.textContent === "Ashes into Bloom") big.textContent = $("#tyIn").value.trim() || "灰燼生花";
  $("#tyUse").innerHTML = `<b>${f[1]}</b>${f[2]}`;
}));
$("#tyUse").innerHTML = `<b>${TF.serif[1]}</b>${TF.serif[2]}`;
renderScale(); setW(900);

/* ===== 五、設計項目 ===== */
const CAT = [["all", "全部"], ["id", "識別"], ["prod", "產品"], ["pack", "包裝"], ["print", "印刷"], ["web", "數位"]];
const WK = [
  { cat: "id", t: "品牌識別", en: "Identity", fig: `<div class="f-plate"><img src="assets/logo-light.png" alt=""></div>`, d: "標誌、灰之六色、四神色與字體系統。", spec: [["標誌", "「灰燼生花」四字標準字，深淺兩版"], ["色彩", "灰之六色＋四神點綴色"], ["字體", "思源宋體／Cormorant Garamond／思源黑體"]], pt: "標準字筆畫尾端漸淡，像香燒到最後；整套色彩由墨到白，就是一炷香的生命。", a: ["index.html", "首頁"] },
  { cat: "id", t: "主視覺海報", en: "Key Visual", fig: `<img src="assets/poster-jin.jpg" alt="">`, d: "燃燒中的「燼」字，香灰與火的質地。", spec: [["主題", "燼——將滅未滅"], ["質地", "香灰顆粒、煙霧"], ["應用", "海報、禮盒、網站開場"]], pt: "同一個字裡，下半部仍是完整筆畫，上半部已散成灰粒：消逝與重生同時發生。", a: ["block.html", "淨化塊・圖庫"] },
  { cat: "pack", t: "四款神明禮盒", en: "Gift Boxes", fig: `<img src="assets/giftbox.jpg" alt="">`, d: "封面神明線稿＋開盒立體紙景＋抽屜。", spec: [["款式", "媽祖、財神、月老、文昌"], ["結構", "雙層禮盒：封面、立體紙景、抽屜"], ["內容", "淨化塊＋驅蟲粉符包"]], pt: "打開盒子像推開廟門：封面是神明線稿，開盒後立起紙雕廟景，抽屜裡收著淨化塊。", a: ["block.html", "淨化塊・禮盒"] },
  { cat: "prod", t: "香灰淨化塊", en: "Purifying Block", fig: `<img src="assets/product.jpg" alt="">`, d: "7 cm 方塊，除味調濕，用後回歸土壤。", spec: [["尺寸", "7 × 7 × 7 cm"], ["功能", "除味、調濕"], ["材料", "回收香灰＋天然黏合劑"], ["用後", "敲碎回歸土壤"]], pt: "保留香灰天然的孔隙與灰色，不另外上色；方塊表面看得到灰粒，就是它的身世。", a: ["block.html", "淨化塊"] },
  { cat: "pack", t: "驅蟲粉符包", en: "Talisman Sachet", fig: `<div class="f-tali"><i style="--m:url(${U("assets/flower-wenchang-stamp.png")})"></i><span>勅令</span></div>`, d: "以臺灣傳統符咒為發想的包裝。", spec: [["發想", "臺灣傳統符令"], ["內容", "天然驅蟲粉"], ["版本", "四神四花各一款"]], pt: "把「保平安」的符，轉成真的能保護衣物的驅蟲包；正面是神明的花，背面是使用說明。", a: ["block.html", "淨化塊・符包"] },
  { cat: "print", t: "參拜三折頁", en: "Tri-fold Guide", fig: `<img src="${P}orig-tri-1.webp" alt="">`, d: "參拜攻略、供品指南、禁忌，一張帶著走。", spec: [["尺寸", "封面 86／中 99／內摺 96 mm"], ["工藝", "模切香孔、香灰六階色票邊"], ["內容", "參拜攻略・供品指南・禁忌"]], pt: "摺起來是一炷香的比例；邊緣印著六階色票，打開的順序就是由墨到白。", a: ["works.html", "印刷作品・三折頁"] },
  { cat: "print", t: "神明書冊三本", en: "Deity Books", fig: `<div class="f-books"><img src="${P}mz-cover.webp" alt=""><img src="${P}wc-cover.webp" alt=""><img src="${P}yl-cover.webp" alt=""></div>`, d: "媽祖《潮》、文昌《墨》、月老《緣》。", spec: [["媽祖《潮》", "148 × 210 mm，裸背穿線＋描圖紙"], ["文昌《墨》", "128 × 240 mm，經摺裝＋棉紙白頁"], ["月老《緣》", "170 × 170 mm，紅線和綴"]], pt: "三本書用三種裝幀說三位神明：海浪般的描圖紙、像卷軸的經摺、用紅線綁起來的緣分。", a: ["works.html", "印刷作品・書冊"] },
  { cat: "web", t: "主題網站", en: "Website", fig: `<div class="f-web"><i></i><img src="${P}mz-legend.webp" alt=""></div>`, d: "七章互動網站：從祈願到回歸。", spec: [["章節", "緣起、神明誌、祈願殿、循環工坊、淨化塊、印刷作品、關於"], ["互動", "八步祈願儀式、七道工序、全站一炷 150 秒的香"]], pt: "把整個循環做成可以「親手走一遍」的體驗：點香、擲筊、收灰、壓塊，最後看灰開成花。", a: ["pray.html", "祈願殿"] }
];
$("#wkF").innerHTML = CAT.map((c, i) => `<button data-c="${c[0]}"${i ? "" : ' class="on"'}>${c[1]}<small>${c[0] === "all" ? WK.length : WK.filter(w => w.cat === c[0]).length}</small></button>`).join("");
$("#wk").innerHTML = WK.map((w, i) => `<button class="wk-c reveal" data-i="${i}" data-c="${w.cat}"><span class="wk-fig">${w.fig}</span><small>0${i + 1}　${w.en}</small><b>${w.t}</b><p>${w.d}</p><em>看規格與重點 ＋</em></button>`).join("");
$$("#wk .wk-c").forEach(a => window.ASH.observe(a));
$$("#wkF button").forEach(b => b.addEventListener("click", () => {
  $$("#wkF button").forEach(x => x.classList.toggle("on", x === b));
  $$("#wk .wk-c").forEach(c => c.classList.toggle("off", b.dataset.c !== "all" && c.dataset.c !== b.dataset.c));
}));
const dlg = $("#wkDlg");
$$("#wk .wk-c").forEach(c => c.addEventListener("click", () => {
  const w = WK[+c.dataset.i];
  $("#wkBody").innerHTML = `<div class="wk-dfig">${w.fig}</div><div class="wk-dtx"><small>0${+c.dataset.i + 1}　${w.en}</small><h3>${w.t}</h3><p>${w.d}</p>
  <dl>${w.spec.map(s => `<div><dt>${s[0]}</dt><dd>${s[1]}</dd></div>`).join("")}</dl>
  <p class="wk-pt"><b>設計重點</b>${w.pt}</p><a href="${w.a[0]}">到 ${w.a[1]} 看實際作品 →</a></div>`;
  if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
}));
$("#wkX").addEventListener("click", () => dlg.close());
dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });

/* ===== 六、研究 ===== */
const AIM = [
  { h: "延長生命週期", fig: `<div class="pl-life"><img src="${P}tri-incense2.webp" alt=""><img src="${P}smoke-pile.webp" alt="" class="pile"></div>`,
    body: `<div class="bars"><p><span>一般香灰</span><i style="--w:38%"><em>點香</em><em>成灰</em></i><small>→ 清運</small></p><p><span>灰燼生花</span><i style="--w:100%" class="g"><em>點香</em><em>成灰</em><em>再製</em><em>使用</em><em>回歸</em></i><small>→ 開花</small></p></div>`,
    d: "一炷香的生命原本在「成灰」就結束。循環設計把它往後延了三段：再製成淨化塊、在家中被使用、最後回到土裡。" },
  { h: "開發再利用產品", fig: `<div class="pl-two"><figure><img src="${P}tri-cube.webp" alt=""><figcaption>淨化塊</figcaption></figure><figure><img src="${P}tri-bowl.webp" alt=""><figcaption>驅蟲粉</figcaption></figure></div>`,
    body: `<div class="chips"><span>除味</span><span>調濕</span><span>驅蟲</span><span>可回歸土壤</span></div>`,
    d: "香灰本身有細小孔隙，能吸附氣味與濕氣。我們把它做成兩種日常用品，並以實際製作與使用來驗證可行性。" },
  { h: "建立完整循環", fig: `<div class="pl-ring"><img src="${P}tri-icons.webp" alt=""></div>`,
    body: `<ol class="ring4"><li>回收</li><li>再製</li><li>使用</li><li>回歸自然</li></ol>`,
    d: "不只是做一個產品，而是讓每一個環節都接得起來：從廟宇回收、工坊再製、居家使用，到回歸土壤長出花，再回到下一次祈願。" },
  { h: "連結信仰文化", fig: `<div class="pl-gods">${DEITIES.map(d => `<figure style="--c:${d.color}"><img src="assets/deity-${d.id}.png" alt=""><figcaption>${d.name}</figcaption></figure>`).join("")}</div>`,
    body: `<div class="chips">${DEITIES.map(d => `<span style="--c:${d.color}">${d.name} × ${d.flower}</span>`).join("")}</div>`,
    d: "香灰來自信仰，所以設計也回到信仰：四位常見神明各配一種花與顏色，放在包裝、書冊與網站裡，讓再利用不只是環保，也是一份祝福。" }
];
const aimB = $$("#aims button"), plate = $("#aimPlate");
function aimSet(i) {
  const a = AIM[i]; aimB.forEach(b => b.classList.toggle("on", +b.dataset.i === i));
  plate.innerHTML = `<p class="pl-no">0${i + 1} / 04</p><div class="pl-fig">${a.fig}</div><h3>${a.h}</h3>${a.body}<p class="pl-d">${a.d}</p>`;
  plate.classList.remove("in"); void plate.offsetWidth; plate.classList.add("in");
}
aimB.forEach(b => b.addEventListener("click", () => aimSet(+b.dataset.i)));
aimSet(0);

const TA = [
  { k: "主要對象", h: "40–60 歲・有固定拜拜習慣", fig: `${P}mz-temple.webp`, p: "有固定拜拜習慣、重視家庭平安，也在意生活環境與居家氣味的族群。",
    scene: ["初一十五到廟裡上香", "家中神明廳天天點香", "在意鞋櫃、衣櫃的氣味"], give: ["淨化塊：讓拜拜留下的灰回到自己家", "驅蟲粉符包：熟悉的符，也真的有用"] },
  { k: "次要對象", h: "文創・香氛使用者", fig: "assets/giftbox.jpg", p: "喜歡具有文化故事的生活小物，願意為設計與永續理念買單的年輕族群。",
    scene: ["逛文創市集、選禮物", "喜歡香氛與居家小物", "對廟宇文化好奇但不熟"], give: ["四款神明禮盒：有故事的送禮選擇", "神明書冊與網站：先認識，再參與"] }
];
const taB = $$("#taSw button"), taC = $("#taCard");
function taSet(i) {
  const t = TA[i]; taB.forEach(b => { b.classList.toggle("on", +b.dataset.i === i); b.setAttribute("aria-selected", +b.dataset.i === i); });
  taC.innerHTML = `<div class="ta-fig"><img src="${t.fig}" alt=""></div><small>${t.k}</small><h3>${t.h}</h3><p>${t.p}</p>
  <div class="ta-cols"><div><b>可能的情境</b><ul>${t.scene.map(s => `<li>${s}</li>`).join("")}</ul></div><div><b>灰燼生花給他們</b><ul>${t.give.map(s => `<li>${s}</li>`).join("")}</ul></div></div>`;
  taC.classList.remove("in"); void taC.offsetWidth; taC.classList.add("in");
}
taB.forEach(b => b.addEventListener("click", () => taSet(+b.dataset.i)));
taSet(0);
})();
