/* 灰燼生花 Ashes into Bloom — 互動腳本 */
(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
let prayIdx = 0, topic = "平安健康", burning = false, prayReady = false;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;

/* ======================= 資料 ======================= */
const DEITIES = [
  { id: "mazu", name: "媽祖", en: "Mazu · Guardian of the Sea", num: "壹", color: "#5fb3c2",
    tags: ["平安", "守護", "海浪", "鳳冠"], duty: "護海・保平安・消災解厄", core: "守護",
    symbols: "海浪、鳳冠、祥雲、令旗", flower: "白雛菊", mean: "純潔、希望與守護", temple: "白沙屯拱天宮",
    short: "平安・守護", wishes: "平安健康",
    desc: "媽祖是海上守護與平安的象徵，與進香、巡境及沿途守護的信仰記憶相連。線稿以海浪、祥雲與鳳冠為靈感；代表花白雛菊，呼應純淨、安定與平安的祝願。" },
  { id: "caishen", name: "財神", en: "Caishen · God of Wealth", num: "貳", color: "#d7b43e",
    tags: ["財運", "豐盛", "元寶", "聚寶盆"], duty: "招財・事業・守護地方", core: "財富",
    symbols: "銅錢、金元寶、聚寶盆", flower: "金盞花", mean: "財富與繁榮", temple: "南山福德宮",
    short: "財運・豐盛", wishes: "財運事業",
    desc: "財神象徵財富、豐盛與對生活順遂的期盼。以元寶、聚寶盆與流動的金色線條發想，傳達聚集、累積與生生不息；金盞花溫暖明亮的金黃，呼應豐收與祝福。" },
  { id: "yuelao", name: "月老", en: "Yue Lao · Matchmaker under the Moon", num: "參", color: "#e6a9b5",
    tags: ["姻緣", "紅線", "相遇", "陪伴"], duty: "姻緣・感情・人際關係", core: "緣分",
    symbols: "紅線、結繩、交會的線條", flower: "滿天星", mean: "緣分與陪伴", temple: "霞海城隍廟",
    short: "姻緣・相遇", wishes: "感情姻緣",
    desc: "月老代表緣分、相遇與人與人之間的連結。以紅線與交會的細線表現緣分牽引；滿天星細小的花朵簇擁成群，象徵陪伴、珍惜與連結。" },
  { id: "wenchang", name: "文昌帝君", en: "Wenchang · Patron of Learning", num: "肆", color: "#3aa08f",
    tags: ["學業", "智慧", "文運", "書卷"], duty: "學業・考試・智慧・事業升遷", core: "智慧",
    symbols: "毛筆、書卷、文星", flower: "勿忘草", mean: "智慧與記憶", temple: "臺北市文昌宮",
    short: "學業・智慧", wishes: "學業考試",
    desc: "文昌帝君與學習、文運及知識的累積相關。以筆墨、書卷與整齊的線性紋樣，呈現專注、沉澱與持續成長；勿忘草細緻的花形，呼應記憶與長久的累積。" }
];

const POEMS = {
mazu:[["海上明燈","風起自有歸航時|雲散終見月光明|心若安然隨處好|前方自有指引燈","先安定自己的心，一步一步走向光亮。"],
["風平浪靜","暫時風浪不須驚|靜待潮平海自清|一念安穩心有定|花開仍是好光景","困難終將過去，給自己一點時間，事情會逐漸明朗。"],
["安然生花","不求一路無風雨|只願心中有晴天|一縷清香寄平安|靜待新芽破土間","照顧好自己，就是迎向新開始的力量。"],
["曙光初現","暗夜將盡曉光來|心中所盼莫疑猜|步步踏實向前走|好事終會入門來","迎來轉機——別忘了，你仍然可以重新出發。"],
["守候花開","花有花期莫心急|潮有潮汐自有時|願將煩憂交清風|靜看希望長成詩","不必催促每一件事，讓希望慢慢成形。"],
["一路有光","漫漫長路不孤單|一點微光照心間|只要初心仍未改|終能走過萬重山","即使步伐很慢，也值得肯定自己。"],
["雨後新晴","細雨洗去舊塵埃|新枝含露待春來|昨日憂愁隨水去|今朝仍可再花開","過去的陰霾，不會定義你的明天。"],
["福至心安","心安便是好時節|平凡日子也成詩|珍惜身邊微小福|日日皆有新花枝","留心生活中的小小美好。"]],
caishen:[["財源漸進","一分耕耘一分收|積少成多自有秋|莫羨他人花滿樹|自家枝上果盈稠","穩健耕耘、細心理財，讓成果逐步累積。"],
["事業開展","前路雖長莫畏難|躬身實幹路自寬|機會常藏尋常處|一朝把握見新天","保持準備，遇見機會時勇敢踏出一步。"],
["小財成豐","點滴積蓄聚成河|不急不躁好收穫|今日種下勤儉種|他日枝頭果實多","每一次踏實的選擇，都在為未來打底。"],
["財路漸明","迷霧散去見前程|細理收支心自明|守住初心勤規劃|財來更要惜財情","做好規劃、量入為出，讓努力更有方向。"],
["努力有成","付出未必即時收|根深方能枝葉稠|莫把今日微光小|明日也許滿山秋","成果需要時間，請繼續相信自己的累積。"],
["貴在把握","良機來時莫怯步|細看方向再啟程|心有準備手有力|自能開出滿枝春","想清楚方向後，踏實行動就是好開始。"],
["豐足有餘","倉有餘糧心有光|手留餘裕路更長|懂得珍惜與分享|福氣常在日常旁","珍惜所得，也把善意分享給身邊的人。"],
["花開有果","春種一粒希望籽|秋收滿園努力果|願你腳下皆有路|所行之處漸豐碩","把願望化成計畫，讓每一步都靠近目標。"]],
wenchang:[["勤學有成","書山不怕路迢迢|日日勤耕自有招|莫問花開何日到|心中有學筆生毫","每天前進一點，知識會慢慢長成力量。"],
["沉心致遠","雜念如煙隨風散|一字一句細心看|今日多添一分懂|明朝落筆自心安","把注意力放回眼前的一小步。"],
["思路漸明","難題暫擱莫心慌|換個角度見新章|思緒沉澱雲自散|靈光一現有方向","休息、整理，再用新的角度思考。"],
["下筆有神","胸有累積筆有光|千思萬緒化文章|不求一字驚天地|但願真心落紙上","相信自己的準備，將想法一步步寫出來。"],
["日日精進","今日比昨日更明|一點一滴皆有成|不因慢步輕自己|長路終由腳下行","不必和別人比較，自己的成長同樣珍貴。"],
["考場從容","平日所學藏心間|臨場先把呼吸安|看清題意從容答|一筆一畫寫心安","先深呼吸、看清題目，再展現平日所學。"],
["求知有光","一頁翻開一片天|一問深究一寸前|求知不止於答案|沿途風景亦成篇","每一次提問，都能帶你走向新的理解。"],
["夢想發芽","心中有夢便播種|手裡有書勤耕耘|莫愁花期尚未至|你的春天正成形","持續準備，你正在靠近想去的地方。"]],
yuelao:[["良緣將近","緣分未必急著來|真心值得細心待|當你學會愛自己|花開也有相逢時","先好好照顧自己，也為新的相遇留一扇窗。"],
["雙花相映","一花獨放有清香|兩心相惜更悠長|不求朝夕皆如願|只願真誠共暖陽","好的關係需要真誠，也需要彼此理解。"],
["緣起於心","不必刻意追風去|做好自己待花期|真心自有相逢處|緣來惜緣莫遲疑","不必勉強迎合，真實的自己值得被看見。"],
["情意相通","心中有話慢慢說|不讓猜疑結成鎖|若能傾聽也理解|平凡日子亦如歌","多一分聆聽與理解，關係就多一分溫度。"],
["先愛自己","不因孤單折花枝|不為迎合改初心|當你心中春意暖|自有清香識你人","不必為了被愛而失去自己。"],
["舊結漸解","往事如煙不必留|心寬方可納新秋|願把遺憾化成土|養出溫柔再回眸","讓過去成為養分，而不是困住自己的理由。"],
["相伴成長","好的情意如花園|需要真心日日添|你願聆聽我願懂|並肩走過四季天","長久的陪伴，來自一次次真心的照顧。"],
["希望有約","緣深緣淺皆成課|聚散來去莫蹉跎|願你仍信真心在|花開之日遇溫柔","不論此刻如何，都值得期待溫柔的相遇。"]]
};

const CYCLE = [
  { name: "焚香", en: "Burn", title: "焚香・寄託心願", desc: "信仰儀式是一切的起點。一炷香點燃，心願隨香煙升起；燃盡之後，留下細細的灰——那是祝福完成使命的痕跡。" },
  { name: "收灰", en: "Collect", title: "收灰・承接餘燼", desc: "以線香座承接香灰，並與廟宇合作集中收集。原本被清理、掩埋的香灰，在這裡被好好地留了下來。" },
  { name: "再製", en: "Remake", title: "再製・灰的第二生", desc: "香灰經過篩選與調配，壓製成 7 公分見方的淨化塊；細緻的粉末則製成天然驅蟲粉，延長材料的生命週期。" },
  { name: "日常", en: "Daily", title: "日常・安靜陪伴", desc: "淨化塊放在衣櫃、鞋櫃、書桌或車內，吸附氣味、調節濕氣。信仰留下的材料，以另一種形式回到生活。" },
  { name: "回歸", en: "Return", title: "回歸・化作養分", desc: "使用完畢後敲碎，香灰中的鉀、磷、鈣等礦物質，可作為土壤的養分（依產品安全說明處理）。" },
  { name: "生花", en: "Bloom", title: "生花・循環再啟", desc: "禮盒化為花盆，種子在灰中發芽。花開之時，又是新的祈願——灰燼生花，循環不息。" }
];

const PLACES = [
  "衣物收納處容易悶濕，淨化塊吸附異味、調節濕氣，讓衣物保持乾爽。",
  "鞋櫃是氣味最集中的角落，一塊淨化塊，就能讓開門時少一點尷尬。",
  "放在書桌一角，既是除味的小物，也是提醒自己靜心的日常儀式。",
  "車內空間小、溫差大，淨化塊幫助吸附氣味與濕氣，讓每段路程更清爽。"
];
const PINS = [
  ["包裝｜灰燼與山水", "黑色紙材上，以香灰般的筆觸堆疊出山景，搭配神明代表花的細緻線稿與燙金標準字。"],
  ["淨化塊｜7 cm 方塊", "以香灰為主要原料壓製，保留材料粗糙、溫潤的質地；簡約的方形輪廓，讓它安靜地融入空間。"],
  ["花草｜點綴與記憶", "塊體表面點綴乾燥花草，呼應「生花」的意象——灰燼之中，仍有花的痕跡。"]
];
const LAYERS = [
  "神明故事的立體紙景，以前、中、後景堆疊出場景層次；開盒之後，紙景仍可留作展示與收藏。",
  "中層隔板將故事場景與產品分開，讓開盒的節奏更有秩序，也保護下層的淨化塊。",
  "下層收納香灰淨化塊、種子、土壤與驅蟲粉。淨化塊用完敲碎成為養分，盒子化為花盆，種下新的花。"
];

/* ======================= 開場 ======================= */
const loader = $("#loader"), burn = $("#loaderBurn"), num = $("#loaderNum");
let loaded = false;
function finishLoad() {
  if (loaded) return; loaded = true;
  loader.classList.add("done");
  document.body.classList.remove("is-loading");
  document.body.classList.add("ready");
  heroReveal();
}
(function runLoader() {
  if (RM) { finishLoad(); return; }
  const t0 = performance.now(), D = 1800;
  const step = t => {
    const p = clamp((t - t0) / D, 0, 1);
    burn.style.height = (p * 40) + "px";
    loader.style.setProperty("--burn", (p * 40) + "px");
    $(".loader-ember").style.top = (p * 40) + "px";
    num.textContent = String(Math.round(p * 100)).padStart(2, "0");
    if (p < 1 && !loaded) requestAnimationFrame(step); else setTimeout(finishLoad, 250);
  };
  requestAnimationFrame(step);
  loader.addEventListener("click", finishLoad);
  setTimeout(finishLoad, 3200); // rAF 被暫停時的保險
})();

function heroReveal() {
  const logo = $(".hero-logo");
  if (RM) { logo.style.setProperty("--rv", 1.2); return; }
  const t0 = performance.now(), D = 2600;
  const f = t => { const p = clamp((t - t0) / D, 0, 1); const e = 1 - Math.pow(1 - p, 3);
    logo.style.setProperty("--rv", (e * 1.25).toFixed(3)); if (p < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}

/* ======================= 香煙粒子 ======================= */
const cv = $("#smoke"), ctx = cv.getContext("2d");
let W = 0, H = 0, DPR = 1;
const parts = [], flecks = [];
const emitters = new Map(); // name -> {x,y,rate,spread,size,active}
let mouse = { x: -999, y: -999, vx: 0, vy: 0, t: 0 };
let tone = "dark";

function makeSprite(rgb) {
  const s = document.createElement("canvas"); s.width = s.height = 128;
  const g = s.getContext("2d"), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, `rgba(${rgb},.55)`); gr.addColorStop(.4, `rgba(${rgb},.22)`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return s;
}
const spriteLight = makeSprite("226,221,212"), spriteDark = makeSprite("74,69,64");

function resize() {
  DPR = 1; // 煙霧本身是柔邊，不需高解析，省效能
  W = innerWidth; H = innerHeight;
  cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
}
resize(); addEventListener("resize", resize);

function spawn(x, y, o = {}) {
  if (parts.length > 220) return;
  parts.push({ x, y, vx: (o.vx || 0) + (Math.random() - .5) * (o.spread || .3), vy: (o.vy ?? -0.55) - Math.random() * .5,
    r: (o.size || 10) * (.6 + Math.random() * .8), gr: o.grow || .16, life: 0, max: (o.life || 260) * (.7 + Math.random() * .6),
    a: o.alpha || .5, seed: Math.random() * 1000, tint: o.tint || null });
}
for (let i = 0; i < 70; i++) flecks.push({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, s: Math.random() * 1.6 + .4,
  vy: Math.random() * .35 + .1, ph: Math.random() * 6.28, a: Math.random() * .5 + .2 });

addEventListener("pointermove", e => {
  const now = performance.now(), dt = Math.max(16, now - mouse.t);
  mouse.vx = (e.clientX - mouse.x) / dt * 16; mouse.vy = (e.clientY - mouse.y) / dt * 16;
  if (mouse.x < -900) { mouse.vx = mouse.vy = 0; }
  mouse.x = e.clientX; mouse.y = e.clientY; mouse.t = now;
  if (e.pointerType === "mouse" && !RM) {
    const sp = Math.hypot(mouse.vx, mouse.vy);
    if (sp > 2 && Math.random() < .55) spawn(mouse.x, mouse.y, { size: 7, life: 120, alpha: .28, vx: mouse.vx * .04, vy: -.3, grow: .22 });
  }
}, { passive: true });

let tick = 0;
function frame() {
  tick++;
  ctx.clearRect(0, 0, W, H);
  const sprite = tone === "light" ? spriteDark : spriteLight;
  // emitters
  emitters.forEach(em => {
    if (!em.active) return;
    em.acc = (em.acc || 0) + em.rate;
    while (em.acc >= 1) { em.acc--; spawn(em.x + (Math.random() - .5) * 2, em.y, em); }
  });
  // ambient wisps from bottom
  if (tick % 22 === 0) spawn(Math.random() * W, H + 40, { size: 40, life: 520, alpha: .1, vy: -.35, grow: .12, spread: .4 });
  const t = tick * .012;
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.life++;
    const k = p.life / p.max;
    if (k >= 1 || p.y < -120) { parts.splice(i, 1); continue; }
    // 搖曳的卷曲氣流
    const curl = Math.sin(p.y * .012 + t + p.seed) * .22 + Math.sin(p.y * .031 - t * 1.7 + p.seed * .5) * .12;
    p.vx += curl * .06;
    // 游標擾動
    const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
    if (d2 < 14000) { const f = (1 - d2 / 14000) * .09; p.vx += mouse.vx * f * .25 + dx * .0015; p.vy += mouse.vy * f * .25; }
    p.vx *= .985; p.vy *= .995; p.vy -= .002;
    p.x += p.vx; p.y += p.vy; p.r += p.gr;
    const alpha = p.a * Math.sin(Math.PI * Math.min(1, k * 1.15)) * (k < .08 ? k / .08 : 1);
    ctx.globalAlpha = Math.max(0, alpha);
    const s = p.r * 2.4;
    ctx.drawImage(sprite, p.x - s / 2, p.y - s / 2, s, s);
  }
  // 飄落的灰
  ctx.globalAlpha = 1;
  ctx.fillStyle = tone === "light" ? "rgba(74,69,64,.55)" : "rgba(196,190,180,.6)";
  for (const f of flecks) {
    f.ph += .02; f.y += f.vy; f.x += Math.sin(f.ph) * .35 + (mouse.vx * .01 * (Math.abs(f.y - mouse.y) < 120 ? 1 : 0));
    if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; }
    if (f.x > W + 5) f.x = -5; if (f.x < -5) f.x = W + 5;
    ctx.globalAlpha = f.a * (.6 + Math.sin(f.ph * 1.7) * .4);
    ctx.fillRect(f.x, f.y, f.s, f.s * .8);
  }
  mouse.vx *= .9; mouse.vy *= .9;
  if (document.hidden) { setTimeout(() => requestAnimationFrame(frame), 400); return; }
  requestAnimationFrame(frame);
}
if (!RM) requestAnimationFrame(frame);

function setEmitter(name, el, opt) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  const em = emitters.get(name) || {};
  Object.assign(em, opt, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
  emitters.set(name, em);
}

/* ======================= 逐字 / 浮現 ======================= */
$$("[data-split]").forEach(el => {
  let i = 0;
  const walk = node => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        [...n.textContent].forEach(c => {
          if (!c.trim()) { frag.append(c); return; }
          const s = document.createElement("span"); s.className = "ch"; s.style.setProperty("--i", i++); s.textContent = c; frag.append(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== "BR") walk(n);
    });
  };
  walk(el);
});
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target);
    $$("[data-count]", e.target).forEach(countUp); if (e.target.matches("[data-count]")) countUp(e.target); }
}), { threshold: .18, rootMargin: "0px 0px -6% 0px" });
$$("[data-split],.reveal").forEach(el => io.observe(el));

function countUp(el) {
  if (el.dataset.done) return; el.dataset.done = 1;
  const to = +el.dataset.count, sep = el.hasAttribute("data-sep"), D = 1800, t0 = performance.now();
  const fmt = v => sep ? Math.round(v).toLocaleString("en-US") : Math.round(v);
  if (RM) { el.textContent = fmt(to); return; }
  const f = t => { const p = clamp((t - t0) / D, 0, 1), e = 1 - Math.pow(1 - p, 4); el.textContent = fmt(to * e); if (p < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}

/* ======================= 頁首 / 捲動 ======================= */
const top = $("#top"), nav = $("#topNav"), menuBtn = $("#menuBtn");
menuBtn.addEventListener("click", () => {
  const o = nav.classList.toggle("open"); document.body.classList.toggle("menu-open", o); menuBtn.setAttribute("aria-expanded", o);
});
$$("a", nav).forEach(a => a.addEventListener("click", () => { nav.classList.remove("open"); document.body.classList.remove("menu-open"); menuBtn.setAttribute("aria-expanded", false); }));

const sections = $$("main > section");
const navLinks = $$("a", nav);
const imStick = $("#imStick"), imAsh = $("#imAsh"), imEmber = $("#imEmber"), imLabel = $("#imLabel");
const heroIncense = $(".hi-ember");
const cycleSec = $("#cycle");
const finaleImg = $(".finale-flowers img"), finale = $("#finale");
const productFig = $("#productFig");

function onScroll() {
  const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
  const p = clamp(y / max, 0, 1);
  top.classList.toggle("scrolled", y > 40);
  // 右側的香：越捲越短
  imStick.style.top = (p * 100) + "%";
  imEmber.style.top = (p * 100) + "%";
  imAsh.style.height = Math.min(p * 100, 22) + "%";
  imAsh.style.top = Math.max(0, p * 100 - 22) + "%";
  imLabel.textContent = "燃 " + String(Math.round(p * 100)).padStart(2, "0");
  // 目前區塊與明暗
  const mid = innerHeight * .45;
  let cur = sections[0];
  for (const s of sections) { const r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) cur = s; }
  let t = cur.dataset.tone || "dark";
  if (cur === cycleSec) t = cycleProg > .55 ? "light" : "dark";
  tone = t;
  document.body.classList.toggle("on-light", t === "light");
  navLinks.forEach(a => a.classList.toggle("cur", a.getAttribute("href") === "#" + cur.id));
  // hero 香煙
  const hr = $("#hero").getBoundingClientRect();
  setEmitter("hero", heroIncense, { active: hr.bottom > 100 && innerWidth > 820, rate: .55, size: 9, life: 300, alpha: .42, vy: -.9, spread: .12, grow: .2 });
  updateCycle();
  // 結語花開
  const fr = finale.getBoundingClientRect();
  const fp = clamp(1 - (fr.top + fr.height * .35) / innerHeight, 0, 1);
  finaleImg.style.setProperty("--fp", fp.toFixed(3));
}
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", onScroll);

/* 商品圖微視差 */
productFig.addEventListener("pointermove", e => {
  const r = productFig.getBoundingClientRect();
  productFig.style.setProperty("--px", ((e.clientX - r.left) / r.width - .5) * -16 + "px");
  productFig.style.setProperty("--py", ((e.clientY - r.top) / r.height - .5) * -16 + "px");
});
productFig.addEventListener("pointerleave", () => { productFig.style.setProperty("--px", "0px"); productFig.style.setProperty("--py", "0px"); });

/* ======================= 貳 灰之色 ======================= */
const sws = $$(".sw");
sws.forEach(b => b.addEventListener("click", () => { sws.forEach(x => x.classList.toggle("on", x === b)); }));
sws[2].classList.add("on");

/* ======================= 參 四神四花 ======================= */
const root = document.documentElement;
const dzList = $("#dzList"), dzStage = $("#dzStage"), dzDeity = $("#dzDeity"), dzFlower = $("#dzFlower"), dzNum = $("#dzNum"), dzInfo = $("#dzInfo");
let current = 0;
DEITIES.forEach((d, i) => {
  const li = document.createElement("li");
  li.innerHTML = `<button role="tab" aria-selected="${i === 0}" data-i="${i}"><b>0${i + 1}</b><span>${d.name}</span><small>${d.short}</small></button>`;
  dzList.append(li);
});
const tabs = $$("button", dzList);
tabs.forEach(b => b.addEventListener("click", () => selectDeity(+b.dataset.i)));
dzList.addEventListener("keydown", e => {
  if (!["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"].includes(e.key)) return;
  e.preventDefault(); const n = (current + (e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : 3)) % 4; selectDeity(n); tabs[n].focus();
});
$$(".dz-toggle button").forEach(b => b.addEventListener("click", () => {
  $$(".dz-toggle button").forEach(x => x.classList.toggle("on", x === b));
  dzStage.classList.toggle("view-flower", b.dataset.view === "flower");
}));

function renderInfo(d) {
  dzInfo.innerHTML = `<div class="di-anim">
    <p class="di-en">${d.en}</p>
    <h3 class="di-name">${d.name}</h3>
    <div class="di-tags">${d.tags.map(t => `<span>${t}</span>`).join("")}</div>
    <dl class="di-rows">
      <div><dt>信仰職能</dt><dd>${d.duty}</dd></div>
      <div><dt>核心價值</dt><dd>${d.core}</dd></div>
      <div><dt>視覺符號</dt><dd>${d.symbols}</dd></div>
      <div><dt>代表花</dt><dd><b>${d.flower}</b>${d.mean}</dd></div>
      <div><dt>代表廟宇</dt><dd>${d.temple}</dd></div>
    </dl>
    <p class="di-desc">${d.desc}</p>
    <a class="btn" href="#pray" data-pray="${DEITIES.indexOf(d)}">向${d.name}祈願 →</a>
  </div>`;
  $("[data-pray]", dzInfo).addEventListener("click", () => choosePrayDeity(DEITIES.indexOf(d)));
}
function burst(el, color, n = 26) {
  if (RM) return;
  const r = el.getBoundingClientRect();
  for (let i = 0; i < n; i++) spawn(r.left + r.width * (.3 + Math.random() * .4), r.top + r.height * (.2 + Math.random() * .6),
    { size: 14, life: 140, alpha: .35, vy: -.6 - Math.random(), spread: 1.4, grow: .3 });
}
function selectDeity(i, silent) {
  if (i === current && !silent) return;
  current = i; const d = DEITIES[i];
  root.style.setProperty("--accent", d.color);
  if (prayReady && prayIdx !== i && !burning) choosePrayDeity(i);
  tabs.forEach((b, k) => b.setAttribute("aria-selected", k === i));
  if (!silent) burst(dzStage, d.color);
  dzStage.classList.add("out");
  setTimeout(() => {
    dzDeity.src = `assets/deity-${d.id}.png`; dzDeity.alt = d.name + "線稿";
    dzFlower.src = `assets/flower-${d.id}.png`;
    dzNum.textContent = d.num;
    dzStage.classList.remove("out"); dzStage.classList.add("draw");
    void dzDeity.offsetWidth;
    requestAnimationFrame(() => dzStage.classList.remove("draw"));
    renderInfo(d);
  }, silent ? 0 : 520);
}
selectDeity(0, true);

$$("#worryRow button").forEach(b => b.addEventListener("click", () => {
  $$("#worryRow button").forEach(x => x.classList.toggle("on", x === b));
  selectDeity(+b.dataset.d);
  $("#dz").scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "center" });
}));

/* ======================= 肆 線上祈願 ======================= */
const ppDeities = $("#ppDeities"), altar = $("#altar"), altarDeity = $("#altarDeity"), altarFlower = $("#altarFlower"), altarStatus = $("#altarStatus");
const aiStick = $("#aiStick"), aiEmber = $("#aiEmber"), altarAsh = $("#altarAsh");
DEITIES.forEach((d, i) => {
  const b = document.createElement("button");
  b.setAttribute("role", "radio"); b.setAttribute("aria-checked", i === 0); b.style.setProperty("--c", d.color);
  b.innerHTML = `<img src="assets/deity-${d.id}.png" alt=""><span>${d.name}</span><small>${d.short}</small>`;
  b.addEventListener("click", () => choosePrayDeity(i, true));
  ppDeities.append(b);
});
function choosePrayDeity(i, fromPanel) {
  prayIdx = i; const d = DEITIES[i];
  $$("button", ppDeities).forEach((b, k) => b.setAttribute("aria-checked", k === i));
  altarDeity.src = `assets/deity-${d.id}.png`;
  altarFlower.src = `assets/flower-${d.id}.png`;
  root.style.setProperty("--accent", d.color);
  if (current !== i) selectDeity(i, true);
  // 自動帶入對應的祈願方向
  $$("#ppWishes button").forEach(b => b.classList.toggle("on", b.textContent === d.wishes));
  topic = d.wishes;
  if (!burning) altarStatus.textContent = `${d.name}在此，靜心許願`;
}
prayReady = true;
$$("#ppWishes button").forEach(b => b.addEventListener("click", () => {
  $$("#ppWishes button").forEach(x => x.classList.toggle("on", x === b)); topic = b.textContent;
}));

const holdBtn = $("#holdBtn"), holdRing = $("#holdRing"), holdTxt = $("#holdTxt");
const RING = 232.5, HOLD_MS = 1600, BURN_MS = 4200;
let holdT0 = 0, holding = false, holdRAF;
function holdStart(e) {
  if (burning || holding) return;
  if (e && e.type === "pointerdown") { holdBtn.setPointerCapture?.(e.pointerId); }
  holding = true; holdT0 = performance.now(); holdBtn.classList.add("pressing");
  altarStatus.textContent = "點香中……";
  const f = t => {
    if (!holding) return;
    const p = clamp((t - holdT0) / HOLD_MS, 0, 1);
    holdRing.style.strokeDashoffset = RING * (1 - p);
    if (p > .35) altar.classList.add("lit");
    if (p >= 1) { holding = false; holdBtn.classList.remove("pressing"); startBurn(); return; }
    holdRAF = requestAnimationFrame(f);
  };
  holdRAF = requestAnimationFrame(f);
}
function holdEnd() {
  if (!holding) return;
  holding = false; cancelAnimationFrame(holdRAF); holdBtn.classList.remove("pressing");
  holdRing.style.transition = "stroke-dashoffset .5s"; holdRing.style.strokeDashoffset = RING;
  setTimeout(() => holdRing.style.transition = "", 500);
  altar.classList.remove("lit");
  altarStatus.textContent = "再按久一點，讓香點燃";
}
holdBtn.addEventListener("pointerdown", holdStart);
["pointerup", "pointercancel", "pointerleave"].forEach(ev => holdBtn.addEventListener(ev, holdEnd));
holdBtn.addEventListener("keydown", e => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); holdStart(); } });
holdBtn.addEventListener("keyup", e => { if (e.key === " " || e.key === "Enter") holdEnd(); });
holdBtn.addEventListener("contextmenu", e => e.preventDefault());

function startBurn() {
  burning = true; holdBtn.disabled = true; holdTxt.textContent = "燃香中";
  altar.classList.add("lit", "burning");
  altarStatus.textContent = "讓心願，隨香煙升起";
  const t0 = performance.now(), H0 = 180;
  const f = t => {
    const p = clamp((t - t0) / BURN_MS, 0, 1);
    aiStick.style.setProperty("--h", (H0 * (1 - p * .62)) + "px");
    altarAsh.style.setProperty("--ash", (4 + p * 12) + "px");
    setEmitter("altar", aiEmber, { active: p < 1 && !RM, rate: .9, size: 10, life: 280, alpha: .5, vy: -1, spread: .15, grow: .22 });
    if (p > .35 && p < .9 && Math.random() < .06) spawn(innerWidth * Math.random(), innerHeight + 30, { size: 50, life: 400, alpha: .14, vy: -.8 });
    if (p < 1) requestAnimationFrame(f); else bloom();
  };
  requestAnimationFrame(f);
}
let lastFortune = null;
function bloom() {
  emitters.get("altar") && (emitters.get("altar").active = false);
  altar.classList.add("bloom"); altar.classList.remove("lit");
  altarStatus.textContent = "香煙化花・希望新生";
  burst(altar, DEITIES[prayIdx].color, 40);
  setTimeout(showFortune, RM ? 200 : 1900);
}
const cn = ["一", "二", "三", "四", "五", "六", "七", "八"];
function showFortune() {
  const d = DEITIES[prayIdx], pool = POEMS[d.id], n = Math.floor(Math.random() * pool.length), [title, poem, explain] = pool[n];
  lastFortune = { d, n, title, poem, explain, wish: $("#wishText").value.trim(), topic };
  $("#fNo").textContent = `第 ${cn[n]} 籤`;
  $("#fTitle").textContent = title;
  $("#fDeity").textContent = `${d.name} · ${topic}`;
  $("#fCard").style.setProperty("--fc", d.color);
  $("#fExplain").textContent = explain;
  $("#fWish").textContent = lastFortune.wish ? `你的心願：${lastFortune.wish}` : "";
  $("#fPoem").innerHTML = poem.split("|").map((l, i) => `<span style="transition-delay:${.3 + i * .35}s">${l}</span>`).join("");
  $("#fFlower").src = `assets/flower-${d.id}.png`;
  $("#fFlowerName").textContent = d.flower; $("#fFlowerMean").textContent = d.mean;
  const fo = $("#fortune"); fo.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => fo.classList.add("show")));
  document.body.style.overflow = "hidden";
  $("#fClose").focus();
}
function closeFortune(reset = true) {
  const fo = $("#fortune"); fo.classList.remove("show"); document.body.style.overflow = "";
  setTimeout(() => { fo.hidden = true; }, 600);
  if (reset) resetAltar();
}
function resetAltar() {
  burning = false; holdBtn.disabled = false; holdTxt.textContent = "長按點香";
  holdRing.style.strokeDashoffset = RING;
  altar.classList.remove("lit", "burning", "bloom");
  aiStick.style.setProperty("--h", "180px"); altarAsh.style.setProperty("--ash", "4px");
  altarStatus.textContent = `${DEITIES[prayIdx].name}在此，靜心許願`;
}
$("#fClose").addEventListener("click", () => closeFortune());
$("#fAgain").addEventListener("click", () => { closeFortune(); $("#pray").scrollIntoView({ behavior: RM ? "auto" : "smooth" }); });
$("#fToCycle").addEventListener("click", () => closeFortune());
$("#fortune").addEventListener("click", e => { if (e.target.id === "fortune") closeFortune(); });
addEventListener("keydown", e => { if (e.key === "Escape" && !$("#fortune").hidden) closeFortune(); });

/* 下載＋分享籤詩 */
$("#fSave").addEventListener("click", () => {
  if (!lastFortune || !window.openSlipShare) return;
  const { d, n, title, poem, explain, wish, topic: tp } = lastFortune;
  const src = `assets/flower-${d.id}.png`;
  window.openSlipShare({
    filename: `灰燼生花_祈願籤_${d.name}_${title}.png`,
    title: "灰燼生花・祈願籤",
    text: `我在「灰燼生花」向${d.name}求得第${cn[n]}籤「${title}」：${poem.split("|").join("，")}。香灰化作花，願你也收到一份祝福。`,
    url: window.slipShareUrl("https://claude.ai/artifact/7fRwuBBrL1YnXb6DtSjgHi"),
    draw: async withFlower => {
      const c = document.createElement("canvas"); c.width = 1200; c.height = 1800;
      await window.loadSlipFonts(title + poem + explain + (wish || "") + d.name + d.flower + d.mean + (tp || ""));
      const fl = withFlower ? await window.loadSlipFlower(src) : null;
      window.drawSlipCard(c.getContext("2d"), 1200, 1800, { no: cn[n], title, poem, explain, wish, deity: d.name, topic: tp, flower: d.flower, mean: d.mean, color: d.color }, fl);
      return c;
    }
  });
});

function wrap(g, text, x, y, maxW, lh) {
  let line = "", yy = y;
  for (const ch of text) { if (g.measureText(line + ch).width > maxW) { g.fillText(line, x, yy); line = ch; yy += lh; } else line += ch; }
  g.fillText(line, x, yy);
}

/* ======================= 伍 香灰循環 ======================= */
const ringNodes = $("#ringNodes"), ringProg = $("#ringProg"), ringHead = $("#ringHead");
const CIRC = 2 * Math.PI * 200;
let cycleProg = 0, cycleStep = -1;
CYCLE.forEach((c, i) => {
  const a = -Math.PI / 2 + i / CYCLE.length * Math.PI * 2, x = 250 + Math.cos(a) * 200, y = 250 + Math.sin(a) * 200;
  const tx = 250 + Math.cos(a) * 246, ty = 250 + Math.sin(a) * 246 + 5;
  const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
  g.setAttribute("class", "rn"); g.dataset.i = i;
  g.innerHTML = `<circle cx="${x}" cy="${y}" r="7"/><text x="${tx}" y="${ty}">${c.name}</text>`;
  g.addEventListener("click", () => jumpCycle(i));
  ringNodes.append(g);
});
const ctList = $("#ctList");
CYCLE.forEach((c, i) => { const li = document.createElement("li"); li.textContent = c.name; li.addEventListener("click", () => jumpCycle(i)); ctList.append(li); });
function jumpCycle(i) {
  const r = cycleSec.getBoundingClientRect(), total = cycleSec.offsetHeight - innerHeight;
  const target = scrollY + r.top + total * ((i + .5) / CYCLE.length);
  scrollTo({ top: target, behavior: RM ? "auto" : "smooth" });
}
const mix = (c1, c2, t) => { const a = c1.match(/\w\w/g).map(h => parseInt(h, 16)), b = c2.match(/\w\w/g).map(h => parseInt(h, 16));
  return "rgb(" + a.map((v, i) => Math.round(lerp(v, b[i], t))).join(",") + ")"; };
function updateCycle() {
  const r = cycleSec.getBoundingClientRect(), total = cycleSec.offsetHeight - innerHeight;
  cycleProg = clamp(-r.top / total, 0, 1);
  // 背景由墨轉為香灰白
  const bgT = clamp((cycleProg - .15) / .75, 0, 1);
  cycleSec.style.setProperty("--cbg", mix("121110", "ece8e1", bgT));
  cycleSec.style.setProperty("--cfg", mix("ece8e1", "141312", clamp((bgT - .44) / .1, 0, 1)));
  ringProg.style.strokeDashoffset = CIRC * (1 - cycleProg);
  const a = -Math.PI / 2 + cycleProg * Math.PI * 2;
  ringHead.setAttribute("cx", 250 + Math.cos(a) * 200); ringHead.setAttribute("cy", 250 + Math.sin(a) * 200);
  $("#ctBar").style.width = (cycleProg * 100) + "%";
  const step = Math.min(CYCLE.length - 1, Math.floor(cycleProg * CYCLE.length));
  if (step !== cycleStep) {
    cycleStep = step; const c = CYCLE[step];
    $$(".rn", ringNodes).forEach((n, k) => n.classList.toggle("on", k <= step));
    $$("li", ctList).forEach((n, k) => n.classList.toggle("on", k === step));
    $("#rcNo").textContent = "0" + (step + 1); $("#rcName").textContent = c.name; $("#rcEn").textContent = c.en;
    $("#ctStep").textContent = `STEP 0${step + 1} / 0${CYCLE.length}`;
    ["#ctTitle", "#ctDesc", ".ring-center"].forEach(s => { const el = $(s); el.classList.remove("ct-anim"); void el.offsetWidth; el.classList.add("ct-anim"); });
    $("#ctTitle").textContent = c.title; $("#ctDesc").textContent = c.desc;
  }
}

/* ======================= 陸 淨化塊 ======================= */
$$("#places button").forEach(b => b.addEventListener("click", () => {
  $$("#places button").forEach(x => x.classList.toggle("on", x === b));
  const t = $("#placeTxt"); t.classList.remove("ct-anim"); void t.offsetWidth; t.classList.add("ct-anim"); t.textContent = PLACES[+b.dataset.p];
}));
const pinCard = $("#pinCard");
$$(".pin").forEach(b => b.addEventListener("click", () => {
  $$(".pin").forEach(x => x.classList.toggle("on", x === b));
  const [h, t] = PINS[+b.dataset.pin];
  pinCard.innerHTML = `<strong>${h}</strong><span>${t}</span>`; pinCard.classList.remove("ct-anim"); void pinCard.offsetWidth; pinCard.classList.add("ct-anim");
}));
const edGrid = $("#edGrid");
DEITIES.forEach((d, i) => {
  const b = document.createElement("a"); b.className = "ed reveal"; b.href = "#deities"; b.style.setProperty("--c", d.color);
  b.style.transitionDelay = (i * .08) + "s";
  b.innerHTML = `<div class="ed-top"><span>0${i + 1}</span><span>${d.core}</span></div><figure class="ed-img"><img src="assets/pack-${d.id}.jpg" alt="${d.name}・${d.flower}款淨化塊包裝：封面與展開" loading="lazy"></figure>
    <div class="ed-bot"><strong>${d.name}款</strong><span>${d.flower}・${d.short}</span><em>認識${d.name} →</em></div>`;
  b.addEventListener("click", () => selectDeity(i));
  edGrid.append(b); io.observe(b);
});
const gb3d = $("#gb3d"), gbDesc = $("#gbDesc");
function setLayer(l) {
  $$("#gbTabs button").forEach(x => x.classList.toggle("on", +x.dataset.l === l));
  $$(".gb-layer").forEach(x => x.classList.toggle("on", +x.dataset.l === l));
  gbDesc.classList.remove("ct-anim"); void gbDesc.offsetWidth; gbDesc.classList.add("ct-anim"); gbDesc.textContent = LAYERS[l];
}
$$("#gbTabs button").forEach(b => b.addEventListener("click", () => setLayer(+b.dataset.l)));
setLayer(0);
// 禮盒隨捲動展開
const gbStage = $("#gbStage");
addEventListener("scroll", () => {
  const r = gbStage.getBoundingClientRect();
  const p = clamp(1 - (r.top + r.height / 2) / innerHeight, 0, 1);
  gb3d.style.setProperty("--sp", (.15 + Math.sin(p * Math.PI) * 1).toFixed(3));
  gb3d.style.transform = `rotateX(${58 - p * 6}deg) rotateZ(${-40 + p * 14}deg)`;
}, { passive: true });

onScroll();
})();
