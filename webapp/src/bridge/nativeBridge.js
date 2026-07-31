/**
 * Native Bridge
 * ---------------
 * Web app gọi các hàm native qua window.flutter_inappwebview.callHandler(handlerName, ...args)
 * Flutter phía native sẽ đăng ký các handler tương ứng bằng addJavaScriptHandler

 *
 * Khi chạy trong trình duyệt thường (dev mode, chưa nhúng trong Flutter), bridge sẽ
 * tự động fallback sang localStorage / Web API của trình duyệt để dev không bị block.
 */

const isInFlutterWebView = () =>
  typeof window !== "undefined" && window.flutter_inappwebview !== undefined;

async function callNative(handlerName, ...args) {
  if (isInFlutterWebView()) {
    return window.flutter_inappwebview.callHandler(handlerName, ...args);
  }
  return null; // sẽ được xử lý bằng fallback ở từng hàm bên dưới
}

export const nativeBridge = {
  /** ---------- AUTH / SECURE STORAGE ---------- */
  async setToken(key, value) {
    if (isInFlutterWebView()) {
      return callNative("secureStorageSet", { key, value });
    }
    // Fallback dev mode (chạy trên browser thường)
    localStorage.setItem(key, value);
  },

  async getToken(key) {
    if (isInFlutterWebView()) {
      return callNative("secureStorageGet", { key });
    }
    return localStorage.getItem(key);
  },

  async clearTokens() {
    if (isInFlutterWebView()) {
      return callNative("secureStorageClear");
    }
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
  },

  /** ---------- GPS ---------- */
  async getLocation() {
    if (isInFlutterWebView()) {
      // Trả về { latitude, longitude } từ geolocator native
      return callNative("getLocation");
    }
    // Fallback: dùng Geolocation API của trình duyệt
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation)
        return reject(new Error("Geolocation không được hỗ trợ"));
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          resolve({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          }),
        (err) => reject(err),
      );
    });
  },

  /** ---------- CAMERA ---------- */
  async openCamera() {
    if (isInFlutterWebView()) {
      // Trả về base64 string của ảnh chụp (dùng cho avatar, đính kèm minh chứng...)
      return callNative("openCamera");
    }
    // Fallback dev mode: mở input file
    return new Promise((resolve, reject) => {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      input.capture = "environment";
      input.onchange = () => {
        const file = input.files?.[0];
        if (!file) return reject(new Error("Không chọn ảnh"));
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(file);
      };
      input.click();
    });
  },

  /** ---------- PUSH NOTIFICATION TOKEN (FCM) ---------- */
  async getFcmToken() {
    if (isInFlutterWebView()) {
      return callNative("getFcmToken");
    }
    return null; // không áp dụng trên web thường
  },

  isNative: isInFlutterWebView,
};
