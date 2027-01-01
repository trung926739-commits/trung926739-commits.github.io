// Trang ủng hộ một ly cà phê: khách chọn số tiền, quét mã QR để chuyển khoản. Tài khoản nhận nằm ở content/ung-ho.json.
import './dem.js';
import { encode } from './cs-qr.js';
import { binCua, noiDungQR } from './vietqr.js';

const $ = id => document.getElementById(id), nf = new Intl.NumberFormat('vi-VN'), TOI_DA = 50_000_000;
let tk, bin, soTien = 0;

function veQR() {
  const { data, size } = encode(noiDungQR({ bin, soTk: tk.so_tai_khoan, soTien, loiNhan: tk.loi_nhan }), { ecc: 'M', border: 3 }), o = 10, c = $('qr'), g = c.getContext('2d');
  c.width = c.height = size * o; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#1f1a38';
  data.forEach((h, y) => h.forEach((x, i) => { if (x) g.fillRect(i * o, y * o, o, o); }));
  c.setAttribute('aria-label', soTien ? `Mã QR chuyển khoản ${nf.format(soTien)}đ` : 'Mã QR chuyển khoản, bạn nhập số tiền trong app ngân hàng');
}
function ve() {
  if (bin) veQR();
  $('so-tien').textContent = soTien ? nf.format(soTien) + 'đ' : 'Bạn nhập trong app ngân hàng';
}
const chon = n => { soTien = n; ve(); };

async function chep(chu, b) {
  const cu = b.textContent;
  try { await navigator.clipboard.writeText(chu); b.textContent = 'Đã chép'; } catch { b.textContent = 'Không chép được'; }
  setTimeout(() => { b.textContent = cu; }, 1800);
}

function mo() {
  bin = binCua(tk.ngan_hang);
  $('ngan-hang').textContent = tk.ngan_hang; $('so-tk').textContent = tk.so_tai_khoan; $('chu-tk').textContent = tk.chu_tai_khoan; $('loi-nhan').textContent = tk.loi_nhan;
  $('o-qr').hidden = !bin; $('mo').hidden = false;
  const o = $('muc'), them = (gia, chu) => {
    const l = document.createElement('label'), i = document.createElement('input'), s = document.createElement('span');
    i.type = 'radio'; i.name = 'muc'; i.value = gia; s.textContent = chu; l.append(i, s); o.append(l); return i;
  };
  const ds = tk.muc.map(n => them(n, nf.format(n) + 'đ')); them('khac', 'Số khác');
  ds[0].checked = true; chon(tk.muc[0]);
  const khac = $('khac'), docKhac = () => { const n = Number(khac.value.replace(/\D/g, '')); khac.value = n ? nf.format(n) : ''; const qua = n > TOI_DA || (n > 0 && n < 1000); $('khac-loi').hidden = !qua; chon(qua ? 0 : n); };
  o.addEventListener('change', e => { const la = e.target.value === 'khac'; $('o-khac').hidden = !la; if (la) { khac.focus(); docKhac(); } else chon(Number(e.target.value)); });
  khac.addEventListener('input', docKhac);
  $('chep-so').addEventListener('click', e => chep(tk.so_tai_khoan, e.currentTarget)); $('chep-loi').addEventListener('click', e => chep(tk.loi_nhan, e.currentTarget));
  $('luu').addEventListener('click', () => { const a = document.createElement('a'); a.href = $('qr').toDataURL('image/png'); a.download = 'ung-ho-trungbuilds.png'; a.click(); });
}

const burger = $('burger'), menu = $('menu');
burger.addEventListener('click', () => { const m = menu.classList.toggle('open'); burger.setAttribute('aria-expanded', m); });

try {
  tk = await (await fetch('../content/ung-ho.json')).json(); tk.so_tai_khoan = String(tk.so_tai_khoan).replace(/\s+/g, '');
  if (tk.ngan_hang && /^\w{4,19}$/.test(tk.so_tai_khoan) && tk.chu_tai_khoan) mo(); else $('chua-mo').hidden = false;
} catch { $('chua-mo').hidden = false; }
