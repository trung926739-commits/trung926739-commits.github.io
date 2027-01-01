// Hộp "Ba điều cần biết trước" và nút đóng của mọi hộp thoại. Dùng chung cho trang web và tiện ích trình duyệt.
import { daDongY, dongY } from './cs-kho.js';

const hop = document.getElementById('hop-dong-y');
document.getElementById('dong-y').addEventListener('click', () => hop.close('ok'));
for (const b of document.querySelectorAll('[data-dong]')) b.addEventListener('click', () => b.closest('dialog').close(''));

// Hỏi một lần duy nhất, trước câu đầu tiên. Trả về false nếu khách chọn để sau.
export function hoiDongY() {
  if (daDongY()) return Promise.resolve(true);
  hop.returnValue = ''; hop.showModal();
  return new Promise(r => hop.addEventListener('close', () => { if (hop.returnValue === 'ok') dongY(); r(hop.returnValue === 'ok'); }, { once: true }));
}
