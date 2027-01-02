// Báo có bản mới. Số bản nằm ở claristep/ban.json: web tăng cùng lúc với BAN_WEB bên dưới, apk chỉ đổi sau khi tệp đã ký được đăng.
export const BAN_WEB = 4;
let luc = 0, thoi = '';
function hien(khoa, chu, nhan, lam) {
  if (thoi === khoa || document.querySelector('.cs-ban')) return;
  const o = document.createElement('div'), c = document.createElement('span'), b = document.createElement('button'), x = document.createElement('button');
  o.className = 'cs-ban'; o.setAttribute('role', 'status'); c.textContent = chu; b.textContent = nhan; x.textContent = '✕'; x.setAttribute('aria-label', 'Để sau'); b.type = x.type = 'button';
  b.addEventListener('click', () => { o.remove(); lam(); }); x.addEventListener('click', () => { thoi = khoa; o.remove(); });
  o.append(c, b, x); document.body.append(o);
}
// apk: { ma: số bản của ứng dụng đang chạy, mo(url) }. Không có thì là trang web.
export function canhBan(url, apk) {
  const xem = async () => {
    if (document.hidden || Date.now() - luc < 18e5) return; luc = Date.now();
    try {
      const r = await fetch(url + '?t=' + luc, { cache: 'no-store' }); if (!r.ok) return; const b = await r.json();
      if (apk) { if (b.apk?.ma > apk.ma) hien('a' + b.apk.ma, `Có Claristep ${b.apk.ten}. Tải về rồi cài đè, sổ lỗi sai giữ nguyên.`, 'Tải', () => apk.mo(b.apk.url)); }
      else if (b.web > BAN_WEB) hien('w' + b.web, 'Có bản Claristep mới.', 'Cập nhật', () => location.reload());
    } catch { luc = Date.now() - 15e5; }   // mất mạng: 5 phút sau xem lại
  };
  setTimeout(xem, 4000); setInterval(xem, 6e5); document.addEventListener('visibilitychange', xem);
}
