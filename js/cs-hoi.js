// Gửi một câu đi giải và giữ cho khách không bị trừ lượt oan. Dùng chung cho trang web và tiện ích trình duyệt.
import { giaiCau, layLoiGiai, nhanMaThu, LoiCS } from './cs-api.js';
import { layMa, layEmail, datMa, datLuot, cauVuaHoi, nhoCau } from './cs-kho.js';
import { APP } from './cs-may-chu.js';

let boDo = null;   // câu gửi đi mà mạng rớt giữa chừng: gửi lại đúng câu đó thì dùng lại số hiệu cũ để không bị trừ hai lượt

// Trả về { id, kq, cheDo, maMoi }. maMoi chỉ có khi khách vừa được cấp mã dùng thử.
// Khách chưa đăng nhập mà máy chủ đã mở đăng nhập Google thì báo lỗi can_dang_nhap, nơi gọi mời khách đăng nhập rồi gửi lại.
export async function hoiCau({ anh, chu, cheDo = 'nhanh', quet = false, chon = '' }) {
  let maMoi = null;
  if (!layMa()) { const r = await nhanMaThu(); datMa(r.ma, r.luot); maMoi = r.ma; }
  const ma = layMa(), noiDung = [cheDo, chon, anh || chu].join('\n'), id = boDo?.noiDung === noiDung && boDo.ma === ma ? boDo.id : crypto.randomUUID();
  nhoCau({ id, luc: Date.now() });
  try {
    const r = await giaiCau({ ma, id, anh, chu, cheDo, quet, chon });
    if (boDo?.id === id) boDo = null;
    if (layMa() === ma) datLuot(r.luot); if (cauVuaHoi()?.id === id) nhoCau({ id, luc: Date.now(), xem: true });
    return { id, kq: r.ket_qua, cheDo, maMoi };
  } catch (e) {
    e.dut = ['lau_qua', 'mat_mang'].includes(e.loi);
    if (e.dut) boDo = { id, noiDung, ma };
    else { if (boDo?.id === id) boDo = null; if (cauVuaHoi()?.id === id) nhoCau(null); }
    if ('luot' in e && layMa() === ma) datLuot(e.luot);   // khách đổi mã khi đang chờ thì đừng ghi đè số lượt của mã mới
    throw e;
  }
}

// Lấy lại lời giải của câu đã hỏi. Trả về null khi máy chủ vẫn đang giải.
export async function xemLai(c) {
  try {
    const r = await layLoiGiai(c.id, layMa()); if (r.dang_cho) return null;
    datLuot(r.luot); nhoCau({ ...c, xem: true }); return { id: c.id, kq: r.ket_qua, cheDo: r.che_do };
  } catch (e) {
    if (e.loi === 'mat_mang') throw e;
    const chuaToi = e.loi === 'khong_co' && !c.xem;   // khách đóng trang khi ảnh còn đang gửi, máy chủ chưa hề nhận câu này
    if (chuaToi && Date.now() - c.luc < 10e3) return null;   // vừa hỏi xong thì chờ thêm, có thể câu đang tới
    nhoCau(null);
    throw chuaToi ? new LoiCS({ loi: 'chua_toi', thong_bao: 'Câu bạn hỏi lúc nãy chưa gửi tới nơi, có thể do mạng yếu hoặc đóng quá sớm. Bạn chưa bị trừ lượt, hãy hỏi lại câu đó.' }) : e;
  }
}

// Chờ câu đang giải dở tới khi xong. con() trả về false nghĩa là khách đã chuyển sang việc khác, thôi chờ và trả về null.
export async function choXong(c, con) {
  let mang = null;
  for (let i = 0; i < 100 && con(); i++) {
    try { const r = await xemLai(c); mang = null; if (r) return con() ? r : null; } catch (e) { if (e.loi !== 'mat_mang') throw e; mang = e; }   // mạng chập chờn thì lát nữa hỏi lại
    await new Promise(x => setTimeout(x, 3000));
  }
  if (mang && con()) throw mang;
  return null;
}

// Lời báo cho khách, kèm việc nên mời khách làm tiếp: đăng nhập, dùng chế độ nhanh, nạp lượt hay nhập mã khác.
// Bản trên Google Play (APP.nap là false) không mời nạp, vì cửa hàng cấm ứng dụng dẫn khách sang cách trả tiền khác.
const MOI_NAP = !APP || APP.nap;
export function dienLoi(e) {
  if (!e.loi) console.error(e);
  const hetPhien = e.loi === 'sai_ma' && !!layEmail();
  const them = e.dut && e.loi === 'mat_mang' ? ' Gửi lại đúng câu này thì không bị trừ thêm lượt.' : e.da_hoan ? ' Lượt đã được trả lại.' : e.ghi_chu ? ' ' + e.ghi_chu : '';
  return {
    chu: (hetPhien ? 'Máy này đã đăng xuất khỏi tài khoản. Đăng nhập lại để dùng tiếp.' : !MOI_NAP && e.loi === 'het_luot' ? `Tài khoản còn ${e.luot} lượt, không đủ cho câu này.` : e.loi ? e.message : APP ? 'Ứng dụng gặp lỗi. Tắt nút nổi rồi bật lại.' : 'Có lỗi trên trang này. Tải lại trang rồi thử lại.') + them,
    nap: MOI_NAP && ['het_luot', 'het_suat_mang', 'het_suat_ngay', 'cham_tran_thu'].includes(e.loi),
    nhanh: e.loi === 'het_luot' && e.luot > 0,
    dangNhap: hetPhien || e.loi === 'can_dang_nhap',
    doiMa: !hetPhien && ['sai_ma', 'bi_khoa', 'het_suat_mang', 'het_suat_ngay'].includes(e.loi)
  };
}
