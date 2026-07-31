/// Cấu hình chung cho GradeMaster Shell.
///
/// - [webAppUrl]: URL của web app React/PWA (Giai đoạn 3).
///   * Khi dev: chạy `npm run dev` trong webapp/ rồi trỏ vào máy dev
///     (dùng 10.0.2.2 cho Android Emulator, hoặc IP LAN cho thiết bị thật).
///   * Khi demo/production: trỏ vào URL đã deploy (Vercel/Netlify/VPS...).
class AppConfig {
  // ĐỔI giá trị này tùy môi trường chạy demo:
  static const String webAppUrl = String.fromEnvironment(
    'WEBAPP_URL',
    defaultValue: 'http://localhost:3000', // mặc định: Android Emulator trỏ về máy dev
  );
}
