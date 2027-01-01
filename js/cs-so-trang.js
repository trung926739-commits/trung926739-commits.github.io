// Hộp "Sổ lỗi sai": xem lại theo môn, làm lại từng câu, chuyển sổ sang máy khác.
import { el, nut, veLoiGiai } from './cs-the.js';
import * as soSai from './cs-so.js';
import { hienBao, so } from './cs-kho.js';
import { APP } from './cs-may-chu.js';

const $ = id => document.getElementById(id), hop = $('hop-so'), o = $('so-trong'), bao = $('so-bao');
const baoHop = (chu, o) => { hienBao(bao, chu, o); hop.scrollTop = 0; };
let urls = []; const urlAnh = b => { if (!b) return null; const u = URL.createObjectURL(b); urls.push(u); return u; };
const don = () => { urls.forEach(u => URL.revokeObjectURL(u)); urls = []; };
export async function veDem() { const n = await soSai.dem().catch(() => 0); $('so-dem').textContent = so(n); $('so-dem').hidden = !n; }

async function veDanhSach() {
  don(); let ds; try { ds = await soSai.tatCa(); } catch { return baoHop('Trình duyệt này không cho lưu dữ liệu nên không dùng được sổ. Thử mở trang ngoài chế độ ẩn danh.', { loi: true }); }
  const nhapTep = el('input'); nhapTep.type = 'file'; nhapTep.accept = 'application/json,.json';
  nhapTep.addEventListener('change', async () => { const f = nhapTep.files[0]; if (!f) return; try { const n = await soSai.nhap(f); await veDanhSach(); veDem(); baoHop(n ? `Đã thêm ${so(n)} câu vào sổ.` : 'Mọi câu trong tệp này đã có sẵn trong sổ.'); } catch (e) { baoHop(e.message, { loi: true }); } });
  const duoi = el('div', 'cs-so-duoi', el('p', 'cs-phu', APP ? 'Sổ chỉ nằm trong ứng dụng này, gỡ ứng dụng là mất sổ.' : 'Sổ chỉ nằm trên máy này. Xuất sổ ra tệp để cất giữ hoặc mang sang máy khác.'), el('div', 'cs-hang'));
  if (ds.length && !APP) duoi.lastChild.append(nut('Xuất sổ', 'cs-nut phu nho', async () => { const a = el('a'); a.href = URL.createObjectURL(await soSai.xuat()); a.download = `so-loi-sai-${new Date().toLocaleDateString('sv')}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }));
  if (!APP) duoi.lastChild.append(el('label', 'cs-nut phu nho', 'Nhập sổ', nhapTep));
  if (!ds.length) return o.replaceChildren(el('p', '', 'Sổ đang trống. Dưới mỗi lời giải có nút Lưu vào sổ lỗi sai. Lưu những câu bạn làm sai để làm lại sau.'), duoi);

  const lam = ds.filter(c => !soSai.daNho(c)), nho = ds.length - lam.length, theoMon = Map.groupBy ? Map.groupBy(ds, c => c.kq.mon) : ds.reduce((m, c) => m.set(c.kq.mon, [...(m.get(c.kq.mon) || []), c]), new Map());
  const dau = el('div', '', el('p', 'cs-tien-do', `${so(ds.length)} câu trong sổ${nho ? `, đã nhớ ${so(nho)} câu` : ''}.`));
  dau.append(lam.length ? nut(`Làm lại ${so(lam.length)} câu`, 'cs-nut', () => lamLai(lam)) : nut(`Ôn lại cả ${so(ds.length)} câu`, 'cs-nut', () => lamLai(ds)));
  const mon = [...theoMon].sort((a, b) => b[1].length - a[1].length).flatMap(([ten, cau]) => {
    const k = el('div', 'cs-so-ds');
    for (const c of cau) {
      const d = el('details', '', el('summary', '', (c.kq.cau_hoi || 'Câu hỏi bằng hình').slice(0, 130), el('br'), el('span', '', `${new Date(c.luc).toLocaleDateString('vi-VN')}${soSai.daNho(c) ? ', đã nhớ' : c.lam ? `, làm lại ${so(c.lam)} lần, đúng ${so(c.dung)}` : ', chưa làm lại'}`)));
      d.addEventListener('toggle', () => { if (!d.open || d.children.length > 1) return; const x = nut('Xoá khỏi sổ', 'cs-nut phu nho', () => { if (x.dataset.chac) { soSai.xoa(c.id).then(() => { veDanhSach(); veDem(); }); return; } x.dataset.chac = 1; x.textContent = 'Bấm lần nữa để xoá'; setTimeout(() => { delete x.dataset.chac; x.textContent = 'Xoá khỏi sổ'; }, 3500); }); d.append(el('div', '', veLoiGiai(c.kq, { anh: urlAnh(c.anh) }), x)); });
      k.append(d);
    }
    return [el('h3', 'cs-so-mon', `${ten} (${so(cau.length)})`), k];
  });
  o.replaceChildren(dau, ...mon, duoi);
}

function lamLai(ds) {
  bao.hidden = true; const cau = [...ds].sort((a, b) => a.lien - b.lien || a.luc - b.luc); let i = 0, dung = 0;
  const ve = () => {
    don(); hop.scrollTop = 0;
    if (i >= cau.length) return o.replaceChildren(el('p', 'cs-dap', `Xong. Bạn làm đúng ${so(dung)}/${so(cau.length)} câu.`), el('p', '', dung < cau.length ? 'Câu làm sai vẫn nằm trong sổ để lần sau làm lại.' : 'Câu nào đúng hai lần liền được đánh dấu đã nhớ.'), el('div', 'cs-hang', nut('Về sổ', 'cs-nut', veDanhSach)));
    const c = cau[i], tiep = nut(i + 1 < cau.length ? 'Câu tiếp theo' : 'Xem kết quả', 'cs-nut', () => { i++; ve(); }); tiep.hidden = true;
    const the = veLoiGiai(c.kq, { tuChon: true, anh: urlAnh(c.anh), khiCham: d => { if (d) dung++; soSai.ghiKetQua(c.id, d); tiep.hidden = false; } });
    o.replaceChildren(el('p', 'cs-tien-do', `Câu ${i + 1}/${cau.length}`), the, el('div', 'cs-hang', tiep, nut('Dừng lại', 'cs-nut phu', veDanhSach)));
  }; ve();
}
export function moSo() { bao.hidden = true; if (!hop.open) hop.showModal(); veDanhSach(); }
hop.addEventListener('close', don);
