// Hộp "Tài khoản và lượt": đăng nhập Google hoặc dùng mã, đưa mã sang máy khác, nạp lượt bằng chuyển khoản.
import { el, nut } from './cs-the.js';
import { xemTaiKhoan, taoDon, xemDon, cacDon, boKhoaMay, layCauHinh, chuanHoaMa } from './cs-api.js';
import { diDangNhap, dangXuat, loiChao, nutGoogle } from './cs-dang-nhap.js';
import { TRANG_WEB, LA_TIEN_ICH, APP } from './cs-may-chu.js';
import { layMa, layLuot, layEmail, datMa, datLuot, donCho, nhoDon, chep, so, tien, hienBao, kho } from './cs-kho.js';

const $ = id => document.getElementById(id);
const hop = $('hop-luot'), oBao = $('luot-bao'), oMa = $('luot-ma'), oNap = $('luot-nap');
const cham = matchMedia('(pointer: coarse)').matches;
const oDay = LA_TIEN_ICH ? 'Tiện ích' : 'Máy này', NOI = LA_TIEN_ICH ? 'bảng' : APP ? 'ứng dụng' : 'trang';
let hoiDongY = async () => true, dangHoi = null, oTien = null,   // oTien: dòng báo tiền về của đơn đang hiện
  chCache, coGoogle = null;   // coGoogle: máy chủ đã mở đăng nhập Google chưa, null là chưa biết
const baoHop = (chu, o) => { hienBao(oBao, chu, o); hop.scrollTop = 0; };   // lời báo nằm trên đầu hộp nên phải cuộn lên cho khách thấy
export const cauHinh = () => chCache ||= layCauHinh().then(ch => { coGoogle = ch.google; if (hop.open) veMa(); return ch; }, e => { chCache = null; throw e; });
// Nút đăng nhập đặt trong hộp này. Trên trang web thì bấm là rời sang Google, trong tiện ích thì ở lại và báo ngay.
const nutVao = () => nutGoogle({ xong: r => { const l = loiChao(r); baoHop(l.chu, { nut: l.nut }); }, loi: e => baoHop(e.message, { loi: true }) });

let dangVe;   // trạng thái đang hiện trong hộp. Số lượt đổi thì chỉ sửa con số, để không xoá chữ khách đang gõ và không đóng hình QR đang quét
function veMa() {
  const ma = layMa(), email = layEmail(), n = layLuot(), con = oMa.querySelector('.cs-con b'), chuLuot = n == null ? '…' : so(n), moi = [ma, email, coGoogle].join('|');
  if (moi === dangVe) { if (con) con.textContent = chuLuot; return; }
  dangVe = moi; oMa.replaceChildren(); veDaMua();
  const conLuot = el('p', 'cs-con', 'Còn ', el('b', '', chuLuot), ' lượt');
  if (email) {
    const ra = nut('Đăng xuất', 'cs-nut phu nho', async () => { ra.disabled = true; clearInterval(dangHoi); nhoDon(null); await dangXuat(); veNap(); baoHop(`${oDay} đã đăng xuất. Lượt vẫn còn trong tài khoản, đăng nhập lại là thấy.`); });
    oMa.append(el('div', 'cs-ma-cua', conLuot, el('p', 'cs-email', email), el('p', 'cs-phu', `Trên máy khác, đăng nhập cùng tài khoản Google là thấy đúng số lượt này. Khi cần Claristep giúp, ghi kèm mã hỗ trợ ${ma.slice(-4)}.`), el('div', 'cs-hang', ra)));
  } else if (ma) {
    const qr = el('div', 'cs-qr'); qr.hidden = true;
    const chepNut = nut('Chép mã', 'cs-nut nho', () => chep(ma, chepNut));
    const qrNut = nut(APP ? 'Đưa mã sang máy khác' : 'Đưa mã sang điện thoại', 'cs-nut phu nho', async () => {
      qr.hidden = !qr.hidden; qrNut.setAttribute('aria-expanded', String(!qr.hidden)); if (qr.childElementCount) return;
      let renderSVG; try { ({ renderSVG } = await import('./cs-qr.js')); } catch { qr.hidden = true; qrNut.setAttribute('aria-expanded', 'false'); return baoHop('Chưa tải được phần vẽ mã QR. Kiểm tra mạng rồi bấm lại.', { loi: true }); }
      if (qr.childElementCount) return;
      const svg = document.importNode(new DOMParser().parseFromString(renderSVG(`${TRANG_WEB}#ma=${ma}`, { border: 1 }), 'image/svg+xml').documentElement, true);
      svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Mã QR mở Claristep kèm mã của bạn');
      qr.append(svg, el('p', '', 'Mở camera điện thoại, đưa vào hình này rồi chạm vào đường link vừa hiện. Đừng gửi hình này cho người khác, vì ai quét cũng dùng được lượt của bạn.'));
    }); qrNut.setAttribute('aria-expanded', 'false');
    oMa.append(el('div', 'cs-ma-cua', conLuot, el('code', '', ma), el('div', 'cs-hang', chepNut, qrNut), qr,
      el('p', 'cs-phu', 'Lưu mã này lại. Nó giữ số lượt của bạn và dùng được trên mọi máy. Mất mã dùng thử thì không lấy lại được. Mất mã đã nạp tiền thì cần biên lai chuyển khoản.')));
    if (coGoogle) oMa.append(el('div', 'cs-vao', el('p', '', 'Gắn mã này vào tài khoản Google thì đổi máy không phải nhập mã, cũng không lo mất.'), nutVao()));
  } else if (coGoogle) oMa.append(el('div', 'cs-vao', el('p', '', 'Đăng nhập để giữ số lượt và dùng chung trên mọi máy. Tài khoản mới được tặng lượt dùng thử.'), nutVao()));
  else oMa.append(el('p', '', `${oDay} chưa có mã. Bạn được cấp một mã khi hỏi câu đầu tiên hoặc khi nạp lượt.`));

  const o = el('input', 'cs-o'); o.id = 'o-ma'; o.autocomplete = 'off'; o.spellcheck = false; o.setAttribute('autocapitalize', 'characters'); o.placeholder = 'CS-XXXX-XXXX-XXXX-XXXX';
  const nhan = el('label', '', coGoogle ? 'Mã Claristep' : LA_TIEN_ICH ? (ma ? 'Dùng mã khác trong tiện ích' : 'Đã có mã trên trang Claristep hoặc máy khác') : ma ? 'Dùng mã khác trên máy này' : 'Đã có mã từ máy khác'); nhan.htmlFor = 'o-ma';
  const dung = nut('Dùng mã này', 'cs-nut phu', () => doiMa(o.value, dung)); o.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); dung.click(); } });
  const nhap = el('div', 'cs-nhap', nhan, el('div', 'cs-hang', o, dung));
  oMa.append(coGoogle ? el('details', 'cs-dung-ma', el('summary', '', ma ? 'Dùng một mã khác' : 'Không dùng Google, mình đã có mã'), nhap) : nhap);
}

// Đổi sang mã khác. Hỏi lại trong ba trường hợp:
// - máy đang giữ mã còn lượt, vì đổi xong là không thấy mã cũ nữa;
// - máy đang đăng nhập Google, vì đổi xong là máy đăng xuất;
// - mã đến từ một đường link, vì người lạ có thể gửi link chứa mã của họ để khách nạp tiền nhầm vào đó.
export async function doiMa(chuoi, b, { chac = false, tuLink = false } = {}) {
  const moi = chuanHoaMa(chuoi); oBao.hidden = true;
  if (!moi) return baoHop('Mã phải có 16 ký tự sau chữ CS. Kiểm tra xem có thiếu hoặc thừa ký tự nào không.', { loi: true });
  if (moi === layMa()) return baoHop(`${oDay} đang dùng đúng mã đó rồi.`);
  if (b) b.disabled = true;
  try {
    const tk = await xemTaiKhoan(moi), cu = layMa(), con = layLuot(), email = layEmail();
    const giuCu = cu && !email && con !== 0;
    if (!chac && (giuCu || email || tuLink)) return baoHop(`${tuLink ? 'Link này mang mã' : 'Mã vừa nhập là'} ${moi}, còn ${so(tk.luot)} lượt.${tuLink ? ' Chỉ dùng nếu đây đúng là mã của bạn.' : ''}${giuCu ? ` ${oDay} đang dùng mã ${cu}${con == null ? '' : `, còn ${so(con)} lượt`}, hãy chép lại trước khi đổi.` : email ? ` ${oDay} đang đăng nhập bằng ${email}. Dùng mã này thì máy đăng xuất khỏi tài khoản đó, lượt trong tài khoản vẫn còn.` : ''}`,
      { nut: [nut(cu ? 'Đổi sang mã này' : 'Dùng mã này', 'cs-nut nho', () => doiMa(moi, null, { chac: true })), ...(giuCu ? [nut('Chép mã cũ', 'cs-nut phu nho', e => chep(cu, e.currentTarget))] : [nut(email ? 'Giữ tài khoản đang dùng' : 'Không phải mã của tôi', 'cs-nut phu nho', () => { oBao.hidden = true; })])] });
    datMa(moi, tk.luot); if (email) boKhoaMay(cu).catch(() => {});
    baoHop(`Đã dùng mã mới, còn ${so(tk.luot)} lượt.`);
  } catch (e) { baoHop(e.message, { loi: true }); }
  finally { if (b) b.disabled = false; }
}

// Các lần đã nạp của mã đang dùng. Vẽ lại khi đổi mã và khi nạp xong. Khách mở ra mới hỏi máy chủ.
const oDaMua = el('div');
function veDaMua() {
  oDaMua.replaceChildren(); const ma = layMa(); if (!ma) return;
  const trong = el('div'), d = el('details', 'cs-da-mua', el('summary', '', 'Xem các lần nạp trước'), trong);
  d.addEventListener('toggle', async () => {
    if (!d.open) return; trong.replaceChildren(el('p', 'cs-phu', 'Đang tải…'));
    try {
      const { don } = await cacDon(ma), ngay = t => new Date(t).toLocaleDateString('vi-VN');
      trong.replaceChildren(don.length ? el('ul', '', ...don.map(x => el('li', '', `${ngay(x.tra_luc || x.tao_luc)}: ${x.goi}, ${so(x.luot)} lượt, ${tien(x.gia)}`, el('br'), el('span', 'cs-phu', `Mã đơn ${x.ma}. ${x.da_tra ? 'Đã cộng lượt.' : 'Chưa nhận được tiền.'}`))))
        : el('p', 'cs-phu', 'Mã này chưa nạp lần nào.'));
    } catch (e) { trong.replaceChildren(el('p', 'cs-phu', e.message)); }
  });
  oDaMua.append(d);
}

async function veNap() {
  if (APP && !APP.nap) return oNap.replaceChildren();   // bản trên Google Play không được dẫn khách sang cách trả tiền khác
  const don = donCho(); if (don) return veDon(don);
  veDaMua();
  oNap.replaceChildren(el('div', 'cs-nap', el('p', '', 'Đang tải bảng giá…')));
  let ch; try { ch = await cauHinh(); } catch (e) { return oNap.replaceChildren(el('div', 'cs-nap', el('p', '', e.message), nut('Tải lại bảng giá', 'cs-nut phu', veNap))); }
  if (ch.nap === 'lien_he') return oNap.replaceChildren(el('div', 'cs-nap', el('h3', '', 'Nạp lượt'), el('p', '', 'Phần nạp lượt chưa mở. Muốn được báo khi mở, bạn gửi email tới trungbuilds@gmail.com.'), oDaMua));
  const nhom = bangGoi(ch, 1), tao = nut('Tạo mã QR', 'cs-nut', () => napGoi(nhom.querySelector(':checked').value, tao));
  const dk = el('a', '', 'điều khoản nạp và hoàn tiền'); dk.href = TRANG_WEB + 'dieu-khoan/#nap-tien'; dk.target = '_blank'; dk.rel = 'noopener';
  oNap.replaceChildren(el('div', 'cs-nap', el('h3', '', 'Nạp lượt'), nhom,
    el('p', 'cs-phu', `Giá đã gồm thuế và phí. Bạn trả một lần bằng chuyển khoản. ${ch.nap === 'duyet_tay' ? 'Lượt được cộng bằng tay sau khi thấy tiền về.' : 'Lượt được cộng ngay khi ngân hàng báo tiền về.'}`), tao,
    el('p', 'cs-phu', 'Bấm nút trên là bạn đồng ý với ', dk, `. Người bán là Nguyễn Minh Trung (trungbuilds)${LA_TIEN_ICH ? ', không phải Google' : ''}.`), oDaMua));
}

// Gói to được thêm bao nhiêu lượt so với việc mua lẻ gói nhỏ bằng cùng số tiền
export const themLuot = (ch, g) => g.luot - Math.round(g.gia / ch.goi[0].gia * ch.goi[0].luot);
// Danh sách gói để chọn, dùng cho hộp này và mục nạp lượt trên trang
export function bangGoi(ch, chon, khiDoi) {
  const nhom = el('fieldset', 'cs-goi', el('legend', 'cs-an', 'Chọn gói'));
  ch.goi.forEach((g, i) => {
    const r = el('input'), them = themLuot(ch, g); r.type = 'radio'; r.name = khiDoi ? 'goi-trang' : 'goi'; r.value = g.id; r.checked = typeof chon === 'number' ? i === chon : g.id === chon;
    if (khiDoi) r.addEventListener('change', () => khiDoi(g));
    nhom.append(el('label', '', r, el('b', '', `${so(g.luot)} lượt`, el('br'), el('small', '', them > 0 ? `thêm ${so(them)} lượt so với gói nhỏ` : `khoảng ${so(Math.round(g.gia / g.luot))}đ mỗi lượt`)), el('span', '', tien(g.gia))));
  });
  return nhom;
}

// Tạo đơn cho một gói rồi hiện mã QR trong hộp. b là nút vừa bấm.
export async function napGoi(goi, b) {
  if (!await hoiDongY()) return;
  b.disabled = true; oBao.hidden = true;
  try {
    const ch = await cauHinh(); let chao = null;
    if (!layMa() && ch.google) chao = loiChao(await diDangNhap({ loai: 'nap', goi }));   // trang web rời sang Google ở đây, quay về rồi gọi lại hàm này
    const r = await taoDon(goi, layMa()); if (r.ma) datMa(r.ma, 0);
    const d = { ...r.don, luc: Date.now() }; nhoDon(d); await moHopLuot({ nap: !r.ma && !chao });
    if (r.ma) baoHop('Đây là mã mới của bạn. Chép lại trước khi chuyển tiền, vì lượt sẽ được cộng vào mã này.'); else if (chao) baoHop(chao.chu, { nut: chao.nut });
  } catch (e) { if (!hop.open) await moHopLuot(); baoHop(e.message, { loi: true }); }
  finally { b.disabled = false; }
}

// Các nút nên mời khách bấm theo từng lỗi (l là kết quả của dienLoi). viec: việc làm tiếp sau khi đăng nhập. nhanh(): gửi lại bằng chế độ nhanh.
export function nutLoi(l, { viec = null, nhanh, xong, loi } = {}) {
  return [...(l.dangNhap ? [nutGoogle({ viec, xong, loi })] : []), ...(l.nhanh && nhanh ? [nut('Dùng chế độ Nhanh, 1 lượt', 'cs-nut nho', nhanh)] : []),
    ...(l.nap ? [nut('Nạp lượt', 'cs-nut nho' + (l.nhanh ? ' phu' : ''), () => moHopLuot({ nap: true }))] : []), ...(l.doiMa ? [nut('Nhập mã khác', 'cs-nut phu nho', () => moHopLuot())] : [])];
}

function dongCk(ten, giaTri, saoChep) {
  const d = el('div', '', el('dt', '', ten), el('dd', '', giaTri));
  if (saoChep) { const b = nut('Chép', '', () => chep(saoChep, b)); b.setAttribute('aria-label', 'Chép ' + ten.toLowerCase()); d.append(b); }
  return d;
}
async function luuQr(don, b) {
  b.disabled = true;
  try {
    if (APP) {   // trong ứng dụng Android: phần máy ghi ảnh vào Thư viện ảnh
      const d = new Uint8Array(await (await fetch(don.qr)).arrayBuffer()); let s = ''; for (let i = 0; i < d.length; i += 8192) s += String.fromCharCode(...d.subarray(i, i + 8192));
      if (APP.luuAnh(`claristep-${don.ma}.png`, btoa(s))) b.textContent = 'Đã lưu vào Thư viện ảnh'; else baoHop('Máy này chưa cho lưu ảnh. Bạn chụp màn hình có mã QR, rồi mở ảnh đó trong ứng dụng ngân hàng.', { loi: true });
      return;
    }
    const f = new File([await (await fetch(don.qr)).blob()], `claristep-${don.ma}.png`, { type: 'image/png' });
    if (cham && navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f] });   // trên điện thoại: chọn "Lưu hình ảnh"
    else { const a = el('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
  } catch (e) { if (e.name !== 'AbortError') baoHop('Không lưu được ảnh QR. Bạn chuyển khoản theo số tài khoản và nội dung ghi bên dưới.', { loi: true }); }
  finally { b.disabled = false; }
}

function veDon(don) {
  const anh = el('img'); anh.alt = `Mã QR chuyển ${tien(don.gia)} với nội dung ${don.ma}`; anh.addEventListener('error', () => { anh.replaceWith(el('p', 'cs-luu-y', 'Không tải được ảnh QR. Bạn chuyển theo thông tin bên dưới, kết quả như nhau.')); }); anh.src = don.qr;
  const luu = nut('Lưu ảnh QR', 'cs-nut phu nho', () => luuQr(don, luu));
  const tt = el('p', 'cs-phu', don.cach === 'duyet_tay' ? `Đơn này được cộng lượt bằng tay sau khi thấy tiền về. Bạn đóng ${NOI} cũng được.` : `Đang chờ tiền về. Cộng lượt xong là báo ngay ở đây. Bạn đóng ${NOI} cũng không sao.`); oTien = tt;
  const xem = nut('Kiểm tra ngay', 'cs-nut nho', async () => { xem.disabled = true; await kiemTra(don, tt); xem.disabled = false; });
  oNap.replaceChildren(el('div', 'cs-nap', el('h3', '', `Chuyển khoản ${tien(don.gia)} để nhận ${so(don.luot)} lượt`),
    el('div', 'cs-qr', anh, cham ? el('div', '', el('p', '', 'Lưu ảnh này lại, rồi trong ứng dụng ngân hàng chọn quét mã từ ảnh có sẵn.'), luu) : el('p', '', 'Mở ứng dụng ngân hàng trên điện thoại rồi quét mã này.')),
    el('dl', 'cs-ck', dongCk('Ngân hàng', don.ngan_hang), dongCk('Số tài khoản', don.so_tk, don.so_tk), ...(don.chu_tk ? [dongCk('Chủ tài khoản', don.chu_tk)] : []), dongCk('Số tiền', tien(don.gia), String(don.gia)), dongCk('Nội dung', don.ma, don.ma)),
    el('p', '', 'Giữ nguyên nội dung chuyển khoản. Thiếu nội dung này thì máy không biết tiền của ai.'), tt,
    el('div', 'cs-hang', xem, nut('Chọn gói khác', 'cs-nut phu nho', () => { clearInterval(dangHoi); nhoDon(null); veNap(); }))));
  theoDoi(don, tt);
}
// Hỏi máy chủ mỗi 5 giây xem tiền đã về chưa, kể cả khi khách đã đóng hộp. Quá 20 phút thì thôi, lần sau mở trang sẽ kiểm tra lại.
function theoDoi(don, tt) {
  clearInterval(dangHoi); const het = Math.max(don.luc, Date.now() - 10 * 60e3) + 20 * 60e3;
  dangHoi = setInterval(() => { if (Date.now() > het) return clearInterval(dangHoi); if (!document.hidden) kiemTra(don, tt); }, 5000);
}
async function kiemTra(don, tt) {
  try {
    const r = await xemDon(don.ma, layMa()); datLuot(r.luot);
    if (r.da_tra) {
      clearInterval(dangHoi); if (donCho()?.ma !== don.ma) return; nhoDon(null);
      const chu = `Đã nhận tiền và cộng ${so(r.them)} lượt. Bạn còn ${so(r.luot)} lượt.`;
      if (hop.open) { await veNap(); baoHop(chu); } else kho.dispatchEvent(new CustomEvent('nap-xong', { detail: chu }));
      return;
    }
    if (r.da_nhan && tt) tt.textContent = `Đã nhận ${tien(r.da_nhan)}, còn thiếu so với ${tien(r.gia)} nên chưa cộng lượt. Bạn gửi ảnh biên lai tới trungbuilds@gmail.com để được xử lý.`;
  } catch (e) { if (e.loi === 'khong_co') { clearInterval(dangHoi); nhoDon(null); if (hop.open) veNap(); } }
}

export async function lamMoiLuot() {
  const ma = layMa(); if (!ma) return;
  try { datLuot((await xemTaiKhoan(ma)).luot); } catch (e) { return e; }
}
export async function moHopLuot({ nap = false } = {}) {
  oBao.hidden = true; if (!hop.open) dangVe = undefined;   // mở mới thì vẽ lại từ đầu
  veMa(); if (!hop.open) hop.showModal(); hop.scrollTop = 0;
  const loi = await lamMoiLuot(); if (loi && loi.loi !== 'mat_mang') baoHop(loi.loi === 'sai_ma' && layEmail() ? `${oDay} đã đăng xuất khỏi tài khoản. Đăng nhập lại để dùng tiếp.` : loi.message, { loi: true, nut: loi.loi === 'sai_ma' && layEmail() ? [nutVao()] : [] });
  await veNap(); if (nap) oNap.scrollIntoView({ block: 'start' });
}
export function dungHopLuot(dongYTruoc) {
  hoiDongY = dongYTruoc; kho.addEventListener('doi', () => { if (hop.open) veMa(); });
}
// Khách quay lại sau khi đã chuyển tiền: kiểm tra ngay rồi theo dõi tiếp
export function xemDonCu() { const d = donCho(), tt = hop.open ? oTien : null; if (d && layMa()) { theoDoi(d, tt); return kiemTra(d, tt); } }
