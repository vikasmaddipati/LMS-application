import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'core/network/dio_client.dart';
import 'core/router/app_router.dart';
import 'core/theme/tenant_theme_provider.dart';
import 'features/auth/data/repositories/auth_repository_impl.dart';
import 'features/auth/presentation/bloc/auth_bloc.dart';
import 'features/auth/presentation/bloc/auth_event.dart';
import 'features/live_class/data/repositories/live_class_repository_impl.dart';
import 'features/live_class/presentation/bloc/livekit_bloc.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();

  const storage = FlutterSecureStorage();
  final dioClient = DioClient(baseUrl: 'http://localhost:3000', storage: storage);

  final authRepository = AuthRepositoryImpl(dio: dioClient.dio, storage: storage);
  final authBloc = AuthBloc(authRepository: authRepository)..add(AppStarted());

  final liveClassRepository = LiveClassRepositoryImpl(dio: dioClient.dio);

  final appRouter = AppRouter(
    authBloc: authBloc,
    liveClassRepository: liveClassRepository,
  );

  // Mock Tenant Theme Config for Testing
  final mockThemeConfig = {
    'primaryColor': '#4F46E5', // Indigo
    'secondaryColor': '#10B981', // Emerald
    'fontFamily': 'Outfit',
  };

  runApp(
    MultiRepositoryProvider(
      providers: [
        RepositoryProvider.value(value: liveClassRepository),
      ],
      child: MultiBlocProvider(
        providers: [
          BlocProvider<AuthBloc>.value(value: authBloc),
          BlocProvider<LiveKitBloc>(
            create: (context) => LiveKitBloc(repository: liveClassRepository),
          ),
        ],
        child: MyApp(appRouter: appRouter, themeConfig: mockThemeConfig),
      ),
    ),
  );
}

class MyApp extends StatelessWidget {
  final AppRouter appRouter;
  final Map<String, dynamic> themeConfig;

  const MyApp({super.key, required this.appRouter, required this.themeConfig});

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: 'LMS Flutter',
      theme: TenantThemeProvider.buildTheme(themeConfig),
      routerConfig: appRouter.router,
      debugShowCheckedModeBanner: false,
    );
  }
}
