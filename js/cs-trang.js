// Trang Claristep: nhận câu hỏi, gửi đi giải, hiện lời giải.
import './dem.js';
import { LINK_TIEN_ICH, LINK_ANDROID } from './cs-may-chu.js';
import { canhBan } from './cs-ban.js';
import { layLoiGiai, chuanHoaMa } from './cs-api.js';
import { docAnh, xoayAnh, catAnh } from './cs-anh.js';
import { KhungChon } from './cs-khung.js';
import { el, nut, veLoiGiai } from './cs-the.js';
import * as soSai from './cs-so.js';
import { kho, layMa, layLuot, tuChon, cheDo, cauVuaHoi, chep, so, hienBao } from './cs-kho.js';
import { hoiCau, xemLai, choXong, dienLoi } from './cs-hoi.js';
import { chuCho, chuLoiGiai } from './cs-loi.js';
import { hoiDongY } from './cs-hop.js';
import { moHopLuot, dungHopLuot, lamMoiLuot, xemDonCu, doiMa, nutLoi } from './cs-luot.js';
import { dungCheDo } from './cs-che-do.js';
import { veTuGoogle, loiChao } from './cs-dang-nhap.js';
import { dungMucLuot, napTiep } from './cs-muc-luot.js';
import { coNoi, moNoi } from './cs-noi.js';
import { moSo, veDem } from './cs-so-trang.js';
import { dungMoPhong } from './cs-mo-phong.js';

const $ = id => document.getElementById(id), BUOC = ['chon', 'khung', 'cho', 'giai'], oBao = $('bao');
let khung, lanMo = 0, anhGoc = null, dangGui = false, hienTai = null, urlAnh = null;
const bao = (chu, o) => { hienBao(oBao, chu, o); oBao.scrollIntoView({ block: 'nearest' }); };
function sang(buoc) { for (const b of BUOC) $('buoc-' + b).hidden = b !== buoc; $('dong-tu-chon').hidden = $('dong-che-do').hidden = buoc === 'cho' || buoc === 'giai'; oBao.hidden = true; }
const veCongCu = () => $('cong-cu').scrollIntoView({ block: 'start' });

// ---------- Đưa câu hỏi vào ----------
async function nhanAnh(tep) {
  if (dangGui) return;
  const lan = ++lanMo, cham = setTimeout(() => bao('Đang mở ảnh…'), 300);   // ảnh chụp từ điện thoại có khi mất hơn một giây
  try { const a = await docAnh(tep); if (lan !== lanMo || dangGui) return; anhGoc = a; sang('khung'); khung ||= new KhungChon($('cho-khung')); khung.dat(anhGoc); veCongCu(); }
  catch (e) { if (lan === lanMo) { clearTimeout(cham); bao(e.message, { loi: true }); } } finally { clearTimeout(cham); }
}
for (const id of ['tep-chup', 'tep-anh']) $(id).addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) nhanAnh(f); });
document.addEventListener('paste', e => {
  if (document.querySelector('dialog[open]')) return;
  if (e.target.closest?.('textarea, input') && e.clipboardData?.getData('text/plain').trim()) return;   // chép chữ từ Word, Excel thường kèm theo một ảnh, khách đang cần chữ
  const f = [...(e.clipboardData?.files || [])].find(x => x.type.startsWith('image/')); if (f) { e.preventDefault(); nhanAnh(f); }
});
const tha = $('cho-tha');
document.addEventListener('dragover', e => { if ([...(e.dataTransfer?.types || [])].includes('Files')) { e.preventDefault(); tha.classList.add('tren'); } });
document.addEventListener('dragleave', e => { if (!e.relatedTarget) tha.classList.remove('tren'); });
document.addEventListener('drop', e => { tha.classList.remove('tren'); const f = e.dataTransfer?.files?.[0]; if (f) { e.preventDefault(); nhanAnh(f); } });
$('xoay').addEventListener('click', () => { anhGoc = xoayAnh(anhGoc); khung.dat(anhGoc); });
$('anh-khac').addEventListener('click', () => { anhGoc = null; sang('chon'); });
$('cau-moi').addEventListener('click', () => { anhGoc = null; $('o-chu').value = ''; sang('chon'); veCongCu(); $('cong-cu').focus({ preventScroll: true }); });
$('go-chu').addEventListener('submit', e => { e.preventDefault(); const chu = $('o-chu').value.trim(); if (chu.length < 3) { bao('Gõ câu hỏi vào ô trước, hoặc chọn ảnh có câu hỏi.', { loi: true }); return $('o-chu').focus(); } gui({ chu, cheDo: cheDo() }); });
$('gui-anh').addEventListener('click', async () => {
  $('gui-anh').disabled = true;
  try { const nguon = anhGoc, v = khung.diemAnh, a = await catAnh(nguon, v), nho = await catAnh(nguon, v, { canh: 1000, chatLuong: 0.72 }); if (nguon !== anhGoc) return; await gui({ anh: a.b64, xem: nho.blob, cheDo: cheDo() }); }
  catch (e) { bao(e.message, { loi: true }); } finally { $('gui-anh').disabled = false; }
});
dungCheDo($('dong-che-do')); $('tu-chon').checked = tuChon(); $('tu-chon').addEventListener('change', e => tuChon(e.target.checked));

// ---------- Gửi và hiện lời giải ----------
async function gui(de) {
  if (dangGui) return; oBao.hidden = true;
  if (!await hoiDongY()) return;
  dangGui = true; const veBuoc = !$('buoc-giai').hidden ? 'giai' : de.anh && anhGoc ? 'khung' : 'chon', anhCu = urlAnh; let dongHo;   // giải kỹ hơn mà lỗi thì lời giải cũ vẫn còn đó
  try {
    urlAnh = de.xem ? URL.createObjectURL(de.xem) : null;
    sang('cho'); $('cho-chu').textContent = de.cheDo === 'sau' ? 'Đang đọc đề và giải kỹ từng bước' : 'Đang đọc đề và giải'; $('cho-anh').hidden = !urlAnh; if (urlAnh) $('cho-anh').src = urlAnh; veCongCu(); $('cho-chu').focus({ preventScroll: true });
    const t0 = Date.now(), dem = () => { $('cho-giay').textContent = chuCho(t0, de.cheDo); }; dem(); dongHo = setInterval(dem, 1000);
    const { id, kq, maMoi } = await hoiCau(de); if (anhCu) URL.revokeObjectURL(anhCu);
    hienLoiGiai({ id, kq, anh: de.xem || null, de }, tuChon() && veBuoc !== 'giai');
    if (maMoi) bao(el('span', '', 'Mã Claristep của bạn là ', el('span', 'cs-ma-mau', maMoi), '. Mã này giữ số lượt dùng thử, hãy chép lại để không mất.'), { nut: [nut('Chép mã', 'cs-nut nho', e => chep(maMoi, e.currentTarget)), nut('Xem mã', 'cs-nut phu nho', () => moHopLuot())] });
  } catch (e) {
    const l = dienLoi(e); sang(veBuoc); if (veBuoc === 'giai') { if (urlAnh) URL.revokeObjectURL(urlAnh); urlAnh = anhCu; } else if (anhCu) URL.revokeObjectURL(anhCu);
    const { xem, ...gui1 } = de; bao(l.chu, { loi: !l.dangNhap, nut: nutLoi(l, { viec: { loai: 'hoi', de: gui1 }, nhanh: veBuoc === 'giai' ? null : () => { cheDo('nhanh'); gui({ ...de, cheDo: 'nhanh' }); }, loi: x => bao(x.message, { loi: true }) }) });
  } finally { clearInterval(dongHo); dangGui = false; }
}

async function hienLoiGiai(c, tuLam) {
  hienTai = c; sang('giai'); $('giai-ky').hidden = !(c.de && c.de.cheDo === 'nhanh'); const b = $('luu-so'), datLuu = da => { b.disabled = da; b.textContent = da ? 'Đã có trong sổ' : 'Lưu vào sổ lỗi sai'; }; datLuu(false);
  $('cho-giai').replaceChildren(veLoiGiai(c.kq, { tuChon: tuLam, anh: c.anh && urlAnh, khiCham: dung => dung ? null : el('div', 'cs-hang', ...(b.disabled ? [] : [nut('Lưu vào sổ lỗi sai', 'cs-nut nho', async e => { const n = e.currentTarget; if (await luuCau()) { n.disabled = true; n.textContent = 'Đã lưu vào sổ'; } })]), nut('Làm lại câu này', 'cs-nut phu nho', () => hienLoiGiai(c, true))) })); veCongCu();
  datLuu(await soSai.co(c.id).catch(() => false));
}
async function luuCau() {
  try { await soSai.them(hienTai); $('luu-so').disabled = true; $('luu-so').textContent = 'Đã lưu vào sổ'; oBao.hidden = true; veDem(); return true; }
  catch { bao('Trình duyệt này không cho lưu dữ liệu nên không lưu được vào sổ. Thử mở trang ngoài chế độ ẩn danh.', { loi: true }); return false; }
}
$('luu-so').addEventListener('click', luuCau);
$('chep-giai').addEventListener('click', e => chep(chuLoiGiai(hienTai.kq), e.currentTarget));
$('giai-ky').addEventListener('click', () => gui({ ...hienTai.de, cheDo: 'sau' }));

// ---------- Tài khoản, lượt, sổ ----------
const veNutLuot = () => { const n = layLuot(); $('mo-luot').replaceChildren(...(layMa() && n != null ? [el('span', 'cs-dai', 'Còn\u00a0'), `${so(n)} lượt`] : ['Tài khoản'])); };
kho.addEventListener('doi', veNutLuot); kho.addEventListener('nap-xong', e => bao(e.detail)); $('mo-luot').addEventListener('click', () => moHopLuot()); $('mo-so').addEventListener('click', moSo); dungHopLuot(hoiDongY);

// Có cấu hình của máy chủ rồi: đổi lời trên trang theo việc đã mở đăng nhập Google, mở bán và mở cửa chưa
function theoCauHinh(ch) {
  for (const x of document.querySelectorAll('.cs-gg')) x.hidden = !ch.google;
  for (const x of document.querySelectorAll('.cs-khong-gg')) x.hidden = ch.google;
  for (const x of document.querySelectorAll('[data-tang]')) x.textContent = ch.google ? `Lần đầu đăng nhập Google được tặng ${so(ch.luot_thu)} lượt, mỗi mạng một tài khoản.` : `Mã mới có sẵn ${so(ch.luot_thu)} lượt dùng thử, mỗi mạng một mã.`;
  $('hd-chua-nap').hidden = ch.nap !== 'lien_he';
  if (!ch.mo_cua) bao('Claristep chưa mở cửa nên chưa giải được câu nào. Bạn vẫn xem thử và đọc hướng dẫn được ở bên dưới.');
}

// ---------- Theo từng loại máy ----------
const ua = navigator.userAgent, laMac = /Macintosh/.test(ua), may = /iPhone|iPad|iPod/.test(ua) || (laMac && navigator.maxTouchPoints > 1) ? 'iphone' : /Android/.test(ua) ? 'android' : 'may-tinh';
{ const d = document.querySelector(`[data-may="${may}"]`); d.open = true; d.querySelector('em').hidden = false; d.parentElement.prepend(d); if (laMac) $('phim-dan').textContent = 'Command + V'; }
{ const t = document.querySelector(`[data-the="${may}"]`); if (t) { t.dataset.day = ''; t.querySelector('em').hidden = false; t.parentElement.prepend(t); } }
const hienTheo = (dk, co, chua) => { for (const x of document.querySelectorAll(co)) x.hidden = !dk; for (const x of document.querySelectorAll(chua)) x.hidden = !!dk; };
hienTheo(LINK_TIEN_ICH, '.cs-co-ti', '.cs-chua-co-ti'); hienTheo(LINK_ANDROID, '.cs-co-app', '.cs-chua-co-app');
if (LINK_TIEN_ICH) for (const a of document.querySelectorAll('[data-link-ti]')) a.href = LINK_TIEN_ICH;
if (LINK_ANDROID) for (const a of document.querySelectorAll('[data-link-app]')) a.href = LINK_ANDROID;
// Bấm vào một mục trong trang thì mở luôn mục đó nếu nó đang gập
document.addEventListener('click', e => { const a = e.target.closest?.('a[href^="#"]'), d = a && document.getElementById(a.hash.slice(1)); if (d?.localName === 'details') d.open = true; });
let moiCai; addEventListener('beforeinstallprompt', e => { if (may !== 'android') return; e.preventDefault(); moiCai = e; });
$('nut-cai').addEventListener('click', async () => { if (moiCai) { await moiCai.prompt(); moiCai = null; return; } const d = $('cai-android'); d.open = true; d.scrollIntoView({ block: 'start' }); });

// Nút nổi chỉ có trên Chrome và Edge của máy tính
for (const x of document.querySelectorAll('[data-can-noi]')) x.hidden = !coNoi;
if (!coNoi) { const x = document.querySelector('[data-khong-noi]'); x.hidden = false; x.textContent = may === 'may-tinh' ? 'Trình duyệt này chưa mở được nút nổi. Hãy mở trang này bằng Chrome hoặc Edge.' : 'Mở trang này bằng Chrome hoặc Edge trên máy tính để dùng nút nổi: trungbuilds.id.vn/claristep'; }
for (const b of document.querySelectorAll('[data-mo-noi]')) b.addEventListener('click', () => moNoi({ bao }));
canhBan('ban.json');
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
const trongApp = /Zalo/i.test(ua) ? 'Zalo' : /FBAN|FBAV|FB_IAB|Messenger/i.test(ua) ? 'Facebook' : /Instagram/i.test(ua) ? 'Instagram' : /TikTok|musical_ly|BytedanceWebview/i.test(ua) ? 'TikTok' : null;

// ---------- Khởi động ----------
globalThis.csSanSang = true;   // cs-canh.js xem cờ này để biết trang đã tải đủ
(async () => {
  dungMoPhong($('san-khau'), { may }); veNutLuot(); veDem();
  const h = new URLSearchParams(location.hash.slice(1)), q = new URLSearchParams(location.search), vuaVao = h.has('dn') || h.has('dn-loi');
  if (h.has('ma') || h.has('luu') || vuaVao || q.has('anh')) history.replaceState(null, '', location.pathname);   // mã và vé đăng nhập không nằm lại trên thanh địa chỉ
  if (h.has('ma') && !h.has('luu')) { const m = chuanHoaMa(h.get('ma')); if (m !== layMa()) { await moHopLuot(); await doiMa(h.get('ma'), null, { tuLink: true }); } }
  else if (!vuaVao) lamMoiLuot().then(e => { if (e?.loi !== 'sai_ma') return; const l = dienLoi(e); bao(l.dangNhap ? l.chu : 'Mã đang lưu trên máy này không còn dùng được. Nhập lại mã của bạn.', { loi: true, nut: l.dangNhap ? nutLoi(l) : [nut('Nhập mã', 'cs-nut nho', () => moHopLuot())] }); });
  dungMucLuot({ bao, khiCo: theoCauHinh });   // không chờ: mạng chậm thì ảnh vừa chia sẻ hoặc câu gửi từ tiện ích vẫn hiện ngay
  if (trongApp) bao(`Bạn đang mở trang bên trong ứng dụng ${trongApp}. Mã và sổ lỗi sai có thể mất khi đóng. Hãy mở menu của ứng dụng và chọn mở bằng Safari hoặc Chrome.`);
  if (vuaVao) {   // vừa quay về từ trang đăng nhập của Google: báo kết quả rồi làm tiếp việc khách đang dở
    let r; try { r = await veTuGoogle(h); } catch (e) { return bao(e.message, { loi: true, nut: nutLoi({ dangNhap: true }, { viec: e.viec }) }); }
    const v = r.viec, chao = them => { const l = loiChao({ ...r, luot: layLuot() ?? r.luot }); bao(l.chu, { nut: [...them, ...l.nut] }); }; xemDonCu();
    if (v?.loai === 'nap') { chao([]); return napTiep(v.goi); }
    if (v?.loai === 'noi') return chao([nut('Mở nút nổi', 'cs-nut nho', () => moNoi({ bao }))]);
    if (v?.loai === 'hoi') await gui({ ...v.de, ...(v.de.anh && { xem: new Blob([Uint8Array.from(atob(v.de.anh), c => c.charCodeAt(0))], { type: 'image/jpeg' }) }) });
    if (oBao.hidden) chao([]);
    return;
  }
  xemDonCu();

  if (q.get('anh') === 'chia-se') {   // ảnh gửi từ bảng Chia sẻ của Android
    try { const c = await caches.open('cs-chia-se'), r = await c.match('anh'); if (r) { await c.delete('anh'); return nhanAnh(await r.blob()); } } catch { /* báo bên dưới */ }
    return bao('Không nhận được ảnh vừa chia sẻ. Chạm Chọn ảnh có sẵn rồi lấy ảnh đó.', { loi: true });
  }
  const chonSom = $('tep-chup').files[0] || $('tep-anh').files[0]; if (chonSom) return nhanAnh(chonSom);   // khách chọn ảnh khi trang còn đang tải
  if (h.has('luu')) {   // bấm "Lưu vào sổ lỗi sai" từ tiện ích. Link mang mã của tiện ích, trang chỉ dùng để lấy câu đó về chứ không tự đổi mã
    const id = h.get('luu'), cua = chuanHoaMa(h.get('ma') ?? ''), ta = layMa(), gg = h.get('gg') === '1'; let r, cuaTa = false;
    if (!cua && !ta) return bao('Nhập mã bạn đang dùng trong tiện ích để lưu câu này vào sổ, rồi bấm lưu lại.', { nut: [nut('Nhập mã', 'cs-nut nho', () => moHopLuot())] });
    try {
      // Hai nơi cùng một tài khoản Google thì khoá khác nhau, nên thử bằng khoá của trang này trước
      if (ta) try { r = await layLoiGiai(id, ta); cuaTa = true; } catch (e) { if (!cua || cua === ta || !['khong_co', 'sai_ma'].includes(e.loi)) throw e; }
      r ||= await layLoiGiai(id, cua); if (!r.ket_qua) throw new Error('Câu này chưa giải xong.');
      await hienLoiGiai({ id, kq: r.ket_qua, anh: null }, false); const coRoi = $('luu-so').disabled;
      if (ta && !cuaTa) { if (!coRoi) bao(`Câu này được hỏi bằng ${gg ? 'tài khoản khác với tài khoản' : 'mã khác với mã'} trên trang này. Bấm lưu nếu bạn muốn giữ nó trong sổ.`, { nut: [nut('Lưu vào sổ lỗi sai', 'cs-nut nho', luuCau)] }); return; }
      if ((coRoi || await luuCau()) && !ta) {
        if (gg) bao('Đã lưu vào sổ. Trang này chưa đăng nhập. Đăng nhập cùng tài khoản với tiện ích thì hai nơi chung số lượt.', { nut: nutLoi({ dangNhap: true }) });
        else bao('Đã lưu vào sổ. Trang này chưa có mã. Dùng chung mã với tiện ích thì hai nơi chung số lượt.', { nut: [nut('Dùng chung mã', 'cs-nut nho', async () => { oBao.hidden = true; await moHopLuot(); await doiMa(cua, null, { tuLink: true }); })] });
      }
    } catch (e) { bao(e.loi === 'khong_co' ? 'Trang này đang dùng mã khác với mã trong tiện ích nên không mở được câu đó. Nhập đúng mã trong tiện ích rồi bấm lưu lại.' : e.message, { loi: true, nut: e.loi === 'khong_co' ? [nut('Nhập mã', 'cs-nut nho', () => moHopLuot())] : [] }); }
    return;
  }
  const c = cauVuaHoi(); if (!c || !layMa()) return;
  const con = () => !dangGui && !$('buoc-chon').hidden;
  const mo = async layRa => { try { const r = await layRa(); if (r) hienLoiGiai({ ...r, anh: null }, false); } catch (e) { if (con()) bao(dienLoi(e).chu, { loi: !e.da_hoan }); } };
  if (c.xem) { const b = nut('Xem lại câu vừa hỏi', 'cs-nut phu nho', () => mo(() => xemLai(c))); b.id = 'xem-lai'; $('go-chu').after(el('p', 'cs-xem-lai', b)); return; }
  bao('Câu bạn hỏi lúc nãy vẫn đang được giải. Xong là trang tự hiện lời giải.');
  mo(() => choXong(c, con));
})();
