/* Dùng chung cho các trang AI Templates: nhãn tiếng Việt, biểu tượng, hàm tiện ích. */
(function () {
  "use strict";

  const ICON = {
    skill: '<path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z"/>',
    agent: '<circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    command: '<path d="M4 17l6-5-6-5M12 19h8"/>',
    mcp: '<path d="M9 7V3M15 7V3M7 7h10v4a5 5 0 01-10 0zM12 16v5"/>',
    plugin: '<path d="M10 3h4v3a2 2 0 104 0V3h3v7h-3a2 2 0 100 4h3v7h-7v-3a2 2 0 10-4 0v3H3v-7h3a2 2 0 100-4H3V3z"/>',
    hook: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    setting: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>',
    loop: '<path d="M17 2l4 4-4 4M3 11V9a3 3 0 013-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 01-3 3H3"/>',
    mod: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 4v5"/>',
    sandbox: '<path d="M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"/>',
    template: '<path d="M4 4h16v16H4zM4 9h16M9 9v11"/>'
  };

  /* Thứ tự, tên, giải thích ngắn (dựa trên tài liệu của kho gốc) */
  const TYPES = [
    ["skill", "Skills", "Thư mục có file SKILL.md hướng dẫn Claude làm một việc. Claude chỉ đọc tên và mô tả, đến khi việc bạn giao khớp mới mở toàn bộ hướng dẫn ra làm theo.", ".claude/skills/<tên>/ (cả thư mục)"],
    ["agent", "Agents", "Trợ lý chuyên môn (subagent) có prompt riêng, bộ nhớ ngữ cảnh riêng và danh sách công cụ riêng. Claude giao việc cho nó khi việc khớp với mô tả, hoặc khi bạn gọi đúng tên.", ".claude/agents/<tên>.md"],
    ["command", "Commands", "Lệnh tắt dạng /tên. Gõ /tên kèm tham số là Claude nhận ngay đoạn prompt đã soạn sẵn.", ".claude/commands/<tên>.md"],
    ["mcp", "MCPs", "Kết nối Claude với dịch vụ bên ngoài như cơ sở dữ liệu, GitHub, trình duyệt, tài liệu thư viện, qua giao thức Model Context Protocol.", "gộp vào .mcp.json ở thư mục gốc dự án"],
    ["plugin", "Plugins", "Gói plugin hoàn chỉnh gồm nhiều command, agent, skill, hook đi cùng nhau, cài và quản lý bằng chính Claude Code.", "~/.claude/plugins/cache/aitmpl/ (Claude Code tự cài)"],
    ["hook", "Hooks", "Lệnh shell tự chạy khi có sự kiện: trước hoặc sau khi Claude dùng công cụ, khi bạn gửi prompt, khi Claude dừng. Khác với hướng dẫn, hook luôn chạy, không bỏ qua.", "gộp vào mục hooks của file settings bạn chọn; script đặt ở .claude/hooks/"],
    ["setting", "Settings", "Đoạn cấu hình settings.json làm sẵn: quyền, model, thanh trạng thái, dọn lịch sử, giao diện. Cài nhiều cái được vì chúng được gộp lại.", "gộp vào file settings bạn chọn; script status line đặt ở .claude/scripts/"],
    ["loop", "Loops", "Mục tiêu lặp lại: Claude quan sát, lên kế hoạch, làm, kiểm tra theo chu kỳ đến khi đạt điều kiện dừng. Cài kèm luôn các agent, command mà loop cần.", ".claude/loops/<tên>.md và mọi thành phần loop liệt kê"],
    ["mod", "Mods", "Plugin can thiệp vào sự kiện của chính Claude Code để đổi giao diện, thêm khung, thanh trạng thái, lệnh, hoặc sửa yêu cầu trước khi gửi. Cần Claude Code 2.1.287 trở lên.", ".claude/skills/<tên>/ (một thư mục plugin đầy đủ)"],
    ["sandbox", "Sandbox", "Bộ khởi chạy Claude Code trong môi trường cô lập (E2B, Cloudflare, Docker). Đã gỡ khỏi CLI từ bản 1.31.0, giữ lại để tham khảo.", ".claude/sandbox/ (chỉ với bản CLI 1.30.0)"],
    ["template", "Templates", "File CLAUDE.md khởi đầu cho một ngôn ngữ hoặc framework, kèm vài lệnh tắt và thiết lập. Claude Code đọc CLAUDE.md ở đầu mỗi phiên.", "CLAUDE.md và các file khởi đầu trong dự án"]
  ];

  const CAT = {
    "accessibility": "Trợ năng", "agriculture": "Nông nghiệp", "ai-maestro": "AI Maestro", "ai-research": "Nghiên cứu AI",
    "ai-specialists": "Chuyên gia AI", "analysis": "Phân tích", "analytics": "Số liệu", "api": "API", "api-graphql": "API & GraphQL",
    "appearance": "Giao diện", "audio": "Âm thanh", "authentication": "Xác thực", "automation": "Tự động hoá", "azure": "Azure",
    "blockchain-web3": "Blockchain & Web3", "browser_automation": "Tự động trình duyệt", "business-marketing": "Kinh doanh & Marketing",
    "career": "Nghề nghiệp", "cleanup": "Dọn dẹp", "creative-design": "Thiết kế sáng tạo", "curviate": "Curviate", "data-ai": "Dữ liệu & AI",
    "database": "Cơ sở dữ liệu", "deep-research-team": "Nhóm nghiên cứu sâu", "deepgraph": "DeepGraph", "deepresearch": "Nghiên cứu sâu",
    "deployment": "Triển khai", "design": "Thiết kế", "development": "Lập trình", "development-team": "Đội phát triển",
    "development-tools": "Công cụ lập trình", "devops-infrastructure": "DevOps & Hạ tầng", "devtools": "Công cụ dev",
    "document-processing": "Xử lý tài liệu", "documentation": "Tài liệu", "doordash": "DoorDash", "engineering": "Kỹ thuật",
    "enterprise": "Doanh nghiệp", "enterprise-communication": "Liên lạc doanh nghiệp", "environment": "Biến môi trường",
    "evaluation": "Đánh giá", "expert-advisors": "Cố vấn chuyên gia", "ffmpeg-clip-team": "Nhóm cắt clip FFmpeg", "filesystem": "Tệp & thư mục",
    "finance": "Tài chính", "frameworks": "Framework", "game-development": "Làm game", "games": "Trò chơi", "geospatial": "Bản đồ & Không gian",
    "git": "Git", "git-workflow": "Quy trình Git", "global": "Toàn cục", "google-workspace": "Google Workspace", "hooks": "Hooks",
    "integration": "Tích hợp", "integrations": "Tích hợp", "languages": "Ngôn ngữ", "marketing": "Marketing", "mcp": "MCP",
    "mcp-dev-team": "Nhóm phát triển MCP", "media": "Đa phương tiện", "model": "Model", "modernization": "Hiện đại hoá mã",
    "monitoring": "Giám sát", "nextjs-vercel": "Next.js & Vercel", "observability": "Quan sát hệ thống", "obsidian-ops-team": "Nhóm Obsidian",
    "ocr-extraction-team": "Nhóm OCR", "open-banking-io": "Open Banking", "operations": "Vận hành", "orchestration": "Điều phối",
    "partnerships": "Đối tác", "performance": "Hiệu năng", "performance-testing": "Kiểm thử hiệu năng", "permissions": "Quyền",
    "pocketbase": "PocketBase", "podcast-creator-team": "Nhóm làm podcast", "post-tool": "Sau khi dùng công cụ", "pre-tool": "Trước khi dùng công cụ",
    "productivity": "Năng suất", "programming-languages": "Ngôn ngữ lập trình", "project-management": "Quản lý dự án",
    "quality-gates": "Cổng chất lượng", "railway": "Railway", "realtime": "Thời gian thực", "research": "Nghiên cứu", "sandbox": "Sandbox",
    "sap": "SAP", "scientific": "Khoa học", "security": "Bảo mật", "sentry": "Sentry", "setup": "Cài đặt", "simulation": "Mô phỏng",
    "soft-eng-skills": "Kỹ năng kỹ sư phần mềm", "sports": "Thể thao", "statusline": "Thanh trạng thái", "svelte": "Svelte", "sync": "Đồng bộ",
    "team": "Nhóm", "telemetry": "Đo lường", "testing": "Kiểm thử", "travel": "Du lịch", "ui": "Giao diện", "ui-analysis": "Phân tích giao diện",
    "utilities": "Tiện ích", "video": "Video", "web": "Web", "web-data": "Dữ liệu web", "web-development": "Làm web", "web-tools": "Công cụ web",
    "workflow-automation": "Tự động quy trình"
  };

  const SEC = {
    SAFE: ["An toàn", "ok"],
    CAUTION: ["Cân nhắc", "warn"],
    DO_NOT_INSTALL: ["Không nên cài", "bad"]
  };

  const nf = new Intl.NumberFormat("vi-VN");
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const icon = (t, cls) => `<svg class="${cls || "ic"}" viewBox="0 0 24 24" aria-hidden="true">${ICON[t] || ICON.template}</svg>`;
  const catVi = c => CAT[c] || (c || "").replace(/[-_]/g, " ").replace(/^./, m => m.toUpperCase());
  const dateVi = s => { if (!s) return ""; const d = new Date(s.replace(/Z{2,}$/, "Z")); return isNaN(d) ? s : d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" }); };
  const short = n => n >= 1e6 ? (n / 1e6).toLocaleString("vi-VN", { maximumFractionDigits: 1 }) + " triệu" : n >= 1e3 ? (n / 1e3).toLocaleString("vi-VN", { maximumFractionDigits: 1 }) + " nghìn" : nf.format(n);

  /* Chép vào bộ nhớ tạm, nút đổi chữ "Đã chép" trong chốc lát */
  async function copy(text, btn) {
    try { await navigator.clipboard.writeText(text); }
    catch (e) {
      const ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (_) {} ta.remove();
    }
    if (!btn) return;
    const lab = btn.querySelector(".lab") || btn;
    if (!btn.dataset.orig) btn.dataset.orig = lab.textContent;
    lab.textContent = "Đã chép";
    btn.classList.add("done");
    clearTimeout(btn._t);
    btn._t = setTimeout(() => { lab.textContent = btn.dataset.orig; btn.classList.remove("done"); }, 1800);
  }

  /* Menu điện thoại */
  const burger = document.getElementById("burger"), menu = document.getElementById("menu");
  if (burger && menu) burger.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    burger.setAttribute("aria-expanded", open);
  });

  window.AIT = { ICON, TYPES, CAT, SEC, nf, esc, icon, catVi, dateVi, short, copy };
})();

/* Đếm lượt xem trang, xem js/dem.js */
document.head.append(Object.assign(document.createElement('script'), { src: '/js/dem.js' }));

/* Thanh ủng hộ ghim góc màn hình, xem js/ung-ho-nut.js */
document.head.append(Object.assign(document.createElement('script'), { src: '/js/ung-ho-nut.js?v=40' }));
