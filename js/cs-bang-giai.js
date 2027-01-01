// Một câu trong nút nổi: đang chờ, lời giải, hoặc lời báo kèm cách sửa.
// Dùng chung cho cửa sổ nổi trên máy tính (cs-noi.js) và bảng nổi của ứng dụng Android (claristep-android/trang/bang.js).
import { el, nut, veLoiGiai } from './cs-the.js';
import { cheDo, tuChon, hienBao } from './cs-kho.js';
import { hoiCau, dienLoi } from './cs-hoi.js';
import { chuCho } from './cs-loi.js';
import * as soSai from './cs-so.js';

// Giải kỹ lại đúng câu vừa giải, kể cả khi màn hình có nhiều câu
const tomCau = kq => kq.cau_khac?.length ? kq.cau_hoi.slice(0, 160) : '';

// than, chan: chỗ hiện nội dung và hàng nút dưới cùng. quet(), thuNho(): hai việc của nơi gọi.
// khiDoi(loai): vừa chuyển sang 'cho', 'giai' hoặc 'loi'. Nơi gọi quyết định có mở rộng không rồi gọi ve().
// moTrang(viec): đưa khách về trang chính để 'nap' lượt, 'dang-nhap' hoặc nhập 'ma'. khiLuu(): sổ lỗi sai vừa thêm một câu.
export function dungBangGiai({ than, chan, quet, thuNho, khiDoi, moTrang, khiLuu }) {
  let xem = null, dongHo;   // điều đang hiện: { loai, de, anh, ... }. truoc: lời giải cũ để quay về khi giải kỹ hơn mà lỗi
  const thuGon = () => nut('Thu nhỏ', 'cs-nut phu nho', thuNho), lai = chu => nut(chu, 'cs-nut nho', quet);
  const veTrang = (chu, viec) => nut(chu, 'cs-nut nho', () => { thuNho(); moTrang(viec); });

  function ve() {
    clearInterval(dongHo); than.scrollTop = 0; if (!xem) return;
    if (xem.loai === 'cho') {
      const giay = el('p', 'cs-phu'), dem = () => { giay.textContent = chuCho(xem.luc, xem.sau ? 'sau' : 'nhanh'); }; dem(); dongHo = setInterval(dem, 1000);
      const anh = el('img', 'n-anh'); anh.src = xem.anh; anh.alt = 'Màn hình vừa quét';
      than.replaceChildren(el('p', 'cs-to-ten', xem.sau ? 'Đang đọc đề và giải kỹ' : 'Đang đọc đề và giải'), anh, el('div', 'cs-viet', el('i'), el('i'), el('i'), el('i')), giay); chan.replaceChildren(thuGon());
    } else if (xem.loai === 'loi') {
      const o = el('div', 'cs-bao'); hienBao(o, xem.loi.chu, { loi: true, nut: nutSua(xem.loi) }); than.replaceChildren(o); chan.replaceChildren(lai('Quét lại'), thuGon());
    } else {
      const { kq, de, anh } = xem;   // de trống khi mở lại một câu cũ, lúc đó không còn ảnh để giải tiếp
      xem.the ||= veLoiGiai(kq, { tuChon: tuChon() && !xem.ky, khiChon: de && (cau => giai({ ...de, chon: cau }, anh, { truoc: xem })) });
      const luu = nut('Lưu vào sổ', 'cs-nut phu nho', async () => { luu.disabled = true; try { await soSai.them({ id: xem.id, kq, anh: null }); luu.textContent = 'Đã lưu vào sổ'; khiLuu?.(); } catch { luu.textContent = 'Không lưu được'; } });
      soSai.co(xem.id).then(co => { if (co) { luu.disabled = true; luu.textContent = 'Đã lưu vào sổ'; } }).catch(() => {});
      than.replaceChildren(xem.the, el('div', 'cs-hang n-them', ...(de?.cheDo === 'nhanh' ? [nut('Giải kỹ hơn, 2 lượt', 'cs-nut phu nho', () => giai({ ...de, cheDo: 'sau', chon: de.chon || tomCau(kq) }, anh, { ky: true, truoc: xem }))] : []), luu));
      chan.replaceChildren(lai('Quét câu mới'), thuGon());
    }
  }
  const nutSua = l => [
    ...(l.nhanh && !xem.ky ? [nut('Dùng chế độ Nhanh, 1 lượt', 'cs-nut nho', () => { cheDo('nhanh'); giai({ ...xem.de, cheDo: 'nhanh' }, xem.anh, { truoc: xem.truoc }); })] : []),
    ...(xem.truoc ? [nut('Về lời giải trước', 'cs-nut phu nho', () => { xem = xem.truoc; ve(); })] : []),
    ...(l.nap ? [veTrang('Nạp lượt', 'nap')] : l.dangNhap ? [veTrang('Mở Claristep để đăng nhập', 'dang-nhap')] : l.doiMa ? [veTrang('Mở Claristep để nhập mã', 'ma')] : [])];

  // ky: giải kỹ lại câu vừa giải. truoc: lời giải đang hiện, để quay về nếu lần này lỗi
  async function giai(de, anh, { ky = false, truoc = null } = {}) {
    xem = { loai: 'cho', anh, luc: Date.now(), sau: de.cheDo === 'sau' }; khiDoi('cho');
    let moi; try { const r = await hoiCau(de); moi = { loai: 'giai', ...r, de, anh, ky }; } catch (e) { moi = { loai: 'loi', loi: dienLoi(e), de, anh, ky, truoc }; }
    xem = moi; khiDoi(xem.loai);
  }
  return {
    ve, giai, get xem() { return xem; }, dung() { clearInterval(dongHo); }, boDoDang() { if (xem?.loai === 'cho') xem = null; },
    datLoi(e) { xem = { loai: 'loi', loi: dienLoi(e), de: null }; }, datCauCu(r) { xem = { loai: 'giai', ...r, de: null, anh: null, ky: true }; }
  };
}
