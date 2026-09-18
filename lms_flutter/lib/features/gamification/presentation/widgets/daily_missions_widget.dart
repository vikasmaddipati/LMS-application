import 'package:flutter/material.dart';

class DailyMissionsWidget extends StatefulWidget {
  const DailyMissionsWidget({super.key});

  @override
  State<DailyMissionsWidget> createState() => _DailyMissionsWidgetState();
}

class _DailyMissionsWidgetState extends State<DailyMissionsWidget> {
  // Mock data
  List<Map<String, dynamic>> missions = [
    {
      "id": "1",
      "title": "Complete 1 Lesson on System Design",
      "xp": 50,
      "isCompleted": true,
    },
    {
      "id": "2",
      "title": "Solve 1 Doubt using AI Tutor",
      "xp": 30,
      "isCompleted": false,
    },
    {
      "id": "3",
      "title": "Achieve > 80% on Daily Speed Quiz",
      "xp": 75,
      "isCompleted": false,
    },
  ];

  @override
  Widget build(BuildContext context) {
    return Column(
      children: missions.map((mission) {
        bool isCompleted = mission['isCompleted'];
        return Card(
          margin: const EdgeInsets.only(bottom: 12),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
          child: ListTile(
            contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            leading: CircleAvatar(
              backgroundColor: isCompleted ? Colors.green.withOpacity(0.2) : Colors.orange.withOpacity(0.2),
              child: Icon(
                isCompleted ? Icons.check : Icons.star_outline,
                color: isCompleted ? Colors.green : Colors.orange,
              ),
            ),
            title: Text(
              mission['title'],
              style: TextStyle(
                fontWeight: FontWeight.w600,
                decoration: isCompleted ? TextDecoration.lineThrough : null,
                color: isCompleted ? Colors.grey : null,
              ),
            ),
            trailing: Text(
              '+${mission['xp']} XP',
              style: TextStyle(
                color: isCompleted ? Colors.grey : Colors.orange,
                fontWeight: FontWeight.bold,
              ),
            ),
            onTap: isCompleted ? null : () {
              // Usually calls Bloc/Cubit to complete mission via backend
              setState(() {
                mission['isCompleted'] = true;
              });
              ScaffoldMessenger.of(context).showSnackBar(
                SnackBar(content: Text('Claimed ${mission['xp']} XP!')),
              );
            },
          ),
        );
      }).toList(),
    );
  }
}
