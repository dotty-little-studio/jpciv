// The Almanac: what every number means and exactly where it comes from.
import { resolveTables } from "../terrain.js";
import { esc } from "../format.js";
import { parseHex, luminance } from "../color.js";
import { icon, glyph } from "./icon.js";

const COVER_ICON = { forest_deciduous: "l-forest", forest_evergreen: "l-forest", forest_mixed: "l-forest", cropland: "l-farmland", pasture: "l-farmland", urban: "l-developed" };
// Glyph colour that reads on a resource medallion (dark on light faces such as nuclear yellow or silver).
const inkOn = (hex) => {
  try { return /^#[0-9a-f]{6}$/i.test(hex || "") && luminance(parseHex(hex)) > 0.4 ? "#1c1710" : "#f8f0d8"; } catch { return "#f8f0d8"; }
};
const CATEGORY = { energy: "Energy", mineral: "Minerals", agri: "Agriculture" };

export function initPedia(data) {
  const modal = document.getElementById("pedia");
  const card = modal.querySelector(".modal-card");
  const nav = document.getElementById("pedia-nav");
  const body = document.getElementById("pedia-body");
  const srcName = (id) => data.sources?.find((s) => s.id === id)?.title || id || "";
  let restoreFocus = null;

  const h2 = (ic, fb, text) => `<h2>${icon(ic, fb, { size: 24 })}<span>${esc(text)}</span></h2>`;

  // Japan version: the pages rewritten for jpciv (no lenses, resources or GDP in this build).
  const pages = {
    "この地図について": () => `
      ${h2("pedia", "📖", "この地図について")}
      <p>日本の市区町村を、戦略ゲームの地図のように描いたもの。地形も町も数字も、公開データから作っている（出典は「出典」に）。</p>
      <p><b>称号</b>: 町ごとに、ある産業で働く人の割合が全国の何倍か（特化係数）を出し、その偏りで「自動車の町」「遊園地の町」などの称号をつける。
      決め方は、町を開いた画面の「地区と称号の決め方」に書いてある。称号の言葉と、どの産業をどの称号にするかは作った側が決めた。</p>
      <h4>作り方</h4>
      <p>日本を正積図法（アルベルス）で投影し、${data.world.grid.cols}×${data.world.grid.rows} の六角形（角から角まで ${data.world.grid.radius * 2} km）に分けた。
      六角形は、中心とまわりの点が落ちる都道府県と市区町村のものになる。東京23区は一つの町として扱う。</p>
      <h4>下敷き</h4>
      <p>Andrej Karpathy の <a href="https://karpathy.ai/usaciv/" target="_blank" rel="noopener">usaciv</a>（アメリカ版、MIT ライセンス）のコードを土台に、データを日本のものに差し替えた日本版。
      元の作者が出したものではなく、usaciv を紹介するために Dotty が作った版。地図の絵はすべて元のコードが描いている。</p>
      <h4>操作</h4>
      <p>ドラッグか矢印キーで移動 · ホイールか +/– で拡大縮小 · 町か県をクリックで開く · / で検索 · ? で操作の一覧 · Esc で閉じる。
      アドレスバーのリンクは、いま見ている場所をそのまま開く。</p>`,
    "数字": () => `
      ${h2("y-production", "⚙️", "数字")}
      <p>上の帯の数字は、戦略ゲームの資源の名前を日本の数字に当てたもの。人口は令和2年国勢調査、ほかは令和3年経済センサスの従業者数（働く場所で数える）。</p>
      <table>${data.nation.yields.map((y) => `<tr><td class="ic" style="color:${esc(y.color)}">${glyph(y, 26)}</td><td><b style="color:${esc(y.color)}">${esc(y.label)}</b><br>${esc(y.description)}</td></tr>`).join("")}</table>`,
    "都道府県": () => `
      ${h2("terrain", "🗺️", "都道府県")}
      <p>町のない六角形をクリックすると、その都道府県が開く。数字は都道府県全体の値で、町の合計ではない。順位は47都道府県の中での順。</p>`,
    "地形": () => {
      const t = data.w?.tables || resolveTables(data.world.tables);
      const row = (x) => `<tr><td class="nm">${x.color ? `<span class="swatch" style="background:${esc(x.color)}"></span>` : ""}${
        COVER_ICON[x.key] ? icon(COVER_ICON[x.key], "", { size: 15 }) + " " : ""}<b>${esc(x.name)}</b></td><td>${esc(x.rule || "")}</td></tr>`;
      const notes = data.world.tables?.notes || {};
      return `
      ${h2("terrain", "🗺️", "地形")}
      <p>${esc(notes.relief || "")}</p>
      <h4>${icon("l-forest", "🌲", { size: 16 })} 土地被覆</h4>
      <p>${esc(notes.cover || "")}</p>
      <table>${t.cover.filter((x) => x.id > 0).map(row).join("")}</table>
      <h4>${icon("r-hydro", "💧", { size: 16 })} 海と陸</h4>
      <p>${esc(notes.water || "")}</p>`;
    },
    "出典": () => `
      ${h2("pedia", "📖", "出典")}
      ${data.sources.map((s) => `
        <h4>${esc(s.title)}</h4>
        <p>${esc(s.description)}<br>
        <span class="muted">${esc(s.publisher)} · ${esc(s.license)}${s.vintage ? " · " + esc(s.vintage) : ""} ·
        <a href="${esc(s.homepage)}" target="_blank" rel="noopener">サイト</a></span></p>
        <table>${(s.files || []).map((f) => `<tr><td><code>${esc(f.url)}</code></td></tr>`).join("")}</table>`).join("")}`,
  };

  const show = (name) => {
    if (!pages[name]) name = "この地図について";
    body.innerHTML = pages[name]();
    body.scrollTop = 0;
    nav.querySelectorAll("button").forEach((b) => {
      const on = b.dataset.page === name;
      b.classList.toggle("active", on);
      b.setAttribute("aria-current", on ? "page" : "false");
    });
  };
  nav.innerHTML = `<div class="hd">説明</div>` + Object.keys(pages).map((p) => `<button data-page="${esc(p)}">${esc(p)}</button>`).join("");
  nav.onclick = (e) => {
    const b = e.target.closest("button[data-page]");
    if (b) show(b.dataset.page);
  };
  const close = () => {
    if (modal.hidden) return;
    modal.hidden = true;
    if (restoreFocus && document.contains(restoreFocus)) restoreFocus.focus();
    restoreFocus = null;
  };
  modal.onclick = (e) => {
    if (e.target === modal || e.target.closest("[data-close]")) close();
  };
  // Keep Tab inside the dialog.
  modal.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    const f = [...card.querySelectorAll("button, a[href], [tabindex]:not([tabindex='-1'])")].filter((x) => x.offsetParent);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  return {
    open(page = "この地図について") {
      if (modal.hidden) restoreFocus = document.activeElement;
      show(page);
      modal.hidden = false;
      (nav.querySelector("button.active") || card.querySelector("[data-close]"))?.focus();
    },
    close,
    get isOpen() {
      return !modal.hidden;
    },
  };
}
