// Chữ dùng chung cho trang web, nút nổi, ứng dụng Android và tiện ích: dòng trạng thái khi chờ AI, và lời giải dạng chữ để chép.
import { dongDapAn } from './cs-the.js';

const THUONG = { nhanh: 6, sau: 12 };   // số giây thường gặp của mỗi chế độ
export function chuCho(tuLuc, cheDo) {
  const giay = Math.floor((Date.now() - tuLuc) / 1000), thuong = THUONG[cheDo] || THUONG.nhanh;
  if (navigator.onLine === false) return `Đã chờ ${giay} giây. Máy đang mất mạng.`;
  return giay <= thuong * 2 ? `Đã chờ ${giay} giây, thường mất khoảng ${thuong} giây.` : `Đã chờ ${giay} giây. Câu này lâu hơn thường lệ, AI vẫn đang giải.`;
}

export function chuLoiGiai(kq) {
  const o = [kq.cau_hoi, ...kq.lua_chon.map(c => `${c.nhan.trim().replace(/[).:]+$/, '')}. ${c.noi_dung}`), '', dongDapAn(kq)];
  if (kq.cach_lam.length) o.push('', 'Cách làm', ...kq.cach_lam.map((b, i) => `${i + 1}. ${b}`));
  if (kq.vi_sao_sai.length) o.push('', 'Vì sao sai', ...kq.vi_sao_sai.map(s => `${s.nhan.trim().replace(/[).:]+$/, '')}: ${s.ly_do}`));
  if (kq.kiem_tra) o.push('', 'Tự kiểm tra lại: ' + kq.kiem_tra);
  if (kq.can_nho) o.push('', 'Cần nhớ: ' + kq.can_nho);
  if (kq.luu_y) o.push('', 'Lưu ý: ' + kq.luu_y);
  o.push('', 'Claristep giải bằng AI, có thể sai.');
  return o.join('\n').trim();
}
