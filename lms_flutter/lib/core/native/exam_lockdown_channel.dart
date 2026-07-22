import 'package:flutter/services.dart';

class ExamLockdownChannel {
  static const MethodChannel _channel = MethodChannel('com.lms.app/exam_lockdown');

  static Future<bool> enableLockdown() async {
    try {
      final bool success = await _channel.invokeMethod('enableLockdown');
      return success;
    } on PlatformException catch (e) {
      print("Failed to enable exam lockdown: '${e.message}'.");
      return false;
    }
  }

  static Future<bool> disableLockdown() async {
    try {
      final bool success = await _channel.invokeMethod('disableLockdown');
      return success;
    } on PlatformException catch (e) {
      print("Failed to disable exam lockdown: '${e.message}'.");
      return false;
    }
  }
}
