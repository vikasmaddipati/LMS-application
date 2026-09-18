import 'package:flutter/material.dart';

class LeaderboardPreviewWidget extends StatelessWidget {
  const LeaderboardPreviewWidget({super.key});

  @override
  Widget build(BuildContext context) {
    // Mock data
    final leaderboard = [
      {"rank": 1, "name": "Deekshith J.", "xp": 3450, "title": "Master II"},
      {"rank": 2, "name": "Priya Sharma", "xp": 3120, "title": "Scholar I"},
      {"rank": 3, "name": "Rahul Verma", "xp": 2890, "title": "Scholar I"},
    ];

    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: Colors.grey.shade200),
      ),
      child: Column(
        children: [
          ...leaderboard.map((user) => ListTile(
            leading: CircleAvatar(
              backgroundColor: user['rank'] == 1 ? Colors.amber : Colors.grey.shade200,
              child: Text(
                '#${user['rank']}',
                style: TextStyle(
                  color: user['rank'] == 1 ? Colors.white : Colors.black87,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ),
            title: Text(user['name'] as String, style: const TextStyle(fontWeight: FontWeight.bold)),
            subtitle: Text(user['title'] as String),
            trailing: Text(
              '${user['xp']} XP',
              style: const TextStyle(fontWeight: FontWeight.bold, color: Colors.blueAccent),
            ),
          )),
          const Divider(height: 1),
          TextButton(
            onPressed: () {
              // Navigate to full leaderboard
            },
            child: const Text('View Full Leaderboard'),
          )
        ],
      ),
    );
  }
}
