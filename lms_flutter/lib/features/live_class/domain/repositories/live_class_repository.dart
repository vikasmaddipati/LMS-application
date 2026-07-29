class LiveKitTokenResult {
  final String token;
  final String serverUrl;

  const LiveKitTokenResult({required this.token, required this.serverUrl});
}

abstract class LiveClassRepository {
  Future<LiveKitTokenResult> getLiveKitToken(String roomId, String userDisplayName);
  Future<String> getChatWebSocketUrl(String roomId);
}

