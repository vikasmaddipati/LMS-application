import 'package:flutter/material.dart';

class ProctoringSetupScreen extends StatefulWidget {
  const ProctoringSetupScreen({super.key});

  @override
  State<ProctoringSetupScreen> createState() => _ProctoringSetupScreenState();
}

class _ProctoringSetupScreenState extends State<ProctoringSetupScreen> {
  bool _cameraReady = false;
  bool _micReady = false;
  bool _termsAccepted = false;

  @override
  void initState() {
    super.initState();
    // Simulate initializing camera and mic permissions
    Future.delayed(const Duration(seconds: 2), () {
      if (mounted) {
        setState(() {
          _cameraReady = true;
          _micReady = true;
        });
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Exam Pre-Check'),
        centerTitle: true,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const Text(
              'Identity & Environment Check',
              style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 8),
            const Text(
              'Please ensure you are in a well-lit room and your face is clearly visible.',
              textAlign: TextAlign.center,
              style: TextStyle(color: Colors.grey),
            ),
            const SizedBox(height: 32),

            // Camera Preview Placeholder
            Container(
              height: 250,
              decoration: BoxDecoration(
                color: Colors.black87,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: _cameraReady ? Colors.green : Colors.orange, width: 2),
              ),
              child: Center(
                child: _cameraReady
                    ? const Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Icon(Icons.camera_alt, color: Colors.white54, size: 48),
                          SizedBox(height: 8),
                          Text('Camera Feed Active', style: TextStyle(color: Colors.white70)),
                        ],
                      )
                    : const CircularProgressIndicator(color: Colors.white),
              ),
            ),

            const SizedBox(height: 32),

            // System Checks
            _buildCheckItem('Camera Permission', _cameraReady),
            _buildCheckItem('Microphone Permission', _micReady),
            _buildCheckItem('Background Noise Level', _micReady), // Simulated
            _buildCheckItem('Browser/App Lockdown', true),

            const SizedBox(height: 24),
            
            // Rules
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: Colors.red.shade50,
                borderRadius: BorderRadius.circular(12),
              ),
              child: const Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Strict Exam Rules:', style: TextStyle(fontWeight: FontWeight.bold, color: Colors.red)),
                  SizedBox(height: 8),
                  Text('• Do not switch tabs or minimize the app.'),
                  Text('• Ensure no other person is in the frame.'),
                  Text('• Your eye movements will be tracked.'),
                  Text('• Audio anomalies will flag your session.'),
                ],
              ),
            ),

            const SizedBox(height: 16),
            CheckboxListTile(
              value: _termsAccepted,
              onChanged: (val) => setState(() => _termsAccepted = val ?? false),
              title: const Text('I agree to the strict proctoring rules and confirm my identity.'),
              controlAffinity: ListTileControlAffinity.leading,
              contentPadding: EdgeInsets.zero,
            ),

            const SizedBox(height: 24),
            ElevatedButton(
              onPressed: (_cameraReady && _micReady && _termsAccepted)
                  ? () {
                      // Navigate to Test Engine
                      // Navigator.pushReplacementNamed(context, '/test-engine');
                    }
                  : null,
              style: ElevatedButton.styleFrom(
                padding: const EdgeInsets.symmetric(vertical: 16),
                backgroundColor: Colors.indigo,
                foregroundColor: Colors.white,
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              ),
              child: const Text('Start Exam', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildCheckItem(String title, bool isReady) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8.0),
      child: Row(
        children: [
          Icon(
            isReady ? Icons.check_circle : Icons.pending,
            color: isReady ? Colors.green : Colors.orange,
          ),
          const SizedBox(width: 12),
          Text(title, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w500)),
        ],
      ),
    );
  }
}
