import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:dio/dio.dart';
import '../../domain/repositories/auth_repository.dart';
import 'auth_event.dart';
import 'auth_state.dart';

class AuthBloc extends Bloc<AuthEvent, AuthState> {
  final AuthRepository authRepository;

  AuthBloc({required this.authRepository}) : super(AuthInitial()) {
    on<AppStarted>(_onAppStarted);
    on<LoggedIn>(_onLoggedIn);
    on<LoggedOut>(_onLoggedOut);
    on<DeviceLimitExceeded>(_onDeviceLimitExceeded);
  }

  void _onAppStarted(AppStarted event, Emitter<AuthState> emit) async {
    try {
      final session = await authRepository.checkSession();
      if (session != null) {
        emit(Authenticated(session: session));
      } else {
        emit(Unauthenticated());
      }
    } catch (_) {
      emit(Unauthenticated());
    }
  }

  void _onLoggedIn(LoggedIn event, Emitter<AuthState> emit) async {
    emit(AuthLoading());
    try {
      final session = await authRepository.login(event.email, event.password, event.tenantId);
      emit(Authenticated(session: session));
    } on DioException catch (e) {
      if (e.response?.statusCode == 403 && e.response?.data['message'] == 'DEVICE_LIMIT_REACHED') {
        emit(DeviceLimitReached());
      } else {
        emit(AuthError(e.message ?? 'Login failed'));
      }
    } catch (e) {
      emit(AuthError(e.toString()));
    }
  }

  void _onLoggedOut(LoggedOut event, Emitter<AuthState> emit) async {
    emit(AuthLoading());
    await authRepository.logout();
    emit(Unauthenticated());
  }

  void _onDeviceLimitExceeded(DeviceLimitExceeded event, Emitter<AuthState> emit) {
    emit(DeviceLimitReached());
  }
}
