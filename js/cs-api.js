// Nói chuyện với máy chủ Claristep. Dùng chung cho trang web và tiện ích trình duyệt.
import { MAY_CHU, LA_TIEN_ICH, APP } from './cs-may-chu.js';

export class LoiCS extends Error {
  constructor(o, http = 0) { super(o.thong_bao); this.http = http; Object.assign(this, o); }
}
// Safari trước bản 16 chưa có AbortSignal.timeout
const hetHan = ms => { if (AbortSignal.timeout) return AbortSignal.timeout(ms); const c = new AbortController(); setTimeout(() => c.abort(), ms); return c.signal; };
const ngu = ms => new Promise(r => setTimeout(r, ms));

async function goi(duong, { ma, than, cho = 20000, method } = {}) {
  let r, chu, j = null;
  try {
    r = await fetch(MAY_CHU + duong, {
      method: method || (than ? 'POST' : 'GET'),
      headers: { ...(ma ? { authorization: 'Bearer ' + ma } : {}), ...(than ? { 'content-type': 'application/json' } : {}) },
      body: than && JSON.stringify(than), signal: hetHan(cho)
    });
    chu = await r.text();   // mạng rớt khi đang nhận dở cũng là mất mạng, để nơi gọi hỏi lại thay vì bỏ câu
  } catch { throw new LoiCS({ loi: 'mat_mang', thong_bao: 'Không kết nối được máy chủ Claristep. Kiểm tra mạng rồi thử lại.' }); }
  try { j = JSON.parse(chu); } catch { /* báo bên dưới */ }
  if (!r.ok) throw new LoiCS(j?.thong_bao ? j : { loi: 'may_chu', thong_bao: 'Máy chủ Claristep gặp lỗi. Bạn thử lại sau ít phút.' }, r.status);
  if (!j) throw new LoiCS({ loi: 'may_chu', thong_bao: 'Máy chủ Claristep trả lời không đọc được. Bạn thử lại sau ít phút.' }, r.status);
  return j;
}

// tu: máy chủ cần biết lời gọi này từ đâu để đếm lượt mở ứng dụng
export const layCauHinh = () => goi('/v1/cau-hinh?tu=' + (APP ? 'app' : LA_TIEN_ICH ? 'ti' : 'web'), { cho: 10000 });
export const nhanMaThu = () => goi('/v1/dung-thu', { method: 'POST' });
export const xemTaiKhoan = ma => goi('/v1/tai-khoan', { ma });
export const taoDon = (goiId, ma) => goi('/v1/don', { ma, than: { goi: goiId } });
export const cacDon = ma => goi('/v1/don', { ma });
export const xemDon = (don, ma) => goi('/v1/don/' + encodeURIComponent(don), { ma });
export const doiVe = than => goi('/v1/dang-nhap', { than });
export const boKhoaMay = ma => goi('/v1/dang-xuat', { ma, method: 'POST' });
export const layLoiGiai = (id, ma) => goi('/v1/giai/' + id, { ma });

// Gửi một câu. id do máy khách tạo: rớt mạng thì hỏi lại đúng id đó, nên không bao giờ bị trừ hai lần cho một câu.
// quet: ảnh là cả màn hình. chon: câu khách chọn trong các câu đang hiện trên màn hình đó.
export async function giaiCau({ ma, id, anh, chu, cheDo, quet, chon }) {
  let r; const t0 = Date.now();
  try { r = await goi('/v1/giai', { ma, than: { id, che_do: cheDo, ...(anh ? { anh, ...(quet && { quet, chon }) } : { chu }) }, cho: 110000 }); }
  catch (e) { if (e.loi !== 'mat_mang' || (navigator.onLine === false && Date.now() - t0 < 1000)) throw e; r = { dang_cho: true, dut: true }; }
  for (let i = 0; r.dang_cho && i < 45; i++) {
    await ngu(i < 4 ? 1500 : 4000);
    try { r = await layLoiGiai(id, ma); }
    catch (e) {
      if (e.loi === 'khong_co') throw new LoiCS({ loi: 'mat_mang', thong_bao: 'Mạng bị ngắt trước khi câu hỏi tới nơi, bạn chưa bị trừ lượt.' });
      if (e.loi !== 'mat_mang') throw e;
      if (r.dut && i >= 3) throw e;
    }
  }
  if (r.dang_cho) throw new LoiCS({ loi: 'lau_qua', thong_bao: 'Câu này lâu hơn bình thường. Mở lại trang sau ít phút: có lời giải thì trang tự hiện, không có thì lượt được trả lại.' });
  return r;
}

// Mã khách: gõ thường, thiếu gạch hay thiếu CS đều nhận. Trả về null nếu không phải mã.
export function chuanHoaMa(s) {
  const m = String(s ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').match(/^(?:CS)?([A-HJ-NP-Z2-9]{16})$/);
  return m ? 'CS-' + m[1].match(/.{4}/g).join('-') : null;
}
