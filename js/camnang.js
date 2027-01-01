/* Trang Cẩm nang: đọc camnang/prompts.json rồi vẽ ô tìm, danh sách prompt và nút chép.
   prompts.json do tools/camnang/build.py tạo ra, đừng sửa tay. Nguồn nằm ở tools/camnang/src/.
   Nút trong file PDF mở trang này với ?p=<số>&l=vi|en. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const esc = s => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // Bỏ dấu để gõ "phong van" vẫn tìm ra "phỏng vấn"
  const plain = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
  const body = s => esc(s).replace(/\[[^\]]+\]/g, m => `<mark>${m}</mark>`);
  const no = n => String(n).padStart(3, "0");
  const STEP = 30;

  const UI = {
    vi: { copy: "Chép prompt", done: "Đã chép ✓", fail: "Không chép được", all: "Tất cả 20 chủ đề", allSec: "Tất cả", found: n => `${n} prompt`, more: n => `Xem thêm (còn ${n})`,
      none: "Không có prompt nào khớp.", noneTip: "Thử từ khoá ngắn hơn hoặc chọn tất cả chủ đề.", q: "Tìm: email, SQL, phỏng vấn, số 512…", err: "Không tải được danh sách prompt. Hãy tải lại trang.", other: "Xem bản tiếng Anh", close: "Xem cả 1000 prompt" },
    en: { copy: "Copy prompt", done: "Copied ✓", fail: "Copy failed", all: "All 20 topics", allSec: "All", found: n => n === 1 ? "1 prompt" : `${n} prompts`, more: n => `Show more (${n} left)`,
      none: "No prompt matches.", noneTip: "Try a shorter keyword or choose all topics.", q: "Search: email, SQL, interview, 512…", err: "Could not load the prompts. Please reload.", other: "Show the Vietnamese version", close: "See all 1000 prompts",
      page: { about: "About", projects: "Projects", tools: "AI tools", skills: "Free skills", book: "Handbook", contact: "Contact", h1: "1000 AI prompts, ready to copy.", tagline: "Every prompt comes in Vietnamese and English. Copy it, paste it into Claude, ChatGPT or Gemini, then replace the [square brackets] with your own details.",
        dl: "Download the PDF (9 MB)", skillsBtn: "See 77 free skills", chapter: "Topic", note: "AI can be wrong. For health, legal and money matters, check an official source. Never paste passwords, bank details or ID numbers into an AI. This 1000-prompt edition was compiled with AI.", home: "Back to home" } }
  };
  UI.vi.page = {};
  document.querySelectorAll("[data-t]").forEach(x => { UI.vi.page[x.dataset.t] = x.textContent; });

  const url = new URLSearchParams(location.search);
  const saved = () => { try { return localStorage.getItem("lang"); } catch { return null; } };
  const st = { l: ["vi", "en"].includes(url.get("l")) ? url.get("l") : saved() === "en" ? "en" : "vi", c: -1, s: -1, q: "", n: STEP };
  let CH = [], ALL = [], focus = null;
  const t = () => UI[st.l];
  const text = p => st.l === "vi" ? p.vi : p.en;
  const title = p => st.l === "vi" ? p.tv : p.te;

  function hits() {
    const q = plain(st.q.trim().replace(/^#/, ""));
    let L = ALL.filter(p => (st.c < 0 || p.c === st.c) && (st.s < 0 || p.s === st.s));
    if (/^\d+$/.test(q)) return L.filter(p => p.n === +q);
    if (!q) return L;
    const w = q.split(/\s+/);
    // Khớp ở tên prompt được xếp lên trước
    L = L.filter(p => w.every(x => p.k.includes(x)));
    const top = p => w.every(x => p.kt.includes(x)) ? 0 : 1;
    return L.sort((a, b) => top(a) - top(b) || a.n - b.n);
  }

  function render() {
    const L = hits(), c = CH[st.c];
    $("chap").innerHTML = `<option value="-1">${t().all}</option>` + CH.map((x, i) => `<option value="${i}"${i === st.c ? " selected" : ""}>${i + 1}. ${esc(x[st.l])}</option>`).join("");
    $("secs").hidden = !c;
    if (c) $("secs").innerHTML = `<button type="button" data-s="-1" aria-pressed="${st.s < 0}">${t().allSec}</button>` + c.s.map((x, i) => `<button type="button" data-s="${i}" aria-pressed="${i === st.s}">${esc(x[st.l])}</button>`).join("");
    document.querySelectorAll("#lang button").forEach(b => b.setAttribute("aria-pressed", b.dataset.l === st.l));
    $("count").textContent = L.length ? t().found(L.length) : "";
    $("list").innerHTML = L.length ? L.slice(0, st.n).map(p => `<article class="pr"><h3><b>${no(p.n)}</b>${esc(title(p))}<small>${esc(CH[p.c].s[p.s][st.l])}</small></h3><p>${body(text(p))}</p><button type="button" class="btn sec sm" data-n="${p.n}">${t().copy}</button></article>`).join("")
      : `<div class="empty"><div><b>${t().none}</b><p>${t().noneTip}</p></div></div>`;
    $("more").hidden = L.length <= st.n;
    $("more").textContent = t().more(L.length - st.n);
  }

  function renderFocus() {
    $("focus").hidden = !focus;
    if (!focus) return;
    $("focus").innerHTML = `<div class="in"><h2><b>${no(focus.n)}</b>${esc(title(focus))}</h2><p>${body(text(focus))}</p><div class="act"><button type="button" class="btn pri" data-n="${focus.n}">${t().copy}</button><button type="button" class="btn sec" data-do="other">${t().other}</button><button type="button" class="btn sec" data-do="close">${t().close}</button></div></div>`;
  }

  // Chỉ nhớ ngôn ngữ khi người xem tự bấm. Mở từ nút EN trong PDF thì không đổi ngôn ngữ của cả trang web
  function setLang(l, keep) {
    st.l = l;
    if (keep) try { localStorage.setItem("lang", l); } catch { /* bị chặn thì thôi */ }
    document.documentElement.lang = l;
    document.querySelectorAll("[data-t]").forEach(x => { x.textContent = t().page[x.dataset.t]; });
    $("q").placeholder = t().q;
    renderFocus(); render();
  }

  async function copy(s) {
    try { await navigator.clipboard.writeText(s); return true; }
    catch {
      const a = document.createElement("textarea"); a.value = s; a.style.position = "fixed"; a.style.opacity = "0";
      document.body.appendChild(a); a.select();
      let ok = false; try { ok = document.execCommand("copy"); } catch { /* bỏ qua */ }
      a.remove(); return ok;
    }
  }

  document.addEventListener("click", async e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.n) {
      // Chép thẳng từ dữ liệu, không lấy chữ trên màn hình, nên không dính ký tự thừa
      const ok = await copy(text(ALL[b.dataset.n - 1]));
      b.textContent = ok ? t().done : t().fail; b.classList.toggle("done", ok);
      clearTimeout(b._t); b._t = setTimeout(() => { b.textContent = t().copy; b.classList.remove("done"); }, 1800);
    } else if (b.dataset.l) setLang(b.dataset.l, true);
    else if (b.dataset.s) { st.s = +b.dataset.s; st.n = STEP; render(); }
    else if (b.dataset.do === "other") setLang(st.l === "vi" ? "en" : "vi");
    else if (b.dataset.do === "close") { focus = null; history.replaceState(null, "", "./"); renderFocus(); scrollTo(0, 0); }
    else if (b.id === "more") { st.n += STEP; render(); }
    else if (b.id === "burger") b.setAttribute("aria-expanded", $("menu").classList.toggle("open"));
  });
  $("chap").addEventListener("change", e => { st.c = +e.target.value; st.s = -1; st.n = STEP; render(); });
  let wait;
  $("q").addEventListener("input", e => { clearTimeout(wait); wait = setTimeout(() => { st.q = e.target.value; st.n = STEP; render(); }, 120); });

  fetch("prompts.json", { cache: "no-cache" })
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(d => {
      CH = d; let n = 0;
      d.forEach((c, i) => c.s.forEach((s, j) => s.p.forEach(p => {
        const x = { n: ++n, c: i, s: j, tv: p[0], te: p[1], vi: p[2], en: p[3] };
        x.kt = plain(x.tv + " " + x.te); x.k = x.kt + " " + plain(s.vi + " " + s.en + " " + x.vi + " " + x.en);
        ALL.push(x);
      })));
      focus = ALL[+url.get("p") - 1] || null;
      setLang(st.l);
    })
    .catch(() => { $("list").innerHTML = `<p class="loaderr">${t().err}</p>`; });
})();

/* Đếm lượt xem trang, xem js/dem.js */
document.head.append(Object.assign(document.createElement('script'), { src: '/js/dem.js' }));
