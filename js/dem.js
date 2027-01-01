/* Đếm lượt xem trang và lượt bấm tải ứng dụng. Không dùng cookie, không lưu gì trên máy khách.
   Chỉ gửi địa chỉ trang tới máy chủ Claristep. Xem số liệu ở trang quản trị của máy chủ đó. */
(function () {
  "use strict";
  const may = { "trungbuilds.id.vn": "https://claristep.trung926739.workers.dev", "localhost": "http://localhost:8788" }[location.hostname];
  if (!may || navigator.webdriver) return;
  const gui = noi => { fetch(may + "/v1/ghe", { method: "POST", body: noi, keepalive: true, credentials: "omit" }).catch(() => {}); };
  gui(location.pathname);
  document.addEventListener("click", e => { if (e.target.closest?.('a[href$=".apk"]')) gui("tai-app"); });
})();
