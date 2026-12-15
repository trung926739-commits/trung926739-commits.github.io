/* Trang việc làm: lọc theo từ khoá, kỹ năng, nguồn, từ xa. */
(function () {
  "use strict";
  const { nf, esc, dateVi } = window.AIT;
  const $ = id => document.getElementById(id);
  const PAGE = 24;
  const st = { jobs: [], q: "", tag: "", src: "", remote: false, sort: "new", shown: PAGE };

  const ago = s => {
    if (!s) return "";
    const d = (Date.now() - new Date(s)) / 864e5;
    if (d < 1) return "hôm nay";
    if (d < 2) return "hôm qua";
    if (d < 30) return Math.floor(d) + " ngày trước";
    if (d < 365) return Math.floor(d / 30) + " tháng trước";
    return dateVi(s);
  };
  const norm = s => (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const ico = {
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    pay: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/></svg>'
  };

  function list() {
    const w = norm(st.q).split(/\s+/).filter(Boolean);
    let l = st.jobs.filter(j =>
      (!st.tag || (j.tags || []).includes(st.tag)) &&
      (!st.src || j.source === st.src) &&
      (!st.remote || j.remote) &&
      (!w.length || w.every(x => norm([j.position, j.company, j.location, (j.tags || []).join(" ")].join(" ")).includes(x))));
    if (st.sort === "new") l = l.slice().sort((a, b) => (b.postedAt || "").localeCompare(a.postedAt || ""));
    else if (st.sort === "pay") l = l.slice().sort((a, b) => (!!b.salary - !!a.salary) || (b.postedAt || "").localeCompare(a.postedAt || ""));
    else l = l.slice().sort((a, b) => a.company.localeCompare(b.company));
    return l;
  }

  function card(j) {
    return `<article class="job">
      <div class="jb-co"><span class="jb-av">${esc((j.company || "?").trim()[0].toUpperCase())}</span><div><b>${esc(j.company)}</b><small>${esc(j.source)}${j.remote ? ' · <span class="jb-remote">Từ xa</span>' : ""}</small></div></div>
      <h3>${esc(j.position)}</h3>
      <div class="jb-meta">${j.location ? `<span>${ico.pin}${esc(j.location)}</span>` : ""}${j.salary ? `<span>${ico.pay}${esc(j.salary)}</span>` : ""}</div>
      ${j.description ? `<p lang="en">${esc(j.description)}</p>` : ""}
      <div class="jb-tags">${(j.tags || []).slice(0, 6).map(t => `<span>${esc(t)}</span>`).join("")}</div>
      <div class="jb-foot"><a href="${esc(j.applyUrl)}" target="_blank" rel="noopener nofollow">Xem tin và ứng tuyển ↗</a><small>${esc(ago(j.postedAt))}</small></div>
    </article>`;
  }

  function render() {
    const l = list();
    $("jCount").textContent = `${nf.format(l.length)} tin`;
    $("jList").innerHTML = l.length ? l.slice(0, st.shown).map(card).join("")
      : `<div class="ait-empty"><p>Không có tin nào khớp bộ lọc.</p></div>`;
    $("jMore").hidden = l.length <= st.shown;
    $("jMore").textContent = `Xem thêm (còn ${nf.format(l.length - st.shown)})`;
  }

  fetch("../data/jobs.json?v=21").then(r => r.json()).then(d => {
    st.jobs = d.jobs;
    $("jDate").textContent = dateVi(d.updated);
    const tags = {}, srcs = {};
    d.jobs.forEach(j => { (j.tags || []).forEach(t => tags[t] = (tags[t] || 0) + 1); srcs[j.source] = (srcs[j.source] || 0) + 1; });
    const top = Object.entries(tags).sort((a, b) => b[1] - a[1]).slice(0, 40);
    $("jTag").innerHTML = `<option value="">Mọi kỹ năng</option>` + top.map(([t, n]) => `<option value="${esc(t)}">${esc(t)} (${n})</option>`).join("");
    $("jSrc").innerHTML = `<option value="">Mọi nguồn</option>` + Object.entries(srcs).sort((a, b) => b[1] - a[1]).map(([s, n]) => `<option value="${esc(s)}">${esc(s)} (${n})</option>`).join("");
    const companies = new Set(d.jobs.map(j => j.company)).size;
    const remote = d.jobs.filter(j => j.remote).length;
    $("jStats").innerHTML = [[nf.format(d.jobs.length), "tin đang mở"], [nf.format(companies), "công ty"], [nf.format(remote), "việc từ xa"], [dateVi(d.updated), "ngày cập nhật"]]
      .map(r => `<div><dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd></div>`).join("");
    render();
  }).catch(() => { $("jList").innerHTML = `<div class="ait-empty"><p>Không tải được danh sách việc làm.</p></div>`; });

  let t;
  $("jq").addEventListener("input", e => { clearTimeout(t); t = setTimeout(() => { st.q = e.target.value.trim(); st.shown = PAGE; render(); }, 140); });
  $("jTag").addEventListener("change", e => { st.tag = e.target.value; st.shown = PAGE; render(); });
  $("jSrc").addEventListener("change", e => { st.src = e.target.value; st.shown = PAGE; render(); });
  $("jSort").addEventListener("change", e => { st.sort = e.target.value; render(); });
  $("jRemote").addEventListener("change", e => { st.remote = e.target.checked; st.shown = PAGE; render(); });
  $("jMore").addEventListener("click", () => { st.shown += PAGE; render(); });
})();
