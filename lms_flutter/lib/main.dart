import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'core/network/dio_client.dart';
import 'core/router/app_router.dart';
// import 'core/theme/tenant_theme_provider.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();

  // Run the app directly with our dev menu router
  runApp(const MyApp());
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: 'LMS Flutter Dev Menu',
      // We can restore the TenantThemeProvider later, for now we want quick testing
      theme: ThemeData(
        primarySwatch: Colors.indigo,
      ),
      routerConfig: appRouter,
      debugShowCheckedModeBanner: false,
    );
  }
}
