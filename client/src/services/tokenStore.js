/**
 * Nơi giữ access token ở client: một biến trong bộ nhớ, kèm **một bản sao trong
 * `localStorage`** (khóa `optiwork_access_token`) để tải lại trang vẫn khôi phục
 * được phiên qua `/auth/me` mà không bắt đăng nhập lại.
 *
 * Đánh đổi: bản sao trong `localStorage` đọc được bởi mọi script chạy trên trang,
 * nên một lỗ XSS lấy được token trong thời hạn sống của nó (15 phút). Refresh token
 * thì vẫn là cookie httpOnly, script không đọc được. Trước commit b390ff2 token chỉ
 * nằm trong bộ nhớ; bản đó an toàn hơn nhưng mất phiên mỗi lần tải lại trang.
 */

let accessToken = null;

export const getToken = () => {
  if (accessToken) return accessToken;
  try {
    accessToken = localStorage.getItem('optiwork_access_token') || null;
  } catch {
    /* ignore */
  }
  return accessToken;
};

export const setToken = (token) => {
  accessToken = token || null;
  try {
    if (token) {
      localStorage.setItem('optiwork_access_token', token);
    } else {
      localStorage.removeItem('optiwork_access_token');
    }
  } catch {
    /* ignore */
  }
};

export const clearToken = () => {
  accessToken = null;
  try {
    localStorage.removeItem('optiwork_access_token');
  } catch {
    /* ignore */
  }
};

export default { getToken, setToken, clearToken };
