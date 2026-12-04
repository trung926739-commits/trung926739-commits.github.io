/* ============================================================
   main.js: đọc nội dung từ thư mục content/ rồi "vẽ" ra trang
   Ý tưởng: nội dung (JSON) tách khỏi giao diện (HTML/CSS),
   nên muốn sửa thông tin chỉ cần sửa file JSON, không đụng code.
   ============================================================ */
{
  // Ngôn ngữ hiện tại. Bước sau sẽ thêm nút chuyển Tiếng Việt / English.
  let lang = "vi";

  // Chữ cố định của giao diện (không phải nội dung cá nhân)
  const UI = {
    vi: {
      navAbout: "Giới thiệu", navSkills: "Kỹ năng", navProjects: "Dự án", navRoadmap: "Lộ trình", navContact: "Liên hệ",
      ctaProjects: "Xem dự án", ctaContact: "Liên hệ",
      chartCap: "Minh hoạ bài toán: dự báo lưu lượng mạng và phát hiện bất thường (dữ liệu giả lập)",
      aboutTitle: "Giới thiệu", profileTitle: "Hồ sơ nhanh", interestsTitle: "Bài toán tôi quan tâm",
      fSchool: "Trường", fProgram: "Ngành", fYears: "Khoá", fFocus: "Định hướng",
      pName: "Họ tên", pSchool: "Trường", pProgram: "Ngành", pYears: "Khoá học", pPlace: "Khu vực", pEmail: "Email", pGithub: "GitHub", pLinkedin: "LinkedIn",
      todo: "Chưa cập nhật",
      cHistory: "Lưu lượng đã đo", cForecast: "Dự báo", cNow: "Hiện tại", cAnomaly: "Bất thường",
      skillsTitle: "Kỹ năng", skillsIntro: "Ba mảng tôi cần để làm AI cho mạng viễn thông. Mỗi kỹ năng ghi rõ trạng thái thật.",
      projectsTitle: "Dự án", projectsIntro: "Mỗi dự án ghi bài toán, dữ liệu, phương pháp và kết quả đo được khi hoàn thành.",
      roadmapTitle: "Lộ trình 4 năm", roadmapIntro: "Mục tiêu từng giai đoạn và bằng chứng tôi sẽ dùng để chứng minh. Mốc nào xong sẽ được đánh dấu.",
      // Trạng thái: kỹ năng dùng "Đã học/Đang học", dự án và lộ trình dùng "Đã hoàn thành/Đang làm"
      sk_done: "Đã học", sk_doing: "Đang học", sk_planned: "Dự định",
      st_done: "Đã hoàn thành", st_doing: "Đang làm", st_planned: "Dự định",
      count: n => `${n} kỹ năng`,
      pProblem: "Bài toán", pData: "Dữ liệu", pMethod: "Phương pháp", pResult: "Kết quả",
      noResult: "Sẽ cập nhật số liệu cụ thể khi dự án hoàn thành.",
      pCode: "Mã nguồn", pDemo: "Demo", noLink: "Chưa có link",
      proof: "Bằng chứng",
      navAch: "Thành tích", achTitle: "Thành tích và hoạt động",
      achIntro: "Cuộc thi, chứng chỉ và kinh nghiệm thực tập. Chỉ ghi những gì đã có thật.",
      achEmptyTitle: "Chưa có mục nào",
      achEmpty: "Tôi mới bắt đầu năm nhất. Mục này sẽ được cập nhật khi tôi tham gia cuộc thi, nhận chứng chỉ hoặc đi thực tập.",
      achTypes: { competition: "Cuộc thi", certificate: "Chứng chỉ", internship: "Thực tập", activity: "Hoạt động" },
      contactTitle: "Liên hệ",
      contactIntro: "Tôi rất vui được trao đổi về cơ hội thực tập, làm thêm, dự án học tập hoặc đơn giản là học hỏi từ anh chị đi trước trong ngành.",
      sendMail: "Gửi email", copyMail: "Chép địa chỉ email", copied: "Đã chép địa chỉ email.", copyFail: "Không chép được, bạn hãy bôi đen địa chỉ email để chép.",
      cv: "Tải CV (PDF)", cvSoon: "CV đang được chuẩn bị",
      toTop: "Lên đầu trang ↑", menuOpen: "Mở menu",
      theme: { auto: "Giao diện: tự động theo máy", light: "Giao diện: sáng", dark: "Giao diện: tối" },
      loadErr: "Không đọc được file trong thư mục content/. Hãy chạy trang qua một server nhỏ, ví dụ: python -m http.server, rồi mở http://localhost:8000"
    },
    en: {
      navAbout: "About", navSkills: "Skills", navProjects: "Projects", navRoadmap: "Roadmap", navContact: "Contact",
      ctaProjects: "See projects", ctaContact: "Contact",
      chartCap: "Illustration of the problem: network traffic forecasting and anomaly detection (simulated data)",
      aboutTitle: "About", profileTitle: "Quick profile", interestsTitle: "Problems I care about",
      fSchool: "School", fProgram: "Programme", fYears: "Class of", fFocus: "Focus",
      pName: "Name", pSchool: "School", pProgram: "Programme", pYears: "Years", pPlace: "Location", pEmail: "Email", pGithub: "GitHub", pLinkedin: "LinkedIn",
      todo: "Not yet added",
      cHistory: "Measured traffic", cForecast: "Forecast", cNow: "Now", cAnomaly: "Anomaly",
      skillsTitle: "Skills", skillsIntro: "The three areas I need for AI in telecom networks. Each skill shows its real status.",
      projectsTitle: "Projects", projectsIntro: "Each project lists the problem, data, method and measured results once finished.",
      roadmapTitle: "Four-year roadmap", roadmapIntro: "Goals for each stage and the evidence I will use to show them. Finished milestones get marked.",
      sk_done: "Learned", sk_doing: "Learning", sk_planned: "Planned",
      st_done: "Completed", st_doing: "In progress", st_planned: "Planned",
      count: n => `${n} skills`,
      pProblem: "Problem", pData: "Data", pMethod: "Method", pResult: "Result",
      noResult: "Concrete figures will be added when the project is finished.",
      pCode: "Source code", pDemo: "Demo", noLink: "No link yet",
      proof: "Evidence",
      navAch: "Achievements", achTitle: "Achievements and activities",
      achIntro: "Competitions, certificates and internships. Only things that actually happened.",
      achEmptyTitle: "Nothing here yet",
      achEmpty: "I'm just starting my first year. This section will be updated when I join competitions, earn certificates or do internships.",
      achTypes: { competition: "Competition", certificate: "Certificate", internship: "Internship", activity: "Activity" },
      contactTitle: "Contact",
      contactIntro: "I'm happy to talk about internships, part-time work, study projects, or simply to learn from people already working in the field.",
      sendMail: "Send an email", copyMail: "Copy email address", copied: "Email address copied.", copyFail: "Couldn't copy. Please select the email address to copy it.",
      cv: "Download CV (PDF)", cvSoon: "CV in preparation",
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

  // Đọc một file JSON.
  // cache: "no-cache" = mỗi lần mở trang đều hỏi lại máy chủ xem file có đổi không,
  // nên sửa JSON xong là người xem thấy ngay, không cần tăng số phiên bản.
  const load = name => fetch(`content/${name}.json`, { cache: "no-cache" }).then(r => {
    if (!r.ok) throw new Error(name);
    return r.json();
  });

  let C = {}; // toàn bộ nội dung sau khi đọc

  /* ---------- Điền chữ giao diện cho các thẻ có data-ui ---------- */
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
    const last = parts.splice(-2).join(" ");      // "Minh Trung" tô màu, phần đầu giữ màu trắng
    $("name").innerHTML = `${esc(parts.join(" "))}<br><span>${esc(last)}</span>`;
    $("mono").textContent = p.initials;
    $("brandName").textContent = p.name;
    $("status").textContent = tr(p.status);
    $("tagline").textContent = tr(p.tagline);
    const facts = [
      [t("fSchool"), p.school.short],
      [t("fProgram"), tr(p.program)],
      [t("fYears"), `${p.years.start} – ${p.years.end}`],
      [t("fFocus"), tr(p.focus)]
    ];
    $("facts").innerHTML = facts.map(([k, v]) => `<div><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join("");
    drawChart();
  }

  /* ---------- 2. Giới thiệu ---------- */
  function renderAbout() {
    const p = C.profile;
    $("aboutText").innerHTML = tr(p.about).map(s => `<p>${esc(s)}</p>`).join("");
    const link = (url, label) => url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}</a>` : `<span class="todo">${esc(t("todo"))}</span>`;
    const rows = [
      [t("pName"), esc(p.name)],
      [t("pSchool"), `${esc(tr(p.school))} (${esc(p.school.short)})`],
      [t("pProgram"), esc(tr(p.program))],
      [t("pYears"), `${p.years.start} – ${p.years.end}`],
      [t("pPlace"), esc(tr(p.location))],
      [t("pEmail"), p.email ? esc(p.email) : `<span class="todo">${esc(t("todo"))}</span>`],
      [t("pGithub"), link(p.github, p.github.replace(/^https?:\/\//, ""))],
      [t("pLinkedin"), link(p.linkedin, p.linkedin.replace(/^https?:\/\//, ""))]
    ];
    $("profile").innerHTML = rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${v}</dd>`).join("");
    $("interests").innerHTML = tr(p.interests).map(s => `<li>${esc(s)}</li>`).join("");
  }

  /* ---------- Nhãn trạng thái ----------
     kind = "sk" cho kỹ năng (Đã học / Đang học / Dự định)
     kind = "st" cho dự án, lộ trình (Đã hoàn thành / Đang làm / Dự định)
     Nếu gõ sai giá trị trong JSON, coi như "planned" để không hiển thị sai. */
  const STATUSES = ["done", "doing", "planned"];
  const okStatus = s => STATUSES.includes(s) ? s : "planned";
  const badge = (s, kind = "st") => `<span class="st ${okStatus(s)}">${esc(t(`${kind}_${okStatus(s)}`))}</span>`;

  /* ---------- 3. Kỹ năng ---------- */
  function renderSkills() {
    const groups = C.skills.groups;
    // Đếm số kỹ năng theo từng trạng thái để làm chú thích phía trên
    const all = groups.flatMap(g => g.items);
    $("skillsLegend").innerHTML = STATUSES
      .map(s => [s, all.filter(i => okStatus(i.status) === s).length])
      .filter(([, n]) => n > 0)
      .map(([s, n]) => `${badge(s, "sk")}<span>${n}</span>`).join("");
    $("skillGroups").innerHTML = groups.map(g => `
      <div class="panel sgroup">
        <h3>${esc(tr(g.title))}<small>${esc(t("count")(g.items.length))}</small></h3>
        ${g.items.map(i => `<div class="skill"><span>${esc(tr(i.name))}</span>${badge(i.status, "sk")}</div>`).join("")}
      </div>`).join("");
  }

  /* ---------- 4. Dự án ---------- */
  function renderProjects() {
    const link = (url, label) => url
      ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(label)} ↗</a>`
      : `<span class="todo">${esc(label)}: ${esc(t("noLink"))}</span>`;
    $("projectList").innerHTML = C.projects.projects.map(p => `
      <article class="proj">
        <div class="ptop">${badge(p.status)}</div>
        <h3>${esc(tr(p.title))}</h3>
        <div class="pgrid">
          <div><h4>${esc(t("pProblem"))}</h4><p>${esc(tr(p.problem))}</p></div>
          <div><h4>${esc(t("pData"))}</h4><p>${esc(tr(p.data))}</p></div>
          <div><h4>${esc(t("pMethod"))}</h4><p>${esc(tr(p.method))}</p></div>
        </div>
        <div class="result"><b>${esc(t("pResult"))}:</b> ${tr(p.result) ? esc(tr(p.result)) : `<span class="todo">${esc(t("noResult"))}</span>`}</div>
        <div class="pfoot">
          <div class="chips">${p.stack.map(s => `<span>${esc(s)}</span>`).join("")}</div>
          <div class="plinks">${link(p.github, t("pCode"))}${link(p.demo, t("pDemo"))}</div>
        </div>
      </article>`).join("");
  }

  /* ---------- 5. Lộ trình ---------- */
  function renderRoadmap() {
    $("roadmapList").innerHTML = C.roadmap.stages.map(s => `
      <li class="${okStatus(s.status)}">
        <div class="when">${esc(tr(s.when))}<br>${badge(s.status)}</div>
        <p class="goal">${esc(tr(s.goal))}</p>
        <p class="proof"><b>${esc(t("proof"))}</b>${esc(tr(s.proof))}</p>
      </li>`).join("");
  }

  /* ---------- 6. Thành tích ----------
     Danh sách rỗng thì hiện một ô "chưa có" thay vì để trống trơn. */
  function renderAchievements() {
    const items = C.achievements.items;
    if (!items.length) {
      $("achList").innerHTML = `
        <div class="empty">
          <div class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8"/></svg></div>
          <div>
            <h3>${esc(t("achEmptyTitle"))}</h3>
            <p>${esc(t("achEmpty"))}</p>
            <div class="chips">${Object.values(t("achTypes")).map(s => `<span>${esc(s)}</span>`).join("")}</div>
          </div>
        </div>`;
      return;
    }
    // Mới nhất lên đầu: so sánh chuỗi ngày dạng "2027-05"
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
    // Có file CV thì hiện nút tải, chưa có thì hiện nhãn "đang chuẩn bị" (không bấm được)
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
      row("GitHub", p.github, p.github.replace(/^https?:\/\//, "")) +
      row("LinkedIn", p.linkedin, p.linkedin.replace(/^https?:\/\//, ""));

    $("copyright").textContent = `© ${new Date().getFullYear()} ${p.name} · ${tr(p.location)}`;
  }

  // Nút "Chép địa chỉ email": nút được tạo lại mỗi lần vẽ, nên bắt sự kiện ở khung cha
  $("contactCta").addEventListener("click", async e => {
    if (!e.target.closest("#copyBtn")) return;
    try { await navigator.clipboard.writeText(C.profile.email); $("copied").textContent = t("copied"); }
    catch { $("copied").textContent = t("copyFail"); }
  });

  /* ---------- Chuyển ngôn ngữ ----------
     Lưu lựa chọn vào localStorage để lần sau mở lại vẫn đúng ngôn ngữ.
     Dùng try/catch vì một số trình duyệt chặn localStorage. */
  const saved = (() => { try { return localStorage.getItem("lang"); } catch { return null; } })();
  if (saved === "vi" || saved === "en") lang = saved;

  function setLang(next) {
    lang = next;
    try { localStorage.setItem("lang", next); } catch { /* bỏ qua */ }
    renderAll();
  }
  document.querySelectorAll("[data-lang]").forEach(b => b.addEventListener("click", () => setLang(b.dataset.lang)));

  /* ---------- Chế độ sáng / tối ----------
     CSS đã có sẵn màu cho cả hai chế độ (hàm light-dark trong style.css).
     JS chỉ cần đặt thuộc tính data-theme="light" hoặc "dark" lên thẻ <html>.
     "auto" = bỏ thuộc tính đi, để trình duyệt tự theo cài đặt của máy. */
  const THEMES = ["auto", "light", "dark"];
  const THEME_ICON = {
    auto: "M12 3a9 9 0 1 0 0 18zM12 3a9 9 0 0 1 0 18",                                   // nửa sáng nửa tối
    light: "M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4", // mặt trời
    dark: "M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"                               // mặt trăng
  };
  let theme = (() => { try { return localStorage.getItem("theme"); } catch { return null; } })();
  if (!THEMES.includes(theme)) theme = "auto";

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
  applyTheme(); // áp dụng ngay khi mở trang, trước cả khi đọc xong JSON

  /* ---------- Biểu đồ minh hoạ trong hero ----------
     Lưu lượng giả lập theo nhịp ngày (cao buổi tối, thấp lúc rạng sáng).
     Đây chỉ là hình minh hoạ, KHÔNG phải kết quả dự án. */
  const HOURS = 24 * 5, NOW = 24 * 4;            // 5 ngày, "hiện tại" ở cuối ngày thứ 4
  const traffic = h => {
    const d = h % 24;
    return 0.25 + 0.5 * Math.max(0, Math.sin((d - 6) / 24 * Math.PI * 2 - 0.4)) + 0.18 * Math.sin(d / 24 * Math.PI * 4) ** 2;
  };
  const ANOM = 24 * 2 + 15;                       // một điểm bất thường giả lập
  const series = Array.from({ length: HOURS + 1 }, (_, h) => traffic(h) + (h === ANOM ? 0.45 : 0) + 0.03 * Math.sin(h * 2.7));

  function drawChart() {
    const s = $("chart"), W = s.clientWidth, H = s.clientHeight;
    if (!W || !H) return;
    const small = W < 560;
    const m = { l: 4, r: small ? 8 : 70, t: 34, b: 28 };
    const x = h => m.l + h / HOURS * (W - m.l - m.r);
    const y = v => m.t + (1 - v / 1.25) * (H - m.t - m.b);
    const line = (a, b) => series.slice(a, b + 1).map((v, i) => `${i ? "L" : "M"}${x(a + i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
    // Dải dự báo: trên/dưới đường dự báo một khoảng nới rộng dần
    let up = "", lo = "";
    for (let h = NOW; h <= HOURS; h++) {
      const w = 0.04 + (h - NOW) / 24 * 0.12, v = traffic(h);
      up += `${h === NOW ? "M" : "L"}${x(h).toFixed(1)} ${y(v + w).toFixed(1)} `;
      lo = `L${x(h).toFixed(1)} ${y(v - w).toFixed(1)} ` + lo;
    }
    let g = "";
    // lưới ngang và vạch ngày
    for (let i = 0; i <= 4; i++) g += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(i * 0.3)}" y2="${y(i * 0.3)}" stroke="#fff" stroke-opacity=".06"/>`;
    for (let d = 1; d <= 4; d++) g += `<line x1="${x(d * 24)}" x2="${x(d * 24)}" y1="${m.t}" y2="${H - m.b}" stroke="#fff" stroke-opacity=".06"/>`;
    // vùng dưới đường đã đo
    g += `<path d="${line(0, NOW)} L${x(NOW)} ${y(0)} L${x(0)} ${y(0)}Z" fill="#ffffff" fill-opacity=".07"/>`;
    g += `<path d="${line(0, NOW)}" fill="none" stroke="#d4d4d8" stroke-width="2" stroke-linejoin="round"/>`;
    // dự báo
    g += `<path d="${up}${lo}Z" fill="#fff" fill-opacity=".08"/>`;
    const fc = Array.from({ length: HOURS - NOW + 1 }, (_, i) => `${i ? "L" : "M"}${x(NOW + i).toFixed(1)} ${y(traffic(NOW + i)).toFixed(1)}`).join(" ");
    g += `<path d="${fc}" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="5 5"/>`;
    // vạch "hiện tại"
    g += `<line x1="${x(NOW)}" x2="${x(NOW)}" y1="${m.t - 10}" y2="${H - m.b}" stroke="#fff" stroke-opacity=".45"/>`;
    // điểm bất thường
    const ax = x(ANOM), ay = y(series[ANOM]);
    g += `<circle cx="${ax}" cy="${ay}" r="11" fill="none" stroke="#e10600" stroke-width="2"/><circle cx="${ax}" cy="${ay}" r="4" fill="#e10600"/>`;
    // nhãn chữ
    const txt = (tx, ty, s2, anchor = "start", col = "#a1a1aa") => `<text x="${tx}" y="${ty}" font-size="13" font-family="Inter,sans-serif" fill="${col}" text-anchor="${anchor}">${esc(s2)}</text>`;
    g += txt(m.l, 16, t("cHistory"));
    g += txt(x(NOW) + 8, 16, t("cNow"), "start", "#fff");
    g += txt(ax + 16, ay + 4, t("cAnomaly"), "start", "#ff4d45");
    if (!small) g += txt(W - m.r + 8, y(traffic(HOURS)) + 4, t("cForecast"), "start", "#fff");
    s.innerHTML = g;
  }
  const ro = new ResizeObserver(drawChart);

  /* ---------- Menu trên điện thoại ---------- */
  const menu = $("menu"), burger = $("burger");
  burger.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    burger.setAttribute("aria-expanded", open);
  });
  menu.addEventListener("click", e => {
    if (e.target.closest("a")) { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }
  });

  /* ---------- Khởi động: đọc tất cả JSON rồi vẽ trang ---------- */
  function renderAll() { renderUI(); applyTheme(); renderHero(); renderAbout(); renderSkills(); renderProjects(); renderRoadmap(); renderAchievements(); renderContact(); }

  Promise.all(["profile", "skills", "projects", "roadmap", "achievements"].map(load))
    .then(([profile, skills, projects, roadmap, achievements]) => {
      C = { profile, skills, projects, roadmap, achievements };
      renderAll();
      ro.observe($("chart"));
    })
    .catch(() => {
      const e = $("loadErr");
      e.textContent = UI[lang].loadErr;
      e.hidden = false;
    });
}
