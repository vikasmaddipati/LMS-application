import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../features/auth/presentation/bloc/auth_bloc.dart';
import '../../features/auth/presentation/bloc/auth_state.dart';
import '../../features/live_class/domain/repositories/live_class_repository.dart';
import '../../features/live_class/presentation/pages/live_class_screen.dart';

class AppRouter {
  final AuthBloc authBloc;
  final LiveClassRepository liveClassRepository;

  AppRouter({
    required this.authBloc,
    required this.liveClassRepository,
  });

  late final GoRouter router = GoRouter(
    initialLocation: '/',
    refreshListenable: GoRouterRefreshStream(authBloc.stream),
    redirect: (context, state) {
      final authState = authBloc.state;
      final isGoingToLogin = state.matchedLocation == '/login';

      if (authState is Unauthenticated || authState is AuthInitial) {
        return isGoingToLogin ? null : '/login';
      }

      if (authState is Authenticated) {
        if (isGoingToLogin) return '/';
      }

      return null;
    },
    routes: [
      GoRoute(
        path: '/login',
        builder: (context, state) => const Scaffold(
          body: Center(child: Text('Login Page Placeholder')),
        ),
      ),
      GoRoute(
        path: '/',
        builder: (context, state) => Scaffold(
          appBar: AppBar(title: const Text('LMS Dashboard')),
          body: Center(
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                const Text('Welcome to LMS!'),
                const SizedBox(height: 16),
                ElevatedButton.icon(
                  onPressed: () {
                    context.go('/live-class/lms-room-1');
                  },
                  icon: const Icon(Icons.video_call),
                  label: const Text('Join Live Class (LiveKit)'),
                ),
                const SizedBox(height: 16),
                ElevatedButton(
                  onPressed: () => authBloc.add(LoggedOut()),
                  child: const Text('Logout'),
                ),
              ],
            ),
          ),
        ),
      ),
      GoRoute(
        path: '/live-class/:roomId',
        builder: (context, state) {
          final roomId = state.pathParameters['roomId'] ?? 'lms-room-1';
          final userDisplayName = state.uri.queryParameters['userName'] ?? 'Student Participant';
          return LiveClassScreen(
            roomId: roomId,
            userDisplayName: userDisplayName,
          );
        },
      ),
    ],
  );
}

// Helper to convert stream to listenable
class GoRouterRefreshStream extends ChangeNotifier {
  GoRouterRefreshStream(Stream<dynamic> stream) {
    notifyListeners();
    _subscription = stream.asBroadcastStream().listen((dynamic _) => notifyListeners());
  }

  late final _subscription;

  @override
  void dispose() {
    _subscription.cancel();
    super.dispose();
  }
}
