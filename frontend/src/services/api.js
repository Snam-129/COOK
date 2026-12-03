const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");
const TOKEN_KEY = "token";

export const UNAUTHORIZED_EVENT = "auth:unauthorized";

export const getStoredToken = () => localStorage.getItem(TOKEN_KEY);
export const storeToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearStoredToken = () => localStorage.removeItem(TOKEN_KEY);

export const buildQuery = (params = {}) => {
  const search = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      search.set(key, value);
    }
  });

  const query = search.toString();
  return query ? `?${query}` : "";
};

const MESSAGES = {
  "Authentication required": "Vui lòng đăng nhập để tiếp tục",
  "Invalid or expired token": "Phiên đăng nhập đã hết hạn, hãy đăng nhập lại",
  "Invalid authorization format": "Phiên đăng nhập không hợp lệ",
  "Invalid email or password": "Email hoặc mật khẩu không đúng",
  "Email already exists": "Email này đã được sử dụng",
  "Ingredient already exists in pantry": "Nguyên liệu này đã có trong kho",
  "Ingredient name already exists": "Tên nguyên liệu đã tồn tại",
  "Ingredient not found": "Không tìm thấy nguyên liệu",
  "Dish not found": "Không tìm thấy món ăn",
  "Pantry item not found": "Không tìm thấy nguyên liệu trong kho",
  "Shopping list item not found": "Không tìm thấy mục trong giỏ đi chợ",
  "User not found": "Không tìm thấy người dùng",
};

// options.body có thể là object (tự JSON.stringify) hoặc chuỗi JSON.
// options.skipAuth: không gửi token (đăng nhập / đăng ký).
const api = async (endpoint, options = {}) => {
  const { skipAuth = false, headers, body, ...rest } = options;
  const token = skipAuth ? null : getStoredToken();

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...rest,
      body: body !== undefined && typeof body !== "string" ? JSON.stringify(body) : body,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
    });
  } catch {
    throw new Error("Không thể kết nối tới máy chủ. Hãy kiểm tra backend đã chạy chưa.");
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // Token hết hạn / sai: xóa token và báo cho AuthContext đăng xuất
    if (response.status === 401 && token) {
      clearStoredToken();
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }

    const error = new Error(MESSAGES[data?.message] || data?.message || "Yêu cầu thất bại");
    error.status = response.status;
    throw error;
  }

  return data;
};

export default api;
