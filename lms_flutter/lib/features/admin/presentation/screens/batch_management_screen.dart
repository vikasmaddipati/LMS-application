import 'package:flutter/material.dart';

class BatchManagementScreen extends StatelessWidget {
  const BatchManagementScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Batches & Attendance'),
        backgroundColor: Colors.white,
        foregroundColor: Colors.black,
        elevation: 1,
        actions: [
          ElevatedButton.icon(
            onPressed: () {},
            icon: const Icon(Icons.qr_code_scanner),
            label: const Text('Start QR Attendance'),
            style: ElevatedButton.styleFrom(backgroundColor: Colors.indigo, foregroundColor: Colors.white),
          ),
          const SizedBox(width: 16),
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          children: [
            Expanded(
              child: Row(
                children: [
                  // Left List: Batches
                  Expanded(
                    flex: 1,
                    child: Card(
                      elevation: 0,
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12), side: BorderSide(color: Colors.grey.shade300)),
                      child: Column(
                        children: [
                          const Padding(
                            padding: EdgeInsets.all(16.0),
                            child: Text('Active Batches', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
                          ),
                          const Divider(height: 1),
                          Expanded(
                            child: ListView(
                              children: [
                                _buildBatchTile('JEE Target 2026', '120 Students', true),
                                _buildBatchTile('NEET Droppers', '85 Students', false),
                                _buildBatchTile('Foundation Class 10', '200 Students', false),
                              ],
                            ),
                          )
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(width: 24),
                  
                  // Right Details: Student List & Performance
                  Expanded(
                    flex: 2,
                    child: Card(
                      elevation: 0,
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12), side: BorderSide(color: Colors.grey.shade300)),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Padding(
                            padding: EdgeInsets.all(16.0),
                            child: Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text('JEE Target 2026 - Students', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 18)),
                                Text('Avg Attendance: 88%', style: TextStyle(color: Colors.green, fontWeight: FontWeight.bold)),
                              ],
                            ),
                          ),
                          const Divider(height: 1),
                          Expanded(
                            child: ListView(
                              children: [
                                _buildStudentRow('Deekshith J.', '92%', 'Excellent'),
                                _buildStudentRow('Rohan Sharma', '65%', 'Needs Attention'),
                                _buildStudentRow('Priya Roy', '98%', 'Excellent'),
                              ],
                            ),
                          )
                        ],
                      ),
                    ),
                  )
                ],
              ),
            )
          ],
        ),
      ),
    );
  }

  Widget _buildBatchTile(String name, String subtitle, bool isSelected) {
    return ListTile(
      title: Text(name, style: TextStyle(fontWeight: isSelected ? FontWeight.bold : FontWeight.normal)),
      subtitle: Text(subtitle),
      selected: isSelected,
      selectedTileColor: Colors.indigo.shade50,
      onTap: () {},
      trailing: const Icon(Icons.chevron_right),
    );
  }

  Widget _buildStudentRow(String name, String attendance, String status) {
    bool isWarning = status == 'Needs Attention';
    return ListTile(
      leading: const CircleAvatar(child: Icon(Icons.person)),
      title: Text(name, style: const TextStyle(fontWeight: FontWeight.bold)),
      subtitle: Text('Attendance: $attendance'),
      trailing: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
        decoration: BoxDecoration(
          color: isWarning ? Colors.red.shade50 : Colors.green.shade50,
          borderRadius: BorderRadius.circular(12),
        ),
        child: Text(
          status, 
          style: TextStyle(color: isWarning ? Colors.red : Colors.green, fontWeight: FontWeight.bold, fontSize: 12),
        ),
      ),
    );
  }
}
