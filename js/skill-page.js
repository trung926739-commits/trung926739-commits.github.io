/* Trang chi tiết skill: chuyển Claude Code / Codex, chép prompt.
   Phản hồi khi chép hiện ngay trên nút bấm ("Đã chép"), không bật thông báo riêng. */
(function () {
  "use strict";
  const tabs = document.querySelectorAll(".sd-tabs button");
  const prompts = document.querySelectorAll(".sd-prompt");
  let target = "claude";
  tabs.forEach(b => b.addEventListener("click", () => {
    target = b.dataset.t;
    tabs.forEach(x => x.setAttribute("aria-pressed", x === b));
    prompts.forEach(p => { p.hidden = p.dataset.target !== target; });
  }));

  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch {
      const ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand("copy"); } catch { /* bỏ qua */ }
      ta.remove(); return ok;
    }
  }
  window.flashCopied = function (btn, ok) {
    if (!btn.dataset.label) btn.dataset.label = btn.textContent;
    btn.textContent = ok ? "Đã chép ✓" : "Không chép được";
    btn.classList.toggle("done", ok);
    clearTimeout(btn._t);
    btn._t = setTimeout(() => { btn.textContent = btn.dataset.label; btn.classList.remove("done"); }, 1800);
  };
  document.querySelectorAll(".sd-copy").forEach(btn => btn.addEventListener("click", async () => {
    const p = [...prompts].find(x => !x.hidden);
    flashCopied(btn, await copy(p.textContent));
  }));

  const burger = document.getElementById("burger"), menu = document.getElementById("menu");
  if (burger) burger.onclick = () => { const o = menu.classList.toggle("open"); burger.setAttribute("aria-expanded", o); };
})();

/* Đếm lượt xem trang, xem js/dem.js */
document.head.append(Object.assign(document.createElement('script'), { src: '/js/dem.js' }));

/* Thanh ủng hộ ghim góc màn hình, xem js/ung-ho-nut.js */
document.head.append(Object.assign(document.createElement('script'), { src: '/js/ung-ho-nut.js?v=40' }));
