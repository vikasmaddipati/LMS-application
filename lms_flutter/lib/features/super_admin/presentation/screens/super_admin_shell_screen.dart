import 'package:flutter/material.dart';
import 'system_monitoring_screen.dart';
import 'tenant_management_screen.dart';
import 'global_integrations_screen.dart';

class SuperAdminShellScreen extends StatefulWidget {
  const SuperAdminShellScreen({super.key});

  @override
  State<SuperAdminShellScreen> createState() => _SuperAdminShellScreenState();
}

class _SuperAdminShellScreenState extends State<SuperAdminShellScreen> {
  int _selectedIndex = 0;

  final List<Widget> _screens = [
    const SystemMonitoringScreen(),
    const TenantManagementScreen(),
    const GlobalIntegrationsScreen(),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Row(
        children: [
          // Persistent Sidebar
          NavigationRail(
            extended: MediaQuery.of(context).size.width > 800,
            backgroundColor: Colors.black87,
            unselectedIconTheme: const IconThemeData(color: Colors.white54, opacity: 1),
            unselectedLabelTextStyle: const TextStyle(color: Colors.white54),
            selectedIconTheme: const IconThemeData(color: Colors.cyanAccent),
            selectedLabelTextStyle: const TextStyle(color: Colors.cyanAccent, fontWeight: FontWeight.bold),
            selectedIndex: _selectedIndex,
            onDestinationSelected: (int index) {
              setState(() {
                _selectedIndex = index;
              });
            },
            leading: Padding(
              padding: const EdgeInsets.all(16.0),
              child: Row(
                children: [
                  const Icon(Icons.admin_panel_settings, color: Colors.cyanAccent, size: 32),
                  if (MediaQuery.of(context).size.width > 800) ...[
                    const SizedBox(width: 12),
                    const Text('Super Admin', style: TextStyle(color: Colors.white, fontSize: 20, fontWeight: FontWeight.bold)),
                  ]
                ],
              ),
            ),
            destinations: const [
              NavigationRailDestination(
                icon: Icon(Icons.monitor_heart_outlined),
                selectedIcon: Icon(Icons.monitor_heart),
                label: Text('System Health'),
              ),
              NavigationRailDestination(
                icon: Icon(Icons.business_outlined),
                selectedIcon: Icon(Icons.business),
                label: Text('Organizations'),
              ),
              NavigationRailDestination(
                icon: Icon(Icons.api_outlined),
                selectedIcon: Icon(Icons.api),
                label: Text('Integrations'),
              ),
            ],
          ),
          // Main Content Area
          Expanded(
            child: Container(
              color: Colors.grey.shade100,
              child: _screens[_selectedIndex],
            ),
          )
        ],
      ),
    );
  }
}
