// Hai cách giải: Nhanh và Chuyên sâu. Dùng chung cho trang web, nút nổi và tiện ích trình duyệt.
// Số lượt thật do máy chủ trừ, xem CHE_DO trong claristep-may-chu/src/cau-hinh.js. Đổi ở đó thì đổi cả ở đây, có bài kiểm thử so hai bên.
import { el } from './cs-the.js';
import { cheDo, kho } from './cs-kho.js';

export const CHE_DO = {
  nhanh: { ten: 'Nhanh', luot: 1, ta: 'Cho câu cơ bản: đáp án và 1 đến 3 bước ngắn.' },
  sau: { ten: 'Chuyên sâu', luot: 2, ta: 'Cho câu khó: AI nghĩ kỹ hơn, giải 3 đến 7 bước, kèm cách tự kiểm tra lại.' }
};
let dem = 0;
export function dungCheDo(cho, { gon = false } = {}) {
  const ten = 'che-do-' + ++dem, ta = el('p', 'cs-cd-ta'), nhom = el('div', 'cs-cd-nhom');
  for (const [id, c] of Object.entries(CHE_DO)) {
    const r = el('input'); r.type = 'radio'; r.name = ten; r.value = id;
    r.addEventListener('change', () => { if (r.checked) cheDo(id); }); nhom.append(el('label', '', r, el('b', '', c.ten), el('span', '', `${c.luot} lượt`)));
  }
  const ve = () => { const x = cheDo(); for (const r of nhom.querySelectorAll('input')) r.checked = r.value === x; ta.textContent = CHE_DO[x].ta; };
  kho.addEventListener('che-do', ve); ve();
  cho.replaceChildren(el('fieldset', 'cs-cd', el('legend', 'cs-an', 'Cách giải'), nhom, gon ? null : ta));
}
