/* Hiện các nút "Ủng hộ mình một ly cà phê" khi content/ung-ho.json đã điền tài khoản nhận. */
fetch("/content/ung-ho.json").then(r => r.json()).then(tk => {
  if (tk.ngan_hang && tk.so_tai_khoan && tk.chu_tai_khoan) for (const a of document.querySelectorAll("[data-ung-ho]")) a.hidden = false;
}).catch(() => {});
