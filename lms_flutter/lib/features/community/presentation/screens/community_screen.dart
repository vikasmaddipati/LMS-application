import 'package:flutter/material.dart';

class CommunityScreen extends StatelessWidget {
  const CommunityScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return DefaultTabController(
      length: 3,
      child: Scaffold(
        appBar: AppBar(
          title: const Text('Community'),
          actions: [
            IconButton(icon: const Icon(Icons.search), onPressed: () {}),
            IconButton(icon: const Icon(Icons.person_add), onPressed: () {}),
          ],
          bottom: const TabBar(
            tabs: [
              Tab(text: 'Chats'),
              Tab(text: 'Study Groups'),
              Tab(text: 'Debate Rooms'),
            ],
          ),
        ),
        body: TabBarView(
          children: [
            _buildChatsList(),
            _buildStudyGroups(),
            _buildDebateRooms(),
          ],
        ),
        floatingActionButton: FloatingActionButton(
          onPressed: () {},
          backgroundColor: Colors.indigo,
          child: const Icon(Icons.message, color: Colors.white),
        ),
      ),
    );
  }

  Widget _buildChatsList() {
    return ListView.builder(
      itemCount: 8,
      itemBuilder: (context, index) {
        return ListTile(
          leading: CircleAvatar(
            backgroundColor: Colors.primaries[index % Colors.primaries.length],
            child: const Icon(Icons.person, color: Colors.white),
          ),
          title: Text('Peer Student ${index + 1}', style: const TextStyle(fontWeight: FontWeight.bold)),
          subtitle: const Text('Are we supposed to submit the assignment in PDF or Word?'),
          trailing: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Text('10:45 AM', style: TextStyle(color: Colors.grey, fontSize: 12)),
              if (index < 2)
                Container(
                  margin: const EdgeInsets.only(top: 4),
                  padding: const EdgeInsets.all(6),
                  decoration: const BoxDecoration(color: Colors.green, shape: BoxShape.circle),
                  child: const Text('2', style: TextStyle(color: Colors.white, fontSize: 10, fontWeight: FontWeight.bold)),
                )
            ],
          ),
        );
      },
    );
  }

  Widget _buildStudyGroups() {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        _buildGroupCard(
          title: 'JEE 2026 Achievers (Physics)',
          members: 245,
          lastMsg: 'Dr. Verma: Here are the notes for today.',
          isJoined: true,
        ),
        _buildGroupCard(
          title: 'React Developers Bootcamp',
          members: 1042,
          lastMsg: 'Admin: Next live class is at 6 PM!',
          isJoined: true,
        ),
        _buildGroupCard(
          title: 'UPSC Answer Writing Practice',
          members: 450,
          lastMsg: 'Join group to view messages',
          isJoined: false,
        ),
      ],
    );
  }

  Widget _buildGroupCard({required String title, required int members, required String lastMsg, required bool isJoined}) {
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: ListTile(
        contentPadding: const EdgeInsets.all(16),
        leading: Container(
          width: 50,
          height: 50,
          decoration: BoxDecoration(
            color: Colors.indigo.shade100,
            borderRadius: BorderRadius.circular(12),
          ),
          child: const Icon(Icons.groups, color: Colors.indigo),
        ),
        title: Text(title, style: const TextStyle(fontWeight: FontWeight.bold)),
        subtitle: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const SizedBox(height: 4),
            Text('$members Members', style: const TextStyle(color: Colors.blue, fontWeight: FontWeight.bold, fontSize: 12)),
            const SizedBox(height: 4),
            Text(lastMsg, maxLines: 1, overflow: TextOverflow.ellipsis),
          ],
        ),
        trailing: isJoined 
          ? const Icon(Icons.chevron_right)
          : OutlinedButton(onPressed: () {}, child: const Text('Join')),
      ),
    );
  }

  Widget _buildDebateRooms() {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            gradient: const LinearGradient(colors: [Colors.deepPurple, Colors.purpleAccent]),
            borderRadius: BorderRadius.circular(16),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                    decoration: BoxDecoration(color: Colors.red, borderRadius: BorderRadius.circular(4)),
                    child: const Text('LIVE', style: TextStyle(color: Colors.white, fontSize: 10, fontWeight: FontWeight.bold)),
                  ),
                  const SizedBox(width: 8),
                  const Text('1.2k Listening', style: TextStyle(color: Colors.white70)),
                ],
              ),
              const SizedBox(height: 16),
              const Text('Debate: Will AI Replace Software Engineers by 2030?', style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold)),
              const SizedBox(height: 16),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Row(
                    children: [
                      CircleAvatar(backgroundColor: Colors.white, child: Text('A')),
                      SizedBox(width: -10),
                      CircleAvatar(backgroundColor: Colors.grey, child: Text('B')),
                      SizedBox(width: -10),
                      CircleAvatar(backgroundColor: Colors.orange, child: Text('C')),
                      SizedBox(width: 8),
                      Text('+ 12 Speakers', style: TextStyle(color: Colors.white70, fontSize: 12)),
                    ],
                  ),
                  ElevatedButton(
                    onPressed: () {},
                    style: ElevatedButton.styleFrom(backgroundColor: Colors.white, foregroundColor: Colors.deepPurple),
                    child: const Text('Join Stage'),
                  )
                ],
              )
            ],
          ),
        )
      ],
    );
  }
}
