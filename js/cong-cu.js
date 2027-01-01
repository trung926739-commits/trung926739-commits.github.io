/* Trang Công cụ AI: đọc content/ai-tools.json rồi vẽ bộ lọc và thẻ công cụ.
   Thêm hay sửa công cụ thì sửa file JSON (xem _ghi_chu trong file). */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // Gõ không dấu vẫn tìm ra: "lap trinh" khớp "Lập trình"
  const khongDau = s => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
  const GIA = { mien: "Miễn phí", goi: "Có bản miễn phí", sv: "Cho sinh viên", phi: "Trả phí" };

  let D = null;
  const chon = { nhom: "all", gia: "all", q: "", cum: true };  // cum: có công cụ khớp nguyên cụm thì chỉ hiện các công cụ đó, không thì tìm từng từ

  const hop = (it, bo) =>
    (bo === "nhom" || chon.nhom === "all" || it.nhom === chon.nhom) &&
    (bo === "gia" || chon.gia === "all" || it.gia === chon.gia) &&
    (chon.cum ? it._tim.includes(chon.q) : chon.q.split(/\s+/).every(w => it._tim.includes(" " + w)));

  function nutLoc(el, khoa, muc) {
    el.innerHTML = muc.map(([k, ten]) => `<button type="button" data-k="${esc(k)}">${esc(ten)}<small></small></button>`).join("");
    el.onclick = e => {
      const b = e.target.closest("button"); if (!b) return;
      chon[khoa] = b.dataset.k; ve();
    };
  }
  function capNhatLoc(el, khoa) {
    for (const b of el.children) {
      const k = b.dataset.k, n = D.items.filter(it => hop(it, khoa) && (k === "all" || it[khoa] === k)).length;
      b.setAttribute("aria-pressed", chon[khoa] === k);
      b.lastElementChild.textContent = n;
    }
  }

  function the(it) {
    const gt = it.gioi_thieu;
    return `
      <article class="sk-card cc-card">
        <div class="cc-dau"><img class="cc-logo" src="../img/cong-cu/${esc(it.id)}.webp" width="40" height="40" alt="" decoding="sync"><h3><a href="${esc(gt || it.url)}" target="_blank" rel="${gt ? "sponsored " : ""}noopener">${esc(it.ten)}</a></h3><span class="sk-v cc-${esc(it.gia)}">${esc(GIA[it.gia])}</span></div>
        <p>${esc(it.lam)}</p>
        <dl class="sk-meta">
          <div><dt>Hợp khi</dt><dd>${esc(it.hop)}</dd></div>
          ${it.duoc ? `<div><dt>Miễn phí</dt><dd>${esc(it.duoc)}</dd></div>` : ""}
          ${it.luu_y ? `<div><dt>Lưu ý</dt><dd>${esc(it.luu_y)}</dd></div>` : ""}
        </dl>
        <div class="sk-foot">
          <a class="cc-nguon" href="${esc(it.nguon)}" target="_blank" rel="noopener" aria-label="Xem nguồn số liệu của ${esc(it.ten)}">Xem nguồn</a>
          <a class="btn sec sm" href="${esc(gt || it.url)}" target="_blank" rel="${gt ? "sponsored " : ""}noopener" aria-label="Mở trang ${esc(it.ten)}">${gt ? "Mở trang (link giới thiệu)" : "Mở trang"}</a>
        </div>
      </article>`;
  }

  function ve() {
    capNhatLoc($("ccNhom"), "nhom"); capNhatLoc($("ccGia"), "gia");
    const L = D.items.filter(it => hop(it));
    $("ccDem").textContent = L.length ? `${L.length} công cụ` : "";
    $("ccDs").innerHTML = L.length
      ? Object.entries(D.nhom).map(([k, ten]) => {
          const P = L.filter(it => it.nhom === k);
          return P.length ? `<section class="cc-nhom"><h2>${esc(ten)}</h2><div class="sk-grid">${P.map(the).join("")}</div></section>` : "";
        }).join("")
      : `<div class="empty"><div><b>Không có công cụ nào khớp.</b><p>Thử từ khác, hoặc chọn "Tất cả" ở hai hàng lọc.</p></div></div>`;
  }

  // Chưa có file logo thì hiện chữ cái đầu của tên
  $("ccDs").addEventListener("error", e => {
    if (!e.target.matches(".cc-logo")) return;
    const o = document.createElement("span"); o.className = "cc-logo"; o.setAttribute("aria-hidden", "true");
    o.textContent = e.target.nextElementSibling.textContent.trim()[0]; e.target.replaceWith(o);
  }, true);

  let cho;
  $("ccQ").addEventListener("input", e => { if (!D) return; clearTimeout(cho); cho = setTimeout(() => { chon.q = khongDau(e.target.value).trim(); chon.cum = D.items.some(it => it._tim.includes(chon.q)); ve(); }, 120); });
  const burger = $("burger"), menu = $("menu");
  burger.onclick = () => burger.setAttribute("aria-expanded", menu.classList.toggle("open"));

  fetch("../content/ai-tools.json", { cache: "no-cache" })
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(d => {
      D = d;
      for (const it of d.items) it._tim = " " + khongDau([it.ten, it.lam, it.hop, it.duoc, it.tu_khoa, d.nhom[it.nhom]].join(" "));
      nutLoc($("ccNhom"), "nhom", [["all", "Tất cả"], ...Object.entries(d.nhom)]);
      nutLoc($("ccGia"), "gia", [["all", "Tất cả"], ...Object.entries(GIA)]);
      $("ccNgay").textContent = d.kiem_tra.split("-").reverse().map(Number).join("/");
      if (d.items.some(it => it.gioi_thieu)) $("ccGioiThieu").textContent = 'Nút có chữ "link giới thiệu" là link riêng của mình: mình có thể được thưởng khi bạn đăng ký qua đó. Các đường dẫn còn lại là trang chính thức.';
      ve();
    })
    .catch(() => { $("ccDs").innerHTML = '<p class="loaderr">Không tải được danh sách công cụ. Hãy tải lại trang.</p>'; });
})();

/* Đếm lượt xem trang, xem js/dem.js */
document.head.append(Object.assign(document.createElement("script"), { src: "/js/dem.js" }));
