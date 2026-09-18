import 'package:flutter/material.dart';

class AssignmentScreen extends StatefulWidget {
  const AssignmentScreen({super.key});

  @override
  State<AssignmentScreen> createState() => _AssignmentScreenState();
}

class _AssignmentScreenState extends State<AssignmentScreen> {
  String? _uploadedFileName;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Assignment Submission'),
        backgroundColor: Colors.white,
        foregroundColor: Colors.black,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
              decoration: BoxDecoration(color: Colors.red.shade50, borderRadius: BorderRadius.circular(20)),
              child: const Text('Due: Tomorrow, 11:59 PM', style: TextStyle(color: Colors.red, fontWeight: FontWeight.bold)),
            ),
            const SizedBox(height: 16),
            const Text('Final Project: Scalable Architecture Design', style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold)),
            const SizedBox(height: 8),
            const Text('Course: Full-Stack Web Development Bootcamp', style: TextStyle(color: Colors.grey)),
            
            const SizedBox(height: 32),
            const Text('Instructions', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
            const SizedBox(height: 8),
            const Text(
              'Please design a scalable architecture for a real-time chat application like WhatsApp. '
              'Your submission must include:\n\n'
              '1. High-level architecture diagram (PDF or Image)\n'
              '2. Choice of database and caching layer\n'
              '3. Explanation of how you handle real-time WebSockets',
              style: TextStyle(height: 1.5),
            ),
            
            const SizedBox(height: 24),
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: Colors.blue.shade50,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: Colors.blue.shade200),
              ),
              child: Row(
                children: [
                  const Icon(Icons.picture_as_pdf, color: Colors.blue),
                  const SizedBox(width: 12),
                  const Expanded(child: Text('Rubric_and_Guidelines.pdf', style: TextStyle(fontWeight: FontWeight.bold))),
                  IconButton(icon: const Icon(Icons.download), onPressed: () {}),
                ],
              ),
            ),

            const SizedBox(height: 32),
            const Text('Your Submission', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
            const SizedBox(height: 16),

            // Upload Area
            InkWell(
              onTap: () {
                setState(() => _uploadedFileName = "my_architecture_design.pdf");
              },
              borderRadius: BorderRadius.circular(12),
              child: Container(
                width: double.infinity,
                padding: const EdgeInsets.all(32),
                decoration: BoxDecoration(
                  color: Colors.grey.shade50,
                  border: Border.all(color: Colors.grey.shade300, style: BorderStyle.solid),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Column(
                  children: [
                    Icon(
                      _uploadedFileName != null ? Icons.check_circle : Icons.upload_file,
                      size: 48,
                      color: _uploadedFileName != null ? Colors.green : Colors.grey,
                    ),
                    const SizedBox(height: 16),
                    Text(
                      _uploadedFileName ?? 'Tap to upload PDF, Image, or Video',
                      style: TextStyle(
                        fontWeight: FontWeight.bold,
                        color: _uploadedFileName != null ? Colors.green : Colors.black87,
                      ),
                    ),
                    if (_uploadedFileName == null)
                      const Text('Max size: 50MB', style: TextStyle(color: Colors.grey)),
                  ],
                ),
              ),
            ),

            const SizedBox(height: 32),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: _uploadedFileName != null ? () {} : null,
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.indigo,
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(vertical: 16),
                ),
                child: const Text('Submit Assignment', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
              ),
            )
          ],
        ),
      ),
    );
  }
}
