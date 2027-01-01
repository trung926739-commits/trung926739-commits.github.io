// Sổ lỗi sai: nằm trong trình duyệt của khách (IndexedDB), không gửi lên máy chủ.
import { sangB64 } from './cs-anh.js';
let mo;
const db = () => mo ||= new Promise((r, x) => {
  const y = indexedDB.open('claristep', 1);
  y.onupgradeneeded = () => y.result.createObjectStore('so', { keyPath: 'id' });
  y.onsuccess = () => r(y.result); y.onerror = () => { mo = null; x(y.error); };
});
const lam = async (che, viec) => { const g = (await db()).transaction('so', che), k = viec(g.objectStore('so')); return new Promise((r, x) => { g.oncomplete = () => r(k?.result); g.onerror = g.onabort = () => x(g.error); }); };

export const tatCa = async () => (await lam('readonly', s => s.getAll())).sort((a, b) => b.luc - a.luc);
export const dem = () => lam('readonly', s => s.count());
export const co = async id => !!(await lam('readonly', s => s.getKey(id)));
export const xoa = id => lam('readwrite', s => s.delete(id));
// lien: số lần làm đúng liên tiếp. Đúng hai lần liền thì tính là đã nhớ.
export const them = ({ id, kq, anh = null }) => lam('readwrite', s => s.put({ id, luc: Date.now(), kq, anh, lam: 0, dung: 0, lien: 0 }));
export async function ghiKetQua(id, dung) {
  const c = await lam('readonly', s => s.get(id)); if (!c) return;
  c.lam++; if (dung) { c.dung++; c.lien++; } else c.lien = 0;
  await lam('readwrite', s => s.put(c)); return c;
}
export const daNho = c => c.lien >= 2;

// Chuyển sổ sang máy khác bằng một tệp
export async function xuat() {
  const cau = []; for (const c of await tatCa()) cau.push({ ...c, anh: c.anh ? await sangB64(c.anh) : null });
  return new Blob([JSON.stringify({ loai: 'so-loi-sai-claristep', ban: 1, cau })], { type: 'application/json' });
}
const laChu = (o, ...k) => k.every(x => typeof o?.[x] === 'string');
function dungKhuon(c) {
  const k = c?.kq; return laChu(c, 'id') && laChu(k, 'mon', 'cau_hoi', 'dap_an', 'dang', 'can_nho', 'goi_y', 'chac_chan', 'luu_y') && Array.isArray(k.lua_chon) && k.lua_chon.every(x => laChu(x, 'nhan', 'noi_dung'))
    && Array.isArray(k.vi_sao_sai) && k.vi_sao_sai.every(x => laChu(x, 'nhan', 'ly_do')) && [k.cach_lam, k.nhan_dung].every(m => Array.isArray(m) && m.every(x => typeof x === 'string'));
}
export async function nhap(tep) {
  let d; try { d = JSON.parse(await tep.text()); } catch { /* báo bên dưới */ }
  if (d?.loai !== 'so-loi-sai-claristep' || !Array.isArray(d.cau)) throw new Error('Tệp này không phải sổ lỗi sai của Claristep.');
  const cu = new Set((await tatCa()).map(c => c.id)); let moi = 0;
  for (const c of d.cau) {
    if (!dungKhuon(c) || cu.has(c.id)) continue;
    let anh = null; if (typeof c.anh === 'string') { try { anh = new Blob([Uint8Array.from(atob(c.anh), x => x.charCodeAt(0))], { type: 'image/jpeg' }); } catch { /* bỏ ảnh hỏng, giữ lời giải */ } }
    const so = x => Number.isFinite(c[x]) && c[x] > 0 ? Math.floor(c[x]) : 0;
    await lam('readwrite', s => s.put({ id: c.id, luc: so('luc') || Date.now(), kq: c.kq, anh, lam: so('lam'), dung: so('dung'), lien: so('lien') })); moi++;
  }
  return moi;
}
