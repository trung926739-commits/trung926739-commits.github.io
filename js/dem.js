/* Đếm lượt xem trang và lượt bấm tải ứng dụng. Không dùng cookie, không lưu gì trên máy khách.
   Chỉ gửi địa chỉ trang tới máy chủ Claristep. Xem số liệu ở trang quản trị của máy chủ đó. */
(function () {
  "use strict";
  const may = { "trungbuilds.id.vn": "https://claristep.trung926739.workers.dev", "localhost": "http://localhost:8788" }[location.hostname];
  if (!may || navigator.webdriver) return;
  // Chủ trang mở ?khong-dem=1 một lần thì trình duyệt đó không bị đếm nữa; ?khong-dem=0 để đếm lại
  const k = new URLSearchParams(location.search).get("khong-dem");
  try { if (k === "1") localStorage.setItem("khong-dem", "1"); else if (k === "0") localStorage.removeItem("khong-dem"); if (localStorage.getItem("khong-dem")) return; } catch { /* trình duyệt chặn lưu thì cứ đếm */ }
  let tu = ""; try { tu = new URL(document.referrer).hostname; } catch { /* không rõ nguồn */ }
  const gui = noi => { fetch(may + "/v1/ghe", { method: "POST", body: noi, keepalive: true, credentials: "omit" }).catch(() => {}); };
  gui(location.pathname + "|" + tu);
  document.addEventListener("click", e => { const a = e.target.closest?.('a[href$=".apk"]'); if (a) gui(a.href.includes("/mam-") ? "tai-app-mam" : "tai-app-claristep"); });
})();
