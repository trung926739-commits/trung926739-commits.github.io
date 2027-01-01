// Trang ủng hộ một ly cà phê: mã QR chuyển khoản và nút PayPal. Nơi nhận nằm ở content/ung-ho.json.
import './dem.js';
import { encode } from './cs-qr.js';
import { binCua, noiDungQR } from './vietqr.js';

const $ = id => document.getElementById(id);

function veQR(bin, soTk) {
  const { data, size } = encode(noiDungQR({ bin, soTk }), { ecc: 'M', border: 3 }), o = 12, c = $('qr'), g = c.getContext('2d');
  c.width = c.height = size * o; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#1f1a38';
  data.forEach((h, y) => h.forEach((x, i) => { if (x) g.fillRect(i * o, y * o, o, o); }));
}

function moNganHang(tk, soTk) {
  const bin = binCua(tk.ngan_hang);   // ngân hàng không có trong danh sách thì chỉ hiện số tài khoản
  if (bin) { veQR(bin, soTk); $('o-qr').hidden = false; }
  $('ngan-hang').textContent = tk.ngan_hang; $('so-tk').textContent = soTk; $('chu-tk').textContent = tk.chu_tai_khoan; $('o-nh').hidden = false;
  $('luu').addEventListener('click', () => { const a = document.createElement('a'); a.href = $('qr').toDataURL('image/png'); a.download = 'ung-ho-trungbuilds.png'; a.click(); });
  $('chep-so').addEventListener('click', async e => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText(soTk); b.textContent = 'Đã chép'; } catch { b.textContent = 'Không chép được'; }
    setTimeout(() => { b.textContent = 'Chép'; }, 1800);
  });
}

const burger = $('burger'), menu = $('menu');
burger.addEventListener('click', () => { burger.setAttribute('aria-expanded', menu.classList.toggle('open')); });

try {
  const tk = await (await fetch('../content/ung-ho.json', { cache: 'no-cache' })).json(), soTk = String(tk.so_tai_khoan).replace(/\s+/g, ''), pp = String(tk.paypal || '').trim().replace(/^.*paypal(\.me|\.com\/paypalme)\//i, '').replace(/\/$/, '');
  const coNH = !!(tk.ngan_hang && tk.chu_tai_khoan && /^\w{4,19}$/.test(soTk)), coPP = /^[a-z0-9]{1,20}$/i.test(pp);
  if (coNH) moNganHang(tk, soTk);
  if (coPP) { $('paypal').href = 'https://www.paypal.com/paypalme/' + pp; $('o-pp').hidden = false; }
  $(coNH || coPP ? 'mo' : 'chua-mo').hidden = false;
} catch { $('chua-mo').hidden = false; }
