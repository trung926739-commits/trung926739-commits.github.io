/* Thanh "Ủng hộ mình một ly cà phê" ghim ở góc dưới bên phải, cuộn trang vẫn đứng yên.
   Chỉ hiện khi content/ung-ho.json đã điền tài khoản ngân hàng hoặc PayPal. Kiểu ở css/ung-ho-thanh.css. */
fetch("/content/ung-ho.json").then(r => r.json()).then(tk => {
  if (!((tk.ngan_hang && tk.so_tai_khoan && tk.chu_tai_khoan) || tk.paypal) || document.querySelector(".uh-thanh")) return;
  const goc = document.documentElement, css = Object.assign(document.createElement("link"), { rel: "stylesheet", href: "/css/ung-ho-thanh.css?v=1" }), a = Object.assign(document.createElement("a"), { className: "uh-thanh", href: "/ung-ho/" });
  a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10.5h1.5a2.75 2.75 0 0 1 0 5.5H17M8 3v2.5M12.5 3v2.5"/></svg><span></span>';
  const ghiChu = () => { a.lastChild.textContent = goc.lang === "en" ? "Buy me a coffee" : "Ủng hộ mình một ly cà phê"; };
  ghiChu(); new MutationObserver(ghiChu).observe(goc, { attributeFilter: ["lang"] });
  css.onload = () => { document.body.append(a); goc.classList.add("co-uh"); };
  document.head.append(css);
}).catch(() => {});
