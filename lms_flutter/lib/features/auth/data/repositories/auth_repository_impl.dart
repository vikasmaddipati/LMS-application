import 'package:dio/dio.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import '../repositories/auth_repository.dart';

class AuthRepositoryImpl implements AuthRepository {
  final Dio dio;
  final FlutterSecureStorage storage;

  AuthRepositoryImpl({required this.dio, required this.storage});

  @override
  Future<UserSession> login(String email, String password, String tenantId) async {
    final response = await dio.post(
      '/api/v1/auth/login',
      data: {'email': email, 'password': password},
      options: Options(headers: {'X-Tenant-Id': tenantId}),
    );

    final data = response.data;
    final token = data['token'];
    final user = data['user'];

    await storage.write(key: 'jwt_token', value: token);
    await storage.write(key: 'tenant_id', value: tenantId);

    return UserSession(
      id: user['id'],
      email: user['email'],
      role: user['role'],
      tenantId: tenantId,
    );
  }

  @override
  Future<void> logout() async {
    await storage.delete(key: 'jwt_token');
    // Keeping tenant_id for remembering the last logged-in workspace
  }

  @override
  Future<UserSession?> checkSession() async {
    final token = await storage.read(key: 'jwt_token');
    if (token == null || token.isEmpty) return null;

    try {
      final response = await dio.get('/api/v1/auth/profile');
      final user = response.data;
      final tenantId = await storage.read(key: 'tenant_id');
      
      return UserSession(
        id: user['id'],
        email: user['email'],
        role: user['role'],
        tenantId: tenantId ?? '',
      );
    } catch (e) {
      return null;
    }
  }
}
