// Tạo nội dung mã VietQR (chuẩn EMVCo của NAPAS) ngay trên máy khách, không gửi số tài khoản cho bên nào.
// Mã BIN lấy từ danh sách công khai https://api.vietqr.io/v2/banks ngày 1/1/2027. Thiếu ngân hàng nào thì thêm một dòng.
const BIN = {
  vietinbank: '970415', vietcombank: '970436', vcb: '970436', bidv: '970418', agribank: '970405', ocb: '970448', mbbank: '970422', mb: '970422',
  techcombank: '970407', acb: '970416', vpbank: '970432', tpbank: '970423', sacombank: '970403', hdbank: '970437', vietcapitalbank: '970454', bvbank: '970454',
  scb: '970429', vib: '970441', shb: '970443', eximbank: '970431', msb: '970426', cake: '546034', ubank: '546035', timo: '963388', saigonbank: '970400',
  bacabank: '970409', pvcombank: '970412', momo: '971025', mbv: '970414', ncb: '970419', shinhanbank: '970424', shinhan: '970424', abbank: '970425',
  vietabank: '970427', namabank: '970428', pgbank: '970430', vietbank: '970433', baovietbank: '970438', seabank: '970440', coopbank: '970446',
  lpbank: '970449', kienlongbank: '970452', zalopay: '971101', indovinabank: '970434', cbbank: '970444', cimb: '422589', woori: '970457'
};
const khongDau = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, d => (d === 'đ' ? 'd' : 'D'));
export const binCua = ten => BIN[khongDau(ten).toLowerCase().replace(/[^a-z]/g, '')] || null;

const muc = (ma, giaTri) => ma + String(giaTri.length).padStart(2, '0') + giaTri;
export function crc16(s) {
  let c = 0xffff;
  for (const k of s) { c ^= k.charCodeAt(0) << 8; for (let i = 0; i < 8; i++) c = (c & 0x8000 ? (c << 1) ^ 0x1021 : c << 1) & 0xffff; }
  return c.toString(16).toUpperCase().padStart(4, '0');
}
// soTien để 0 thì khách tự nhập số tiền trong app ngân hàng
export function noiDungQR({ bin, soTk, soTien = 0, loiNhan = '' }) {
  const loi = khongDau(loiNhan).replace(/[^\w .-]/g, '').slice(0, 25).trim();
  const s = muc('00', '01') + muc('01', soTien ? '12' : '11') + muc('38', muc('00', 'A000000727') + muc('01', muc('00', bin) + muc('01', soTk)) + muc('02', 'QRIBFTTA'))
    + muc('53', '704') + (soTien ? muc('54', String(soTien)) : '') + muc('58', 'VN') + (loi ? muc('62', muc('08', loi)) : '') + '6304';
  return s + crc16(s);
}
