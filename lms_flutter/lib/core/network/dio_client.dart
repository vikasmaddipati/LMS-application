import 'package:dio/dio.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

class DioClient {
  final Dio _dio;
  final FlutterSecureStorage _storage;

  DioClient({
    required String baseUrl,
    required FlutterSecureStorage storage,
  })  : _dio = Dio(BaseOptions(baseUrl: baseUrl, connectTimeout: const Duration(seconds: 10))),
        _storage = storage {
    _dio.interceptors.add(MultiTenantAuthInterceptor(storage: _storage));
    _dio.interceptors.add(LogInterceptor(responseBody: true, requestBody: true));
  }

  Dio get dio => _dio;
}

class MultiTenantAuthInterceptor extends Interceptor {
  final FlutterSecureStorage storage;

  MultiTenantAuthInterceptor({required this.storage});

  @override
  void onRequest(RequestOptions options, RequestInterceptorHandler handler) async {
    // Inject the JWT token
    final token = await storage.read(key: 'jwt_token');
    if (token != null && token.isNotEmpty) {
      options.headers['Authorization'] = 'Bearer $token';
    }

    // Inject the X-Tenant-Id to scope operations
    final tenantId = await storage.read(key: 'tenant_id');
    if (tenantId != null && tenantId.isNotEmpty) {
      options.headers['X-Tenant-Id'] = tenantId;
    }

    super.onRequest(options, handler);
  }

  @override
  void onError(DioException err, ErrorInterceptorHandler handler) async {
    // Intercept 401 Unauthorized for forced logouts or token refresh logic
    if (err.response?.statusCode == 401) {
      // In a full implementation, we could trigger a 'sessionExpired' event
      // to the AuthBloc via a stream or callback to automatically redirect to Login.
    }
    super.onError(err, handler);
  }
}
