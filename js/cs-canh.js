// Mạng yếu làm thiếu một file là cả trang bấm không phản ứng. Phần này chỉ canh việc đó và mời khách tải lại.
addEventListener('load', () => {
  if (globalThis.csSanSang) return;
  const o = document.getElementById('bao'), b = document.createElement('button');
  b.type = 'button'; b.className = 'cs-nut nho'; b.textContent = 'Tải lại trang'; b.addEventListener('click', () => location.reload());
  o.textContent = 'Trang chưa tải đủ, có thể do mạng yếu. '; o.append(b); o.classList.add('loi'); o.hidden = false;
});
