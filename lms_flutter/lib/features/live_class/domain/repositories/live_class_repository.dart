abstract class LiveClassRepository {
  Future<String> getLiveKitToken(String roomId, String userDisplayName);
  Future<String> getChatWebSocketUrl(String roomId);
}
