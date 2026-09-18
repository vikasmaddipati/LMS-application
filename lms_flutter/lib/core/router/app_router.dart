import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

// Import all our awesome screens
import '../../features/learning/presentation/screens/home_dashboard_screen.dart';
import '../../features/learning/presentation/screens/assignment_screen.dart';
import '../../features/store/presentation/screens/store_screen.dart';
import '../../features/community/presentation/screens/community_screen.dart';
import '../../features/course_player/presentation/screens/course_player_screen.dart';
import '../../features/live_class/presentation/screens/live_class_screen.dart';
import '../../features/gamification/presentation/screens/gamification_dashboard_screen.dart';
import '../../features/ai_tutor/presentation/screens/ai_chat_screen.dart';
import '../../features/exam/presentation/screens/test_engine_screen.dart';
import '../../features/exam/presentation/screens/exam_result_screen.dart';
import '../../features/proctoring/presentation/screens/proctoring_setup_screen.dart';
import '../../features/admin/presentation/screens/admin_shell_screen.dart';
import '../../features/super_admin/presentation/screens/super_admin_shell_screen.dart';

final GoRouter appRouter = GoRouter(
  initialLocation: '/',
  routes: [
    // ---------------------------------------------------------
    // ROOT: Developer Testing Menu
    // ---------------------------------------------------------
    GoRoute(
      path: '/',
      builder: (context, state) => const _DevMenuScreen(),
    ),

    // ---------------------------------------------------------
    // STUDENT ROUTES (Phase 1 & 2)
    // ---------------------------------------------------------
    GoRoute(
      path: '/home',
      builder: (context, state) => const HomeDashboardScreen(),
    ),
    GoRoute(
      path: '/store',
      builder: (context, state) => const StoreScreen(),
    ),
    GoRoute(
      path: '/community',
      builder: (context, state) => const CommunityScreen(),
    ),
    GoRoute(
      path: '/assignment',
      builder: (context, state) => const AssignmentScreen(),
    ),
    GoRoute(
      path: '/course-player',
      builder: (context, state) => const CoursePlayerScreen(),
    ),
    GoRoute(
      path: '/live-class',
      builder: (context, state) => const LiveClassScreen(),
    ),
    GoRoute(
      path: '/gamification',
      builder: (context, state) => const GamificationDashboardScreen(),
    ),
    GoRoute(
      path: '/ai-chat',
      builder: (context, state) => const AiChatScreen(),
    ),
    GoRoute(
      path: '/exam/proctoring',
      builder: (context, state) => const ProctoringSetupScreen(),
    ),
    GoRoute(
      path: '/exam/test-engine',
      builder: (context, state) => const TestEngineScreen(),
    ),
    GoRoute(
      path: '/exam/result',
      builder: (context, state) => const ExamResultScreen(),
    ),

    // ---------------------------------------------------------
    // ADMIN ROUTES (Phase 3)
    // ---------------------------------------------------------
    GoRoute(
      path: '/admin',
      builder: (context, state) => const AdminShellScreen(),
    ),

    // ---------------------------------------------------------
    // SUPER ADMIN ROUTES (Phase 4)
    // ---------------------------------------------------------
    GoRoute(
      path: '/super-admin',
      builder: (context, state) => const SuperAdminShellScreen(),
    ),
  ],
);

/// A simple internal widget to act as a launchpad for testing all screens.
class _DevMenuScreen extends StatelessWidget {
  const _DevMenuScreen();

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('LMS Developer Launchpad'),
        backgroundColor: Colors.indigo,
        foregroundColor: Colors.white,
      ),
      body: ListView(
        padding: const EdgeInsets.all(24),
        children: [
          const Text('Select a portal to preview the UI:', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
          const SizedBox(height: 24),
          
          _buildCategory('Student Experience (Phase 2)', [
            _buildBtn(context, 'Home Dashboard', '/home', Icons.home),
            _buildBtn(context, 'Store & Marketplace', '/store', Icons.store),
            _buildBtn(context, 'Community Hub', '/community', Icons.forum),
            _buildBtn(context, 'Course Player', '/course-player', Icons.play_circle),
            _buildBtn(context, 'Live Class Room', '/live-class', Icons.video_call),
            _buildBtn(context, 'Assignments', '/assignment', Icons.assignment),
          ]),

          _buildCategory('Gamification & AI (Phase 1)', [
            _buildBtn(context, 'Gamification Stats', '/gamification', Icons.emoji_events),
            _buildBtn(context, 'AI Tutor Chat', '/ai-chat', Icons.auto_awesome),
          ]),

          _buildCategory('Advanced Test Engine', [
            _buildBtn(context, '1. Proctoring Setup', '/exam/proctoring', Icons.camera_front),
            _buildBtn(context, '2. Take Exam', '/exam/test-engine', Icons.timer),
            _buildBtn(context, '3. Exam Results', '/exam/result', Icons.analytics),
          ]),

          _buildCategory('Organisation Admin (Phase 3)', [
            _buildBtn(context, 'Instructor Admin Panel', '/admin', Icons.dashboard),
          ]),

          _buildCategory('Platform Owner (Phase 4)', [
            _buildBtn(context, 'Super Admin Portal', '/super-admin', Icons.admin_panel_settings),
          ]),
        ],
      ),
    );
  }

  Widget _buildCategory(String title, List<Widget> buttons) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(title, style: const TextStyle(fontWeight: FontWeight.bold, color: Colors.grey)),
        const SizedBox(height: 8),
        Wrap(
          spacing: 12,
          runSpacing: 12,
          children: buttons,
        ),
        const SizedBox(height: 32),
      ],
    );
  }

  Widget _buildBtn(BuildContext context, String label, String route, IconData icon) {
    return ElevatedButton.icon(
      onPressed: () => context.push(route),
      icon: Icon(icon),
      label: Text(label),
      style: ElevatedButton.styleFrom(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      ),
    );
  }
}
