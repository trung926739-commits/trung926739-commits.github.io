// Những thứ trang nhớ trên máy khách: mã, email Google, chế độ giải, đã đồng ý chưa, câu vừa hỏi, đơn đang chờ. Báo 'doi' khi mã hoặc số lượt thay đổi.
const nhoTam = new Map();   // trình duyệt chặn lưu thì vẫn dùng được tới khi đóng trang
const doc = k => { try { return localStorage.getItem('cs-' + k) ?? nhoTam.get(k) ?? null; } catch { return nhoTam.get(k) ?? null; } };
// Tiện ích trình duyệt gắn thêm csSaoLuu để giữ một bản trong kho riêng của nó, phòng khi khách xoá dữ liệu duyệt web
const ghi = (k, v) => { nhoTam.set(k, v); globalThis.csSaoLuu?.(k, v); try { v == null ? localStorage.removeItem('cs-' + k) : localStorage.setItem('cs-' + k, v); } catch { /* đã nhớ tạm */ } };
const docO = k => { try { return JSON.parse(doc(k)); } catch { return null; } };

export const kho = new EventTarget();
let luot = null;
const bao = () => kho.dispatchEvent(new Event('doi'));
export const layMa = () => doc('ma');
export const layLuot = () => luot;
export const layEmail = () => doc('email');   // có email nghĩa là máy này đăng nhập bằng Google, mã là khoá riêng của máy
// giuCau: mã mới vẫn là tài khoản cũ nên mở lại được câu vừa hỏi. Đổi sang tài khoản khác thì quên câu đó đi.
export function datMa(ma, soLuot = null, email = null, giuCau = false) { if (ma !== layMa() && !giuCau) nhoCau(null); ghi('ma', ma); ghi('email', email); luot = soLuot; bao(); }
export function datLuot(n) { if (Number.isInteger(n) && n !== luot) { luot = n; bao(); } }
export const daDongY = () => doc('dong-y') === '1';
export const dongY = () => ghi('dong-y', '1');
export const tuChon = v => v === undefined ? doc('tu-chon') === '1' : ghi('tu-chon', v ? '1' : null);
export const cheDo = v => { if (v === undefined) return doc('che-do') === 'sau' ? 'sau' : 'nhanh'; ghi('che-do', v); kho.dispatchEvent(new Event('che-do')); };

const NGAY = 24 * 3600e3;
export const cauVuaHoi = () => { const c = docO('cau'); return c?.id && Date.now() - c.luc < NGAY ? c : null; };
export const nhoCau = c => ghi('cau', c && JSON.stringify(c));
export const donCho = () => { const d = docO('don'); return d?.ma && Date.now() - d.luc < 7 * NGAY ? d : null; };
export const nhoDon = d => ghi('don', d && JSON.stringify(d));
// Mã đổi ở tab khác thì tab này đổi theo
addEventListener('storage', e => {
  if (e.key === 'cs-ma' || e.key === 'cs-email') { nhoTam.delete('ma'); nhoTam.delete('email'); luot = null; bao(); }
  if (e.key === 'cs-che-do') { nhoTam.delete('che-do'); kho.dispatchEvent(new Event('che-do')); }
});

export async function chep(chu, nut) {
  const cu = nut.dataset.cu ??= nut.textContent;   // bấm hai lần liền thì vẫn nhớ đúng chữ ban đầu
  try { await (globalThis.csChep ? csChep(chu) : navigator.clipboard.writeText(chu)); nut.textContent = 'Đã chép'; }   // csChep: ứng dụng Android chép bằng phần máy
  catch { nut.textContent = 'Không chép được, hãy bôi đen để chép'; }
  clearTimeout(nut.hen); nut.hen = setTimeout(() => { nut.textContent = cu; delete nut.dataset.cu; }, 1800);
}
export const so = n => new Intl.NumberFormat('vi-VN').format(n);
export const tien = n => so(n) + 'đ';
export function hienBao(o, chu, { loi = false, nut = [] } = {}) {
  o.replaceChildren(chu); o.classList.toggle('loi', loi); o.hidden = false;
  if (nut.length) { const h = document.createElement('div'); h.className = 'cs-hang'; h.append(...nut); o.append(h); }
}
