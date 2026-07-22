import 'package:equatable/equatable.dart';

class UserSession extends Equatable {
  final String id;
  final String email;
  final String role;
  final String tenantId;

  const UserSession({
    required this.id,
    required this.email,
    required this.role,
    required this.tenantId,
  });

  @override
  List<Object?> get props => [id, email, role, tenantId];
}

abstract class AuthRepository {
  Future<UserSession> login(String email, String password, String tenantId);
  Future<void> logout();
  Future<UserSession?> checkSession();
}
