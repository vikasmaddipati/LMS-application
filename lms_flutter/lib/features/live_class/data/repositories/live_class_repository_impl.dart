import 'package:dio/dio.dart';
import '../../domain/repositories/live_class_repository.dart';

class LiveClassRepositoryImpl implements LiveClassRepository {
  final Dio dio;

  LiveClassRepositoryImpl({required this.dio});

  @override
  Future<LiveKitTokenResult> getLiveKitToken(String roomId, String userDisplayName) async {
    try {
      final response = await dio.get('/api/v1/live-class/token', queryParameters: {
        'roomName': roomId,
        'userName': userDisplayName,
      });

      if (response.statusCode == 200 && response.data != null) {
        final data = response.data;
        final token = data['token'] as String? ?? '';
        final serverUrl = data['serverUrl'] as String? ?? 'wss://webrtc.hacksinfo.org:15001';
        return LiveKitTokenResult(token: token, serverUrl: serverUrl);
      }
    } catch (_) {
      // Fallback for development / offline / mock mode
    }

    // Default fallback serverUrl and mock token if offline
    return const LiveKitTokenResult(
      token: '',
      serverUrl: 'wss://webrtc.hacksinfo.org:15001',
    );
  }

  @override
  Future<String> getChatWebSocketUrl(String roomId) async {
    return 'ws://localhost:3000/live-chat/$roomId';
  }
}
