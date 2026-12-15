/* Trang thư viện AI Templates: lưới thẻ, bộ lọc, thịnh hành và ngăn chi tiết. */
(function () {
  "use strict";
  const { TYPES, SEC, nf, esc, icon, catVi, dateVi, short, copy } = window.AIT;
  const $ = id => document.getElementById(id);
  const PAGE = 24;
  const REPO = "davila7/claude-code-templates";
  const RAW = "https://raw.githubusercontent.com/";
  const DV = "21";   // tăng số này mỗi lần dựng lại dữ liệu để trình duyệt không dùng bản cũ

  const st = { items: [], meta: {}, type: "skill", q: "", cat: "", safe: "", sort: "pop", shown: PAGE, view: "list", trend: null, trType: "all" };
  const typeInfo = Object.fromEntries(TYPES.map(t => [t[0], { label: t[1], what: t[2], where: t[3] }]));

  /* ---------- URL ---------- */
  function readUrl() {
    const u = new URLSearchParams(location.search);
    if (u.get("loai") && typeInfo[u.get("loai")]) st.type = u.get("loai");
    st.q = u.get("q") || ""; st.cat = u.get("dm") || ""; st.safe = u.get("an") || ""; st.sort = u.get("sx") || "pop";
    st.view = u.get("xem") === "thinh-hanh" ? "trend" : "list";
    return u.get("id");
  }
  function writeUrl(id, push) {
    const u = new URLSearchParams();
    if (st.view === "trend") u.set("xem", "thinh-hanh");
    else {
      if (st.type !== "skill") u.set("loai", st.type);
      if (st.q) u.set("q", st.q);
      if (st.cat) u.set("dm", st.cat);
      if (st.safe) u.set("an", st.safe);
      if (st.sort !== "pop") u.set("sx", st.sort);
    }
    if (id) u.set("id", id);
    const url = location.pathname + (u.toString() ? "?" + u : "");
    history[push ? "pushState" : "replaceState"]({ id: id || null }, "", url);
  }

  /* ---------- Thanh bên ---------- */
  function renderTypes() {
    const counts = {};
    st.items.forEach(i => counts[i.t] = (counts[i.t] || 0) + 1);
    $("types").innerHTML = TYPES.filter(t => counts[t[0]]).map(t =>
      `<li><button type="button" data-type="${t[0]}" ${st.view === "list" && st.type === t[0] ? 'aria-current="true"' : ""}>${icon(t[0])}<span>${t[1]}</span><small>${nf.format(counts[t[0]])}</small></button></li>`).join("");
    $("btnTrend").toggleAttribute("aria-current", st.view === "trend");
  }

  function renderStats() {
    const g = (st.trend && st.trend.global) || {};
    const types = new Set(st.items.map(i => i.t)).size;
    const rows = [
      [nf.format(st.items.length), "thành phần"],
      [types, "loại công cụ"],
      g.totalDownloads ? [short(g.totalDownloads), "lượt cài từ trước tới nay"] : null,
      g.totalCountries ? [g.totalCountries, "quốc gia đang dùng"] : null,
      ["MIT", "mã nguồn mở, dùng miễn phí"]
    ].filter(Boolean);
    $("stats").innerHTML = rows.map(r => `<div><dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd></div>`).join("");
    $("built").textContent = dateVi(st.meta.built);
  }

  /* ---------- Danh sách ---------- */
  const secRank = { SAFE: 0, CAUTION: 1, DO_NOT_INSTALL: 2 };
  function norm(s) { return (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d"); }

  function filtered() {
    const words = norm(st.q).split(/\s+/).filter(Boolean);
    let list = st.items.filter(i => i.t === st.type);
    if (st.cat) list = list.filter(i => i.c === st.cat);
    if (st.safe) list = list.filter(i => i.s && i.s[1] === st.safe);
    if (words.length) list = list.filter(i => {
      const hay = norm([i.n, i.p, i.c, catVi(i.c), i.d, i.v, (i.k || []).join(" "), i.a].join(" "));
      return words.every(w => hay.includes(w));
    });
    if (st.sort === "name") list = list.slice().sort((a, b) => a.n.localeCompare(b.n));
    else if (st.sort === "safe") list = list.slice().sort((a, b) => (secRank[a.s && a.s[1]] ?? 3) - (secRank[b.s && b.s[1]] ?? 3) || b.dl - a.dl);
    return list;   // mặc định đã xếp theo lượt tải
  }

  function renderCats() {
    const c = {};
    st.items.filter(i => i.t === st.type).forEach(i => c[i.c] = (c[i.c] || 0) + 1);
    const keys = Object.keys(c).sort((a, b) => catVi(a).localeCompare(catVi(b), "vi"));
    if (st.cat && !c[st.cat]) st.cat = "";
    $("cat").innerHTML = `<option value="">Tất cả danh mục</option>` + keys.map(k => `<option value="${esc(k)}" ${k === st.cat ? "selected" : ""}>${esc(catVi(k))} (${c[k]})</option>`).join("");
  }

  function badge(s) {
    if (!s || !SEC[s[1]]) return "";
    const [lab, cls] = SEC[s[1]];
    return `<span class="sbadge ${cls}" title="Quét bảo mật SkillSpector: ${lab}, điểm rủi ro ${s[0]}/100">${lab}</span>`;
  }

  function card(i) {
    const id = `${i.t}/${i.p}`;
    return `<article class="ait-card">
      <div class="ac-top"><span class="tag">${esc(catVi(i.c))}</span><span class="dl" title="${nf.format(i.dl)} lượt cài"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v12M6 11l6 6 6-6M5 20h14"/></svg>${nf.format(i.dl)}</span></div>
      <h3><a href="?${new URLSearchParams({ ...(st.type !== "skill" ? { loai: st.type } : {}), id })}" data-id="${esc(id)}">${esc(i.n)}</a></h3>
      <p${i.v ? "" : ' lang="en"'}>${esc(i.v || i.d || "Chưa có mô tả.")}</p>
      <div class="ac-foot">${icon(i.t)}<span>${esc(typeInfo[i.t].label.replace(/s$/, ""))}</span>${i.x ? '<span class="ext" title="Skill lấy từ repo của chính tác giả, ghim theo commit đã kiểm">Repo tác giả</span>' : ""}${badge(i.s)}</div>
    </article>`;
  }

  function renderList() {
    const info = typeInfo[st.type];
    $("listTitle").textContent = info.label;
    $("listWhat").textContent = info.what;
    const list = filtered();
    const shown = list.slice(0, st.shown);
    $("count").textContent = list.length
      ? `${nf.format(list.length)} kết quả · ${st.sort === "pop" ? "xếp theo lượt cài" : st.sort === "name" ? "xếp theo tên" : "an toàn trước"}`
      : "";
    $("grid").innerHTML = shown.length ? shown.map(card).join("")
      : `<div class="ait-empty"><p>Không có thành phần nào khớp “${esc(st.q)}”${st.cat ? " trong danh mục " + esc(catVi(st.cat)) : ""}.</p><button class="btn sec sm" type="button" id="reset">Xoá bộ lọc</button></div>`;
    $("more").hidden = list.length <= st.shown;
    $("more").textContent = `Xem thêm ${nf.format(Math.min(PAGE, list.length - st.shown))} / còn ${nf.format(list.length - st.shown)}`;
    const r = $("reset"); if (r) r.onclick = () => { st.q = st.cat = st.safe = ""; $("q").value = ""; $("safe").value = ""; renderCats(); renderList(); writeUrl(); };
  }

  function showView() {
    $("vList").hidden = st.view !== "list";
    $("vTrend").hidden = st.view !== "trend";
    renderTypes();
    if (st.view === "trend") renderTrend(); else { renderCats(); renderList(); }
  }

  /* ---------- Thịnh hành ---------- */
  function renderTrend() {
    const t = st.trend;
    if (!t) { $("trList").innerHTML = "<li>Đang tải…</li>"; return; }
    const g = t.global || {};
    $("trendWhat").textContent = `Xếp theo lượt cài trong 7 ngày gần nhất. Cả kho: ${nf.format(g.weeklyDownloads || 0)} lượt tuần này, ${nf.format(g.monthlyDownloads || 0)} lượt trong 30 ngày, ${nf.format(g.todayDownloads || 0)} lượt hôm nay. Số liệu ngày ${dateVi(t.updated)}.`;
    const order = TYPES.map(x => x[0] + "s");
    const keys = Object.keys(t.trending).filter(k => t.trending[k].length).sort((a, b) => (a === "all" ? -1 : order.indexOf(a)) - (b === "all" ? -1 : order.indexOf(b)));
    if (!keys.includes(st.trType)) st.trType = keys[0];
    const lab = k => k === "all" ? "Tất cả" : (TYPES.find(x => x[0] + "s" === k || x[0] === k) || [k, k])[1];
    $("trTabs").innerHTML = keys.map(k => `<button type="button" role="tab" data-tr="${k}" aria-pressed="${k === st.trType}" aria-selected="${k === st.trType}">${esc(lab(k))}</button>`).join("");
    $("trList").innerHTML = t.trending[st.trType].map((r, n) => {
      const tyKey = st.trType === "all" ? (r.id || "").split("-")[0] : st.trType.replace(/s$/, "");
      const path = (r.path || "").replace(/\.(md|json)$/, "");
      const inLib = st.items.some(i => i.t === tyKey && i.p === path);
      const prev = r.installersPrevWeek || 0, cur = r.installersWeek || 0;
      const diff = prev ? Math.round((cur - prev) / prev * 100) : null;
      const trend = diff == null ? "" : `<span class="tr-d ${diff >= 0 ? "up" : "down"}">${diff >= 0 ? "▲" : "▼"} ${Math.abs(diff)}%</span>`;
      return `<li><span class="tr-n">${n + 1}</span>
        <div class="tr-main">${inLib ? `<a href="?loai=${tyKey}&id=${esc(tyKey + "/" + path)}" data-id="${esc(tyKey + "/" + path)}">${esc(r.name)}</a>` : `<b>${esc(r.name)}</b>`}<small>${st.trType === "all" && typeInfo[tyKey] ? esc(typeInfo[tyKey].label.replace(/s$/, "")) + " · " : ""}${esc(catVi(r.category))}</small></div>
        <div class="tr-num"><b>${nf.format(r.downloadsWeek || 0)}</b><small>lượt / 7 ngày</small></div>
        <div class="tr-num hide-s"><b>${nf.format(r.downloadsMonth || 0)}</b><small>30 ngày</small></div>
        <div class="tr-num hide-s"><b>${nf.format(cur)}</b><small>người cài tuần này ${trend}</small></div></li>`;
    }).join("");
    $("trCt").innerHTML = (t.countries || []).map(c => `<li><span class="flag">${c.flag || ""}</span><span>${esc(c.name)}</span><b>${nf.format(c.downloads)}</b><small>${c.percentage}%</small></li>`).join("");
  }

  /* ---------- Ngăn chi tiết ---------- */
  let lastFocus = null, cur = null;

  const HARN = { "claude-code": "Claude Code", codex: "Codex (OpenAI)", "copilot-cli": "GitHub Copilot CLI", opencode: "OpenCode", hermes: "Hermes", openclaw: "OpenClaw" };
  const HSTAT = { loads: ["Chạy tốt", "ok"], degraded: ["Chạy được, có hạn chế", "warn"], not_loaded: ["Không tải được", "bad"] };
  const SEV = { CRITICAL: "Nghiêm trọng", HIGH: "Cao", MEDIUM: "Trung bình", LOW: "Thấp", INFO: "Thông tin" };
  const USE = {
    skill: n => [`> Dùng skill ${n} để …`, `Skill: ${n} (tự tải khi việc khớp mô tả)`],
    agent: n => [`> Dùng agent ${n} để xem giúp thư mục src/`, `Agent ${n} đã nhận việc`],
    command: n => [`> /${n}`, `Đang chạy lệnh /${n}`],
    mcp: n => [`> /mcp`, `${n} · đã kết nối`],
    hook: n => [`> /hooks`, `Hook ${n} đang bật`],
    setting: n => [`(thiết lập tự áp dụng khi mở Claude Code)`, `Đã nạp settings: ${n}`],
    loop: n => [`> /loop 30m "…"`, `Loop ${n} chạy theo chu kỳ`],
    mod: n => [`(mod tự tải khi mở Claude Code)`, `hooks module ${n}@skills-dir loaded`],
    plugin: n => [`> /plugin`, `${n}@aitmpl · đã bật`],
    template: n => [`(Claude đọc CLAUDE.md ở đầu mỗi phiên)`, `CLAUDE.md đã sẵn sàng`],
    sandbox: n => [`(chạy trong sandbox ${n})`, `Kết quả tải về máy`]
  };

  function openDrawer(id, push) {
    const [t, ...rest] = id.split("/"); const p = rest.join("/");
    if (!typeInfo[t]) return;
    lastFocus = document.activeElement;
    $("veil").hidden = false; $("drawer").hidden = false;
    requestAnimationFrame(() => { $("veil").classList.add("on"); $("drawer").classList.add("on"); });
    document.body.classList.add("dr-open");
    $("dCrumb").innerHTML = `${esc(typeInfo[t].label)} / <span>…</span>`;
    $("dBody").innerHTML = `<p class="dr-load">Đang tải…</p>`;
    $("drawer").focus();
    writeUrl(id, push);
    const enc = p.split("/").map(encodeURIComponent).join("/");
    fetch(`data/c/${t}/${enc}.json?v=${DV}`).then(r => { if (!r.ok) throw 0; return r.json(); })
      .then(d => { cur = d; renderDetail(d); })
      .catch(() => { $("dBody").innerHTML = `<p class="dr-load">Không tải được thành phần này. Thử tải lại trang.</p>`; });
  }

  function closeDrawer(push) {
    if ($("drawer").hidden) return;
    $("veil").classList.remove("on"); $("drawer").classList.remove("on");
    document.body.classList.remove("dr-open");
    setTimeout(() => { $("veil").hidden = true; $("drawer").hidden = true; }, 220);
    if (push !== false) writeUrl(null, true);
    if (lastFocus) lastFocus.focus();
    cur = null;
  }

  function ghUrl(d) {
    if (d.source && d.source.url) return d.source.url;
    if (d.type === "template") return `https://github.com/${REPO}/tree/main/${d.tdir || "cli-tool/templates"}`;
    if (d.type === "sandbox") return `https://github.com/${REPO}/tree/main/cli-tool/components/sandbox/${d.path}`;
    const f = d.file || d.path;
    const isFile = /\.(md|json)$/.test(f);
    return `https://github.com/${REPO}/${isFile ? "blob" : "tree"}/main/cli-tool/components/${d.dir}/${f}`;
  }
  function rawUrl(d, file) {
    if (d.source && d.source.repo && d.source.commit) return `${RAW}${d.source.repo}/${d.source.commit}/${d.source.path}/${file}`;
    if (d.type === "template") return `${RAW}${REPO}/main/${d.tdir}/${file}`;
    return `${RAW}${REPO}/main/cli-tool/components/${d.dir}/${d.path}/${file}`;
  }
  function mainFile(d) {
    if (d.type === "skill") return "SKILL.md";
    if (d.file && /\.(md|json)$/.test(d.file)) return d.file.split("/").pop();
    return null;
  }
  function fileList(d) {
    const m = d.meta && d.meta.files;
    if (m && m.length) return m;
    const out = [], mf = mainFile(d);
    if (mf) out.push({ path: mf });
    (d.references || []).forEach(r => { if (r !== mf) out.push({ path: r }); });
    return out;
  }
  const kb = b => b == null ? "" : b < 1024 ? b + " B" : (b / 1024).toLocaleString("vi-VN", { maximumFractionDigits: 1 }) + " KB";

  function renderDetail(d) {
    const info = typeInfo[d.type];
    $("dCrumb").innerHTML = `${esc(info.label)} / <span>${esc(catVi(d.category))}</span>`;
    const s = d.security;
    const sec = s && SEC[s.recommendation];
    const files = fileList(d);
    const mf = mainFile(d);
    const lic = /LICENSE/i.test(d.license || "") ? "Xem file LICENSE trong thư mục" : d.license;
    const tags = [info.label.replace(/s$/, ""), catVi(d.category), lic && "Giấy phép: " + lic, d.version && "v" + d.version, d.subtype === "language" ? "Theo ngôn ngữ" : d.subtype === "framework" ? "Theo framework" : ""].filter(Boolean);
    const m = d.meta || {};
    const facts = [
      ["Giấy phép", lic || (d.source && d.source.license) || "Theo kho gốc (MIT) hoặc file LICENSE trong thư mục"],
      ["Tác giả", d.author || (d.source ? d.source.repo.split("/")[0] : "Cộng đồng claude-code-templates")],
      d.version && ["Phiên bản", d.version],
      ["Lượt cài", nf.format(d.downloads || 0)],
      m.addedAt && ["Thêm vào kho", dateVi(m.addedAt)],
      m.lastCommit && ["Sửa lần cuối", `${dateVi(m.lastCommit.date)} · ${m.lastCommit.author}`],
      m.languages && m.languages.length && ["Ngôn ngữ", m.languages.map(l => l.name).join(", ")],
      ["Cài vào", info.where]
    ].filter(Boolean);

    const term = (USE[d.type] || USE.skill)(d.name);
    const h = [];
    const hasVi = !!d.descriptionVi;
    h.push(`<div class="dr-lang" role="group" aria-label="Ngôn ngữ mô tả"><button type="button" data-lang="en" aria-pressed="${!hasVi}">Tiếng Anh</button><button type="button" data-lang="vi" aria-pressed="${hasVi}">Tiếng Việt</button></div>`);
    h.push(`<div class="dr-title"><span class="dr-ic">${icon(d.type)}</span><div><h2 id="dName">${esc(d.name)}</h2><p class="dr-sub">${nf.format(d.downloads || 0)} lượt cài${sec ? ` · <span class="sbadge ${sec[1]}">${sec[0]}</span>` : ""}</p></div></div>`);
    h.push(`<p class="dr-desc" id="dDesc" lang="en">${fmtDesc(d.description || "Chưa có mô tả.")}</p><p class="dr-vi" id="dVi" hidden></p>`);
    h.push(`<div class="dr-tags">${tags.map(t => `<span>${esc(t)}</span>`).join("")}${(d.keywords || []).slice(0, 8).map(k => `<span class="kw">#${esc(k)}</span>`).join("")}</div>`);
    if (d.removed) h.push(`<p class="dr-warn">${esc(d.removed)}</p>`);

    if (d.install) {
      h.push(`<h3 class="dr-h">${icon("command", "ic s")}Lệnh cài đặt</h3>
        <div class="dr-cmd"><code>${esc(d.install)}</code></div>
        <button class="btn pri dr-copy" type="button" id="cpInstall"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 011-1h10"/></svg><span class="lab">Sao chép lệnh</span></button>
        <p class="dr-hint">Mở terminal ở thư mục gốc dự án rồi dán lệnh. Cần Node.js 18 trở lên. Thêm <code>--dry-run</code> để xem trước file sẽ ghi mà chưa ghi gì, thêm <code>--yes</code> để bỏ qua câu hỏi.</p>`);
    }
    h.push(`<div class="dr-links"><a class="btn sec sm" href="${esc(ghUrl(d))}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 19c-4 1.5-4-2-6-2.5m12 5v-3.5a3 3 0 00-1-2.4c3-.3 6-1.5 6-6.6a5 5 0 00-1.4-3.5 4.7 4.7 0 00-.1-3.5s-1.1-.3-3.6 1.4a12.4 12.4 0 00-6.6 0C6.3 1.7 5.2 2 5.2 2a4.7 4.7 0 00-.1 3.5A5 5 0 003.7 9c0 5 3 6.3 6 6.6a3 3 0 00-1 2.4V22"/></svg>Xem trên GitHub</a>${d.type !== "sandbox" ? `<a class="btn sec sm" href="https://www.aitmpl.com/component/${d.type}s/${esc(d.path)}" target="_blank" rel="noopener">Trang gốc aitmpl.com</a>` : ""}</div>`);

    h.push(`<dl class="dr-facts">${facts.map(f => `<div><dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd></div>`).join("")}</dl>`);

    if (d.source) h.push(`<div class="dr-box"><h3 class="dr-h">Lấy từ repo của tác giả</h3><p>Thư mục này không chép vào kho chung mà trỏ tới <a href="${esc(d.source.url || ghUrl(d))}" target="_blank" rel="noopener">${esc(d.source.repo)}</a>, ghim ở commit <code>${esc((d.source.commit || "").slice(0, 10))}</code>. CLI tải đúng commit đó và đối chiếu mã băm từng file, nên bạn nhận đúng bản đã được quét.${d.source.requires && d.source.requires.length ? ` Cài kèm: ${d.source.requires.map(r => `<code>${esc(r)}</code>`).join(", ")}.` : ""}</p></div>`);
    if (d.contains) h.push(`<div class="dr-box"><h3 class="dr-h">Plugin gồm có</h3>${Object.entries(d.contains).map(([k, v]) => `<p><b>${esc(k)}:</b> ${v.map(x => `<code>${esc(x)}</code>`).join(" ")}</p>`).join("")}</div>`);
    if (d.userConfig && Object.keys(d.userConfig).length) h.push(`<div class="dr-box"><h3 class="dr-h">Tuỳ chọn của mod</h3><ul class="dr-ul">${Object.entries(d.userConfig).map(([k, v]) => `<li><code>${esc(k)}</code> ${v.title ? `<b>${esc(v.title)}</b>` : ""}<br><span>${esc(v.description || "")}${v.default !== undefined && v.default !== "" ? ` · mặc định <code>${esc(JSON.stringify(v.default))}</code>` : ""}</span></li>`).join("")}</ul><p class="dr-hint">Đặt trong <code>~/.claude/settings.json</code> ở mục <code>pluginConfigs["${esc(d.name)}@skills-dir"].options</code>. Không đặt trong settings của dự án.</p></div>`);
    if (d.usedByLoops) h.push(`<div class="dr-box"><h3 class="dr-h">Được dùng trong loop</h3><p>${[].concat(d.usedByLoops).map(l => `<code>${esc(typeof l === "string" ? l : l.path || l.name)}</code>`).join(" ")}</p></div>`);
    if (d.serverCard) h.push(`<div class="dr-box"><h3 class="dr-h">MCP Server Card</h3><p>${d.serverCard.valid || d.serverCard.verified ? '<span class="sbadge ok">Đã xác minh</span> ' : ""}${esc(d.serverCard.name || "")} ${d.serverCard.version ? "v" + esc(d.serverCard.version) : ""}</p></div>`);

    /* Tương thích */
    if (d.harness && d.harness.agents) h.push(`<h3 class="dr-h">${icon("agent", "ic s")}Chạy được trên công cụ nào</h3>
      <table class="dr-tab"><thead><tr><th>Công cụ</th><th>Kết quả</th><th>Bản đã thử</th></tr></thead><tbody>${d.harness.agents.map(a => { const s2 = HSTAT[a.status] || [a.status, ""]; return `<tr><td>${esc(HARN[a.id] || a.id)}</td><td><span class="sbadge ${s2[1]}">${s2[0]}</span>${a.notes && a.notes.length ? `<small>${esc(a.notes.join("; "))}</small>` : ""}</td><td>${esc(a.verified || "")}</td></tr>`; }).join("")}</tbody></table>
      <p class="dr-hint">Kho gốc thử tải skill trên từng công cụ, ngày ${esc(dateVi(d.harness.checkedAt))}.</p>`);

    /* Bảo mật */
    if (s) h.push(`<h3 class="dr-h">${icon("hook", "ic s")}Kiểm tra bảo mật</h3>
      <div class="dr-sec ${sec ? sec[1] : ""}"><div class="ds-score"><b>${s.score}</b><small>/100 điểm rủi ro</small></div><div><p><b>${sec ? sec[0] : esc(s.recommendation)}</b> · mức ${esc(SEV[s.severity] || s.severity || "")}</p><p class="dr-hint">Quét bằng NVIDIA SkillSpector ${esc(s.version || "")}, ${esc(dateVi(s.scannedAt))}. ${s.analysis === "partial" ? "Chỉ phân tích được một phần nội dung." : "Đã phân tích toàn bộ."} Đây là quét tự động, có thể báo nhầm. Bạn vẫn nên tự đọc file.</p></div></div>
      ${s.findings && s.findings.length ? `<ul class="dr-find">${s.findings.map(f => `<li><span class="sev ${esc((f.severity || "").toLowerCase())}">${esc(SEV[f.severity] || f.severity)}</span><div><b>${esc(f.title)}</b><small>${esc(f.category)} · ${esc(f.file)}${f.line ? " dòng " + f.line : ""}${f.count > 1 ? ` · ${f.count} chỗ` : ""}</small></div></li>`).join("")}</ul>` : `<p class="dr-hint">Không phát hiện vấn đề nào.</p>`}`);

    /* File */
    if (files.length) h.push(`<div class="dr-box files"><label for="dFile"><b>File trong thư mục (${files.length})</b></label>
      <select id="dFile"><option value="">Chọn file để xem nội dung</option>${files.map(f => `<option value="${esc(f.path)}">${esc(f.path)}${f.bytes ? ` · ${kb(f.bytes)}` : ""}</option>`).join("")}</select></div>`);

    h.push(`<div class="dr-ch"><h3 class="dr-h" id="dCtTitle">${icon("template", "ic s")}Nội dung${mf ? " " + esc(mf) : ""}</h3><div class="dr-mode" role="group" aria-label="Kiểu xem"><button type="button" data-mode="raw" aria-pressed="true">Mã gốc</button><button type="button" data-mode="read" aria-pressed="false">Dạng đọc</button></div></div>
      <div class="dr-code" id="dCode"></div>`);

    h.push(`<div class="dr-term" aria-label="Minh hoạ"><div class="tm-bar"><i></i><i></i><i></i><span>claude-code — ${esc(d.name)}</span></div><div class="tm-body">
      ${d.install ? `<p class="cmd"><span class="pr">$</span> ${esc(d.install)}</p><p class="b">↓ Cài ${esc(info.label.toLowerCase())}: ${esc(d.path)}</p><p class="m">Đọc cấu hình và nội dung từ kho GitHub…</p><p class="g">✓ ${esc(d.name)} — sẵn sàng sử dụng</p>` : ""}
      <p class="cmd"><span class="pr">$</span> claude</p><p class="y cmd">▟▙ Claude Code</p><p class="m cmd">~/projects/my-app</p><p>${esc(term[0])}</p><p class="g">${esc(term[1])}</p>
      </div><p class="tm-cap">Minh hoạ cách dùng, không chạy lệnh nào trên máy bạn.</p></div>`);

    $("dBody").innerHTML = h.join("");
    $("dBody").scrollTop = 0;

    /* sự kiện */
    const cp = $("cpInstall"); if (cp) cp.onclick = () => copy(d.install, cp);
    const show = (text, name) => setCode(text, name);
    setCode(d.content || (mf && d.files && d.files[mf]) || "", mf || "");
    const sel = $("dFile");
    if (sel) sel.onchange = () => {
      const f = sel.value;
      if (!f) { setCode(d.content || "", mf || ""); return; }
      $("dCtTitle").innerHTML = `${icon("template", "ic s")}Nội dung ${esc(f)}`;
      if (d.files && d.files[f] != null) return show(d.files[f], f);
      if (f === mf && d.content) return show(d.content, f);
      $("dCode").innerHTML = `<pre>Đang tải ${esc(f)} từ GitHub…</pre>`;
      if (/\.(png|jpe?g|gif|webp|ico|pdf|zip|woff2?|ttf|mp[34]|wav)$/i.test(f)) {
        $("dCode").innerHTML = `<p class="dr-hint">File nhị phân, không xem trực tiếp được. <a href="${esc(rawUrl(d, f))}" target="_blank" rel="noopener">Mở file gốc</a></p>`; return;
      }
      fetch(rawUrl(d, f)).then(r => { if (!r.ok) throw 0; return r.text(); })
        .then(t => { if (sel.value === f) show(t.length > 160000 ? t.slice(0, 160000) + "\n\n… (đã rút gọn)" : t, f); })
        .catch(() => { $("dCode").innerHTML = `<p class="dr-hint">Không tải được file này. <a href="${esc(rawUrl(d, f))}" target="_blank" rel="noopener">Mở trên GitHub</a></p>`; });
    };
    $("dBody").querySelectorAll("[data-mode]").forEach(b => b.onclick = () => {
      $("dBody").querySelectorAll("[data-mode]").forEach(x => x.setAttribute("aria-pressed", x === b));
      renderCode();
    });
    $("dBody").querySelectorAll("[data-lang]").forEach(b => b.onclick = () => setLang(b.dataset.lang, d));
    if (d.descriptionVi) setLang("vi", d);
  }

  /* Mô tả gốc của agent hay có khối <example>: hiển thị gọn thành nhãn thay vì thẻ thô */
  function fmtDesc(t) {
    return esc(t.replace(/\n{3,}/g, "\n\n"))
      .replace(/&lt;example&gt;\s*/g, '<span class="ex-tag">Ví dụ</span>')
      .replace(/\s*&lt;\/example&gt;/g, "")
      .replace(/&lt;commentary&gt;\s*/g, '<span class="ex-com">')
      .replace(/\s*&lt;\/commentary&gt;/g, "</span>")
      .replace(/^(Context|user|assistant):/gim, "<b>$1:</b>");
  }

  /* Nội dung file: mã gốc hoặc dạng đọc (markdown đơn giản) */
  let codeText = "", codeName = "";
  function setCode(text, name) { codeText = text || ""; codeName = name || ""; renderCode(); }
  function renderCode() {
    const box = $("dCode"); if (!box) return;
    const isMd = /\.md$/i.test(codeName) || (!codeName && /^---\n/.test(codeText));
    const modeBtns = $("dBody").querySelectorAll("[data-mode]");
    modeBtns.forEach(b => b.disabled = !isMd);
    const read = isMd && $("dBody").querySelector('[data-mode="read"]').getAttribute("aria-pressed") === "true";
    if (!codeText) { box.innerHTML = `<p class="dr-hint">Không có nội dung xem trước. Mở trên GitHub để xem đầy đủ.</p>`; return; }
    box.innerHTML = read ? `<div class="md">${md(codeText)}</div>` : `<pre>${hl(codeText, codeName)}</pre>`;
  }
  function hl(t, name) {
    let s = esc(t);
    if (/^---\n/.test(t)) s = s.replace(/^---\n([\s\S]*?)\n---/, (m0, fm) => `<span class="fm">---\n${fm.replace(/^([\w-]+):/gm, '<span class="k">$1</span>:')}\n---</span>`);
    if (/\.json$/i.test(name) || /^\s*[{[]/.test(t)) s = s.replace(/(&quot;[^&\n]*?&quot;)(\s*:)/g, '<span class="k">$1</span>$2');
    return s;
  }
  function inline(s) {
    return s.replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
      .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  }
  function md(src) {
    let t = src.replace(/^---\n[\s\S]*?\n---\n?/, m => `\u0000FM${m}\u0000`);
    const out = []; const lines = t.split("\n"); let i = 0, para = [], list = null;
    const flush = () => { if (para.length) { out.push(`<p>${inline(esc(para.join(" ")))}</p>`); para = []; } if (list) { out.push(`<${list.t}>${list.items.map(x => `<li>${inline(esc(x))}</li>`).join("")}</${list.t}>`); list = null; } };
    if (t.startsWith("\u0000FM")) {
      const end = t.indexOf("\u0000", 1); const fm = t.slice(3, end);
      out.push(`<pre class="fmb">${hl(fm, "")}</pre>`); t = t.slice(end + 1);
      lines.length = 0; lines.push(...t.split("\n"));
    }
    while (i < lines.length) {
      const l = lines[i];
      const fence = l.match(/^\s*(```|~~~)/);
      if (fence) { flush(); const buf = []; i++; while (i < lines.length && !lines[i].trim().startsWith(fence[1])) buf.push(lines[i++]); out.push(`<pre>${esc(buf.join("\n"))}</pre>`); i++; continue; }
      const hm = l.match(/^(#{1,6})\s+(.*)/);
      if (hm) { flush(); const lv = Math.min(hm[1].length + 2, 6); out.push(`<h${lv}>${inline(esc(hm[2]))}</h${lv}>`); i++; continue; }
      const li = l.match(/^\s*([-*+]|\d+\.)\s+(.*)/);
      if (li) { if (para.length) { out.push(`<p>${inline(esc(para.join(" ")))}</p>`); para = []; } const tg = /\d/.test(li[1]) ? "ol" : "ul"; if (!list || list.t !== tg) { if (list) flush(); list = { t: tg, items: [] }; } list.items.push(li[2]); i++; continue; }
      if (/^\s*\|.*\|\s*$/.test(l)) { flush(); const rows = []; while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) rows.push(lines[i++]); const cells = r => r.trim().replace(/^\||\|$/g, "").split("|").map(c => inline(esc(c.trim()))); const body = rows.filter(r => !/^\s*\|[\s:|-]+\|\s*$/.test(r)); out.push(`<table>${body.map((r, n) => `<tr>${cells(r).map(c => n ? `<td>${c}</td>` : `<th>${c}</th>`).join("")}</tr>`).join("")}</table>`); continue; }
      if (/^\s*>/.test(l)) { flush(); out.push(`<blockquote>${inline(esc(l.replace(/^\s*>\s?/, "")))}</blockquote>`); i++; continue; }
      if (!l.trim()) { flush(); i++; continue; }
      if (list && /^\s{2,}\S/.test(l)) { list.items[list.items.length - 1] += " " + l.trim(); i++; continue; }
      if (list) flush();
      para.push(l.trim()); i++;
    }
    flush();
    return out.join("");
  }

  /* Dịch mô tả sang tiếng Việt: dùng bộ dịch có sẵn trong Chrome (chạy trên máy), không có thì mở Google Dịch */
  const viCache = {};
  async function setLang(lang, d) {
    $("dBody").querySelectorAll("[data-lang]").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === lang));
    const en = $("dDesc"), vi = $("dVi");
    if (lang === "en") { en.hidden = false; vi.hidden = true; return; }
    en.hidden = true; vi.hidden = false;
    const text = d.description || "";
    if (d.descriptionVi) {
      const v = d.descriptionVi;
      if (typeof v === "string") { vi.innerHTML = `${esc(v)}<small>Bản dịch của trang này.</small>`; return; }
      vi.innerHTML = `${esc(v.lead)}${v.ctx && v.ctx.length ? `<span class="vi-ex">Tình huống nên dùng (theo ví dụ của tác giả):</span><ul class="vi-ul">${v.ctx.map(c => `<li>${esc(c)}</li>`).join("")}</ul>` : ""}<small>Bản dịch tiếng Việt của trang này${v.ctx && v.ctx.length ? ". Bản gốc có thêm các đoạn hội thoại mẫu bằng tiếng Anh, bấm “Tiếng Anh” để xem đủ" : ""}.</small>`;
      return;
    }
    const key = d.type + "/" + d.path;
    if (viCache[key]) { vi.innerHTML = viCache[key]; return; }
    const gUrl = "https://translate.google.com/?sl=en&tl=vi&op=translate&text=" + encodeURIComponent(text.slice(0, 4800));
    const timeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms))]);
    vi.innerHTML = "Đang dịch…";
    try {
      if (!("Translator" in self)) throw 0;
      const av = await timeout(self.Translator.availability({ sourceLanguage: "en", targetLanguage: "vi" }), 3000);
      if (av === "unavailable") throw 0;
      if (av !== "available") vi.innerHTML = "Đang tải bộ dịch tiếng Việt của Chrome (chỉ lần đầu)…";
      const tr = await timeout(self.Translator.create({ sourceLanguage: "en", targetLanguage: "vi" }), 30000);
      const out = await timeout(tr.translate(text), 20000);
      const html = `${esc(out)}<small>Dịch máy bằng bộ dịch có sẵn của Chrome, có thể chưa sát nghĩa. <a href="${gUrl}" target="_blank" rel="noopener">So với Google Dịch</a></small>`;
      viCache[key] = html;
      if (cur === d) vi.innerHTML = html;
    } catch (e) {
      vi.innerHTML = `Thành phần này chưa có bản dịch sẵn. <a href="${gUrl}" target="_blank" rel="noopener">Mở bản dịch trên Google Dịch</a><small>Trang có sẵn bản dịch cho các thành phần được cài nhiều nhất. Với các thành phần khác, nếu trình duyệt có bộ dịch tích hợp (Chrome có bật Translator API) thì bản dịch máy sẽ hiện ngay tại đây.</small>`;
    }
  }

  /* ---------- Sự kiện chung ---------- */
  function bind() {
    $("types").addEventListener("click", e => {
      const b = e.target.closest("[data-type]"); if (!b) return;
      st.view = "list"; st.type = b.dataset.type; st.cat = ""; st.shown = PAGE;
      showView(); writeUrl(null, true);
      $("main").scrollIntoView({ block: "start" });
      document.getElementById("vList").querySelector("h2").focus({ preventScroll: true });
    });
    $("btnTrend").addEventListener("click", () => { st.view = "trend"; showView(); writeUrl(null, true); });
    let tm;
    $("q").addEventListener("input", e => { clearTimeout(tm); tm = setTimeout(() => { st.q = e.target.value.trim(); st.shown = PAGE; renderList(); writeUrl(); }, 140); });
    $("cat").addEventListener("change", e => { st.cat = e.target.value; st.shown = PAGE; renderList(); writeUrl(); });
    $("safe").addEventListener("change", e => { st.safe = e.target.value; st.shown = PAGE; renderList(); writeUrl(); });
    $("sort").addEventListener("change", e => { st.sort = e.target.value; renderList(); writeUrl(); });
    $("more").addEventListener("click", () => { st.shown += PAGE; renderList(); });
    $("trTabs").addEventListener("click", e => { const b = e.target.closest("[data-tr]"); if (b) { st.trType = b.dataset.tr; renderTrend(); } });
    document.addEventListener("click", e => {
      const a = e.target.closest("a[data-id]");
      if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); openDrawer(a.dataset.id, true); }
    });
    $("dClose").onclick = () => closeDrawer();
    $("veil").onclick = () => closeDrawer();
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && !$("drawer").hidden) closeDrawer();
      if (e.key === "/" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "SELECT" && $("drawer").hidden && st.view === "list") { e.preventDefault(); $("q").focus(); }
      if (e.key === "Tab" && !$("drawer").hidden) {   // giữ tiêu điểm trong ngăn
        const f = [...$("drawer").querySelectorAll("button:not([disabled]),a[href],select,[tabindex='0']")].filter(x => x.offsetParent);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
    window.addEventListener("popstate", () => {
      const id = readUrl();
      $("q").value = st.q; $("safe").value = st.safe; $("sort").value = st.sort;
      showView();
      if (id) openDrawer(id, false); else closeDrawer(false);
    });
  }

  /* ---------- Khởi động ---------- */
  const id0 = readUrl();
  $("q").value = st.q; $("safe").value = st.safe; $("sort").value = st.sort;
  bind();
  Promise.all([
    fetch(`data/index.json?v=${DV}`).then(r => r.json()),
    fetch(`data/trending.json?v=${DV}`).then(r => r.json()).catch(() => null)
  ]).then(([idx, tr]) => {
    st.items = idx.items; st.meta = idx.meta; st.trend = tr;
    renderStats(); showView();
    if (id0) openDrawer(id0, false);
  }).catch(() => {
    $("grid").innerHTML = `<div class="ait-empty"><p>Không tải được dữ liệu. Kiểm tra kết nối mạng rồi tải lại trang.</p></div>`;
  });
})();
