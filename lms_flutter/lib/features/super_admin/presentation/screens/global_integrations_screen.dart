import 'package:flutter/material.dart';

class GlobalIntegrationsScreen extends StatelessWidget {
  const GlobalIntegrationsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Global Integrations & API Keys'),
        backgroundColor: Colors.white,
        foregroundColor: Colors.black,
        elevation: 1,
      ),
      body: ListView(
        padding: const EdgeInsets.all(24.0),
        children: [
          const Text('Configure platform-wide services. Organizations inherit these unless they provide their own in white-label mode.', style: TextStyle(color: Colors.grey)),
          const SizedBox(height: 24),
          _buildIntegrationSection('Video Conferencing', [
            _buildApiKeyField('Zoom Client ID', '**********8a2b'),
            _buildApiKeyField('Zoom Client Secret', '************************'),
            _buildApiKeyField('LiveKit URL', 'wss://lms-livekit.example.com'),
            _buildApiKeyField('LiveKit API Key', '**********'),
          ]),
          const SizedBox(height: 32),
          _buildIntegrationSection('Payments (Platform Default)', [
            _buildApiKeyField('Razorpay Key ID', 'rzp_live_**********'),
            _buildApiKeyField('Razorpay Key Secret', '************************'),
          ]),
          const SizedBox(height: 32),
          _buildIntegrationSection('Storage & CDN', [
            _buildApiKeyField('AWS S3 Bucket Name', 'lms-enterprise-assets-prod'),
            _buildApiKeyField('AWS Access Key ID', 'AKIAIOSFODNN7EXAMPLE'),
            _buildApiKeyField('AWS Secret Access Key', '************************'),
          ]),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () {},
        backgroundColor: Colors.black87,
        label: const Text('Save Configuration', style: TextStyle(color: Colors.white)),
        icon: const Icon(Icons.save, color: Colors.white),
      ),
    );
  }

  Widget _buildIntegrationSection(String title, List<Widget> fields) {
    return Card(
      elevation: 0,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12), side: BorderSide(color: Colors.grey.shade300)),
      child: Padding(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(title, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
            const Divider(height: 32),
            ...fields,
          ],
        ),
      ),
    );
  }

  Widget _buildApiKeyField(String label, String placeholder) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 16.0),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.center,
        children: [
          Expanded(
            flex: 1,
            child: Text(label, style: const TextStyle(fontWeight: FontWeight.w500)),
          ),
          Expanded(
            flex: 2,
            child: TextField(
              decoration: InputDecoration(
                hintText: placeholder,
                border: const OutlineInputBorder(),
                isDense: true,
                suffixIcon: IconButton(icon: const Icon(Icons.visibility_off), onPressed: () {}),
              ),
              obscureText: true,
            ),
          )
        ],
      ),
    );
  }
}
