import 'package:flutter/material.dart';

class MarketingFunnelScreen extends StatelessWidget {
  const MarketingFunnelScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Marketing Automation & CRM'),
        backgroundColor: Colors.white,
        foregroundColor: Colors.black,
        elevation: 1,
        actions: [
          ElevatedButton.icon(
            onPressed: () {},
            icon: const Icon(Icons.add),
            label: const Text('New Automation Rule'),
            style: ElevatedButton.styleFrom(backgroundColor: Colors.indigo, foregroundColor: Colors.white),
          ),
          const SizedBox(width: 16),
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text('Sales Pipeline', style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold)),
            const SizedBox(height: 8),
            const Text('Drag and drop leads to update their status and trigger automated WhatsApp follow-ups.'),
            const SizedBox(height: 24),
            Expanded(
              child: Row(
                children: [
                  _buildPipelineColumn('New Leads', [
                    _buildLeadCard('Rahul Sharma', 'rahul@example.com', 'Interested in React'),
                    _buildLeadCard('Ananya Patel', 'ananya@example.com', 'Webinar Attendee'),
                  ], Colors.blue),
                  const SizedBox(width: 16),
                  _buildPipelineColumn('Contacted', [
                    _buildLeadCard('Amit Singh', 'amit@example.com', 'Sent WhatsApp Intro'),
                  ], Colors.orange),
                  const SizedBox(width: 16),
                  _buildPipelineColumn('Demo Booked', [
                    _buildLeadCard('Priya Roy', 'priya@example.com', 'Demo at 5 PM'),
                  ], Colors.purple),
                  const SizedBox(width: 16),
                  _buildPipelineColumn('Converted (Paid)', [
                    _buildLeadCard('Karthik N.', 'karthik@example.com', 'Bought Full-Stack Bundle'),
                  ], Colors.green),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildPipelineColumn(String title, List<Widget> leads, Color color) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: Colors.grey.shade200,
          borderRadius: BorderRadius.circular(12),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(title, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                  decoration: BoxDecoration(color: color, borderRadius: BorderRadius.circular(12)),
                  child: Text('${leads.length}', style: const TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.bold)),
                )
              ],
            ),
            const SizedBox(height: 16),
            Expanded(
              child: ListView(
                children: leads,
              ),
            )
          ],
        ),
      ),
    );
  }

  Widget _buildLeadCard(String name, String email, String notes) {
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
      child: Padding(
        padding: const EdgeInsets.all(12.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(name, style: const TextStyle(fontWeight: FontWeight.bold)),
            const SizedBox(height: 4),
            Text(email, style: const TextStyle(fontSize: 12, color: Colors.grey)),
            const SizedBox(height: 8),
            Container(
              padding: const EdgeInsets.all(8),
              decoration: BoxDecoration(color: Colors.yellow.shade50, borderRadius: BorderRadius.circular(4)),
              child: Text(notes, style: TextStyle(fontSize: 12, color: Colors.yellow.shade900)),
            ),
          ],
        ),
      ),
    );
  }
}
