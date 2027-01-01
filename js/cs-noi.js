// Nút nổi trên máy tính: một cửa sổ nhỏ luôn nằm trên các cửa sổ khác. Bấm Quét là chụp cả màn hình đúng lúc đó rồi giải câu đang hiện.
// Đây là cửa sổ bình thường của trình duyệt (Document Picture-in-Picture), ai nhìn hoặc quay màn hình đều thấy nó, và trình duyệt luôn báo là đang chia sẻ màn hình.
import { el, nut } from './cs-the.js';
import { catAnh } from './cs-anh.js';
import { dungCheDo, CHE_DO } from './cs-che-do.js';
import { kho, layMa, layLuot, datMa, cheDo, so } from './cs-kho.js';
import { nhanMaThu, LoiCS } from './cs-api.js';
import { dungBangGiai } from './cs-bang-giai.js';
import { hoiDongY } from './cs-hop.js';
import { cauHinh, moHopLuot } from './cs-luot.js';
import { nutGoogle } from './cs-dang-nhap.js';
import { veDem } from './cs-so-trang.js';

export const coNoi = 'documentPictureInPicture' in window && !!navigator.mediaDevices?.getDisplayMedia;
const NHO = [272, 64], TO = [400, 600], ngu = ms => new Promise(r => setTimeout(r, ms));
let cua = null, luong = null, to = false, ban = false;   // cửa sổ nổi, luồng chia sẻ màn hình, đang mở rộng, đang quét hoặc đang giải
let bang = null, moi = false;   // phần hiện lời giải khi mở rộng. moi: có kết quả mà khách chưa xem

// ---------- Giao diện, dựng một lần rồi dùng lại mỗi lần mở ----------
let goc, phim, nutQuet, nutCheDo, nutMo, than, chan, oLuot;
function dung() {
  const logo = () => { const i = el('img'); i.src = new URL('../img/claristep/icon-96.png', import.meta.url).href; i.alt = ''; return i; };
  phim = el('video', 'n-phim'); phim.muted = true; phim.playsInline = true;
  nutMo = nut('', 'n-logo', () => moi || bang.xem ? moTo() : quet()); nutMo.append(logo());
  nutQuet = nut('Quét', 'cs-nut n-quet', () => moi || ban ? moTo() : quet());
  nutCheDo = nut('', 'n-cd', () => cheDo(cheDo() === 'sau' ? 'nhanh' : 'sau'));
  than = el('div', 'n-noi'); chan = el('div', 'n-chan'); oLuot = el('span', 'n-luot'); than.setAttribute('aria-live', 'polite');
  const chon = el('div'); dungCheDo(chon, { gon: true });
  goc = el('div', 'n-goc', phim, el('div', 'n-vien', nutMo, nutQuet, nutCheDo), el('div', 'n-to', el('div', 'n-dau', logo(), el('b', '', 'Claristep'), oLuot), chon, than, chan));
  // Nạp lượt, đổi mã, đăng nhập đều làm trên trang Claristep, nên đưa trang đó lên trước
  bang = dungBangGiai({ than, chan, quet, thuNho, khiLuu: veDem, moTrang: viec => { window.focus(); moHopLuot({ nap: viec === 'nap' }); }, khiDoi: loai => {
    ban = loai === 'cho'; if (ban) { moi = false; if (to) bang.ve(); else moTo(); return ve(); }
    if (!cua) return; if (to) bang.ve(); else moi = true; ve();
  } });
  kho.addEventListener('che-do', ve); kho.addEventListener('doi', ve);
}
function ve() {
  if (!goc) return;
  const c = CHE_DO[cheDo()], n = layLuot(); goc.classList.toggle('to', to);
  nutCheDo.replaceChildren(el('b', '', c.ten), el('span', '', `${c.luot} lượt`)); nutCheDo.setAttribute('aria-label', `Đang chọn ${c.ten}, ${c.luot} lượt mỗi câu. Bấm để đổi.`);
  nutQuet.textContent = moi ? (bang.xem.loai === 'loi' ? 'Xem lời báo' : 'Xem lời giải') : ban ? 'Đang giải' : 'Quét'; nutQuet.classList.toggle('moi', moi);
  nutMo.setAttribute('aria-label', bang.xem ? 'Mở lại lời giải' : 'Quét màn hình'); oLuot.textContent = n == null ? '' : `Còn ${so(n)} lượt`;
}

// ---------- Phóng to, thu nhỏ ----------
// Trình duyệt chỉ cho đổi cỡ trong vài giây sau một lần bấm. Lỡ quá thì nút nhỏ tự đổi thành "Xem lời giải" để khách bấm mở.
function doiCo([w, h]) { try { cua.resizeTo(w + cua.outerWidth - cua.innerWidth, h + cua.outerHeight - cua.innerHeight); return true; } catch { return false; } }
function moTo() { if (!bang.xem) return false; if (!to && !doiCo(TO)) return false; to = true; moi = false; ve(); bang.ve(); return true; }
function thuNho() { if (to) doiCo(NHO); to = false; bang.dung(); ve(); }

// ---------- Chia sẻ màn hình và quét ----------
async function chiaSe() {
  try { luong = await navigator.mediaDevices.getDisplayMedia({ video: { displaySurface: 'monitor', frameRate: 5 }, audio: false, monitorTypeSurfaces: 'include', selfBrowserSurface: 'exclude', surfaceSwitching: 'exclude', systemAudio: 'exclude' }); }
  catch { nutQuet.textContent = 'Chọn màn hình'; return false; }   // khách bấm Huỷ ở bảng chọn, bấm lại là hỏi lại
  if (!cua) { ngungChiaSe(); return false; }
  const l = luong; l.getVideoTracks()[0].addEventListener('ended', () => { if (luong === l) { luong = null; phim.srcObject = null; if (!ban && !moi) nutQuet.textContent = 'Chọn màn hình'; } });
  phim.srcObject = l; await phim.play().catch(() => {}); ve(); return true;
}
function ngungChiaSe() { luong?.getTracks().forEach(t => t.stop()); luong = null; if (phim) phim.srcObject = null; }
// Màn hình đứng yên thì trình duyệt không gửi hình mới, lúc đó hình đang có chính là màn hình hiện tại
const hinhMoi = han => new Promise(r => { const t = setTimeout(r, han); phim.requestVideoFrameCallback?.(() => { clearTimeout(t); r(); }); });

async function quet() {
  if (ban) return; ban = true;
  try {
    if (to) { thuNho(); await ngu(350); }   // thu nhỏ trước để lời giải cũ không che đề
    if (!luong && !await chiaSe()) return;
    await hinhMoi(450);
    const w = phim.videoWidth, h = phim.videoHeight, c = document.createElement('canvas'); if (!w) throw new LoiCS({ loi: 'chua_co_hinh', thong_bao: 'Chưa nhận được hình màn hình. Bấm Quét lại.' });
    c.width = w; c.height = h; c.getContext('2d').drawImage(phim, 0, 0);
    const ca = { x: 0, y: 0, w, h }, [a, nho] = [await catAnh(c, ca, { canh: 2576 }), await catAnh(c, ca, { canh: 640, chatLuong: 0.7 })];
    const cu = bang.xem?.anh, url = URL.createObjectURL(nho.blob); await bang.giai({ anh: a.b64, quet: true, chon: '', cheDo: cheDo() }, url); if (cu) URL.revokeObjectURL(cu);
  } catch (e) { bang.datLoi(e); moi = !moTo(); } finally { ban = false; ve(); }
}

// ---------- Mở và đóng ----------
function dong() { ngungChiaSe(); bang.dung(); document.adoptNode(goc); cua = null; to = false; moi = false; for (const b of document.querySelectorAll('[data-mo-noi]')) b.textContent = 'Mở nút nổi'; }
export async function moNoi({ bao }) {
  if (cua) return cua.close();
  if (!await hoiDongY()) return;
  let ch; try { ch = await cauHinh(); } catch (e) { return bao(e.message, { loi: true }); }
  if (!layMa() && ch.google) return bao(`Đăng nhập trước để dùng nút nổi. Tài khoản mới được tặng ${so(ch.luot_thu)} lượt.`, { nut: [nutGoogle({ viec: { loai: 'noi' } })] });
  if (!goc) dung();
  try { cua = await documentPictureInPicture.requestWindow({ width: NHO[0], height: NHO[1], preferInitialWindowPlacement: true }); }
  catch { return bao('Trình duyệt chưa mở được nút nổi. Bấm Mở nút nổi lần nữa.', { loi: true }); }
  cua.addEventListener('pagehide', dong, { once: true });
  const d = cua.document; d.documentElement.lang = 'vi'; d.title = 'Claristep'; d.body.className = 'n-than';
  for (const x of document.querySelectorAll('link[rel="stylesheet"]')) { const css = d.createElement('link'); css.rel = 'stylesheet'; css.href = x.href; d.head.append(css); }   // cả phông chữ lẫn kiểu dáng của trang
  for (const b of document.querySelectorAll('[data-mo-noi]')) b.textContent = 'Đóng nút nổi';
  bang.boDoDang(); d.body.append(goc); ve();
  const duoc = await chiaSe(); if (!cua) return;
  const mat = luong?.getVideoTracks()[0].getSettings().displaySurface;
  bao(!duoc ? 'Nút nổi đã mở nhưng chưa được xem màn hình. Bấm Chọn màn hình trên nút nổi, rồi chọn Toàn bộ màn hình.'
    : mat && mat !== 'monitor' ? 'Nút nổi đã mở, nhưng bạn chỉ chia sẻ một cửa sổ nên Claristep chỉ thấy cửa sổ đó. Muốn quét cả màn hình thì đóng nút nổi, mở lại và chọn Toàn bộ màn hình.'
      : 'Nút nổi đã mở. Chuyển sang bài đang học rồi bấm Quét. Giữ trang này mở ở phía sau.');
  if (!layMa()) try { const r = await nhanMaThu(); datMa(r.ma, r.luot); } catch { /* câu đầu tiên sẽ xin mã lại và báo lỗi nếu có */ }
}
