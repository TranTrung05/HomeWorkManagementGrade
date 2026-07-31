import 'package:flutter/material.dart';
import 'package:flutter_inappwebview/flutter_inappwebview.dart';
import '../bridge/native_bridge.dart';
import '../config/app_config.dart';

class WebViewScreen extends StatefulWidget {
  const WebViewScreen({super.key});

  @override
  State<WebViewScreen> createState() => _WebViewScreenState();
}

class _WebViewScreenState extends State<WebViewScreen> {
  InAppWebViewController? _controller;
  NativeBridge? _bridge;
  double _progress = 0;
  bool _hasError = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Stack(
          children: [
            InAppWebView(
              initialUrlRequest: URLRequest(url: WebUri(AppConfig.webAppUrl)),
              initialSettings: InAppWebViewSettings(
                javaScriptEnabled: true,
                domStorageEnabled: true,
                mediaPlaybackRequiresUserGesture: false,
                allowsInlineMediaPlayback: true,
                useHybridComposition: true, // Android: render mượt hơn
              ),
              onWebViewCreated: (controller) {
                _controller = controller;
                // Đăng ký toàn bộ handler Native Bridge ngay khi WebView tạo xong
                _bridge = NativeBridge(controller);
              },
              onProgressChanged: (controller, progress) {
                setState(() => _progress = progress / 100);
              },
              onLoadError: (controller, url, code, message) {
                setState(() => _hasError = true);
              },
              onLoadStop: (controller, url) {
                setState(() => _hasError = false);
              },
            ),
            if (_progress < 1 && !_hasError)
              LinearProgressIndicator(value: _progress),
            if (_hasError)
              Center(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const Icon(Icons.wifi_off, size: 48, color: Colors.grey),
                    const SizedBox(height: 12),
                    Text('Không kết nối được: ${AppConfig.webAppUrl}'),
                    const SizedBox(height: 12),
                    ElevatedButton(
                      onPressed: () => _controller?.reload(),
                      child: const Text('Thử lại'),
                    ),
                  ],
                ),
              ),
          ],
        ),
      ),
    );
  }
}
