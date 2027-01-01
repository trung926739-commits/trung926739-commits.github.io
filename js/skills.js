/* Trang Skill miễn phí: đọc content/free-skills.json rồi vẽ bộ lọc + thẻ skill.
   Muốn thêm skill: thêm một mục vào "items" trong file JSON (xem _ghi_chu trong file). */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const num = n => n.toLocaleString("vi-VN");

  // Nguồn: hãng làm ra skill. Nhãn ghi rõ trợ lý AI tương ứng.
  const VENDORS = {
    all: "Tất cả",
    anthropic: "Anthropic · Claude",
    openai: "OpenAI · ChatGPT Codex",
    google: "Google · Gemini",
    community: "Cộng đồng"
  };
  const TARGETS = { claude: "Claude Code", codex: "Codex" };
  const DIRS = { claude: "~/.claude/skills", codex: "~/.codex/skills" };
  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z"/></svg>';

  let DATA = null;
  const state = { vendor: "all", cat: "all", target: "claude", q: "", sort: "pick" };

  // Câu lệnh để dán cho trợ lý AI: tự tải đúng thư mục skill từ GitHub về máy
  // (Giống hệt câu lệnh trên trang chi tiết, do tools/build_skill_pages.py tạo)
  const prompt = it =>
    `Cài giúp tôi skill mã nguồn mở "${it.name}" cho ${TARGETS[state.target]} ` +
    `(${it.authorName}, giấy phép ${it.license || "xem trong repo"}).\n` +
    `Nguồn: ${it.url}\n\n` +
    `Làm theo thứ tự:\n` +
    `1. Chỉ tải thư mục ở đường dẫn trên (thư mục có file SKILL.md). Không tải cả kho, không chạy script nào trong lúc cài.\n` +
    `2. Lưu vào ${DIRS[state.target]}/${it.name}/ và giữ nguyên các file đi kèm.\n` +
    `3. Đọc SKILL.md rồi tóm tắt cho tôi bằng tiếng Việt: skill dùng để làm gì, gọi nó ra thế nào, có cần cài thêm gì không.\n\n` +
    `Nếu không tải được, hãy báo lỗi và dừng lại, đừng tự viết một skill khác thay thế.`;

  function chips(el, entries, key, counts) {
    el.innerHTML = entries.map(([k, label]) =>
      `<button type="button" data-k="${esc(k)}" aria-pressed="${state[key] === k}">${esc(label)}${counts ? `<small>${counts[k] || 0}</small>` : ""}</button>`).join("");
    el.onclick = e => {
      const b = e.target.closest("button"); if (!b) return;
      state[key] = b.dataset.k; render();
    };
  }

  function filtered() {
    const q = state.q.trim().toLowerCase();
    let L = DATA.items.filter(it =>
      (state.vendor === "all" || it.vendor === state.vendor) &&
      (state.cat === "all" || it.cat === state.cat) &&
      (!q || [it.title, it.desc, it.name, it.author, DATA.categories[it.cat]].join(" ").toLowerCase().includes(q)));
    // "pick": giữ thứ tự trong file JSON (mình xếp skill dễ dùng cho mọi người lên trước)
    if (state.sort === "stars") L.sort((a, b) => b.stars - a.stars || a.title.localeCompare(b.title, "vi"));
    if (state.sort === "name") L.sort((a, b) => a.title.localeCompare(b.title, "vi"));
    return L;
  }

  function render() {
    const items = DATA.items;
    const byVendor = { all: items.length }, byCat = { all: 0 };
    for (const it of items) byVendor[it.vendor] = (byVendor[it.vendor] || 0) + 1;
    const inVendor = items.filter(it => state.vendor === "all" || it.vendor === state.vendor);
    byCat.all = inVendor.length;
    for (const it of inVendor) byCat[it.cat] = (byCat[it.cat] || 0) + 1;

    chips($("fVendor"), Object.entries(VENDORS), "vendor", byVendor);
    chips($("fCat"), [["all", "Tất cả"], ...Object.entries(DATA.categories)], "cat", byCat);
    chips($("fTarget"), Object.entries(TARGETS), "target");

    const L = filtered();
    $("skCount").textContent = L.length ? `${L.length} skill` : "";
    $("skGrid").innerHTML = L.length ? L.map(it => `
      <article class="sk-card">
        <div class="sk-top"><span class="sk-cat">${esc(DATA.categories[it.cat])}</span><span class="sk-v ${esc(it.vendor)}">${esc(VENDORS[it.vendor])}</span></div>
        <h3><a href="${esc(it.id)}/">${esc(it.title)}</a></h3>
        <p>${esc(it.desc)}</p>
        <dl class="sk-meta">
          <div><dt>Tác giả</dt><dd>${esc(it.authorName)}</dd></div>
          <div><dt>Skill</dt><dd><code>${esc(it.name)}</code></dd></div>
          <div><dt>Giấy phép</dt><dd>${it.license ? esc(it.license) : `<a href="${esc(it.skillMd)}" target="_blank" rel="noopener">Xem trong repo</a>`}</dd></div>
        </dl>
        <div class="sk-foot">
          <a class="sk-stars" href="https://github.com/${esc(it.repo)}/stargazers" target="_blank" rel="noopener" title="Số sao GitHub của repo ${esc(it.repo)}">${STAR}<b>${num(it.stars)}</b><span>sao GitHub</span></a>
          <div class="sk-act">
            <a class="btn sec sm" href="${esc(it.id)}/">Chi tiết</a>
            <button type="button" class="btn pri sm" data-copy="${esc(it.id)}">Chép prompt</button>
          </div>
        </div>
      </article>`).join("")
      : `<div class="empty"><div><b>Không có skill nào khớp.</b><p>Thử từ khoá khác hoặc chọn "Tất cả" ở bộ lọc.</p></div></div>`;
  }

  // Phản hồi ngay trên nút: "Đã chép ✓" trong 1,8 giây rồi trở lại
  function flash(btn, ok) {
    if (!btn.dataset.label) btn.dataset.label = btn.textContent;
    btn.textContent = ok ? "Đã chép ✓" : "Không chép được";
    btn.classList.toggle("done", ok);
    clearTimeout(btn._t);
    btn._t = setTimeout(() => { btn.textContent = btn.dataset.label; btn.classList.remove("done"); }, 1800);
  }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch {
      const ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand("copy"); } catch { /* bỏ qua */ }
      ta.remove(); return ok;
    }
  }

  $("skGrid").addEventListener("click", async e => {
    const b = e.target.closest("[data-copy]"); if (!b) return;
    const it = DATA.items.find(x => x.id === b.dataset.copy);
    flash(b, await copy(prompt(it)));
  });
  let qt;
  $("skQ").addEventListener("input", e => { clearTimeout(qt); qt = setTimeout(() => { state.q = e.target.value; render(); }, 120); });
  $("skSort").addEventListener("change", e => { state.sort = e.target.value; render(); });

  const burger = $("burger"), menu = $("menu");
  burger.onclick = () => { const o = menu.classList.toggle("open"); burger.setAttribute("aria-expanded", o); };

  fetch("../content/free-skills.json", { cache: "no-cache" })
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(d => {
      DATA = d;
      const v = k => d.items.filter(i => i.vendor === k).length;
      $("skStats").innerHTML = [
        [d.items.length, "skill chọn lọc"],
        [new Set(d.items.map(i => i.repo)).size, "kho mã nguồn gốc"],
        [`${v("anthropic")} / ${v("openai")} / ${v("google")}`, "của Claude / ChatGPT / Gemini"]
      ].map(([n, l]) => `<div><b>${n}</b><span>${l}</span></div>`).join("");
      $("skDate").textContent = d.updated.split("-").reverse().join("/");
      render();
    })
    .catch(() => { $("skGrid").innerHTML = '<p class="loaderr">Không tải được danh sách skill. Hãy tải lại trang.</p>'; });
})();

/* Đếm lượt xem trang, xem js/dem.js */
document.head.append(Object.assign(document.createElement('script'), { src: '/js/dem.js' }));
