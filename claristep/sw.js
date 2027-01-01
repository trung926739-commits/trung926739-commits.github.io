// Chỉ làm một việc: nhận ảnh khách gửi từ bảng Chia sẻ của Android rồi mở trang Claristep.
// Không lưu trang nào vào bộ nhớ đệm, nên khách luôn thấy bản mới nhất.
addEventListener('install', () => skipWaiting());
addEventListener('activate', e => e.waitUntil(clients.claim()));
addEventListener('fetch', e => {
  if (e.request.method !== 'POST' || !new URL(e.request.url).pathname.endsWith('/claristep/nhan-anh')) return;
  e.respondWith((async () => {
    try {
      const f = (await e.request.formData()).get('anh');
      if (f instanceof Blob && f.size) await (await caches.open('cs-chia-se')).put('anh', new Response(f, { headers: { 'content-type': f.type || 'image/jpeg' } }));
    } catch { /* trang sẽ báo không nhận được ảnh */ }
    return Response.redirect(new URL('./?anh=chia-se', registration.scope), 303);
  })());
});
