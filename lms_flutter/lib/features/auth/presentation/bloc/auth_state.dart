import 'package:equatable/equatable.dart';
import '../../domain/repositories/auth_repository.dart';

abstract class AuthState extends Equatable {
  const AuthState();

  @override
  List<Object?> get props => [];
}

class AuthInitial extends AuthState {}

class AuthLoading extends AuthState {}

class Authenticated extends AuthState {
  final UserSession session;

  const Authenticated({required this.session});

  @override
  List<Object?> get props => [session];
}

class Unauthenticated extends AuthState {}

class DeviceLimitReached extends AuthState {}

class AuthError extends AuthState {
  final String message;

  const AuthError(this.message);

  @override
  List<Object?> get props => [message];
}
