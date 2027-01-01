// Đăng nhập bằng Google. Dùng chung cho trang web, tiện ích trình duyệt và ứng dụng Android, không tải mã nào của Google về máy khách.
// Máy khách tạo một khoá ngẫu nhiên và giữ lại, rồi mở /dang-nhap của máy chủ Claristep. Khách chọn tài khoản bên Google xong
// thì quay về kèm một vé dùng trong 2 phút. Vé phải đi với đúng khoá đã giữ mới đổi được thành khoá của máy này.
import { MAY_CHU, TRANG_WEB, LA_TIEN_ICH, APP } from './cs-may-chu.js';
import { doiVe, boKhoaMay, LoiCS } from './cs-api.js';
import { layMa, layEmail, datMa, chep, so } from './cs-kho.js';
import { nut } from './cs-the.js';

const HAN = 10 * 60e3, hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
async function duong(ve) {
  const khoa = hex(crypto.getRandomValues(new Uint8Array(32))), tt = hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(khoa)));
  return { khoa, url: `${MAY_CHU}/dang-nhap?tt=${tt}&ve=${encodeURIComponent(ve)}` };
}

// viec: việc khách đang làm dở, đăng nhập xong thì làm tiếp: { loai: 'hoi', de }, { loai: 'nap', goi } hoặc { loai: 'noi' }.
// Câu hỏi dở nằm trong sessionStorage của đúng thẻ này. Khoá có thêm một bản ở localStorage, vì có máy mở trang của Google ở cửa sổ khác.
const KHO = 'cs-dn', thu = viec => { try { return viec(); } catch { return null; } };
function cat(o) {
  if (thu(() => (sessionStorage.setItem(KHO, JSON.stringify(o)), true)) == null) thu(() => sessionStorage.setItem(KHO, JSON.stringify({ ...o, viec: null })));   // ảnh to quá kho thì khách gửi lại câu đó
  thu(() => localStorage.setItem(KHO, JSON.stringify({ khoa: o.khoa, luc: o.luc })));
}
function layRa() {
  const o = thu(() => JSON.parse(sessionStorage.getItem(KHO))) || thu(() => JSON.parse(localStorage.getItem(KHO)));
  thu(() => sessionStorage.removeItem(KHO)); thu(() => localStorage.removeItem(KHO));
  return o && Date.now() - o.luc < HAN ? o : null;
}

const CHUA_XONG = { loi: 'huy', thong_bao: 'Chưa đăng nhập xong. Bấm Đăng nhập bằng Google để làm lại.' };
// Trang đã rời đi nên không có gì để trả về. Khách bấm Quay lại thì trình duyệt mở lại trang cũ đang chờ, lúc đó mới báo.
const chuaXong = () => new Promise((_, x) => addEventListener('pageshow', e => { if (e.persisted) x(new LoiCS(CHUA_XONG)); }, { once: true }));
// Trên trang web: rời sang Google, không quay lại chỗ gọi. Trong tiện ích: mở cửa sổ đăng nhập rồi trả về kết quả.
// Trong ứng dụng Android: mở trình duyệt của máy, xong thì claristep://dang-nhap đưa khách về. APP.dangNhap trả về phần sau dấu #, hoặc null nếu khách quay lại mà chưa xong.
export async function diDangNhap(viec = null) {
  if (APP) { const { khoa, url } = await duong('claristep://dang-nhap'); cat({ khoa, viec, luc: Date.now() }); const h = await APP.dangNhap(url); if (h == null) throw new LoiCS(CHUA_XONG); return veTuGoogle(new URLSearchParams(h)); }
  if (!LA_TIEN_ICH) { const { khoa, url } = await duong(TRANG_WEB); cat({ khoa, viec, luc: Date.now() }); location.href = url; return chuaXong(); }
  const { khoa, url } = await duong(chrome.identity.getRedirectURL()); let ve;
  try { ve = await chrome.identity.launchWebAuthFlow({ url, interactive: true }); } catch { throw new LoiCS(CHUA_XONG); }
  return nhan(new URLSearchParams(new URL(ve).hash.slice(1)), khoa);
}
// Gọi khi vừa quay về từ Google. h là phần sau dấu # của địa chỉ.
export async function veTuGoogle(h) {
  const o = layRa(), viec = o?.viec ?? null;
  try { return { ...await nhan(h, o?.khoa), viec }; } catch (e) { e.viec = viec; throw e; }   // chưa vào được thì giữ việc dở cho lần bấm sau
}

async function nhan(h, khoa) {
  if (!h.get('dn')) throw new LoiCS({ loi: 'huy', thong_bao: h.get('dn-loi') === 'huy' ? 'Bạn đã huỷ đăng nhập.' : 'Google chưa xác nhận được tài khoản. Bạn thử đăng nhập lại sau ít phút.' });
  const maCu = layMa(), laGoogle = !!layEmail(), r = await doiVe({ ve: h.get('dn'), khoa, ma: maCu });
  datMa(r.ma, r.luot, r.email || 'Tài khoản Google', r.noi);
  if (maCu && laGoogle) boKhoaMay(maCu).catch(() => {});   // khoá của lần đăng nhập trước trên máy này không dùng nữa
  return { ...r, maCu: r.luot_ma_cu != null && !laGoogle ? maCu : null };
}
export async function dangXuat() { const ma = layMa(); datMa(null); await boKhoaMay(ma).catch(() => {}); }

// Lời báo sau khi đăng nhập, kèm nút chép mã cũ nếu máy đang giữ mã của một tài khoản khác
export function loiChao(r) {
  const chu = [`Đã đăng nhập bằng ${layEmail()}.`];
  if (r.tang) chu.push(`Bạn được tặng ${so(r.tang)} lượt.`);
  if (r.noi) chu.push('Lượt trong mã của bạn đã được gắn vào tài khoản này.');
  chu.push(`Bạn còn ${so(r.luot)} lượt.`);
  if (r.het_suat) chu.push('Hôm nay đã hết suất tặng lượt dùng thử, bạn đăng nhập lại vào ngày khác để nhận.');
  if (r.trung_mang) chu.push('Mỗi mạng chỉ một tài khoản được tặng lượt, và mạng hoặc máy này đã có tài khoản khác nhận. Bạn nạp lượt để dùng tài khoản này.');
  if (r.maCu) chu.push(`Mã ${r.maCu} còn ${so(r.luot_ma_cu)} lượt và không gộp vào tài khoản này, hãy chép lại nếu còn cần.`);
  return { chu: chu.join(' '), nut: r.maCu ? [nut('Chép mã cũ', 'cs-nut phu nho', e => chep(r.maCu, e.currentTarget))] : [] };
}

const SVG = 'http://www.w3.org/2000/svg', G = [['#EA4335', 'M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z'], ['#4285F4', 'M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z'], ['#FBBC05', 'M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z'], ['#34A853', 'M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z']];
// Nút theo mẫu của Google: nền trắng, chữ G bốn màu. loi(e) nhận lỗi khi đăng nhập trong tiện ích không xong.
export function nutGoogle({ viec = null, xong, loi } = {}) {
  const b = nut('', 'cs-google', async () => { b.disabled = true; try { const r = await diDangNhap(viec); xong?.(r); } catch (e) { loi?.(e); } finally { b.disabled = false; } });
  const s = document.createElementNS(SVG, 'svg'); s.setAttribute('viewBox', '0 0 48 48'); s.setAttribute('aria-hidden', 'true');
  for (const [mau, d] of G) { const p = document.createElementNS(SVG, 'path'); p.setAttribute('fill', mau); p.setAttribute('d', d); s.append(p); }
  b.append(s, 'Đăng nhập bằng Google'); return b;
}
