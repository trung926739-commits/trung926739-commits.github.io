/* ============================================================
   main.js: đọc nội dung từ thư mục content/ rồi "vẽ" ra trang
   Nội dung (JSON) tách khỏi giao diện (HTML/CSS): muốn sửa thông tin
   chỉ cần sửa file JSON, không đụng vào code.
   ============================================================ */
{
  let lang = "vi";

  /* ---------- Chữ cố định của giao diện ---------- */
  const UI = {
    vi: {
      navAbout: "Giới thiệu", navSkills: "Kỹ năng", navProjects: "Dự án", navRoadmap: "Lộ trình", navAch: "Thành tích", navContact: "Liên hệ",
      ctaProjects: "Xem dự án", ctaContact: "Liên hệ",
      fSchool: "Trường", fProgram: "Ngành", fYears: "Khoá", fFocus: "Định hướng",
      aboutTitle: "Giới thiệu", interestsTitle: "Bài toán tôi quan tâm",
      skillsTitle: "Kỹ năng", projectsTitle: "Dự án", roadmapTitle: "Lộ trình 4 năm",
      roadmapIntro: "Bấm vào từng mốc để xem mục tiêu và bằng chứng.",
      achTitle: "Thành tích và hoạt động", contactTitle: "Liên hệ",
      contactIntro: "Rất vui được trao đổi về thực tập, làm thêm hoặc học hỏi từ anh chị trong ngành.",
      sk_done: "Đã học", sk_doing: "Đang học", sk_planned: "Dự định",
      st_done: "Đã hoàn thành", st_doing: "Đang làm", st_planned: "Dự định",
      skCount: (a, n) => `${a}/${n} đã bắt đầu`,
      details: "Chi tiết kỹ thuật", pProblem: "Bài toán", pData: "Dữ liệu", pMethod: "Phương pháp", pResult: "Kết quả",
      noResult: "Sẽ cập nhật số liệu khi dự án hoàn thành.",
      pCode: "Mã nguồn", pDemo: "Demo", noLink: "chưa có",
      illus: "Minh hoạ · dữ liệu giả lập",
      cHistory: "Lưu lượng đã đo", cForecast: "Dự báo", cNow: "Hiện tại", cAnomaly: "Bất thường",
      year: n => `Năm ${n}`, today: "Hôm nay", goal: "Mục tiêu", proof: "Bằng chứng",
      achEmptyTitle: "Chưa có mục nào",
      achEmpty: "Sẽ cập nhật khi có cuộc thi, chứng chỉ hoặc kỳ thực tập đầu tiên.",
      achTypes: { competition: "Cuộc thi", certificate: "Chứng chỉ", internship: "Thực tập", activity: "Hoạt động" },
      sendMail: "Gửi email", copyMail: "Chép địa chỉ email", copied: "Đã chép địa chỉ email.", copyFail: "Không chép được, bạn hãy bôi đen địa chỉ email để chép.",
      cv: "Tải CV (PDF)", cvSoon: "CV đang được chuẩn bị", todo: "Chưa cập nhật",
      toTop: "Lên đầu trang ↑", menuOpen: "Mở menu",
      theme: { auto: "Giao diện: tự động theo máy", light: "Giao diện: sáng", dark: "Giao diện: tối" },
      loadErr: "Không đọc được file trong thư mục content/. Hãy chạy trang qua một server nhỏ, ví dụ: python -m http.server, rồi mở http://localhost:8000"
    },
    en: {
      navAbout: "About", navSkills: "Skills", navProjects: "Projects", navRoadmap: "Roadmap", navAch: "Achievements", navContact: "Contact",
      ctaProjects: "See projects", ctaContact: "Contact",
      fSchool: "School", fProgram: "Programme", fYears: "Class of", fFocus: "Focus",
      aboutTitle: "About", interestsTitle: "Problems I care about",
      skillsTitle: "Skills", projectsTitle: "Projects", roadmapTitle: "Four-year roadmap",
      roadmapIntro: "Tap a milestone to see its goal and evidence.",
      achTitle: "Achievements and activities", contactTitle: "Contact",
      contactIntro: "Happy to talk about internships, part-time work, or learning from people in the field.",
      sk_done: "Learned", sk_doing: "Learning", sk_planned: "Planned",
      st_done: "Completed", st_doing: "In progress", st_planned: "Planned",
      skCount: (a, n) => `${a}/${n} started`,
      details: "Technical details", pProblem: "Problem", pData: "Data", pMethod: "Method", pResult: "Result",
      noResult: "Figures will be added when the project is finished.",
      pCode: "Source code", pDemo: "Demo", noLink: "not yet",
      illus: "Illustration · simulated data",
      cHistory: "Measured traffic", cForecast: "Forecast", cNow: "Now", cAnomaly: "Anomaly",
      year: n => `Year ${n}`, today: "Today", goal: "Goal", proof: "Evidence",
      achEmptyTitle: "Nothing here yet",
      achEmpty: "Will be updated after my first competition, certificate or internship.",
      achTypes: { competition: "Competition", certificate: "Certificate", internship: "Internship", activity: "Activity" },
      sendMail: "Send an email", copyMail: "Copy email address", copied: "Email address copied.", copyFail: "Couldn't copy. Please select the email address to copy it.",
      cv: "Download CV (PDF)", cvSoon: "CV in preparation", todo: "Not yet added",
      toTop: "Back to top ↑", menuOpen: "Open menu",
      theme: { auto: "Theme: follow device", light: "Theme: light", dark: "Theme: dark" },
      loadErr: "Could not read the files in content/. Run the site through a small server, e.g. python -m http.server, then open http://localhost:8000"
    }
  };

  const $ = id => document.getElementById(id);
  // esc(): chuyển ký tự đặc biệt thành dạng an toàn trước khi chèn vào HTML
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // tr(): lấy chữ đúng ngôn ngữ từ một trường dạng { "vi": "...", "en": "..." }
  const tr = v => (v && typeof v === "object" && !Array.isArray(v)) ? (v[lang] ?? v.vi) : v;
  const t = key => UI[lang][key];

  // Đọc một file JSON. cache: "no-cache" = luôn hỏi lại máy chủ, sửa JSON là thấy ngay.
  const load = name => fetch(`content/${name}.json`, { cache: "no-cache" }).then(r => {
    if (!r.ok) throw new Error(name);
    return r.json();
  });

  let C = {};

  /* ---------- Bộ biểu tượng (icon) vẽ bằng đường nét SVG ---------- */
  const ICONS = {
    forecast: '<path d="M3 20h18"/><path d="M4 16l4-5 4 3 4-6"/><path d="M16 8l4-3" stroke-dasharray="2 2.5"/>',
    alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.01"/>',
    energy: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    assistant: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h.01M12 10h.01M16 10h.01"/>',
    ai: '<circle cx="5" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 7l3 3.5M7 17l3-3.5M14 10.5L17 7M14 13.5l3 3.5"/>',
    telecom: '<path d="M12 9v12M8 21h8M9.5 21L12 9l2.5 12"/><path d="M8 7a5 5 0 0 1 8 0M5.5 4.5a9 9 0 0 1 13 0"/>',
    deploy: '<rect x="3" y="4" width="18" height="5" rx="1"/><rect x="3" y="11" width="18" height="5" rx="1"/><path d="M7 6.5h.01M7 13.5h.01M8 20h8M12 16v4"/>',
    competition: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8"/>',
    certificate: '<rect x="3" y="4" width="18" height="13" rx="1"/><path d="M7 9h10M7 12h6"/><circle cx="17" cy="17" r="2.5"/><path d="M16 19l-1 3M18 19l1 3"/>',
    internship: '<rect x="3" y="7" width="18" height="13" rx="1"/><path d="M9 7V4h6v3M3 12h18"/>',
    activity: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'
  };
  const icon = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k] || ICONS.forecast}</svg>`;

  /* ---------- Nhãn trạng thái ---------- */
  const STATUSES = ["done", "doing", "planned"];
  const okStatus = s => STATUSES.includes(s) ? s : "planned";
  const badge = (s, kind = "st") => `<span class="st ${okStatus(s)}">${esc(t(`${kind}_${okStatus(s)}`))}</span>`;

  /* ---------- Chữ giao diện cho các thẻ có data-ui ---------- */
  function renderUI() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-ui]").forEach(el => { el.textContent = t(el.dataset.ui); });
    document.querySelectorAll("[data-lang]").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === lang));
    $("burger").setAttribute("aria-label", t("menuOpen"));
  }

  /* ---------- 1. Hero ---------- */
  function renderHero() {
    const p = C.profile;
    const parts = p.name.split(" ");
    const last = parts.splice(-2).join(" ");
    $("name").innerHTML = `${esc(parts.join(" "))}<br>${esc(last)}`;
    $("brandName").textContent = p.name;
    $("status").textContent = tr(p.status);
    $("tagline").textContent = tr(p.tagline);
    const facts = [[t("fSchool"), p.school.short], [t("fProgram"), tr(p.program)], [t("fYears"), `${p.years.start} – ${p.years.end}`], [t("fFocus"), tr(p.focus)]];
    $("facts").innerHTML = facts.map(([k, v]) => `<div><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join("");
  }

  /* Hình trạm phát sóng (BTS): cột thép, 3 tấm anten, chảo vi ba,
     các vòng sóng vô tuyến và lưới ô mạng hình lục giác phía sau.
     Vẽ một lần vì hình không có chữ, không phụ thuộc ngôn ngữ. */
  function drawTower() {
    const W = 520, H = 520, cx = 250, gy = 508;
    let g = "";
    // Lưới ô mạng lục giác: mỗi ô là vùng phủ sóng của một trạm
    const R = 30, hw = Math.sqrt(3) * R;
    const hex = (x, y) => Array.from({ length: 6 }, (_, i) => {
      const a = Math.PI / 180 * (60 * i - 30);
      return `${(x + R * Math.cos(a)).toFixed(1)},${(y + R * Math.sin(a)).toFixed(1)}`;
    }).join(" ");
    for (let row = 0; row < 12; row++) {
      for (let col = 0; col < 11; col++) {
        const x = col * hw + (row % 2 ? hw / 2 : 0), y = row * R * 1.5;
        const hot = row === 6 && col === 8;
        g += `<polygon points="${hex(x, y)}" fill="${hot ? "#e10600" : "#fff"}" fill-opacity="${hot ? .55 : ((row * 7 + col * 3) % 9 === 0 ? .05 : 0)}" stroke="#fff" stroke-opacity=".08"/>`;
      }
    }
    // Sóng vô tuyến phát ra từ anten, sang phải và sang trái
    const ay = 118;
    const arc = (r, side, op, color = "#fff", w = 2) => {
      const a = 38 * Math.PI / 180, s = side;
      const x1 = cx + s * r * Math.cos(a), y1 = ay - r * Math.sin(a), x2 = cx + s * r * Math.cos(a), y2 = ay + r * Math.sin(a);
      return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} A${r} ${r} 0 0 ${s > 0 ? 1 : 0} ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${color}" stroke-opacity="${op}" stroke-width="${w}" stroke-linecap="round"/>`;
    };
    [60, 105, 150, 195, 240].forEach((r, i) => {
      g += arc(r, 1, .55 - i * .1, i === 2 ? "#e10600" : "#fff", i === 2 ? 3 : 2);
      g += arc(r, -1, .3 - i * .05);
    });
    // Mặt đất và bóng đổ
    g += `<line x1="0" y1="${gy}" x2="${W}" y2="${gy}" stroke="#fff" stroke-opacity=".25"/>`;
    g += `<ellipse cx="${cx + 14}" cy="${gy + 2}" rx="90" ry="6" fill="#000" opacity=".6"/>`;
    // Cột thép dạng giàn: 2 chân thu hẹp dần, giằng chéo hình chữ X
    const top = 150, lb = cx - 62, rb = cx + 62, lt = cx - 16, rt = cx + 16, N = 9;
    const at = (k) => { const f = k / N; return { y: gy - (gy - top) * f, l: lb + (lt - lb) * f, r: rb + (rt - rb) * f }; };
    for (let k = 0; k < N; k++) {
      const a = at(k), b = at(k + 1);
      g += `<line x1="${a.l}" y1="${a.y}" x2="${b.r}" y2="${b.y}" stroke="#a1a1aa" stroke-width="1.3"/>`;
      g += `<line x1="${a.r}" y1="${a.y}" x2="${b.l}" y2="${b.y}" stroke="#71717a" stroke-width="1.3"/>`;
      g += `<line x1="${b.l}" y1="${b.y}" x2="${b.r}" y2="${b.y}" stroke="#a1a1aa" stroke-width="1.3"/>`;
    }
    g += `<line x1="${lb}" y1="${gy}" x2="${lt}" y2="${top}" stroke="#e4e4e7" stroke-width="4" stroke-linecap="round"/>`;
    g += `<line x1="${rb}" y1="${gy}" x2="${rt}" y2="${top}" stroke="#a1a1aa" stroke-width="4" stroke-linecap="round"/>`;
    // Cột đỉnh và đèn báo không đỏ
    g += `<line x1="${cx}" y1="${top}" x2="${cx}" y2="46" stroke="#e4e4e7" stroke-width="3"/>`;
    g += `<circle cx="${cx}" cy="42" r="9" fill="#e10600" opacity=".3"/><circle cx="${cx}" cy="42" r="4.5" fill="#e10600"/>`;
    // Sàn đặt anten
    g += `<rect x="${cx - 40}" y="${top - 4}" width="80" height="6" fill="#d4d4d8"/>`;
    // 3 tấm anten: mặt sáng bên trái, mặt tối bên phải
    [[cx - 38, 0], [cx - 7, -6], [cx + 24, 0]].forEach(([x, dy]) => {
      g += `<rect x="${x}" y="${88 + dy}" width="14" height="${58 - dy}" rx="2" fill="#f4f4f5"/>`;
      g += `<rect x="${x + 8}" y="${88 + dy}" width="6" height="${58 - dy}" rx="2" fill="#a1a1aa"/>`;
    });
    // Chảo vi ba (truyền dẫn về mạng lõi)
    const dy0 = 250, dx0 = cx + 52;
    g += `<line x1="${cx + 24}" y1="${dy0}" x2="${dx0 - 10}" y2="${dy0}" stroke="#a1a1aa" stroke-width="3"/>`;
    g += `<ellipse cx="${dx0}" cy="${dy0}" rx="10" ry="20" fill="#e4e4e7"/><ellipse cx="${dx0 + 3}" cy="${dy0}" rx="5" ry="12" fill="#a1a1aa"/>`;
    // Gói dữ liệu đi dọc vòng sóng
    [[150, -20], [195, 12], [240, -6], [105, 25]].forEach(([r, deg]) => {
      const a = deg * Math.PI / 180;
      g += `<rect x="${(cx + r * Math.cos(a) - 4).toFixed(1)}" y="${(ay + r * Math.sin(a) - 4).toFixed(1)}" width="8" height="8" fill="#fff"/>`;
    });
    $("towerArt").innerHTML = g;
  }

  /* ---------- 2. Giới thiệu ---------- */
  function renderAbout() {
    const p = C.profile;
    $("aboutText").innerHTML = tr(p.about).map(s => `<p>${esc(s)}</p>`).join("");
    $("interests").innerHTML = p.interests.map(i => `<div class="tile"><span class="ico">${icon(i.icon)}</span><b>${esc(tr(i))}</b></div>`).join("");
  }

  /* ---------- 3. Kỹ năng: mỗi kỹ năng là một chấm tròn ---------- */
  function renderSkills() {
    const groups = C.skills.groups;
    const all = groups.flatMap(g => g.items);
    $("skillsLegend").innerHTML = STATUSES
      .map(s => [s, all.filter(i => okStatus(i.status) === s).length])
      .filter(([, n]) => n > 0)
      .map(([s, n]) => `<span><i class="dot ${s}"></i>${esc(t("sk_" + s))} · ${n}</span>`).join("");
    $("skillGroups").innerHTML = groups.map(g => {
      const started = g.items.filter(i => okStatus(i.status) !== "planned").length;
      return `
      <div class="sgroup">
        <span class="ico">${icon(g.icon)}</span>
        <div><h3>${esc(tr(g.title))}</h3><p class="count">${esc(t("skCount")(started, g.items.length))}</p></div>
        <div class="dots">${g.items.map(i => `<i class="dot ${okStatus(i.status)}" title="${esc(tr(i.name))}"></i>`).join("")}</div>
        <div class="snames">${g.items.map(i => `<span class="${okStatus(i.status)}">${esc(tr(i.name))}</span>`).join("")}</div>
      </div>`;
    }).join("");
  }

  /* ---------- 4. Dự án ---------- */
  function renderProjects() {
    const link = (url, label) => url
      ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(label)} ↗</a>`
      : `<span class="todo">${esc(label)}: ${esc(t("noLink"))}</span>`;
    $("projectList").innerHTML = C.projects.projects.map((p, i) => `
      <article class="proj">
        <div class="pvis${p.image ? " has-img" : ""}">${p.image ? `<img src="${esc(p.image)}" alt="" loading="lazy">` : ""}<svg data-visual="${esc(p.visual || "")}" data-i="${i}" aria-hidden="true"></svg>${p.visual === "forecast" ? `<span class="cap">${esc(t("illus"))}</span>` : ""}</div>
        <div class="pbody">
          <div>${badge(p.status)}</div>
          <h3>${esc(tr(p.title))}</h3>
          <p>${esc(tr(p.summary))}</p>
          <dl class="pfacts">${(p.facts || []).map(f => `<div><dt>${esc(tr(f.k))}</dt><dd>${esc(tr(f.v))}</dd></div>`).join("")}</dl>
          <div class="chips">${p.stack.map(s => `<span>${esc(s)}</span>`).join("")}</div>
          <div class="plinks">${p.links ? p.links.map(l => link(l.url, tr(l.label))).join("") : link(p.github, t("pCode")) + link(p.demo, t("pDemo"))}</div>
          ${p.problem ? `<details>
            <summary>${esc(t("details"))}</summary>
            <div class="pdetail">
              <p><b>${esc(t("pProblem"))}</b>${esc(tr(p.problem))}</p>
              <p><b>${esc(t("pData"))}</b>${esc(tr(p.data))}</p>
              <p><b>${esc(t("pMethod"))}</b>${esc(tr(p.method))}</p>
              <p><b>${esc(t("pResult"))}</b>${tr(p.result) ? esc(tr(p.result)) : `<span class="todo">${esc(t("noResult"))}</span>`}</p>
            </div>
          </details>` : ""}
        </div>
      </article>`).join("");
    document.querySelectorAll(".pvis svg").forEach(s => visRO.observe(s));
  }

  /* Biểu đồ minh hoạ dự báo lưu lượng (dữ liệu giả lập, KHÔNG phải kết quả).
     Vẽ theo đúng kích thước thật của khung để chữ không bị méo. */
  const HOURS = 24 * 5, NOW = 24 * 4, ANOM = 24 * 2 + 15;
  // Nhịp một ngày: thấp lúc rạng sáng, cao vào buổi tối (đường cong mượt)
  const traffic = h => { const a = (h % 24 - 10) / 24 * Math.PI * 2; return 0.48 + 0.26 * Math.sin(a) + 0.08 * Math.sin(2 * a - 0.6); };
  const series = Array.from({ length: HOURS + 1 }, (_, h) => traffic(h) + (h === ANOM ? 0.42 : 0));

  function drawForecast(s) {
    const W = s.clientWidth, H = s.clientHeight;
    if (!W || !H) return;
    const small = W < 460;
    const m = { l: 20, r: small ? 20 : 78, t: 44, b: 44 };
    const x = h => m.l + h / HOURS * (W - m.l - m.r);
    const y = v => m.t + (1 - v / 1.2) * (H - m.t - m.b);
    const path = (a, b, f) => Array.from({ length: b - a + 1 }, (_, i) => `${i ? "L" : "M"}${x(a + i).toFixed(1)} ${y(f(a + i)).toFixed(1)}`).join(" ");
    let up = "", lo = "";
    for (let h = NOW; h <= HOURS; h++) {
      const w = 0.04 + (h - NOW) / 24 * 0.12, v = traffic(h);
      up += `${h === NOW ? "M" : "L"}${x(h).toFixed(1)} ${y(v + w).toFixed(1)} `;
      lo = `L${x(h).toFixed(1)} ${y(v - w).toFixed(1)} ` + lo;
    }
    const txt = (tx, ty, str, col = "#8fb3c7", anchor = "start") => `<text x="${tx}" y="${ty}" font-size="13" font-family="Inter,sans-serif" fill="${col}" text-anchor="${anchor}">${esc(str)}</text>`;
    let g = "";
    for (let d = 1; d <= 4; d++) g += `<line x1="${x(d * 24)}" x2="${x(d * 24)}" y1="${m.t}" y2="${H - m.b}" stroke="#fff" stroke-opacity=".07"/>`;
    g += `<path d="${path(0, NOW, h => series[h])} L${x(NOW)} ${y(0)} L${x(0)} ${y(0)}Z" fill="#5fd4f5" fill-opacity=".1"/>`;
    g += `<path d="${path(0, NOW, h => series[h])}" fill="none" stroke="#5fd4f5" stroke-width="2"/>`;
    g += `<path d="${up}${lo}Z" fill="#8f9bff" fill-opacity=".16"/>`;
    g += `<path d="${path(NOW, HOURS, traffic)}" fill="none" stroke="#a9b4ff" stroke-width="2" stroke-dasharray="5 5"/>`;
    g += `<line x1="${x(NOW)}" x2="${x(NOW)}" y1="${m.t - 14}" y2="${H - m.b}" stroke="#fff" stroke-opacity=".5"/>`;
    const ax = x(ANOM), ay = y(series[ANOM]);
    g += `<circle cx="${ax}" cy="${ay}" r="12" fill="none" stroke="#b18cff" stroke-width="2"/><circle cx="${ax}" cy="${ay}" r="4.5" fill="#b18cff"/>`;
    g += txt(m.l, 26, t("cHistory"));
    g += txt(x(NOW) + 8, 26, t("cNow"), "#fff");
    g += txt(ax + 18, ay + 4, t("cAnomaly"), "#c9b0ff");
    if (!small) g += txt(W - m.r + 8, y(traffic(HOURS)) + 4, t("cForecast"), "#fff");
    s.innerHTML = g;
  }
  // Hình mặc định cho dự án không có visual riêng: lưới ô mạng
  function drawGrid(s) {
    const W = s.clientWidth, H = s.clientHeight, n = 16, c = Math.min(W, H) / (n + 4);
    let g = "";
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const v = (Math.sin(i * 1.3) + Math.cos(j * 0.9) + 2) / 4;
      g += `<rect x="${W / 2 - n * c / 2 + i * c}" y="${H / 2 - n * c / 2 + j * c}" width="${c - 2}" height="${c - 2}" fill="#5fd4f5" fill-opacity="${(v * .45).toFixed(2)}"/>`;
    }
    s.innerHTML = g;
  }
  /* Các hình minh hoạ cùng bộ màu với ảnh Circuit T: cyan #5fd4f5, xanh #6aa8ff, tím #a98bff.
     Vẽ trong khung 400×300 rồi co giãn theo khung thật (preserveAspectRatio). */
  const GLOW = '<defs><filter id="gl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
  const fixed = (s, body) => { s.setAttribute("viewBox", "0 0 400 300"); s.setAttribute("preserveAspectRatio", "xMidYMid meet"); s.innerHTML = GLOW + body; };
  // Cẩm nang: cuốn sách mở, trang phải là các dòng prompt
  function drawHandbook(s) {
    let g = `<rect x="70" y="58" width="260" height="184" rx="10" fill="#0d2234" stroke="#5fd4f5" stroke-opacity=".5"/>`;
    g += `<line x1="200" y1="58" x2="200" y2="242" stroke="#5fd4f5" stroke-opacity=".5"/>`;
    g += `<text x="135" y="140" text-anchor="middle" font-family="Montserrat,Inter,sans-serif" font-weight="800" font-size="50" fill="#5fd4f5" filter="url(#gl)">200</text>`;
    g += `<text x="135" y="170" text-anchor="middle" font-family="Montserrat,Inter,sans-serif" font-weight="700" font-size="15" letter-spacing="4" fill="#cfe9f7">PROMPT AI</text>`;
    for (let i = 0; i < 7; i++) {
      const y = 90 + i * 21, w = [92, 70, 100, 60, 88, 76, 50][i];
      g += `<circle cx="222" cy="${y}" r="3" fill="${i % 3 === 2 ? "#a98bff" : "#5fd4f5"}"/><rect x="232" y="${y - 3}" width="${w}" height="6" rx="3" fill="#6aa8ff" fill-opacity="${.35 + (i % 2) * .2}"/>`;
    }
    fixed(s, g);
  }
  // App Mâm: điện thoại với vòng calo
  function drawApp(s) {
    let g = `<rect x="140" y="30" width="120" height="240" rx="20" fill="#0d2234" stroke="#6aa8ff" stroke-opacity=".7" stroke-width="2"/><rect x="180" y="40" width="40" height="5" rx="2.5" fill="#6aa8ff" fill-opacity=".5"/>`;
    const C = 2 * Math.PI * 38;
    g += `<circle cx="200" cy="120" r="38" fill="none" stroke="#fff" stroke-opacity=".08" stroke-width="10"/>`;
    g += `<circle cx="200" cy="120" r="38" fill="none" stroke="#5fd4f5" stroke-width="10" stroke-linecap="round" stroke-dasharray="${(C * .68).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 200 120)" filter="url(#gl)"/>`;
    g += `<text x="200" y="126" text-anchor="middle" font-family="Montserrat,Inter,sans-serif" font-weight="800" font-size="18" fill="#eaf6ff">kcal</text>`;
    [["#5fd4f5", .8], ["#6aa8ff", .55], ["#a98bff", .4]].forEach(([c, w], i) => {
      g += `<rect x="158" y="${180 + i * 24}" width="84" height="8" rx="4" fill="#fff" fill-opacity=".07"/><rect x="158" y="${180 + i * 24}" width="${84 * w}" height="8" rx="4" fill="${c}"/>`;
    });
    fixed(s, g);
  }
  // Trò chơi ôn tập: lưới thẻ lật, một thẻ đang sáng
  function drawGame(s) {
    let g = "";
    const L = ["A", "B", "C", "?", "Hi", "★", "ABC", "?"];
    L.forEach((l, i) => {
      const x = 74 + (i % 4) * 66, y = 80 + Math.floor(i / 4) * 80, on = i === 5;
      g += `<rect x="${x}" y="${y}" width="56" height="68" rx="9" fill="${on ? "#1b3550" : "#0d2234"}" stroke="${on ? "#a98bff" : "#5fd4f5"}" stroke-opacity="${on ? 1 : .45}" ${on ? 'filter="url(#gl)"' : ""}/>`;
      g += `<text x="${x + 28}" y="${y + 42}" text-anchor="middle" font-family="Montserrat,Inter,sans-serif" font-weight="800" font-size="${l.length > 2 ? 15 : 22}" fill="${on ? "#d9c9ff" : "#9fdcf2"}">${l}</text>`;
    });
    fixed(s, g);
  }
  // Trang web này: cửa sổ trình duyệt có logo chữ T mạch điện
  function drawWeb(s) {
    let g = `<rect x="50" y="50" width="300" height="200" rx="12" fill="#0d2234" stroke="#6aa8ff" stroke-opacity=".6"/><line x1="50" y1="76" x2="350" y2="76" stroke="#6aa8ff" stroke-opacity=".4"/>`;
    ["#5fd4f5", "#6aa8ff", "#a98bff"].forEach((c, i) => { g += `<circle cx="${68 + i * 14}" cy="63" r="4" fill="${c}"/>`; });
    g += `<rect x="120" y="56" width="170" height="14" rx="7" fill="#fff" fill-opacity=".06"/><text x="205" y="67" text-anchor="middle" font-family="Inter,sans-serif" font-size="10" fill="#9fdcf2">trungbuilds.id.vn</text>`;
    g += `<g filter="url(#gl)" stroke-linecap="round"><path d="M120 120H280" stroke="#5fd4f5" stroke-width="8"/><path d="M200 120V215" stroke="#8f9bff" stroke-width="8"/></g>`;
    g += `<rect x="184" y="106" width="32" height="28" rx="6" fill="#0d2234" stroke="#5fd4f5" stroke-width="2"/><text x="200" y="125" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="800" font-size="11" fill="#fff">AI</text>`;
    [120, 280].forEach(x => { g += `<circle cx="${x}" cy="120" r="8" fill="#07111c" stroke="#5fd4f5" stroke-width="3"/>`; });
    g += `<circle cx="200" cy="218" r="8" fill="#07111c" stroke="#a98bff" stroke-width="3"/>`;
    fixed(s, g);
  }
  const VISUALS = { forecast: drawForecast, handbook: drawHandbook, app: drawApp, game: drawGame, web: drawWeb };
  const drawVisual = s => (VISUALS[s.dataset.visual] || drawGrid)(s);
  const visRO = new ResizeObserver(es => es.forEach(e => drawVisual(e.target)));

  /* ---------- 5. Lộ trình dạng biểu đồ Gantt ----------
     Mỗi mốc là một thanh trải từ năm "from" tới năm "to".
     Vạch đỏ "Hôm nay" tính theo ngày hiện tại so với khoá học (bắt đầu tháng 9). */
  let selected = -1;
  function renderRoadmap() {
    const stages = C.roadmap.stages, y0 = C.profile.years.start;
    if (selected < 0) selected = Math.max(0, stages.findIndex(s => okStatus(s.status) === "doing"));
    const years = [1, 2, 3, 4].map(n => `<span><b>${esc(t("year")(n))}</b><small>${y0 + n - 1}–${String(y0 + n).slice(2)}</small></span>`).join("");
    const start = new Date(y0, 8, 1), end = new Date(y0 + 4, 8, 1);
    const now = (Date.now() - start) / (end - start);
    const nowLine = now > 0 && now < 1 ? `<div class="gnow" style="--now:${now.toFixed(4)}"><span>${esc(t("today"))}</span></div>` : "";
    $("gantt").innerHTML = `
      <div class="ghead"><span></span><div class="gyears">${years}</div></div>
      ${stages.map((s, i) => {
        const from = Math.min(4, Math.max(1, s.from || 1)), to = Math.min(4, Math.max(from, s.to || from));
        const st = okStatus(s.status);
        return `<button type="button" class="grow" data-i="${i}" aria-pressed="${i === selected}">
          <span class="glabel"><i class="${st}"></i>${esc(tr(s.title))}</span>
          <span class="gtrack"><span class="gbar ${st}" style="left:calc(${(from - 1) * 25}% + 4px);width:calc(${(to - from + 1) * 25}% - 8px)"></span></span>
        </button>`;
      }).join("")}
      ${nowLine}`;
    const s = stages[selected];
    $("gdetail").innerHTML = s ? `
      <div><h3>${esc(tr(s.title))} ${badge(s.status)}</h3><p><b>${esc(t("goal"))}</b>${esc(tr(s.goal))}</p></div>
      <p><b>${esc(t("proof"))}</b>${esc(tr(s.proof))}</p>` : "";
  }
  $("gantt").addEventListener("click", e => {
    const row = e.target.closest(".grow");
    if (!row) return;
    selected = +row.dataset.i;
    renderRoadmap();
  });

  /* ---------- 6. Thành tích ---------- */
  function renderAchievements() {
    const items = C.achievements.items;
    if (!items.length) {
      $("achList").innerHTML = `
        <div class="empty">
          <span class="ico">${icon("competition")}</span>
          <div><h3>${esc(t("achEmptyTitle"))}</h3><p>${esc(t("achEmpty"))}</p></div>
          <div class="etypes">${Object.entries(t("achTypes")).map(([k, v]) => `<span title="${esc(v)}">${icon(k)}</span>`).join("")}</div>
        </div>`;
      return;
    }
    const sorted = [...items].sort((a, b) => String(b.date).localeCompare(String(a.date)));
    $("achList").innerHTML = sorted.map(a => `
      <div class="ach">
        <time>${esc(a.date || "")}</time>
        <div>
          <div class="type">${esc(t("achTypes")[a.type] || a.type || "")}</div>
          <h3>${esc(tr(a.title))}</h3>
          ${tr(a.desc) ? `<p>${esc(tr(a.desc))}</p>` : ""}
          ${a.link ? `<p><a href="${esc(a.link)}" target="_blank" rel="noopener">${esc(a.link.replace(/^https?:\/\//, ""))} ↗</a></p>` : ""}
        </div>
      </div>`).join("");
  }

  /* ---------- 7. Liên hệ và chân trang ---------- */
  function renderContact() {
    const p = C.profile;
    const cta = [];
    if (p.email) {
      cta.push(`<a class="btn pri" href="mailto:${esc(p.email)}">${esc(t("sendMail"))}</a>`);
      cta.push(`<button class="btn sec" type="button" id="copyBtn">${esc(t("copyMail"))}</button>`);
    }
    cta.push(p.cv
      ? `<a class="btn sec" href="${esc(p.cv)}" target="_blank" rel="noopener">${esc(t("cv"))}</a>`
      : `<span class="btn off">${esc(t("cvSoon"))}</span>`);
    $("contactCta").innerHTML = cta.join("");
    $("copied").textContent = "";
    const row = (label, url, text) => url
      ? `<a href="${esc(url)}" target="_blank" rel="noopener"><b>${esc(label)}</b><span>${esc(text)} ↗</span></a>`
      : `<div><b>${esc(label)}</b><span class="todo">${esc(t("todo"))}</span></div>`;
    $("links").innerHTML =
      (p.email ? `<div><b>Email</b><span>${esc(p.email)}</span></div>` : row("Email", "", "")) +
      row("Facebook", p.facebook || "", (p.facebook || "").replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")) +
      row("Instagram", p.instagram || "", (p.instagram || "").replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")) +
      row("Website", p.website || "", (p.website || "").replace(/^https?:\/\//, "")) +
      row("GitHub", p.github, p.github.replace(/^https?:\/\//, "")) +
      row("LinkedIn", p.linkedin, p.linkedin.replace(/^https?:\/\//, ""));
    $("copyright").textContent = `© ${new Date().getFullYear()} ${p.name} · ${tr(p.location)}`;
  }
  // Nút được tạo lại mỗi lần vẽ, nên bắt sự kiện ở khung cha (event delegation)
  $("contactCta").addEventListener("click", async e => {
    if (!e.target.closest("#copyBtn")) return;
    try { await navigator.clipboard.writeText(C.profile.email); $("copied").textContent = t("copied"); }
    catch { $("copied").textContent = t("copyFail"); }
  });

  /* ---------- Chuyển ngôn ngữ (lưu vào localStorage) ---------- */
  const saved = (() => { try { return localStorage.getItem("lang"); } catch { return null; } })();
  if (saved === "vi" || saved === "en") lang = saved;
  function setLang(next) {
    lang = next;
    try { localStorage.setItem("lang", next); } catch { /* bỏ qua */ }
    renderAll();
  }
  document.querySelectorAll("[data-lang]").forEach(b => b.addEventListener("click", () => setLang(b.dataset.lang)));

  /* ---------- Chế độ sáng / tối ---------- */
  const THEMES = ["auto", "light", "dark"];
  const THEME_ICON = {
    auto: "M12 3a9 9 0 1 0 0 18zM12 3a9 9 0 0 1 0 18",
    light: "M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
    dark: "M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"
  };
  // Giao diện Circuit T chỉ có nền tối, nút đổi sáng/tối được ẩn bằng CSS.
  // Muốn bật lại chế độ tự động: đổi "dark" thành localStorage.getItem("theme").
  let theme = "dark";
  function applyTheme() {
    if (theme === "auto") document.documentElement.removeAttribute("data-theme");
    else document.documentElement.setAttribute("data-theme", theme);
    $("themeIcon").setAttribute("d", THEME_ICON[theme]);
    $("themeBtn").setAttribute("aria-label", t("theme")[theme]);
    $("themeBtn").title = t("theme")[theme];
  }
  $("themeBtn").addEventListener("click", () => {
    theme = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
    try { localStorage.setItem("theme", theme); } catch { /* bỏ qua */ }
    applyTheme();
  });
  applyTheme();

  /* ---------- Menu trên điện thoại ---------- */
  const menu = $("menu"), burger = $("burger");
  burger.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    burger.setAttribute("aria-expanded", open);
  });
  menu.addEventListener("click", e => {
    if (e.target.closest("a")) { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }
  });

  /* ---------- Khởi động ---------- */
  function renderAll() {
    renderUI(); applyTheme(); renderHero(); renderAbout(); renderSkills();
    renderProjects(); renderRoadmap(); renderAchievements(); renderContact();
  }
  Promise.all(["profile", "skills", "projects", "roadmap", "achievements"].map(load))
    .then(([profile, skills, projects, roadmap, achievements]) => {
      C = { profile, skills, projects, roadmap, achievements };
      renderAll();
    })
    .catch(() => {
      const e = $("loadErr");
      e.textContent = UI[lang].loadErr;
      e.hidden = false;
    });
}
