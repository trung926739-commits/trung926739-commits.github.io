// Mục "Tải về máy và nạp lượt" trên trang: tài khoản nhận lượt, bốn gói và phiếu nạp. Chưa mở bán thì chỉ hiện giá dự kiến.
import { el, nut } from './cs-the.js';
import { kho, layMa, layLuot, layEmail, so, tien } from './cs-kho.js';
import { bangGoi, cauHinh, moHopLuot, napGoi, themLuot } from './cs-luot.js';
import { nutGoogle } from './cs-dang-nhap.js';
import { CHE_DO } from './cs-che-do.js';

const $ = id => document.getElementById(id);
let ch = null, goi = null, baoLoi = () => {};

function veTaiKhoan() {
  const ma = layMa(), email = layEmail(), n = layLuot(), nutGg = () => nutGoogle({ loi: e => baoLoi(e.message) });
  const ai = email || (ma ? `Mã có đuôi ${ma.slice(-4)}` : ch.google ? 'Chưa đăng nhập' : 'Chưa có mã');
  $('tk-nhan').replaceChildren(
    el('dl', '', el('dt', '', 'Tài khoản nhận lượt'), el('dd', email ? 'in' : '', ai), ...(ma ? [el('dt', '', 'Còn'), el('dd', '', n == null ? '…' : `${so(n)} lượt`)] : [])),
    el('div', 'cs-hang', ...(!email && ch.google ? [nutGg()] : []), nut(ma ? 'Xem chi tiết' : ch.google ? 'Mình đã có mã' : 'Nhập mã đã có', 'cs-nut phu', () => moHopLuot())),
    ma ? '' : el('p', 'cs-phu', ch.google ? `Tài khoản mới được tặng ${so(ch.luot_thu)} lượt, một lần duy nhất.` : `Máy này được cấp một mã có sẵn ${so(ch.luot_thu)} lượt khi bạn hỏi câu đầu tiên.`));
}

function vePhieu() {
  const o = $('phieu'), them = themLuot(ch, goi), dong = (ten, gt, lop = '') => el('div', lop, el('dt', '', ten), el('dd', '', gt)), banDuoc = ch.nap !== 'lien_he', canVao = !layMa() && ch.google;
  const mua = nut(canVao ? 'Đăng nhập Google để tạo mã QR' : `Tạo mã QR ${tien(goi.gia)}`, 'cs-nut', () => napGoi(goi.id, mua));
  const dk = el('a', '', 'điều khoản nạp và hoàn tiền'); dk.href = 'dieu-khoan/#nap-tien';
  o.replaceChildren(el('h3', '', 'Phiếu nạp lượt'),
    el('dl', '', dong('Gói', goi.ten), ...(them > 0 ? [dong('Tính theo gói nhỏ', `${so(goi.luot - them)} lượt`), dong('Được thêm', `${so(them)} lượt`)] : []), dong('Nhận', `${so(goi.luot)} lượt`, 'tong'),
      dong('Hỏi được', `${so(Math.floor(goi.luot / CHE_DO.nhanh.luot))} câu Nhanh hoặc ${so(Math.floor(goi.luot / CHE_DO.sau.luot))} câu Chuyên sâu`), dong('Trả một lần', tien(goi.gia), 'tien')),
    ...(banDuoc ? [mua, el('p', 'cs-phu', layEmail() ? `Lượt được cộng vào ${layEmail()}.` : layMa() ? `Lượt được cộng vào mã có đuôi ${layMa().slice(-4)}.` : ch.google ? 'Lượt được cộng vào tài khoản bạn đăng nhập.' : 'Bạn được cấp một mã mới để nhận lượt.')]
      : [el('p', 'cs-canh-bao nhe', `Phần nạp chưa mở, đây là giá dự kiến.${ch.mo_cua ? ` Hiện bạn dùng thử được ${so(ch.luot_thu)} lượt miễn phí.` : ''}`)]),
    el('p', 'cs-phu', `Chuyển khoản bằng mã VietQR của mọi ngân hàng. ${ch.nap === 'duyet_tay' ? 'Lượt được cộng bằng tay sau khi thấy tiền về.' : 'Lượt được cộng ngay khi ngân hàng báo tiền về.'} Lượt không hết hạn, giá đã gồm thuế và phí. Bấm nút là bạn đồng ý với `, dk, '. Người bán là Nguyễn Minh Trung (trungbuilds).'));
  o.hidden = false;
}

export async function dungMucLuot({ bao, khiCo }) {
  baoLoi = chu => bao(chu, { loi: true });
  try { ch = await cauHinh(); }
  catch (e) { $('phieu').hidden = true; $('tk-nhan').hidden = true; return $('bang-gia').replaceChildren(el('p', '', 'Chưa tải được bảng giá. ' + e.message), nut('Tải lại', 'cs-nut phu', () => dungMucLuot({ bao, khiCo }))); }
  goi ||= ch.goi[1] || ch.goi[0]; $('tk-nhan').hidden = false;
  $('bang-gia').replaceChildren(bangGoi(ch, goi.id, g => { goi = g; vePhieu(); })); veTaiKhoan(); vePhieu();
  kho.addEventListener('doi', () => { veTaiKhoan(); vePhieu(); });
  khiCo(ch);
}
// Khách vừa đăng nhập xong để nạp gói này: chọn sẵn đúng gói rồi tạo mã QR luôn
export async function napTiep(id) {
  await cauHinh(); const r = document.querySelector(`#bang-gia input[value="${CSS.escape(id)}"]`); if (r && !r.checked) r.click();
  $('gia').scrollIntoView({ block: 'start' }); await napGoi(id, $('phieu').querySelector('.cs-nut') || document.createElement('button'));
}
