import 'package:flutter/material.dart';
import '../widgets/kpi_card_widget.dart';
import '../widgets/chart_placeholder_widget.dart';

class AdminDashboardScreen extends StatelessWidget {
  const AdminDashboardScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Admin Dashboard Overview'),
        backgroundColor: Colors.white,
        foregroundColor: Colors.black,
        elevation: 1,
        actions: [
          IconButton(icon: const Icon(Icons.notifications_none), onPressed: () {}),
          const Padding(
            padding: EdgeInsets.symmetric(horizontal: 16.0),
            child: CircleAvatar(
              backgroundColor: Colors.indigo,
              child: Text('AD', style: TextStyle(color: Colors.white)),
            ),
          )
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // KPI Row
            GridView.count(
              crossAxisCount: MediaQuery.of(context).size.width > 1200 ? 4 : (MediaQuery.of(context).size.width > 800 ? 2 : 1),
              crossAxisSpacing: 16,
              mainAxisSpacing: 16,
              shrinkWrap: true,
              childAspectRatio: 2.5,
              physics: const NeverScrollableScrollPhysics(),
              children: const [
                KpiCardWidget(
                  title: 'Total Revenue',
                  value: '₹12,45,000',
                  icon: Icons.currency_rupee,
                  color: Colors.green,
                  trend: '+14.5%',
                  isPositive: true,
                ),
                KpiCardWidget(
                  title: 'Active Students',
                  value: '8,240',
                  icon: Icons.people,
                  color: Colors.blue,
                  trend: '+5.2%',
                  isPositive: true,
                ),
                KpiCardWidget(
                  title: 'Course Sales',
                  value: '342',
                  icon: Icons.shopping_cart,
                  color: Colors.orange,
                  trend: '-2.1%',
                  isPositive: false,
                ),
                KpiCardWidget(
                  title: 'Avg. Completion Rate',
                  value: '68%',
                  icon: Icons.check_circle,
                  color: Colors.purple,
                  trend: '+1.4%',
                  isPositive: true,
                ),
              ],
            ),
            
            const SizedBox(height: 24),
            
            // Charts Row
            SizedBox(
              height: 400,
              child: Row(
                children: [
                  const Expanded(
                    flex: 2,
                    child: ChartPlaceholderWidget(
                      title: 'Revenue Analytics',
                      subtitle: 'Monthly recurring and one-time sales',
                    ),
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    flex: 1,
                    child: Card(
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                      elevation: 2,
                      child: Padding(
                        padding: const EdgeInsets.all(20.0),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text('Student Dropout Heatmap', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
                            const SizedBox(height: 4),
                            Text('Where students stop watching videos', style: TextStyle(color: Colors.grey.shade600, fontSize: 12)),
                            const SizedBox(height: 24),
                            // Mock Heatmap list
                            _buildHeatmapRow('React Basics', 'Lecture 4: Hooks', 45),
                            _buildHeatmapRow('System Design', 'Lecture 12: Paxos', 82),
                            _buildHeatmapRow('Advanced Physics', 'Lecture 8: Quantum', 65),
                          ],
                        ),
                      ),
                    ),
                  )
                ],
              ),
            ),

            const SizedBox(height: 24),
            
            // Recent Activity
            Card(
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              elevation: 2,
              child: Padding(
                padding: const EdgeInsets.all(20.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('Action Items (Needs Attention)', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
                    const SizedBox(height: 16),
                    ListTile(
                      leading: const Icon(Icons.assignment_late, color: Colors.orange),
                      title: const Text('42 Pending Assignments to Grade'),
                      subtitle: const Text('React Bootcamp Cohort 3'),
                      trailing: ElevatedButton(onPressed: () {}, child: const Text('Review')),
                    ),
                    const Divider(),
                    ListTile(
                      leading: const Icon(Icons.report, color: Colors.red),
                      title: const Text('12 Community Reports'),
                      subtitle: const Text('Spam detected in "Physics Doubt Group"'),
                      trailing: ElevatedButton(onPressed: () {}, child: const Text('Moderate')),
                    )
                  ],
                ),
              ),
            )
          ],
        ),
      ),
    );
  }

  Widget _buildHeatmapRow(String course, String lecture, int dropPercentage) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 16.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(child: Text('$course - $lecture', style: const TextStyle(fontWeight: FontWeight.w500), maxLines: 1, overflow: TextOverflow.ellipsis)),
              Text('$dropPercentage% Drop', style: TextStyle(color: dropPercentage > 70 ? Colors.red : Colors.orange, fontWeight: FontWeight.bold)),
            ],
          ),
          const SizedBox(height: 8),
          LinearProgressIndicator(
            value: dropPercentage / 100,
            backgroundColor: Colors.grey.shade200,
            color: dropPercentage > 70 ? Colors.red : Colors.orange,
            minHeight: 8,
            borderRadius: BorderRadius.circular(4),
          )
        ],
      ),
    );
  }
}
