// Các địa chỉ của Claristep. Khi đổi tên máy chủ hoặc tiện ích lên Chrome Web Store thì chỉ sửa file này.
// Tiện ích trình duyệt và ứng dụng Android không dùng file này mà có bản riêng, do dong-goi.mjs và gop-trang.mjs ghi ra. Thêm export ở đây thì thêm cả ở hai nơi đó.
const mayNay = ['localhost', '127.0.0.1'].includes(location.hostname);
export const MAY_CHU = mayNay ? 'http://localhost:8788' : 'https://claristep.trung926739.workers.dev';
// Link trang tiện ích trên Chrome Web Store. Để trống thì trang tự ghi là chưa mở tải.
export const LINK_TIEN_ICH = '';
// Link tải ứng dụng Android. Để trống thì trang chỉ mời cài bản web.
export const LINK_ANDROID = '/tai/claristep-1.3.0.apk';
// Trang web Claristep, dùng để tạo mã QR đưa mã sang máy khác
export const TRANG_WEB = location.origin + '/claristep/';
export const LA_TIEN_ICH = false;
// Phần nối với máy khi chạy trong ứng dụng Android, do claristep-android/gop-trang.mjs ghi ra. Trang web và tiện ích để null.
export const APP = null;
