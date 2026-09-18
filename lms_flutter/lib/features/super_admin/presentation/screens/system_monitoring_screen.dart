import 'package:flutter/material.dart';

class SystemMonitoringScreen extends StatelessWidget {
  const SystemMonitoringScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Global System Health'),
        backgroundColor: Colors.white,
        foregroundColor: Colors.black,
        elevation: 1,
        actions: [
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            margin: const EdgeInsets.only(right: 16, top: 8, bottom: 8),
            decoration: BoxDecoration(color: Colors.green.shade50, borderRadius: BorderRadius.circular(20)),
            child: const Row(
              children: [
                Icon(Icons.check_circle, color: Colors.green, size: 16),
                SizedBox(width: 8),
                Text('All Systems Operational', style: TextStyle(color: Colors.green, fontWeight: FontWeight.bold)),
              ],
            ),
          )
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                _buildResourceCard('CPU Usage', '42%', Icons.memory, Colors.blue),
                const SizedBox(width: 16),
                _buildResourceCard('Memory Usage', '68%', Icons.sd_storage, Colors.purple),
                const SizedBox(width: 16),
                _buildResourceCard('Live Users', '12,403', Icons.people, Colors.orange),
                const SizedBox(width: 16),
                _buildResourceCard('S3 Storage', '4.2 TB', Icons.cloud, Colors.cyan),
              ],
            ),
            const SizedBox(height: 24),
            
            const Text('Recent Error Logs', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
            const SizedBox(height: 16),
            Card(
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              child: ListView(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                children: [
                  _buildLogItem('Error processing Razorpay webhook for tenant id: 4a2b', '10 mins ago', true),
                  const Divider(height: 1),
                  _buildLogItem('S3 upload timeout in CourseManagement', '1 hr ago', false),
                  const Divider(height: 1),
                  _buildLogItem('LiveKit token generation failed for userId: 9182', '2 hrs ago', true),
                ],
              ),
            )
          ],
        ),
      ),
    );
  }

  Widget _buildResourceCard(String title, String value, IconData icon, Color color) {
    return Expanded(
      child: Card(
        elevation: 2,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
        child: Padding(
          padding: const EdgeInsets.all(24.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Icon(icon, color: color, size: 32),
              const SizedBox(height: 16),
              Text(value, style: const TextStyle(fontSize: 28, fontWeight: FontWeight.bold)),
              const SizedBox(height: 4),
              Text(title, style: TextStyle(color: Colors.grey.shade600)),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildLogItem(String message, String time, bool isCritical) {
    return ListTile(
      leading: Icon(
        isCritical ? Icons.error : Icons.warning,
        color: isCritical ? Colors.red : Colors.orange,
      ),
      title: Text(message, style: const TextStyle(fontFamily: 'monospace')),
      trailing: Text(time, style: TextStyle(color: Colors.grey.shade500)),
    );
  }
}
