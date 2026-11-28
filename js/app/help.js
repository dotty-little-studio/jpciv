// Keyboard & mouse cheat-sheet.
import { icon } from "../ui/icon.js";

const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
const MOD = isMac ? "⌘" : "Ctrl";

const ROWS = [ // Japan version
  ["移動", [
    [["ドラッグ", "←↑→↓", "WASD"], "地図を動かす"],
    [["ホイール", "+", "–"], "拡大・縮小"],
    [["ダブルクリック"], "その場所に寄る"],
    [["二本指"], "つまんで拡大、なぞって移動（タッチ）"],
    [["小さな地図"], "クリックかドラッグで飛ぶ"],
  ]],
  ["見る", [
    [["町をクリック"], "町の画面を開く"],
    [["陸をクリック"], "その都道府県を開く"],
    [["/", `${MOD} K`], "市区町村・都道府県を検索"],
  ]],
  ["画面", [
    [["?"], "このヘルプ"],
    [["Esc"], "ヘルプ・検索・説明・画面を閉じる"],
  ]],
];

export function initHelp() {
  const modal = document.getElementById("help");
  if (!modal) return { open() {}, close() {}, get isOpen() { return false; } };
  const card = modal.querySelector(".help-card");
  let restore = null;
  card.innerHTML = `
    <button class="icon-btn help-close" data-close aria-label="ヘルプを閉じる">${icon("close", "✕", { size: 13 })}</button>
    <h2 id="help-title">${icon("help", "?", { size: 22 })}<span>操作</span></h2>
    <div class="help-cols">${ROWS.map(([title, rows]) => `
      <section><h3>${title}</h3>${rows.map(([keys, what]) => `
        <div class="help-row"><span class="keys">${keys.map((k) => `<kbd>${k}</kbd>`).join("")}</span><span>${what}</span></div>`).join("")}
      </section>`).join("")}</div>
    <p class="help-foot">数字はすべて公開データから。出典は右上の本のボタン（説明）に。アドレスバーのリンクは、いま見ている場所をそのまま開く。
      Andrej Karpathy の <a href="https://karpathy.ai/usaciv/" target="_blank" rel="noopener">usaciv</a>（MIT）を紹介するために、Dotty が作った日本版。元の作者のものではない。</p>`;

  const close = () => {
    if (modal.hidden) return;
    modal.hidden = true;
    if (restore && document.contains(restore)) restore.focus();
    restore = null;
  };
  modal.addEventListener("click", (e) => {
    if (e.target === modal || e.target.closest("[data-close]")) close();
  });
  modal.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    e.preventDefault(); // the only focusable control is the close button
    card.querySelector("[data-close]").focus();
  });

  return {
    open() {
      if (!modal.hidden) return;
      restore = document.activeElement;
      modal.hidden = false;
      card.querySelector("[data-close]").focus();
    },
    close,
    toggle() { modal.hidden ? this.open() : close(); },
    get isOpen() { return !modal.hidden; },
  };
}
