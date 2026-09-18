import 'package:flutter/material.dart';

class StoreScreen extends StatelessWidget {
  const StoreScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Store & Marketplace'),
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(60),
          child: Padding(
            padding: const EdgeInsets.all(8.0),
            child: TextField(
              decoration: InputDecoration(
                hintText: 'Search for courses, bundles, webinars...',
                prefixIcon: const Icon(Icons.search),
                filled: true,
                fillColor: Colors.white,
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(8),
                  borderSide: BorderSide.none,
                ),
              ),
            ),
          ),
        ),
      ),
      body: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Sidebar filters (Desktop/Web view)
          if (MediaQuery.of(context).size.width > 800)
            Container(
              width: 250,
              color: Colors.white,
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('Filters', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 18)),
                  const SizedBox(height: 16),
                  _buildFilterCategory('Type', ['Recorded Courses', 'Live Classes', 'Test Series', 'Bundles']),
                  const Divider(),
                  _buildFilterCategory('Category', ['Engineering', 'Medical', 'UPSC', 'IT & Software']),
                  const Divider(),
                  _buildFilterCategory('Price', ['Free', 'Paid', 'EMI Available']),
                ],
              ),
            ),
            
          // Main content grid
          Expanded(
            child: GridView.builder(
              padding: const EdgeInsets.all(16),
              gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: MediaQuery.of(context).size.width > 800 ? 3 : 1,
                childAspectRatio: 0.85,
                crossAxisSpacing: 16,
                mainAxisSpacing: 16,
              ),
              itemCount: 10,
              itemBuilder: (context, index) {
                return _buildStoreItemCard(context, index);
              },
            ),
          )
        ],
      ),
    );
  }

  Widget _buildFilterCategory(String title, List<String> options) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(title, style: const TextStyle(fontWeight: FontWeight.bold)),
        const SizedBox(height: 8),
        ...options.map((opt) => Row(
          children: [
            Checkbox(value: false, onChanged: (v) {}),
            Text(opt),
          ],
        )),
      ],
    );
  }

  Widget _buildStoreItemCard(BuildContext context, int index) {
    return Card(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      clipBehavior: Clip.antiAlias,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            height: 120,
            color: Colors.indigo.shade100,
            child: const Center(child: Icon(Icons.menu_book, size: 48, color: Colors.indigo)),
          ),
          Padding(
            padding: const EdgeInsets.all(12.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                  decoration: BoxDecoration(color: Colors.orange.shade100, borderRadius: BorderRadius.circular(4)),
                  child: const Text('BESTSELLER', style: TextStyle(fontSize: 10, color: Colors.orange, fontWeight: FontWeight.bold)),
                ),
                const SizedBox(height: 8),
                const Text('Complete Full-Stack Web Development Bootcamp', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16), maxLines: 2),
                const SizedBox(height: 4),
                const Text('By Dr. Angela Yu', style: TextStyle(color: Colors.grey, fontSize: 12)),
                const SizedBox(height: 8),
                Row(
                  children: [
                    const Icon(Icons.star, color: Colors.amber, size: 16),
                    const Text(' 4.8 (12,403)'),
                  ],
                ),
                const SizedBox(height: 12),
                const Row(
                  children: [
                    Text('₹3,499', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 18)),
                    SizedBox(width: 8),
                    Text('₹8,999', style: TextStyle(color: Colors.grey, decoration: TextDecoration.lineThrough, fontSize: 12)),
                  ],
                ),
                const SizedBox(height: 12),
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton(
                    onPressed: () {},
                    style: ElevatedButton.styleFrom(backgroundColor: Colors.indigo, foregroundColor: Colors.white),
                    child: const Text('Add to Cart'),
                  ),
                )
              ],
            ),
          )
        ],
      ),
    );
  }
}
