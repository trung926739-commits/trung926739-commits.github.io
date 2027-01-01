// Vẽ lời giải. Dùng chung cho trang web, sổ lỗi sai, phần mô phỏng và tiện ích trình duyệt.
// Mọi chữ từ AI đều đi qua textContent, nên dù AI trả về mã HTML thì cũng chỉ hiện thành chữ.
export function el(ten, lop, ...con) {
  const e = document.createElement(ten); if (lop) e.className = lop;
  for (const c of con) if (c != null) e.append(c);
  return e;
}
export function nut(chu, lop, viec) { const b = el('button', lop, chu); b.type = 'button'; b.addEventListener('click', viec); return b; }

const SVG = 'http://www.w3.org/2000/svg';
// Nét bút đỏ khoanh đáp án
export function netKhoanh() {
  const s = document.createElementNS(SVG, 'svg'); s.setAttribute('viewBox', '0 0 52 48'); s.setAttribute('class', 'cs-khoanh'); s.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS(SVG, 'path'); p.setAttribute('pathLength', '1');
  p.setAttribute('d', 'M31 5C17 1 4 10 4 24c0 13 10 21 23 20 13-1 22-10 21-22C47 9 35 3 20 7'); s.append(p); return s;
}

const boNhan = n => String(n).trim().replace(/[).:]+$/, '');
const cungNhan = (a, b) => boNhan(a).toLowerCase() === boNhan(b).toLowerCase();
const laDung = (kq, nhan) => kq.nhan_dung.some(n => cungNhan(n, nhan));
export const coLuaChon = kq => kq.lua_chon.length > 1 && (kq.dang === 'dung_sai' || kq.nhan_dung.length > 0);

export function dongDapAn(kq) {
  if (kq.dang === 'dung_sai' && kq.lua_chon.length) return 'Đáp án: ' + kq.lua_chon.map(c => `${boNhan(c.nhan)}) ${laDung(kq, c.nhan) ? 'Đúng' : 'Sai'}`).join(', ');
  if (kq.lua_chon.length && !kq.nhan_dung.length) return 'Không có lựa chọn nào đúng' + (kq.dap_an ? `: ${kq.dap_an}` : '');
  const nhan = kq.nhan_dung.map(boNhan).join(', ');
  return nhan ? `Đáp án ${nhan}${kq.dap_an ? ': ' + kq.dap_an : ''}` : `Đáp án: ${kq.dap_an}`;
}

function danhSachChon(kq, chon) {
  const ds = el('ul', 'cs-chon');
  for (const c of kq.lua_chon) {
    const dung = laDung(kq, c.nhan), li = el('li', dung ? 'dung' : ''), n = el('span', 'nhan', boNhan(c.nhan));
    if (dung && kq.dang !== 'dung_sai') n.append(netKhoanh());
    li.append(n, el('span', 'nd', c.noi_dung));
    if (kq.dang === 'dung_sai') li.append(el('b', 'ds ' + (dung ? 'd' : 's'), dung ? 'Đúng' : 'Sai'));
    else if (dung) li.append(el('span', 'cs-an', ' (đáp án đúng)'));
    if (chon && cungNhan(chon, c.nhan) && !dung) li.append(el('span', 'ban', 'bạn chọn'));
    ds.append(li);
  }
  return ds;
}

function phanGiai(kq) {
  const o = [];
  if (kq.cach_lam.length) { const ol = el('ol', 'cs-buoc'); for (const b of kq.cach_lam) ol.append(el('li', '', b)); o.push(el('h4', '', 'Cách làm'), ol); }
  if (kq.vi_sao_sai.length) {
    const dl = el('dl', 'cs-sai'); for (const s of kq.vi_sao_sai) dl.append(el('div', '', el('dt', '', boNhan(s.nhan)), el('dd', '', s.ly_do)));
    o.push(el('h4', '', kq.dang === 'dung_sai' ? 'Vì sao ý này sai' : 'Vì sao câu khác sai'), dl);
  }
  if (kq.kiem_tra) o.push(el('h4', '', 'Tự kiểm tra lại'), el('p', 'cs-cau', kq.kiem_tra));
  if (kq.can_nho) o.push(el('p', 'cs-nho', el('b', '', 'Cần nhớ: '), el('mark', '', kq.can_nho)));
  if (kq.chac_chan === 'thap') o.push(el('p', 'cs-canh-bao', 'AI không chắc về câu này. Hãy đối chiếu với sách hoặc hỏi thầy cô trước khi tin.'));
  else if (kq.chac_chan === 'vua') o.push(el('p', 'cs-canh-bao nhe', 'AI khá chắc nhưng chưa chắc hẳn. Bạn nên kiểm tra lại.'));
  if (kq.luu_y) o.push(el('p', 'cs-luu-y', kq.luu_y));
  o.push(el('p', 'cs-ai', 'AI trả lời, có thể sai.'));
  return o;
}

// Các câu khác cùng thấy trên màn hình lúc quét. Bấm câu nào thì giải tiếp câu đó.
function cauKhac(kq, khiChon) {
  const ds = el('ul', 'cs-cau-khac'); for (const c of kq.cau_khac) ds.append(el('li', '', nut(c, '', () => khiChon(c))));
  return [el('h4', '', 'Câu khác trên màn hình'), ds];
}

// tuChon: hiện đề trước, khách chọn xong mới thấy đáp án. khiCham(dung) báo kết quả tự làm, trả về một phần tử thì nó được đặt ngay dưới dòng chấm.
// khiChon(cau): khách muốn giải một câu khác trên cùng màn hình, chỉ có khi ảnh là cả màn hình.
export function veLoiGiai(kq, { tuChon = false, khiCham, khiChon, anh, cauHoi = true } = {}) {
  const bai = el('article', 'cs-giai');
  const dauBai = () => {
    const d = el('div', 'cs-de', el('p', 'cs-mon', kq.mon));
    if (anh) { const i = el('img'); i.src = anh; i.alt = 'Ảnh câu hỏi'; d.append(i); }
    if (cauHoi && kq.cau_hoi) d.append(el('p', 'cs-cau', kq.cau_hoi));
    return d;
  };
  const hien = (loiCham, chon) => {
    const d = dauBai(); if (kq.lua_chon.length) d.append(danhSachChon(kq, chon));
    bai.replaceChildren(d, ...(loiCham ? [loiCham] : []), el('h3', 'cs-dap', dongDapAn(kq)), ...phanGiai(kq), ...(khiChon && kq.cau_khac?.length ? cauKhac(kq, khiChon) : []));
    bai.classList.add('hien');
  };
  if (!tuChon) { hien(); return bai; }

  const cham = (dung, chu, chon) => { hien(el('p', 'cs-cham ' + (dung ? 'd' : 's'), chu), chon); const h = bai.querySelector('.cs-cham'); h.tabIndex = -1; h.focus({ preventScroll: true }); const them = khiCham?.(dung); if (them) h.after(them); h.scrollIntoView({ block: 'center' }); };
  const goiY = kq.goi_y ? el('details', 'cs-goi-y', el('summary', '', 'Xem gợi ý'), el('p', '', kq.goi_y)) : null;
  const d = dauBai();
  if (!coLuaChon(kq)) {
    // Không có lựa chọn để máy chấm: khách tự làm ra giấy rồi tự chấm
    d.append(el('p', 'cs-tu', 'Làm ra giấy trước, rồi mở lời giải để so.'));
    bai.append(d, ...(goiY ? [goiY] : []), nut('Mở lời giải', 'cs-nut', () => {
      hien(); const h = el('div', 'cs-tu-cham', el('p', '', 'Bạn làm đúng không?'));
      const xong = x => { h.replaceChildren(el('p', '', x ? 'Đã ghi: bạn làm đúng.' : 'Đã ghi: bạn làm sai.')); const them = khiCham?.(x); if (them) h.append(them); };
      h.append(nut('Mình làm đúng', 'cs-nut phu', () => xong(true)), nut('Mình làm sai', 'cs-nut phu', () => xong(false))); if (khiCham) bai.append(h);
    }));
    return bai;
  }
  if (kq.dang === 'dung_sai' || kq.dang === 'nhieu_dap_an') {
    const ds = kq.dang === 'dung_sai', chon = new Map(), ul = el('ul', 'cs-chon chon-nhieu');
    const nop = nut('Chấm bài', 'cs-nut', () => {
      const dung = kq.lua_chon.filter(c => (chon.get(c.nhan) ?? false) === laDung(kq, c.nhan)).length, het = dung === kq.lua_chon.length;
      cham(het, ds ? (het ? 'Bạn làm đúng cả ' + dung + ' ý.' : `Bạn làm đúng ${dung}/${kq.lua_chon.length} ý.`) : (het ? 'Bạn chọn đúng hết.' : 'Bạn chọn chưa đúng hết.'));
    });
    const capNhat = () => { nop.disabled = ds ? chon.size < kq.lua_chon.length : ![...chon.values()].some(Boolean); }; capNhat();
    for (const c of kq.lua_chon) {
      const li = el('li', '', el('span', 'nhan', boNhan(c.nhan)), el('span', 'nd', c.noi_dung)), nhom = el('span', 'cs-ds');
      const lam = (chu, gt) => { const b = nut(chu, '', () => { if (ds) chon.set(c.nhan, gt); else chon.set(c.nhan, !chon.get(c.nhan)); for (const x of nhom.children) x.setAttribute('aria-pressed', ds ? String(x === b) : String(!!chon.get(c.nhan))); capNhat(); }); b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', `${chu}, ý ${boNhan(c.nhan)}`); return b; };
      nhom.append(...(ds ? [lam('Đúng', true), lam('Sai', false)] : [lam('Chọn', true)])); li.append(nhom); ul.append(li);
    }
    d.append(ul); bai.append(d, ...(goiY ? [goiY] : []), nop); return bai;
  }
  const ul = el('ul', 'cs-chon bam');
  for (const c of kq.lua_chon) ul.append(el('li', '', nut('', '', () => { const dung = laDung(kq, c.nhan); cham(dung, dung ? `Bạn chọn ${boNhan(c.nhan)}: đúng rồi.` : `Bạn chọn ${boNhan(c.nhan)}: chưa đúng.`, c.nhan); })));
  [...ul.querySelectorAll('button')].forEach((b, i) => b.append(el('span', 'nhan', boNhan(kq.lua_chon[i].nhan)), el('span', 'nd', kq.lua_chon[i].noi_dung)));
  d.append(ul); bai.append(d, ...(goiY ? [goiY] : [])); return bai;
}
