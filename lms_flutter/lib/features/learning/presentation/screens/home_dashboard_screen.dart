import 'package:flutter/material.dart';

class HomeDashboardScreen extends StatefulWidget {
  const HomeDashboardScreen({super.key});

  @override
  State<HomeDashboardScreen> createState() => _HomeDashboardScreenState();
}

class _HomeDashboardScreenState extends State<HomeDashboardScreen> {
  // Toggle this to see the adaptive UI for non-enrolled users
  bool _hasEnrolledCourses = true; 

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Welcome back, Deekshith!'),
        actions: [
          IconButton(
            icon: const Icon(Icons.notifications_outlined),
            onPressed: () {},
          ),
          IconButton(
            icon: const Icon(Icons.auto_awesome),
            tooltip: 'Ask AI Tutor',
            onPressed: () {},
          ),
        ],
      ),
      body: SingleChildScrollView(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: _hasEnrolledCourses 
              ? _buildEnrolledDashboard() 
              : _buildDiscoveryDashboard(),
        ),
      ),
    );
  }

  List<Widget> _buildEnrolledDashboard() {
    return [
      _buildSectionTitle('Continue Learning'),
      _buildHorizontalList(
        itemCount: 2,
        builder: (context, index) {
          return _buildCourseCard(
            title: 'System Design Mastery',
            subtitle: 'Lecture 12: Scalability',
            progress: 0.65,
          );
        },
      ),
      const SizedBox(height: 24),
      
      _buildSectionTitle('Upcoming Live Sessions'),
      _buildHorizontalList(
        itemCount: 3,
        builder: (context, index) {
          return _buildLiveClassCard(
            title: 'Q&A on Load Balancers',
            time: 'Today, 6:00 PM',
          );
        },
      ),
      const SizedBox(height: 24),

      _buildSectionTitle('Assignments & Tests Due'),
      _buildHorizontalList(
        itemCount: 2,
        builder: (context, index) {
          return _buildAssignmentCard(
            title: 'Mock Test 3 - Full Syllabus',
            dueDate: 'Due: Tomorrow, 11:59 PM',
          );
        },
      ),
    ];
  }

  List<Widget> _buildDiscoveryDashboard() {
    return [
      Container(
        margin: const EdgeInsets.all(16),
        padding: const EdgeInsets.all(24),
        decoration: BoxDecoration(
          gradient: const LinearGradient(colors: [Colors.indigo, Colors.blue]),
          borderRadius: BorderRadius.circular(16),
        ),
        child: const Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Start Your Learning Journey', style: TextStyle(color: Colors.white, fontSize: 22, fontWeight: FontWeight.bold)),
            SizedBox(height: 8),
            Text('Explore courses, live classes, and master your skills.', style: TextStyle(color: Colors.white70)),
          ],
        ),
      ),
      
      _buildSectionTitle('Recommended Courses'),
      _buildHorizontalList(
        itemCount: 4,
        builder: (context, index) {
          return _buildCourseCard(
            title: 'Flutter Advanced UI',
            subtitle: 'By Dr. Angela Yu',
            progress: 0.0,
          );
        },
      ),
      const SizedBox(height: 24),

      _buildSectionTitle('Free Tutorials & Micro-Lessons'),
      _buildHorizontalList(
        itemCount: 3,
        builder: (context, index) {
          return _buildLiveClassCard(
            title: 'React Hooks in 10 Mins',
            time: 'Free - 10m',
          );
        },
      ),
    ];
  }

  Widget _buildSectionTitle(String title) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      child: Text(
        title,
        style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
      ),
    );
  }

  Widget _buildHorizontalList({required int itemCount, required Widget Function(BuildContext, int) builder}) {
    return SizedBox(
      height: 160,
      child: ListView.builder(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.symmetric(horizontal: 12),
        itemCount: itemCount,
        itemBuilder: (context, index) {
          return Padding(
            padding: const EdgeInsets.symmetric(horizontal: 4),
            child: builder(context, index),
          );
        },
      ),
    );
  }

  Widget _buildCourseCard({required String title, required String subtitle, required double progress}) {
    return Container(
      width: 260,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: Colors.grey.shade200),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            height: 60,
            decoration: BoxDecoration(color: Colors.indigo.shade50, borderRadius: BorderRadius.circular(8)),
            child: const Center(child: Icon(Icons.play_circle_fill, color: Colors.indigo, size: 32)),
          ),
          const Spacer(),
          Text(title, style: const TextStyle(fontWeight: FontWeight.bold), maxLines: 1, overflow: TextOverflow.ellipsis),
          Text(subtitle, style: TextStyle(color: Colors.grey.shade600, fontSize: 12)),
          const SizedBox(height: 8),
          if (progress > 0)
            LinearProgressIndicator(value: progress, backgroundColor: Colors.grey.shade200, color: Colors.green),
        ],
      ),
    );
  }

  Widget _buildLiveClassCard({required String title, required String time}) {
    return Container(
      width: 200,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.orange.shade50,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: Colors.orange.shade200),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          const Icon(Icons.podcasts, color: Colors.orange, size: 32),
          const SizedBox(height: 16),
          Text(title, style: const TextStyle(fontWeight: FontWeight.bold), maxLines: 2),
          const SizedBox(height: 4),
          Text(time, style: const TextStyle(color: Colors.orange, fontSize: 12, fontWeight: FontWeight.bold)),
        ],
      ),
    );
  }

  Widget _buildAssignmentCard({required String title, required String dueDate}) {
    return Container(
      width: 200,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.red.shade50,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: Colors.red.shade200),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          const Icon(Icons.assignment, color: Colors.red, size: 32),
          const SizedBox(height: 16),
          Text(title, style: const TextStyle(fontWeight: FontWeight.bold), maxLines: 2),
          const SizedBox(height: 4),
          Text(dueDate, style: const TextStyle(color: Colors.red, fontSize: 12, fontWeight: FontWeight.bold)),
        ],
      ),
    );
  }
}
