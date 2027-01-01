// Mở ảnh, cắt đúng phần đã chọn và nén lại trước khi gửi. Ảnh gốc không rời khỏi máy.
const CANH_MO = 3000;      // ảnh chụp từ điện thoại rất lớn, thu lại để không tràn bộ nhớ
const CANH_GUI = 1568;     // cạnh dài nhất gửi cho AI
const TOI_DA = 980_000;    // độ dài base64, máy chủ nhận tối đa 1.000.000

const veRa = (nguon, sx, sy, sw, sh, rong, cao) => {
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(rong)); c.height = Math.max(1, Math.round(cao));
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  g.imageSmoothingQuality = 'high'; g.drawImage(nguon, sx, sy, sw, sh, 0, 0, c.width, c.height);
  return c;
};

export async function docAnh(tep) {
  const heic = /hei[cf]/i.test((tep?.type || '') + (tep?.name || ''));
  if (!tep || !(tep.type?.startsWith('image/') || heic)) throw new Error('Tệp này không phải ảnh. Chọn ảnh JPG, PNG hoặc ảnh chụp màn hình.');
  const url = URL.createObjectURL(tep);
  try {
    const a = new Image(); a.src = url; await a.decode();   // <img> tự xoay theo hướng cầm máy lúc chụp
    const r = a.naturalWidth, c = a.naturalHeight; if (!r || !c) throw 0;
    const tl = Math.min(1, CANH_MO / Math.max(r, c));
    return veRa(a, 0, 0, r, c, r * tl, c * tl);
  } catch {
    throw new Error(heic ? 'Trình duyệt này không mở được ảnh HEIC của iPhone. Mở ảnh đó, chụp màn hình rồi dùng ảnh chụp.' : 'Không mở được ảnh này. Thử ảnh khác hoặc chụp lại.');
  } finally { URL.revokeObjectURL(url); }
}

export function xoayAnh(nguon) {
  const c = document.createElement('canvas'); c.width = nguon.height; c.height = nguon.width;
  const g = c.getContext('2d'); g.translate(c.width, 0); g.rotate(Math.PI / 2); g.drawImage(nguon, 0, 0);
  return c;
}

const raBlob = (c, cl) => new Promise((r, x) => c.toBlob(b => b ? r(b) : x(new Error('Không nén được ảnh này. Thử ảnh khác.')), 'image/jpeg', cl));
const raB64 = b => new Promise((r, x) => { const d = new FileReader(); d.onload = () => r(d.result.slice(d.result.indexOf(',') + 1)); d.onerror = () => x(d.error); d.readAsDataURL(b); });

// vung: { x, y, w, h } tính theo điểm ảnh của ảnh nguồn
export async function catAnh(nguon, vung, { canh = CANH_GUI, chatLuong = 0.86, toiDa = TOI_DA } = {}) {
  const dai = Math.max(vung.w, vung.h);
  let tl = dai > canh ? canh / dai : Math.min(2, Math.max(1, 800 / dai));   // chữ quá nhỏ thì phóng to cho AI dễ đọc
  for (let lan = 0; ; lan++) {
    const c = veRa(nguon, vung.x, vung.y, vung.w, vung.h, vung.w * tl, vung.h * tl);
    const blob = await raBlob(c, Math.max(0.5, chatLuong - lan * 0.12));
    if (blob.size * 4 / 3 <= toiDa || lan > 6) return { blob, b64: await raB64(blob), rong: c.width, cao: c.height };
    if (lan >= 2) tl *= 0.8;
  }
}
export const sangB64 = raB64;
