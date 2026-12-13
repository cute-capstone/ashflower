/* 灰燼生花・三本書冊閱讀器（經書版）
   ‧ 直排、右翻（由左往右翻頁，和線裝經書一樣）
   ‧ 每頁都有版框（四周雙邊）、界欄、書口（魚尾＋書名＋卷次＋頁碼），以 mm 為單位排版：1em ＝ 1 mm
   ‧ 翻頁：一張紙切成 N 條、逐條加大角度，紙會彎；可拖曳、可點、可用鍵盤
   window.BOOK.open(id, scroll) */
window.BOOK = (() => {
const { $, $$, RM, clamp } = window.ASH;
const { BOOKS, POEM } = window.PRINT;
const POEMS = window.ASH_POEMS || {};

/* ---------- 文字工具 ---------- */
const CN = "〇一二三四五六七八九";
const cnDigits = s => String(s).replace(/\d+/g, m => [...m].map(c => CN[c]).join(""));
const cnNum = n => n < 10 ? CN[n] : n === 10 ? "十" : n < 20 ? "十" + CN[n % 10] : CN[Math.floor(n / 10)] + "十" + (n % 10 ? CN[n % 10] : "");
const tv = s => cnDigits(s).replace(/～/g, "至").replace(/\s+/g, "");          // 直排用：數字改漢字
const GODS = /(媽祖|天上聖母|文昌帝君|文昌梓潼帝君|月下老人|月老|城隍爺)/;
// 擡頭：神名另起一行並抬高一格
function taitou(p, cls = "") {
  const parts = tv(p).split(GODS).filter(Boolean), out = []; let buf = "";
  parts.forEach(x => { if (GODS.test(x) && buf) { out.push(buf); buf = x; } else buf += x; });
  if (buf) out.push(buf);
  return out.map((x, i) => `<span class="seg${(i > 0 || GODS.test(x.slice(0, 4))) && GODS.test(x) ? " lift" : ""} ${cls}">${x.replace(GODS, "<b class=\"god\">$1</b>")}</span>`).join("");
}
// 雙行夾注
const jz = s => { s = tv(s); return `<span class="jz" style="--n:${Math.ceil([...s].length / 2)}">${s}</span>`; };
// 圈點
const qd = s => `<em class="qd">${s}</em>`;

/* ---------- 每本書的版面性格 ---------- */
const LOOK = {
  mazu:     { paper: "k", ink: "#e9e4da", acc: "#7cc3cf", vol: "卷一", seal: "潮" },
  wenchang: { paper: "w", ink: "#2a2622", acc: "#2b7a6c", vol: "卷二", seal: "墨" },
  yuelao:   { paper: "k", ink: "#ece4da", acc: "#d0453a", vol: "卷三", seal: "緣" }
};
const SPREADS = ["封面", "扉頁", "序詩", "廟誌", "神名", "傳說", "拉頁", "行器", "供品", "參拜", "籤・結語", "版權", "封底"];
const NOTES = [
  "書口留在外側：魚尾、書名、卷次、頁碼都照線裝書的版心排。翻書由左往右，和經書同一個方向。",
  "右頁只壓一個大字的盲壓；左頁是「牌記」——古書標示刻書者的框，我們拿來寫書名與香灰出處。",
  "八行詩一行一欄，起筆高度一欄比一欄低，像香煙往下沉成灰。",
  "廟宇線稿橫跨兩頁放在天頭；年份用漢字直排，小知識寫成朱色「眉批」，像讀者在書上加的註。",
  "神名頁滿版；傳說遇到神名就另起一行抬高一格——古籍「擡頭」的敬稱寫法。",
  "插畫橫跨整個跨頁，文字寫在一張貼上去的簽條裡，不壓到畫。",
  "拉頁：整本書只有這一跨頁比書大。拉開前後的畫面不同，拉開才看得到全貌。",
  "行器排成多寶格：大小不一的格子，每格一件，象徵寫成雙行夾注。",
  "右頁是「禮單」：一欄一件供品；左頁是「告示」：不宜的供品被朱筆劃掉，理由寫在旁邊。",
  "參拜順序在右、廟宇平面在左；平面上的號碼和右頁一一對應。",
  "一支籤配一段結語——祈願殿的籤詩也從這裡來；結語後蓋上書的朱印。",
  "版權頁：書名、著者、出品、香灰出處、開本與用紙、初版年月，最後蓋上灰燼生花的朱印。",
  "封底只留標誌與一小段話。"
];

/* ---------- 版面元件 ---------- */
const P = (cls, h, paper) => ({ cls, h, paper });
function shuko(b, side, n, title) {   // 書口（版心）：外側一欄
  return `<div class="sk ${side}"><span class="sk-t">${b.glyph}・${b.god}</span><i class="yw"></i><span class="sk-v">${LOOK[b.id].vol}</span><span class="sk-c">${title}</span><i class="yw dn"></i><span class="sk-n">${cnNum(n)}</span></div>`;
}
function frame(b, side, n, title, inner, extra = "") {
  return `<div class="kf ${side} ${extra}">${shuko(b, side, n, title)}<div class="kf-in">${inner}</div></div>`;
}
const seal = (t, cls = "") => `<span class="seal ${cls}">${[...t].map(c => `<i>${c}</i>`).join("")}</span>`;
const span = (src, side, style = "") => `<div class="span ${side}" style="${style}"><img src="${src}" alt="" draggable="false"></div>`;

/* ---------- 條碼（EAN-13，書號為示意） ---------- */
const ean13check = d => { let t = 0; [...d].forEach((c, i) => t += +c * (i % 2 ? 3 : 1)); return (10 - t % 10) % 10; };
const isbnFmt = n => `${n.slice(0, 3)}-${n.slice(3, 6)}-${n.slice(6, 11)}-${n.slice(11, 12)}-${n.slice(12)}`.replace(/-$/, "");
function ean13(d12) {
  const d = d12 + ean13check(d12), L = ["0001101","0011001","0010011","0111101","0100011","0110001","0101111","0111011","0110111","0001011"];
  const G = L.map(c => [...c].map(x => x === "0" ? "1" : "0").reverse().join("")), R = L.map(c => [...c].map(x => x === "0" ? "1" : "0").join(""));
  const P = ["LLLLLL","LLGLGG","LLGGLG","LLGGGL","LGLLGG","LGGLLG","LGGGLL","LGLGLG","LGLGGL","LGGLGL"][+d[0]];
  let bits = "101"; for (let i = 1; i <= 6; i++) bits += (P[i - 1] === "L" ? L : G)[+d[i]];
  bits += "01010"; for (let i = 7; i <= 12; i++) bits += R[+d[i]]; bits += "101";
  const guard = new Set([0, 1, 2, 45, 46, 47, 48, 49, 92, 93, 94]);
  const bars = [...bits].map((b, i) => b === "1" ? `<rect x="${i + 9}" y="0" width="1" height="${guard.has(i) ? 54 : 48}"/>` : "").join("");
  const txt = `<text x="3" y="60">${d[0]}</text><text x="${9 + 3 + 21}" y="60" text-anchor="middle">${d.slice(1, 7)}</text><text x="${9 + 50 + 21}" y="60" text-anchor="middle">${d.slice(7)}</text>`;
  return `<svg class="ean" viewBox="0 0 113 62" aria-label="條碼">${bars}${txt}</svg>`;
}

/* 序詩節奏：[字級, 起筆高度(mm), 與下一行間距(mm), 濃度]——大小與行距不一，讀起來像香煙一縷一縷慢下來 */
const PR = [[5.8, 0, 12, 1], [3.8, 16, 5, .88], [3.8, 28, 14, .82], [4.4, 6, 6, .9], [3.6, 38, 5, .75], [3.6, 50, 15, .7], [3.5, 66, 17, .6], [5.2, 30, 0, 1]];

/* 雲龍紙纖維：長、細、彎，很淡 */
function yunFib() {
  let z = 11, r = () => ((z = (z * 9301 + 49297) % 233280) / 233280), d = "";
  for (let k = 0; k < 90; k++) { const x = r() * 120, y = r() * 170, l = 10 + r() * 30, a = r() * 6.28;
    const p = [0, 1, 2, 3].map(i => [x + Math.cos(a + (r() - .5) * 1.8) * l * i / 3, y + Math.sin(a + (r() - .5) * 1.8) * l * i / 3]);
    d += `<path d="M${p[0].map(v => v.toFixed(1))}C${p[1].map(v => v.toFixed(1))} ${p[2].map(v => v.toFixed(1))} ${p[3].map(v => v.toFixed(1))}" stroke-width="${(.07 + r() * .14).toFixed(2)}" opacity="${(.04 + r() * .1).toFixed(2)}"/>`; }
  return `<svg viewBox="0 0 120 170" fill="none" stroke="#f4f1ea" stroke-linecap="round"><defs><filter id="yb"><feGaussianBlur stdDeviation=".12"/></filter></defs><g filter="url(#yb)">${d}</g></svg>`;
}

/* ---------- 頁面 ---------- */
function pages(b) {
  const L = LOOK[b.id], pg = [];
  const add = (cls, h, paper = L.paper) => pg.push(P(cls, h, paper));

  // 00 封面（在左側，書脊在右）
  add("cover", `<img class="cv-img" src="${b.cover}" alt="" draggable="false">
    <div class="tq"><span class="tq-g">${b.glyph}</span><i class="tq-r"></i><span class="tq-t">${b.god}書冊</span><span class="tq-s">卷${{ mazu: "一", wenchang: "二", yuelao: "三" }[b.id]}<em>${tv(b.sub).replace(/・/g, "　")}</em></span></div>
    <div class="cv-mark"><i></i><span>灰燼生花</span></div>
    ${b.id === "mazu" ? `<div class="vel"><p>${tv(b.motto).replace(/[，、]/g, "　")}</p></div>` : ""}${b.id === "yuelao" ? `<div class="yun">${yunFib()}</div>` : ""}
    ${b.id === "wenchang" ? `<div class="band"><div class="bd-in"><p class="bd-h">落筆成字<br>由墨成章</p><i class="bd-rule"></i><p class="bd-s">內頁抄入宮中香灰<br>一折一頁　展開成卷</p><span class="bd-seal">墨</span></div></div>` : `<div class="bind ${b.id}">${"<i></i>".repeat(4)}</div>`}`, "c");

  // 01 扉頁：右 盲壓大字／左 牌記
  add("fly", `<div class="emb">${b.glyph}</div><p class="fly-s">${tv(b.motto)}</p>`);
  add("", frame(b, "L", 1, "牌記", `<div class="pj">
      <div class="pj-box"><span class="pj-r">${tv("丙午年冬月　灰燼生花")}</span><span class="pj-m">${b.god}書冊</span><span class="pj-l">${b.temple}香灰${qd("敬製")}</span></div>
      ${seal("灰燼生花", "pj-seal")}</div>`, "open"));

  // 02 序詩
  add("", frame(b, "R", 2, "序", `<div class="poem pv">${POEM.map((l, i) => { const r = PR[i] || PR[PR.length - 1]; return `<p style="--fs:${r[0]};--pt:${r[1]};--gap:${r[2]};--op:${r[3]}">${l}</p>`; }).join("")}</div>`, "open"));
  add("", `<img class="smoke-img" src="${PRINT.P("smoke-pile")}" alt="" draggable="false"><img class="stick-img" src="${PRINT.P("stick-line")}" alt="" draggable="false">
    <div class="open-t"><p class="vt sm">${tv(b.open)}</p></div>`);

  // 03 廟誌：天頭線稿橫跨兩頁、年份、眉批
  const yr = tv(b.year);
  add("temple", span(b.templeImg, "R", "") + frame(b, "R", 3, "廟誌", `<div class="yr"><b>${yr}</b><span>${tv(b.place)}・${b.temple}</span></div>
      <div class="vt kz">${b.story.slice(0, 1).map(p => `<p>${tv(p)}</p>`).join("")}</div>`, "low"));
  add("temple", span(b.templeImg, "L", "") + `<div class="mei"><p>${tv(b.tidbit)}</p></div>` + frame(b, "L", 4, "廟誌", `<div class="vt kz">${b.story.slice(1).map(p => `<p>${tv(p)}</p>`).join("")}</div>`, "low"));

  // 04 神名：右滿版名號／左傳說（擡頭）
  add("name " + b.id, `<img class="nm-img" src="${b.name}" alt="${b.god}" draggable="false">`, b.id === "mazu" ? "k" : L.paper);
  add("", frame(b, "L", 6, "傳說", `<h3 class="vh">${tv(b.legendT[0])}</h3><div class="vt kz tt">${taitou(b.legendP[0])}</div>`, "open"));

  // 05 傳說插畫跨頁＋簽條
  const slipT = b.legendT[1] ? b.legendT[1] : "小知識", slipP = b.legendP[1] || b.tidbit2;
  add("legend", span(b.legend, "R"), "k");
  add("legend", span(b.legend, "L") + `<div class="slip"><b>${tv(slipT)}</b><p>${tv(slipP)}</p></div>`, "k");

  // 06 拉頁
  add("", frame(b, "R", 9, "拉頁", `<h3 class="vh">${tv(b.featT)}</h3><div class="vt kz">${b.feat.map(p => `<p>${tv(p)}</p>`).join("")}</div><div class="fo-hint"><b>${b.fold}</b><span>${tv(b.foldT)}</span></div>`, "open"));
  add("fo-page " + b.id, foldFace(b));

  // 07 行器：多寶格
  const cab = (os, side, n) => `<div class="cab ${side}">${os.map((o, i) => `<div class="cell c${i}"><img src="${o.img}" alt="" draggable="false"><div class="cell-t"><b>${o.k}</b>${jz(o.sym)}<span>${o.s}</span></div></div>`).join("")}<div class="cell e1"></div><div class="cell e2"><span>${side === "R" ? "行器" : b.glyph}</span></div></div>`;
  add("", frame(b, "R", 11, "行器", cab(b.objects.slice(0, 2), "R"), "open"));
  add("", frame(b, "L", 12, "行器", cab(b.objects.slice(2), "L"), "open"));

  // 08 供品：禮單／告示
  add("gift " + b.id, frame(b, "R", 13, "供品", `<div class="gl"><div class="gl-h"><span>宜</span><small>${b.god}供品禮單</small></div>
      ${b.yes.map(y => `<div class="gl-i"><img src="${y.img}" alt="" draggable="false"><b>${y.k}</b><small>${tv(y.m)}</small></div>`).join("")}</div>`), b.id === "yuelao" ? "r" : L.paper);
  add("", frame(b, "L", 14, "供品", `<div class="ng"><div class="ng-h">不宜</div>
      ${b.no.map(n => `<div class="ng-i"><figure><img src="${n.img}" alt="" draggable="false"><img class="x" src="${PRINT.P("strike")}" alt=""></figure><b>${n.k}</b>${jz(n.m)}</div>`).join("")}</div>`));

  // 09 參拜：順序＋平面
  add("", frame(b, "R", 15, "參拜", `<div class="rt"><h3 class="vh">參拜次第</h3>${b.route.map((r, i) => `<div class="rt-i" data-i="${i}" style="--i:${i}"><span class="rt-n">${cnNum(i + 1)}</span><b>${r.k.replace("／", "・")}</b><small>${tv(r.t)}</small></div>`).join("")}</div>`));
  add("plan", `<div class="plan-w">${window.PLAN.temple(b, { ink: L.paper === "w" ? "#2a2622" : "#e9e4da", accent: L.acc })}</div><p class="plan-c">${b.temple}・參拜路線示意</p>`);

  // 10 籤＋結語
  const po = (POEMS[b.id] || [])[0] || ["", "", ""];
  add("", `<div class="qian"><div class="qian-in"><span class="q-no">第　一　籤</span><span class="q-t">${po[0]}</span><div class="q-p">${po[1].split("|").map(l => `<p>${l}</p>`).join("")}</div><span class="q-k">上上</span></div><p class="q-c">${po[2]}</p><a class="q-go" href="pray.html">到祈願殿求一支 →</a></div>`);
  add("", `<div class="end"><p class="end-m">${tv(b.motto)}</p><p class="end-b vt sm">香燒完了，灰被收起、篩細、壓成塊，或寫成一張符。${b.temple}的這一撮灰，最後會回到土裡，開出一朵花。</p>${seal(L.seal, "end-seal")}<img class="end-logo" src="${PRINT.P("logo-ash")}" alt="灰燼生花"></div>`);

  // 11 版權頁：書名、著者、出品、版次、規格、香灰出處、版權宣告
  const VOLN = { mazu: "一", wenchang: "二", yuelao: "三" }[b.id];
  const CR = [["書　　名", `${b.god}書冊《${b.glyph}》`], ["叢　　書", `灰燼生花神明書冊　卷${VOLN}`], ["作　　者", "李昕璇、俞婷枚、梁妤婕"],
    ["出　　版", "中國科技大學視覺傳達設計系<br>第二十一屆畢業專題"], ["香灰來源", `${b.temple}（${b.place}）`],
    ["規　　格", `${b.mm[0]} × ${b.mm[1]} 公釐，${b.label}`], ["紙　　材", b.stock], ["裝　　訂", b.bind], ["出版日期", "二〇二六年十二月　初版"]];
  add("colo-pg", frame(b, "R", 19, "版權", `<div class="cp">
      <div class="cp-top"><span class="cp-g">${b.glyph}</span><div class="cp-t"><b>${b.god}書冊</b><small>Ashes into Bloom・Vol. ${VOLN === "一" ? "I" : VOLN === "二" ? "II" : "III"}</small></div></div>
      <p class="cp-mt">${b.motto}</p>
      <dl class="cp-dl">${CR.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
      <div class="cp-ft">${seal("灰燼生花", "cp-seal")}<p>版權所有・翻印必究<br>本書內容及圖像未經同意，不得轉載或重製。<br>© 2026 灰燼生花 Ashes into Bloom</p></div>
    </div>`, "open"));
  add("endp", `<div class="endp-m">${b.glyph}</div>`);

  // 封底（在右側）：標誌、題詞、簡介、系列、條碼（示意）
  const code = { mazu: "978626000001", wenchang: "978626000002", yuelao: "978626000003" }[b.id];
  add("back", `<img class="cv-img" src="${b.cover}" alt="" draggable="false"><img class="bk-logo" src="${PRINT.P("logo-ash")}" alt=""><p class="bk-t">${tv(b.motto)}</p>
    <p class="bk-blurb">${b.temple}的一炷香燒完了。這本書記下這座廟的傳說、供品與參拜次第，也收著從這裡帶回來的香灰——它會被篩細、壓成塊，最後回到土裡，開出一朵花。</p>
    <div class="bk-meta"><span>灰燼生花・神明書冊　卷${VOLN}</span><span>中國科技大學 視覺傳達設計系 第二十一屆畢業專題</span></div>
    <div class="bk-bar"><small>ISBN ${isbnFmt(code + ean13check(code))}</small>${ean13(code)}</div>`, "c");
  return pg;
}

/* ---------- 拉頁 ---------- */
function foldFace(b) {
  const L = LOOK[b.id];
  if (b.id === "mazu") return `<img class="fo-cv" src="${b.feature}" alt="" draggable="false"><p class="fo-lab">拉開・進香路線</p>`;
  if (b.id === "wenchang") return `<img class="fo-cv" src="${b.feature}" alt="" draggable="false"><p class="fo-lab">往上拉・文昌塔</p>`;
  return `<img class="fo-cv" src="${b.couple}" alt="" draggable="false"><p class="fo-lab">推開兩扇門</p>`;
}
let voyageSeed = 7;
function foldExtra(b, W, H) {   // 拉開後出現的部分（加在左頁 slot 上）
  if (b.id === "mazu") {
    const v = window.PLAN.voyage(voyageSeed, { accent: LOOK.mazu.acc }), h = 1000 / 3 * H / W, y0 = 20;
    const pane = k => v.svg(k * 1000 / 3, 1000 / 3, y0, h);
    return `<div class="fo fo-h"><div class="fo-under">${pane(2)}</div>
      <div class="fo-a"><div class="fa f">${pane(1)}</div><div class="fa b"><img class="fo-cv" src="${b.feature}" alt=""><p class="fo-lab">拉開・進香路線</p></div>
        <div class="fo-b"><div class="fa f">${pane(0)}<p class="fo-note">每次拉開，路線都不一樣——神轎的路，由媽祖決定。今年會${v.events.join("、")}。</p></div><div class="fa b"></div></div></div></div>`;
  }
  if (b.id === "wenchang") {
    const lv = ["一層・識字", "二層・讀書", "三層・作文", "四層・應試", "五層・及第", "六層・立身", "七層・行道"];
    return `<div class="fo fo-v"><div class="fo-under"><img class="pg-low" src="${b.pagoda}" alt=""></div>
      <div class="fo-a"><div class="fa f"><img class="pg-up" src="${b.pagoda}" alt=""><ol class="lv">${lv.map(l => `<li>${l}</li>`).join("")}</ol><p class="fo-note">塔身摺在書頁裡，往上拉一層、塔高一層。</p></div><div class="fa b"><img class="fo-cv" src="${b.feature}" alt=""><p class="fo-lab">往上拉・文昌塔</p></div></div></div>`;
  }
  return `<div class="fo fo-d"><div class="fo-under"><img src="${b.feature}" alt=""><p class="fo-note">兩隻手各在一扇門後，紅線從左穿到右——推開門，兩人才在中間相遇。</p></div>
    <div class="door dl"><div class="fa f"><div class="dimg" style="background-image:url(${b.couple})"></div><span class="ring"></span></div><div class="fa b"></div></div>
    <div class="door dr"><div class="fa f"><div class="dimg" style="background-image:url(${b.couple})"></div><span class="ring"></span></div><div class="fa b"></div></div></div>`;
}

/* ---------- 閱讀器狀態 ---------- */
const stage = $("#rdStage"), wrap = $("#bkWrap"), bk = $("#bk");
let book = BOOKS[0], PG = [], s = 0, busy = false, u = 3, single = false, half = "R", unfolded = false;
const NS = 12;                                                   // 最後一個 spread（封底）
const pR = k => k === 0 ? null : PG[2 * k - 1];                  // 右頁
const pL = k => k === NS ? null : PG[2 * k];                     // 左頁
function pageHTML(p, side, n) {
  if (!p) return "";
  return `<div class="pg ${side} ${p.cls}" data-paper="${p.paper}" style="--acc:${LOOK[book.id].acc}" lang="zh-Hant-TW">${p.h}<i class="pg-sh"></i></div>`;
}

/* ---------- 尺寸 ---------- */
// 書要整本落在視窗內：扣掉頁首、上下留白與下方控制列
const topH = () => (document.querySelector(".top") || { offsetHeight: 70 }).offsetHeight;
const fitH = () => Math.max(300, Math.min(innerHeight - topH() - (innerWidth < 700 ? 190 : 150), 860));
function measure() {
  const [mw, mh] = book.mm, sw = stage.clientWidth - (innerWidth < 700 ? 16 : 150), maxH = fitH();
  single = innerWidth < 700;
  // 三本用同一個比例尺顯示（真實大小比例一致）：取三本中最小的 u，月老不會因為書寬而被放大
  u = Math.min(...BOOKS.map(x => Math.min(sw / (single ? x.mm[0] : x.mm[0] * 2), maxH / x.mm[1])), 4.2);
  bk.style.setProperty("--u", u + "px");
  bk.style.setProperty("--W", mw); bk.style.setProperty("--H", mh);
  bk.style.width = mw * 2 * u + "px"; bk.style.height = mh * u + "px";
  wrap.style.height = mh * u + 16 + "px";
  wrap.style.width = (single ? mw : mw * 2) * u + "px";
  place();
}
function place() {   // 闔起來時置中；單頁模式只露出一頁
  const W = book.mm[0] * u; let x = 0;
  if (single) x = (s === 0 ? 0 : s === NS ? -W : half === "R" ? -W : 0);
  else x = s === 0 ? W / 2 : s === NS ? -W / 2 : 0;
  let sc = 1, ty = 0; const Hp = book.mm[1] * u;
  wrap.style.height = Hp + 16 + "px";
  if (unfolded && !single) {
    const sw = stage.clientWidth - 150, maxH = fitH();
    if (book.id === "mazu") { sc = Math.min(1, sw / (4 * W)); x += W * sc; }
    else if (book.id === "wenchang") { sc = Math.min(1, maxH / (2 * Hp)); ty = 1.5 * Hp * sc - Hp / 2; wrap.style.height = 2 * Hp * sc + 16 + "px"; }
  }
  bk.style.transform = `translate(${x}px, ${ty}px) scale(${sc})`;
  bk.classList.toggle("closed", s === 0 || s === NS);
}

/* ---------- 靜態跨頁 ---------- */
function render() {
  const W = book.mm[0];
  bk.innerHTML = `<div class="stk L" style="--n:${NS - s}"></div><div class="stk R" style="--n:${s}"></div>
    <div class="slot L">${pageHTML(pL(s), "L", s)}</div><div class="slot R">${pageHTML(pR(s), "R", s)}</div>
    ${s > 0 && s < NS ? `<i class="gut"></i>` : ""}<i class="cast L"></i><i class="cast R"></i>`;
  bk.dataset.book = book.id; bk.dataset.s = s;
  if (s === 6) { $(".slot.L", bk).insertAdjacentHTML("beforeend", foldExtra(book, W, book.mm[1])); }
  bk.classList.toggle("unf", unfolded);
  $("#foldBtn").hidden = s !== 6;
  $("#foldBtn").textContent = unfolded ? "摺回去" : book.id === "mazu" ? "拉開拉頁" : book.id === "wenchang" ? "往上拉開" : "推開兩扇門";
  $("#rdCount").innerHTML = `<b>${SPREADS[s]}</b><span>${String(s).padStart(2, "0")} / ${NS}</span>`;
  window.ASH.ipSet && window.ASH.ipSet($("#rdIp"), s, NS);
  $("#rdNotes").innerHTML = `<p><span>版面說明</span>${NOTES[s]}</p>`;
  $$("#rdThumbs button").forEach((t, i) => t.classList.toggle("on", i === s));
  $("#rdPrev").disabled = s === 0 && (!single || half === "R");   // 右翻：上一頁在右
  $("#rdNext").disabled = s === NS;
  place();
}
function setUnfold(on) {
  if (s !== 6) return;
  unfolded = on; bk.classList.toggle("unf", on);
  if (on && book.id === "mazu") { voyageSeed = (voyageSeed * 7 + 13) % 997 + 1; const fo = $(".fo", bk); if (fo) { fo.outerHTML = foldExtra(book, book.mm[0], book.mm[1]); requestAnimationFrame(() => bk.classList.add("unf")); } }
  $("#foldBtn").textContent = on ? "摺回去" : book.id === "mazu" ? "拉開拉頁" : book.id === "wenchang" ? "往上拉開" : "推開兩扇門";
  place();
}

/* ---------- 翻頁（彎曲的紙） ---------- */
const N = 10;
let leaf = null, leafDir = 0, strips = [];
function buildLeaf(dir) {   // dir 1：往後讀（左頁翻到右邊）／-1：往回讀（右頁翻到左邊）
  const W = book.mm[0], w = W / N;
  const front = dir > 0 ? pL(s) : pR(s), backP = dir > 0 ? pR(s + 1) : pL(s - 1);
  const fH = pageHTML(front, dir > 0 ? "L" : "R"), bH = pageHTML(backP, dir > 0 ? "R" : "L");
  let html = "";
  for (let k = N - 1; k >= 0; k--) {
    const fOff = dir > 0 ? -(W - (k + 1) * w) : -(k * w);        // 正面：本頁的哪一段
    const bOff = dir > 0 ? -(k * w) : -(W - (k + 1) * w);        // 背面：落地後那一頁的哪一段
    html = `<div class="st" data-k="${k}" style="width:${w + .12}em;${k === 0 ? (dir > 0 ? `left:${W - w}em` : `left:${W}em`) : (dir > 0 ? `left:${-w}em` : `left:${w}em`)}">
      <div class="fc f"><div class="fc-in" style="left:${fOff}em">${fH}</div><i class="lt"></i></div>
      <div class="fc b"><div class="fc-in" style="left:${bOff}em">${bH}</div><i class="lt"></i></div>${html}</div>`;
  }
  leaf = document.createElement("div"); leaf.className = "leaf " + (dir > 0 ? "fw" : "bw"); leaf.innerHTML = html;
  bk.append(leaf); leafDir = dir; strips = $$(".st", leaf);
  // 底下先換成翻過去之後會露出的頁
  if (dir > 0) $(".slot.L", bk).innerHTML = pageHTML(pL(s + 1), "L"); else $(".slot.R", bk).innerHTML = pageHTML(pR(s - 1), "R");
  bk.classList.add("turning");
}
function setLeaf(p) {
  const C = Math.sin(p * Math.PI) * 62, base = p * 180 - C * .4, SUMK = (N - 1) * N / 2, sg = leafDir > 0 ? 1 : -1;
  let acc = 0;
  strips.forEach((st, k) => {
    let r = k === 0 ? base : C * k / SUMK;
    if (acc + r > 180) r = 180 - acc; if (acc + r < 0) r = -acc;
    acc += r; const a = acc * Math.PI / 180, sh = Math.sin(a);
    st.style.transform = `rotateY(${sg * r}deg)`;
    st.style.setProperty("--sh", (sh * .34 + (a > Math.PI / 2 ? .04 : 0)).toFixed(3));
    st.style.setProperty("--hl", (Math.max(0, Math.cos(a)) * sh * .5).toFixed(3));
  });
  bk.style.setProperty("--castL", leafDir > 0 ? (Math.sin(p * Math.PI) * .55).toFixed(3) : (p * .45).toFixed(3));
  bk.style.setProperty("--castR", leafDir > 0 ? (p * .45).toFixed(3) : (Math.sin(p * Math.PI) * .55).toFixed(3));
  bk.style.setProperty("--cp", p.toFixed(3));
}
function endLeaf(done) {
  if (!leaf) return;            // 翻頁途中換了另一本書
  if (done) s += leafDir;
  if (single) half = leafDir > 0 ? "R" : "L";
  leaf.remove(); leaf = null; strips = []; bk.classList.remove("turning");
  bk.style.setProperty("--castL", 0); bk.style.setProperty("--castR", 0);
  render(); busy = false;
}
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function animateLeaf(from, to, ms, cb) {
  if (RM) { setLeaf(to); cb(); return; }
  const t0 = performance.now();
  const step = now => { const t = Math.min(1, (now - t0) / ms); setLeaf(from + (to - from) * ease(t)); if (t < 1) requestAnimationFrame(step); else cb(); };
  requestAnimationFrame(step);
}
function turn(dir, ms = 1150) {
  if (busy) return;
  // 單頁模式：同一個跨頁內只是換到另一半
  if (single && dir > 0 && half === "R" && s > 0 && s < NS) { half = "L"; place(); paperSound(.4); return; }
  if (single && dir < 0 && half === "L" && s > 0 && s < NS) { half = "R"; place(); paperSound(.4); return; }
  if ((dir > 0 && s >= NS) || (dir < 0 && s <= 0)) return;
  if (unfolded) { setUnfold(false); setTimeout(() => turn(dir, ms), 700); return; }
  busy = true; buildLeaf(dir); setLeaf(0); paperSound(1);
  if (dir > 0 && s === 0) bk.classList.add("opening");
  if (!single && ((dir > 0 && s === 0) || (dir < 0 && s === NS))) { bk.classList.remove("closed"); bk.style.transform = "translate(0,0)"; }
  if (!single && ((dir > 0 && s === NS - 1) || (dir < 0 && s === 1))) { const W = book.mm[0] * u; bk.style.transform = `translate(${dir > 0 ? -W / 2 : W / 2}px,0)`; }
  animateLeaf(0, 1, ms, () => { bk.classList.remove("opening"); endLeaf(true); });
}
function go(n) {
  if (busy || n === s) return;
  if (Math.abs(n - s) === 1) { turn(n > s ? 1 : -1); return; }
  // 跳頁：快速連翻
  const dir = n > s ? 1 : -1;
  const hop = () => { if (s === n) return; busy = false; if (unfolded) { unfolded = false; } busy = true; buildLeaf(dir); setLeaf(0); paperSound(.5);
    animateLeaf(0, 1, 380, () => { endLeaf(true); if (s !== n) hop(); }); };
  hop();
}

/* ---------- 拖曳翻頁 ---------- */
let drag = null;
bk.addEventListener("pointerdown", e => {
  if (busy || e.button) return;
  if (e.target.closest("a,button,.fo,.door")) return;
  const r = bk.getBoundingClientRect(), W = r.width / 2, x = e.clientX - r.left;
  const dir = single ? (half === "L" || s === 0 ? 1 : -1) : x < W ? 1 : -1;
  if ((dir > 0 && s >= NS) || (dir < 0 && s <= 0)) return;
  drag = { dir, x0: e.clientX, r, moved: false, p: 0, t: performance.now(), v: 0 };
  bk.setPointerCapture(e.pointerId);
});
bk.addEventListener("pointermove", e => {
  if (!drag) return;
  const dx = e.clientX - drag.x0;
  if (!drag.moved) {
    if (Math.abs(dx) < 6) return;
    if (single && ((drag.dir > 0 && half === "R" && s > 0) || (drag.dir < 0 && half === "L" && s < NS))) { drag = null; return; }
    if (unfolded) { drag = null; return; }
    drag.moved = true; busy = true; buildLeaf(drag.dir); paperSound(.6);
    if (!single && (s === 0 || s === NS)) { bk.classList.remove("closed"); bk.style.transform = "translate(0,0)"; }
  }
  const span = drag.r.width * (single ? 2 : 1);
  const p = clamp((drag.dir > 0 ? dx : -dx) / span * 1.05, 0, 1);
  const now = performance.now(); drag.v = (p - drag.p) / Math.max(1, now - drag.t) * 16; drag.t = now; drag.p = p;
  setLeaf(p);
});
const release = () => {
  if (!drag) return;
  const d = drag; drag = null;
  if (!d.moved) {   // 點一下＝翻頁
    turn(d.dir); return;
  }
  const done = d.p > .42 || d.v > .025;
  animateLeaf(d.p, done ? 1 : 0, (done ? 1 - d.p : d.p) * 900 + 180, () => {
    if (done) endLeaf(true); else { endLeaf(false); }
  });
};
bk.addEventListener("pointerup", release); bk.addEventListener("pointercancel", release);

/* ---------- 紙聲 ---------- */
let AC = null, soundOn = localStorage.getItem("ash.paper") !== "0";
function paperSound(v) {
  if (!soundOn || RM) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const len = .55, buf = AC.createBuffer(1, AC.sampleRate * len, AC.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) { const t = i / d.length; d[i] = (Math.random() * 2 - 1) * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.3)), 2) * (.6 + .4 * Math.sin(t * 60 + Math.random())); }
    const src = AC.createBufferSource(), f = AC.createBiquadFilter(), f2 = AC.createBiquadFilter(), g = AC.createGain();
    src.buffer = buf; f.type = "bandpass"; f.frequency.value = 2600; f.Q.value = .6; f2.type = "highpass"; f2.frequency.value = 700;
    g.gain.value = .07 * v; src.connect(f).connect(f2).connect(g).connect(AC.destination); src.start();
  } catch (e) {}
}
$("#rdSound").addEventListener("click", e => { soundOn = !soundOn; localStorage.setItem("ash.paper", soundOn ? "1" : "0"); e.currentTarget.setAttribute("aria-pressed", soundOn); e.currentTarget.textContent = soundOn ? "紙聲 開" : "紙聲 關"; if (soundOn) paperSound(.6); });
$("#rdSound").setAttribute("aria-pressed", soundOn); $("#rdSound").textContent = soundOn ? "紙聲 開" : "紙聲 關";

/* ---------- 控制 ---------- */
$("#rdNext").addEventListener("click", () => turn(1));    // 書口在左：「下一頁」放左邊
$("#rdPrev").addEventListener("click", () => turn(-1));
$("#foldBtn").addEventListener("click", () => setUnfold(!unfolded));
bk.addEventListener("click", e => { const d = e.target.closest(".door,.fo-a .fa.b,.fo-page"); if (d && s === 6 && !busy) setUnfold(!unfolded); });
addEventListener("keydown", e => {
  const r = stage.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
  if (e.key === "ArrowLeft") { e.preventDefault(); turn(1); } if (e.key === "ArrowRight") { e.preventDefault(); turn(-1); }
});
addEventListener("resize", () => { if (!busy) measure(); });

function tabs() {
  $("#rdTabs").innerHTML = BOOKS.map(b => `<button class="pill${b.id === book.id ? " on" : ""}" role="tab" aria-selected="${b.id === book.id}" data-b="${b.id}" style="--c:${b.color}">${b.god}《${b.glyph}》</button>`).join("");
  $("#rdTitle").innerHTML = `<span class="rt-g" style="color:${book.color}">${book.glyph}</span><div><b>${book.god}書冊</b><small>${book.mm[0]} × ${book.mm[1]} mm・${book.label}・${book.bind.split("（")[0]}</small></div>`;
  $("#rdThumbs").innerHTML = SPREADS.map((n, i) => `<button data-i="${i}" aria-label="${n}"><i>${cnNum(i) || "〇"}</i><span>${n}</span></button>`).join("");
}
$("#rdTabs").addEventListener("click", e => { const b = e.target.closest("[data-b]"); if (b) open(b.dataset.b); });
$("#rdThumbs").addEventListener("click", e => { const b = e.target.closest("[data-i]"); if (b) go(+b.dataset.i); });

function open(id, scroll) {
  const b = BOOKS.find(x => x.id === id) || BOOKS[0];
  if (leaf) { leaf.remove(); leaf = null; } busy = false; unfolded = false;
  book = b; PG = pages(b); s = 0; half = "R";
  stage.dataset.book = b.id; stage.style.setProperty("--c", b.color);
  tabs(); measure(); render();
  $$(".sh-book").forEach(x => x.classList.toggle("on", x.dataset.b === id));
  if (scroll) scrollToBook();
}
function scrollToBook() {
  const y = stage.getBoundingClientRect().top + scrollY - topH() - 6;
  window.scrollTo({ top: y, behavior: RM ? "auto" : "smooth" });
}
// 閱讀時淡出右側香條與左下香爐，避免擋住翻頁
new IntersectionObserver(es => es.forEach(e => document.body.classList.toggle("reading", e.intersectionRatio > .55)), { threshold: [0, .55, 1] }).observe(stage);
return { open, go, turn, scrollToBook, get state() { return { id: book.id, s, unfolded, single, half }; } };
})();
