// Phần xem thử: chạy bằng đúng khung lời giải thật, nhưng nội dung soạn sẵn, không gọi máy chủ và không tốn lượt.
import { el, nut, veLoiGiai } from './cs-the.js';

const HOA = {
  dang: 'mot_dap_an', mon: 'Hoá học', chac_chan: 'cao', luu_y: '', goi_y: '',
  cau_hoi: 'Cho 5,6 g sắt tác dụng hết với dung dịch HCl dư. Thể tích khí H₂ thu được ở điều kiện chuẩn (25 °C, 1 bar) là',
  lua_chon: [{ nhan: 'A', noi_dung: '1,12 L' }, { nhan: 'B', noi_dung: '2,24 L' }, { nhan: 'C', noi_dung: '2,479 L' }, { nhan: 'D', noi_dung: '4,958 L' }],
  cach_lam: ['Số mol sắt: 5,6 : 56 = 0,1 mol.', 'Phương trình: Fe + 2HCl → FeCl₂ + H₂. Một mol sắt cho một mol H₂, nên có 0,1 mol H₂.', 'Thể tích: 0,1 × 24,79 = 2,479 L.'],
  nhan_dung: ['C'], dap_an: '2,479 L',
  vi_sao_sai: [{ nhan: 'A', ly_do: 'Lấy nửa số mol H₂, lại nhân với 22,4.' }, { nhan: 'B', ly_do: 'Nhân với 22,4 L/mol. Số này dùng cho 0 °C, không phải 25 °C.' }, { nhan: 'D', ly_do: 'Lấy 0,2 mol HCl làm số mol H₂.' }],
  can_nho: 'Ở 25 °C và 1 bar, một mol khí chiếm 24,79 L.'
};
const LI = {
  dang: 'mot_dap_an', mon: 'Vật lí', chac_chan: 'cao', luu_y: '', goi_y: '',
  cau_hoi: 'Một vật rơi tự do từ độ cao 20 m, lấy g = 10 m/s². Thời gian rơi là',
  lua_chon: [{ nhan: 'A', noi_dung: '1 s' }, { nhan: 'B', noi_dung: '2 s' }, { nhan: 'C', noi_dung: '4 s' }, { nhan: 'D', noi_dung: '20 s' }],
  cach_lam: ['Vật rơi tự do nên h = g·t²/2, suy ra t = √(2h/g).', 'Thay số: t = √(2 × 20 : 10) = √4 = 2 s.'],
  nhan_dung: ['B'], dap_an: '2 s',
  vi_sao_sai: [{ nhan: 'A', ly_do: 'Sau 1 s vật mới rơi được 5 m.' }, { nhan: 'C', ly_do: '4 là t², chưa lấy căn bậc hai.' }, { nhan: 'D', ly_do: '20 là độ cao, không phải thời gian.' }],
  can_nho: 'Rơi tự do không vận tốc đầu: h = g·t²/2.'
};
const BUOC = {
  pc: [['Bấm Quét trên nút nổi', 'Nút nổi luôn nằm trên các cửa sổ khác. Bài đang mở ở trang web, PDF hay phần mềm nào cũng bấm được.'], ['Claristep đọc màn hình', 'Màn hình được chụp đúng lúc bạn bấm. AI tìm câu hỏi nằm gần giữa nhất, đọc cả công thức, bảng và hình vẽ.'], ['Đọc lời giải ngay tại chỗ', 'Đáp án khoanh đỏ, kèm cách làm và chỗ sai của từng câu còn lại. Đọc xong thì thu nhỏ rồi quét câu tiếp.']],
  dt: [['Chụp bài hoặc chọn ảnh', 'Chụp thẳng trang sách, hoặc lấy ảnh chụp màn hình có sẵn. Kéo khung cho gọn quanh một câu.'], ['AI đọc đề và giải', 'Bạn thấy số giây đang chờ. Lỡ thoát ra ngoài thì mở lại, lời giải vẫn còn.'], ['Đọc lời giải, lưu câu sai', 'Muốn tự làm trước thì bật ô tự làm: trang chỉ mở đáp án sau khi bạn chọn.']]
};

const bai = (chu, ds, lop = '') => el('div', 'mp-bai ' + lop, el('p', '', chu), el('p', '', ds));
const dangGiai = () => el('div', '', el('p', '', el('b', '', 'Đang đọc đề và giải')), el('div', 'cs-viet', el('i'), el('i'), el('i'), el('i')));
function dungPc() {
  const logo = el('img'); logo.src = '../img/claristep/icon-48.png'; logo.alt = '';
  const muc = bai('Câu 5. ' + HOA.cau_hoi + ':', HOA.lua_chon.map(c => `${c.nhan}.\u00a0${c.noi_dung.replaceAll(' ', '\u00a0')}`).join('   '));
  const nho = el('div', 'mp-noi-nho', logo, el('span', 'mp-noi-quet', 'Quét'), el('span', 'mp-noi-cd', el('b', '', 'Nhanh'), '1 lượt')), trong = el('div', 'mp-noi-trong'), noi = el('div', 'mp-noi', nho, trong), quet = el('span', 'mp-quet');
  const o = el('div', 'mp-cua', el('div', 'mp-thanh', el('span', '', 'Ôn chương: Kim loại tác dụng với axit')),
    el('div', 'mp-than', el('div', 'mp-trang', el('h4', '', 'Bài tập về nhà'), bai('Câu 4. Kim loại nào sau đây không tác dụng với dung dịch HCl loãng?', 'A. Zn   B. Mg   C. Cu   D. Al', 'mp-mo'), muc, bai('Câu 6. Hoà tan hết 2,4 g magie trong dung dịch H₂SO₄ loãng. Khối lượng muối thu được là:', 'A. 6 g   B. 12 g   C. 14,4 g   D. 24 g', 'mp-mo')), quet, noi));
  return { o, buoc(i) { nho.classList.toggle('bam', i === 0); noi.classList.toggle('to', i > 0); quet.classList.toggle('co', i === 1); trong.replaceChildren(...(i === 1 ? [dangGiai()] : i === 2 ? [veLoiGiai(HOA, { cauHoi: false })] : [])); noi.scrollTop = 0; } };
}
function dungDt() {
  const than = el('div', 'mp-dt-than'), o = el('div', 'mp-dt', el('div', 'mp-dt-dau', 'Claristep', el('span', '', '')), than), luot = o.querySelector('span');
  return { o, buoc(i) {
    luot.textContent = i < 1 ? 'Còn 10 lượt' : 'Còn 9 lượt';
    if (i <= 0) { const g = bai('Câu 3. ' + LI.cau_hoi + ':', LI.lua_chon.map(c => `${c.nhan}.\u00a0${c.noi_dung.replaceAll(' ', '\u00a0')}`).join('   '), 'co-khung'); g.append(el('span', 'mp-khoanh')); than.replaceChildren(el('p', '', el('b', '', 'Kéo khung lấy đúng một câu')), el('div', 'mp-giay', g), el('div', 'mp-nut', 'Xem lời giải')); requestAnimationFrame(() => requestAnimationFrame(() => g.classList.toggle('co-khoanh', i === 0))); }
    else than.replaceChildren(i === 1 ? dangGiai() : veLoiGiai(LI, { cauHoi: false })); than.scrollTop = 0;
  } };
}

export function dungMoPhong(cho, { may: mayKhach = 'may-tinh' } = {}) {
  const san = el('div', 'cs-mp-san'), khung = el('div'), tenBuoc = el('p', 'cs-mp-ten-buoc'), dsBuoc = el('ol', 'cs-mp-buoc'), hen = []; let canh;
  san.append(tenBuoc, khung, el('p', 'cs-mp-ghi', 'Minh hoạ · dữ liệu giả lập. Thời gian chờ thật tuỳ câu hỏi và mạng.'));
  const dung = () => { hen.splice(0).forEach(clearTimeout); };
  let ds = []; const toi = n => { canh.buoc(n); tenBuoc.textContent = `Bước ${n + 1}: ${ds[n][0]}`; [...dsBuoc.children].forEach((li, k) => { const b = li.firstChild; if (k === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); }); };
  const chay = nut('Chạy thử một câu', 'cs-nut', () => { dung(); canh.buoc(-1); hen.push(setTimeout(() => toi(0), 250), setTimeout(() => toi(1), 2200), setTimeout(() => toi(2), 4600)); });
  const chon = m => {
    dung(); canh = m === 'pc' ? dungPc() : dungDt(); const b3 = ds = BUOC[m]; khung.replaceChildren(canh.o);
    dsBuoc.replaceChildren(...b3.map(([ten, ta], k) => el('li', '', nut('', '', () => { dung(); toi(k); })))); [...dsBuoc.querySelectorAll('button')].forEach((b, k) => b.append(el('b', '', b3[k][0]), el('span', '', b3[k][1])));
    for (const b of nhom.children) b.setAttribute('aria-pressed', String(b.dataset.m === m)); toi(0);
  };
  const nhom = el('div', 'cs-mp-may'); nhom.setAttribute('role', 'group'); nhom.setAttribute('aria-label', 'Chọn máy để xem');
  for (const [m, ten] of [['pc', 'Trên máy tính'], ['dt', 'Trên điện thoại']]) { const b = nut(ten, '', () => chon(m)); b.dataset.m = m; nhom.append(b); }
  cho.replaceChildren(el('div', 'cs-mp', el('div', 'cs-mp-dk', nhom, chay), dsBuoc, san)); chon(mayKhach === 'may-tinh' && !matchMedia('(max-width: 600px)').matches ? 'pc' : 'dt');
}
