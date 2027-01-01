// Khung chọn câu hỏi trên ảnh: kéo để dời, kéo góc hoặc cạnh để đổi cỡ, kéo ngoài khung để vẽ khung mới.
// Khi khung còn bao gần hết ảnh thì kéo ở giữa cũng vẽ khung mới, vì dời một khung to như vậy không để làm gì.
const GOC = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
const kep = (x, a, b) => Math.min(b, Math.max(a, x));

export class KhungChon {
  constructor(cho) {
    this.o = document.createElement('div'); this.o.className = 'cs-khung';
    this.tranh = document.createElement('canvas');
    this.v = document.createElement('div'); this.v.className = 'cs-vung'; this.v.tabIndex = 0; this.v.setAttribute('role', 'group');
    this.v.setAttribute('aria-label', 'Khung chọn câu hỏi. Phím mũi tên để dời khung, giữ Shift và bấm mũi tên để đổi cỡ.');
    for (const g of GOC) { const s = document.createElement('span'); s.dataset.keo = g; this.v.append(s); }
    this.o.append(this.tranh, this.v); cho.replaceChildren(this.o);
    this.o.addEventListener('pointerdown', e => this.#batDau(e));
    this.v.addEventListener('keydown', e => this.#phim(e));
  }
  dat(nguon, vung) {
    this.nguon = nguon;
    const tl = Math.min(1, 1600 / Math.max(nguon.width, nguon.height));
    this.tranh.width = Math.round(nguon.width * tl); this.tranh.height = Math.round(nguon.height * tl);
    this.tranh.getContext('2d').drawImage(nguon, 0, 0, this.tranh.width, this.tranh.height);
    this.vung = vung || { x: 0.03, y: 0.03, w: 0.94, h: 0.94 }; this.#ve();
  }
  // Phần đã chọn, tính theo điểm ảnh của ảnh nguồn
  get diemAnh() {
    const { x, y, w, h } = this.vung, R = this.nguon.width, C = this.nguon.height;
    const a = Math.floor(x * R), b = Math.floor(y * C);
    return { x: a, y: b, w: Math.max(8, Math.min(R - a, Math.ceil(w * R))), h: Math.max(8, Math.min(C - b, Math.ceil(h * C))) };
  }
  #ve() { const s = this.v.style, v = this.vung; s.left = v.x * 100 + '%'; s.top = v.y * 100 + '%'; s.width = v.w * 100 + '%'; s.height = v.h * 100 + '%'; }
  #doi(goc, v0, dx, dy, nho) {
    let { x, y, w, h } = v0;
    if (goc === 'dời') { x = kep(x + dx, 0, 1 - w); y = kep(y + dy, 0, 1 - h); }
    else {
      let x2 = x + w, y2 = y + h;
      if (goc.includes('w')) x = kep(x + dx, 0, x2 - nho.w); if (goc.includes('e')) x2 = kep(x2 + dx, x + nho.w, 1);
      if (goc.includes('n')) y = kep(y + dy, 0, y2 - nho.h); if (goc.includes('s')) y2 = kep(y2 + dy, y + nho.h, 1);
      w = x2 - x; h = y2 - y;
    }
    this.vung = { x, y, w, h }; this.#ve();
  }
  #nho() { const b = this.tranh.getBoundingClientRect(); return { w: Math.min(1, 28 / b.width), h: Math.min(1, 28 / b.height) }; }
  #batDau(e) {
    if (e.button > 0) return;
    e.preventDefault(); this.v.focus({ preventScroll: true });
    const b = this.tranh.getBoundingClientRect(), nho = this.#nho(), px = kep((e.clientX - b.left) / b.width, 0, 1), py = kep((e.clientY - b.top) / b.height, 0, 1);
    let goc = e.target.dataset?.keo || (e.target === this.v ? 'dời' : null), v0 = { ...this.vung }, veMoi = false;
    if (!goc || (goc === 'dời' && v0.w > 0.85 && v0.h > 0.85)) veMoi = true;
    try { this.o.setPointerCapture(e.pointerId); } catch { /* con trỏ giả khi chạy kiểm tra */ }
    const di = m => {
      const mx = (m.clientX - b.left) / b.width, my = (m.clientY - b.top) / b.height;
      if (veMoi) {
        if (Math.hypot(m.clientX - e.clientX, m.clientY - e.clientY) < 8) return;   // chạm nhẹ thì giữ khung cũ
        const x2 = kep(mx, 0, 1), y2 = kep(my, 0, 1), w = Math.max(nho.w, Math.abs(x2 - px)), h = Math.max(nho.h, Math.abs(y2 - py));
        this.vung = { x: kep(Math.min(px, x2), 0, 1 - w), y: kep(Math.min(py, y2), 0, 1 - h), w, h }; this.#ve();
      } else this.#doi(goc, v0, mx - px, my - py, nho);
    };
    const het = () => { this.o.removeEventListener('pointermove', di); this.o.removeEventListener('pointerup', het); this.o.removeEventListener('pointercancel', het); };
    this.o.addEventListener('pointermove', di); this.o.addEventListener('pointerup', het); this.o.addEventListener('pointercancel', het);
  }
  #phim(e) {
    const h = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!h) return;
    e.preventDefault(); this.#doi(e.shiftKey ? 'se' : 'dời', this.vung, h[0] * 0.02, h[1] * 0.02, this.#nho());
  }
}
