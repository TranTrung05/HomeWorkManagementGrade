import 'dart:convert';
import 'package:flutter_inappwebview/flutter_inappwebview.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:geolocator/geolocator.dart';
import 'package:image_picker/image_picker.dart';
import 'package:permission_handler/permission_handler.dart';
import 'package:firebase_messaging/firebase_messaging.dart';

/// NativeBridge — đăng ký các handler mà web app (React) gọi qua
/// `window.flutter_inappwebview.callHandler(handlerName, ...args)`.
///
/// QUAN TRỌNG: Tên handler ở đây phải khớp 100% với tên dùng trong
/// webapp/src/bridge/nativeBridge.js (secureStorageSet, secureStorageGet,
/// secureStorageClear, getLocation, openCamera, getFcmToken).
class NativeBridge {
  final InAppWebViewController controller;
  final _secureStorage = const FlutterSecureStorage();
  final _imagePicker = ImagePicker();

  NativeBridge(this.controller) {
    _registerHandlers();
  }

  void _registerHandlers() {
    // ---------- SECURE STORAGE (lưu access/refresh token) ----------
    controller.addJavaScriptHandler(
      handlerName: 'secureStorageSet',
      callback: (args) async {
        final Map data = args.isNotEmpty ? args[0] : {};
        final key = data['key'] as String?;
        final value = data['value'] as String?;
        if (key == null || value == null) return {'success': false};
        await _secureStorage.write(key: key, value: value);
        return {'success': true};
      },
    );

    controller.addJavaScriptHandler(
      handlerName: 'secureStorageGet',
      callback: (args) async {
        final Map data = args.isNotEmpty ? args[0] : {};
        final key = data['key'] as String?;
        if (key == null) return null;
        return await _secureStorage.read(key: key);
      },
    );

    controller.addJavaScriptHandler(
      handlerName: 'secureStorageClear',
      callback: (args) async {
        await _secureStorage.delete(key: 'accessToken');
        await _secureStorage.delete(key: 'refreshToken');
        return {'success': true};
      },
    );

    // ---------- GPS ----------
    controller.addJavaScriptHandler(
      handlerName: 'getLocation',
      callback: (args) async {
        try {
          final permission = await Permission.locationWhenInUse.request();
          if (!permission.isGranted) {
            return {'error': 'Người dùng từ chối quyền vị trí'};
          }

          final serviceEnabled = await Geolocator.isLocationServiceEnabled();
          if (!serviceEnabled) {
            return {'error': 'GPS đang tắt trên thiết bị'};
          }

          final position = await Geolocator.getCurrentPosition(
            desiredAccuracy: LocationAccuracy.high,
          );
          return {
            'latitude': position.latitude,
            'longitude': position.longitude,
          };
        } catch (e) {
          return {'error': e.toString()};
        }
      },
    );

    // ---------- CAMERA ----------
    controller.addJavaScriptHandler(
      handlerName: 'openCamera',
      callback: (args) async {
        try {
          final cameraStatus = await Permission.camera.request();
          if (!cameraStatus.isGranted) {
            return {'error': 'Người dùng từ chối quyền camera'};
          }

          final XFile? photo = await _imagePicker.pickImage(
            source: ImageSource.camera,
            imageQuality: 80, // nén ảnh để giảm dung lượng khi upload
          );
          if (photo == null) return {'error': 'Người dùng hủy chụp ảnh'};

          final bytes = await photo.readAsBytes();
          final base64Image = 'data:image/jpeg;base64,${base64Encode(bytes)}';
          return base64Image;
        } catch (e) {
          return {'error': e.toString()};
        }
      },
    );

    // ---------- FCM TOKEN (cho Push Notification) ----------
    controller.addJavaScriptHandler(
      handlerName: 'getFcmToken',
      callback: (args) async {
        try {
          return await FirebaseMessaging.instance.getToken();
        } catch (e) {
          return null;
        }
      },
    );
  }
}
