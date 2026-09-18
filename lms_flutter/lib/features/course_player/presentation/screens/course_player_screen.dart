import 'package:flutter/material.dart';

class CoursePlayerScreen extends StatefulWidget {
  const CoursePlayerScreen({super.key});

  @override
  State<CoursePlayerScreen> createState() => _CoursePlayerScreenState();
}

class _CoursePlayerScreenState extends State<CoursePlayerScreen> with SingleTickerProviderStateMixin {
  late TabController _tabController;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('System Design: Scalability'),
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
      ),
      body: Column(
        children: [
          // Video Player Placeholder
          Container(
            width: double.infinity,
            height: MediaQuery.of(context).size.width * 9 / 16, // 16:9 aspect ratio
            color: Colors.black,
            child: Stack(
              alignment: Alignment.center,
              children: [
                const Icon(Icons.play_circle_fill, color: Colors.white54, size: 64),
                Positioned(
                  bottom: 10,
                  left: 16,
                  right: 16,
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text('12:45 / 45:30', style: TextStyle(color: Colors.white)),
                      Row(
                        children: [
                          IconButton(
                            icon: const Icon(Icons.settings, color: Colors.white),
                            onPressed: () {},
                          ),
                          IconButton(
                            icon: const Icon(Icons.fullscreen, color: Colors.white),
                            onPressed: () {},
                          ),
                        ],
                      )
                    ],
                  ),
                ),
                Positioned(
                  bottom: 0,
                  left: 0,
                  right: 0,
                  child: LinearProgressIndicator(
                    value: 0.3,
                    backgroundColor: Colors.white24,
                    color: Colors.redAccent,
                  ),
                )
              ],
            ),
          ),

          // Tabs
          Container(
            color: Colors.white,
            child: TabBar(
              controller: _tabController,
              labelColor: Colors.indigo,
              unselectedLabelColor: Colors.grey,
              indicatorColor: Colors.indigo,
              tabs: const [
                Tab(text: 'Lectures'),
                Tab(text: 'Q&A (Ask AI)'),
                Tab(text: 'Resources'),
              ],
            ),
          ),

          // Tab Content
          Expanded(
            child: TabBarView(
              controller: _tabController,
              children: [
                _buildLectureList(),
                _buildQandA(),
                _buildResources(),
              ],
            ),
          )
        ],
      ),
    );
  }

  Widget _buildLectureList() {
    return ListView.builder(
      itemCount: 10,
      itemBuilder: (context, index) {
        bool isCurrent = index == 2;
        return ListTile(
          leading: Icon(
            index < 2 ? Icons.check_circle : (isCurrent ? Icons.play_circle_filled : Icons.lock_outline),
            color: index < 2 ? Colors.green : (isCurrent ? Colors.indigo : Colors.grey),
          ),
          title: Text(
            'Lecture ${index + 1}: ${index == 0 ? "Intro" : index == 1 ? "CAP Theorem" : "Load Balancing"}',
            style: TextStyle(fontWeight: isCurrent ? FontWeight.bold : FontWeight.normal),
          ),
          subtitle: const Text('15 mins'),
          tileColor: isCurrent ? Colors.indigo.shade50 : Colors.white,
          onTap: () {},
        );
      },
    );
  }

  Widget _buildQandA() {
    return Padding(
      padding: const EdgeInsets.all(16.0),
      child: Column(
        children: [
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: Colors.blue.shade50,
              borderRadius: BorderRadius.circular(8),
            ),
            child: const Row(
              children: [
                Icon(Icons.auto_awesome, color: Colors.blue),
                SizedBox(width: 8),
                Expanded(child: Text('Stuck? Ask the AI Tutor to explain the current timestamp.')),
              ],
            ),
          ),
          const SizedBox(height: 16),
          Expanded(
            child: ListView(
              children: const [
                ListTile(
                  leading: CircleAvatar(child: Text('D')),
                  title: Text('Why do we need a reverse proxy here?'),
                  subtitle: Text('Instructor: It helps distribute the load evenly across servers. (3 upvotes)'),
                ),
                Divider(),
                ListTile(
                  leading: CircleAvatar(child: Text('S')),
                  title: Text('Can we use Nginx?'),
                  subtitle: Text('Instructor: Yes, Nginx is a great choice for this.'),
                )
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildResources() {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        ListTile(
          leading: const Icon(Icons.picture_as_pdf, color: Colors.red),
          title: const Text('Lecture Slides (PDF)'),
          trailing: const Icon(Icons.download),
          onTap: () {},
        ),
        ListTile(
          leading: const Icon(Icons.code, color: Colors.blue),
          title: const Text('Source Code Repository'),
          trailing: const Icon(Icons.open_in_new),
          onTap: () {},
        )
      ],
    );
  }
}
