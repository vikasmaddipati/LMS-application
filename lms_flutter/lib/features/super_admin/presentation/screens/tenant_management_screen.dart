import 'package:flutter/material.dart';

class TenantManagementScreen extends StatelessWidget {
  const TenantManagementScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Organizations & Plans'),
        backgroundColor: Colors.white,
        foregroundColor: Colors.black,
        elevation: 1,
        actions: [
          ElevatedButton.icon(
            onPressed: () {},
            icon: const Icon(Icons.add_business),
            label: const Text('New Organization'),
            style: ElevatedButton.styleFrom(backgroundColor: Colors.black87, foregroundColor: Colors.white),
          ),
          const SizedBox(width: 16),
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          children: [
            // Tabs for Orgs vs Plans
            DefaultTabController(
              length: 2,
              child: Expanded(
                child: Column(
                  children: [
                    const TabBar(
                      labelColor: Colors.black,
                      indicatorColor: Colors.black,
                      tabs: [
                        Tab(text: 'Active Organizations'),
                        Tab(text: 'Subscription Plans'),
                      ],
                    ),
                    Expanded(
                      child: TabBarView(
                        children: [
                          _buildOrganizationsList(),
                          _buildPlansList(),
                        ],
                      ),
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

  Widget _buildOrganizationsList() {
    return ListView(
      padding: const EdgeInsets.only(top: 16),
      children: [
        _buildOrgCard('Aakash Institute', 'Enterprise Plan', '1,240 Active', true),
        _buildOrgCard('Physics Wallah Hub', 'Pro Plan', '8,400 Active', true),
        _buildOrgCard('CodeAcademy Local', 'Basic Plan', '150 Active', false), // Suspended
      ],
    );
  }

  Widget _buildOrgCard(String name, String plan, String usage, bool isActive) {
    return Card(
      margin: const EdgeInsets.only(bottom: 16),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: Padding(
        padding: const EdgeInsets.all(20.0),
        child: Row(
          children: [
            CircleAvatar(
              backgroundColor: isActive ? Colors.indigo.shade100 : Colors.grey.shade300,
              radius: 30,
              child: Icon(Icons.business, color: isActive ? Colors.indigo : Colors.grey, size: 30),
            ),
            const SizedBox(width: 24),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(name, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                  const SizedBox(height: 8),
                  Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                        decoration: BoxDecoration(color: Colors.blue.shade50, borderRadius: BorderRadius.circular(4)),
                        child: Text(plan, style: const TextStyle(color: Colors.blue, fontWeight: FontWeight.bold, fontSize: 12)),
                      ),
                      const SizedBox(width: 12),
                      Icon(Icons.people, size: 16, color: Colors.grey.shade600),
                      const SizedBox(width: 4),
                      Text(usage, style: TextStyle(color: Colors.grey.shade600, fontSize: 12)),
                    ],
                  )
                ],
              ),
            ),
            Column(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                  decoration: BoxDecoration(
                    color: isActive ? Colors.green.shade50 : Colors.red.shade50,
                    borderRadius: BorderRadius.circular(20)
                  ),
                  child: Text(
                    isActive ? 'Active' : 'Suspended',
                    style: TextStyle(color: isActive ? Colors.green : Colors.red, fontWeight: FontWeight.bold),
                  ),
                ),
                const SizedBox(height: 12),
                OutlinedButton(onPressed: () {}, child: const Text('Manage Billing')),
              ],
            )
          ],
        ),
      ),
    );
  }

  Widget _buildPlansList() {
    return ListView(
      padding: const EdgeInsets.only(top: 16),
      children: [
        _buildPlanCard('Basic Plan', '₹5,000/mo', 'Max 500 Students\n10 GB Storage\nNo API Access'),
        _buildPlanCard('Pro Plan', '₹15,000/mo', 'Max 5,000 Students\n100 GB Storage\nZoom Integration'),
        _buildPlanCard('Enterprise Plan', 'Custom', 'Unlimited Students\nUnlimited Storage\nWhite-labeling + Custom Domain'),
      ],
    );
  }

  Widget _buildPlanCard(String title, String price, String features) {
    return Card(
      margin: const EdgeInsets.only(bottom: 16),
      child: ListTile(
        contentPadding: const EdgeInsets.all(20),
        title: Text(title, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
        subtitle: Padding(
          padding: const EdgeInsets.only(top: 8.0),
          child: Text(features, style: const TextStyle(height: 1.5)),
        ),
        trailing: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Text(price, style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: Colors.indigo)),
            const SizedBox(height: 8),
            ElevatedButton(onPressed: () {}, child: const Text('Edit Features')),
          ],
        ),
      ),
    );
  }
}
