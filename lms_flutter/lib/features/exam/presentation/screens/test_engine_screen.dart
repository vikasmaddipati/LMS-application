import 'dart:async';
import 'package:flutter/material.dart';

class TestEngineScreen extends StatefulWidget {
  const TestEngineScreen({super.key});

  @override
  State<TestEngineScreen> createState() => _TestEngineScreenState();
}

class _TestEngineScreenState extends State<TestEngineScreen> {
  int _timeRemainingSeconds = 3600; // 60 minutes
  Timer? _timer;
  int _currentQuestionIndex = 0;
  
  // Mock questions
  final List<Map<String, dynamic>> _questions = [
    {
      "type": "SINGLE_MCQ",
      "text": "What is the time complexity of searching an element in a balanced Binary Search Tree?",
      "options": ["O(1)", "O(log N)", "O(N)", "O(N log N)"],
    },
    {
      "type": "SINGLE_MCQ",
      "text": "Which layer of the OSI model does the HTTP protocol operate on?",
      "options": ["Network Layer", "Transport Layer", "Session Layer", "Application Layer"],
    },
    {
      "type": "SINGLE_MCQ",
      "text": "What is the output of `typeof null` in JavaScript?",
      "options": ["null", "undefined", "object", "string"],
    }
  ];

  final Map<int, String> _answers = {};
  final Set<int> _flaggedForReview = {};

  @override
  void initState() {
    super.initState();
    _startTimer();
  }

  void _startTimer() {
    _timer = Timer.periodic(const Duration(seconds: 1), (timer) {
      if (_timeRemainingSeconds > 0) {
        setState(() => _timeRemainingSeconds--);
      } else {
        _timer?.cancel();
        _submitExam();
      }
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  void _submitExam() {
    // Navigate to result screen
    // Navigator.pushReplacementNamed(context, '/exam-result');
  }

  String _formatTime(int seconds) {
    int m = seconds ~/ 60;
    int s = seconds % 60;
    return '${m.toString().padLeft(2, '0')}:${s.toString().padLeft(2, '0')}';
  }

  @override
  Widget build(BuildContext context) {
    final question = _questions[_currentQuestionIndex];
    final options = question['options'] as List<String>;

    return Scaffold(
      appBar: AppBar(
        title: const Text('JEE Mains Mock Test 1'),
        automaticallyImplyLeading: false, // Prevent back button during exam
        backgroundColor: Colors.white,
        foregroundColor: Colors.black,
        elevation: 1,
        actions: [
          Center(
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
              margin: const EdgeInsets.only(right: 16),
              decoration: BoxDecoration(
                color: _timeRemainingSeconds < 300 ? Colors.red.shade100 : Colors.grey.shade200,
                borderRadius: BorderRadius.circular(20),
              ),
              child: Row(
                children: [
                  Icon(Icons.timer, size: 18, color: _timeRemainingSeconds < 300 ? Colors.red : Colors.black87),
                  const SizedBox(width: 6),
                  Text(
                    _formatTime(_timeRemainingSeconds),
                    style: TextStyle(
                      fontWeight: FontWeight.bold,
                      color: _timeRemainingSeconds < 300 ? Colors.red : Colors.black87,
                    ),
                  ),
                ],
              ),
            ),
          )
        ],
      ),
      body: Row(
        children: [
          // Main Question Area
          Expanded(
            flex: 3,
            child: Column(
              children: [
                Expanded(
                  child: SingleChildScrollView(
                    padding: const EdgeInsets.all(24),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Text(
                              'Question ${_currentQuestionIndex + 1} of ${_questions.length}',
                              style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: Colors.indigo),
                            ),
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                              decoration: BoxDecoration(color: Colors.green.shade50, borderRadius: BorderRadius.circular(4)),
                              child: const Text('+4 / -1', style: TextStyle(color: Colors.green, fontWeight: FontWeight.bold)),
                            )
                          ],
                        ),
                        const SizedBox(height: 24),
                        Text(
                          question['text'],
                          style: const TextStyle(fontSize: 20, height: 1.5),
                        ),
                        const SizedBox(height: 32),
                        ...options.map((opt) {
                          bool isSelected = _answers[_currentQuestionIndex] == opt;
                          return Padding(
                            padding: const EdgeInsets.only(bottom: 12.0),
                            child: InkWell(
                              onTap: () => setState(() => _answers[_currentQuestionIndex] = opt),
                              borderRadius: BorderRadius.circular(12),
                              child: Container(
                                padding: const EdgeInsets.all(16),
                                decoration: BoxDecoration(
                                  color: isSelected ? Colors.indigo.shade50 : Colors.white,
                                  border: Border.all(
                                    color: isSelected ? Colors.indigo : Colors.grey.shade300,
                                    width: isSelected ? 2 : 1,
                                  ),
                                  borderRadius: BorderRadius.circular(12),
                                ),
                                child: Row(
                                  children: [
                                    Radio<String>(
                                      value: opt,
                                      groupValue: _answers[_currentQuestionIndex],
                                      onChanged: (val) => setState(() => _answers[_currentQuestionIndex] = val!),
                                      activeColor: Colors.indigo,
                                    ),
                                    const SizedBox(width: 8),
                                    Expanded(child: Text(opt, style: const TextStyle(fontSize: 16))),
                                  ],
                                ),
                              ),
                            ),
                          );
                        }),
                      ],
                    ),
                  ),
                ),
                // Bottom Actions
                Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    border: Border(top: BorderSide(color: Colors.grey.shade200)),
                  ),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Row(
                        children: [
                          OutlinedButton.icon(
                            onPressed: () {
                              setState(() {
                                if (_flaggedForReview.contains(_currentQuestionIndex)) {
                                  _flaggedForReview.remove(_currentQuestionIndex);
                                } else {
                                  _flaggedForReview.add(_currentQuestionIndex);
                                }
                              });
                            },
                            icon: Icon(
                              _flaggedForReview.contains(_currentQuestionIndex) ? Icons.flag : Icons.flag_outlined,
                              color: Colors.orange,
                            ),
                            label: const Text('Mark for Review'),
                          ),
                          const SizedBox(width: 12),
                          TextButton(
                            onPressed: () => setState(() => _answers.remove(_currentQuestionIndex)),
                            child: const Text('Clear Response'),
                          ),
                        ],
                      ),
                      Row(
                        children: [
                          if (_currentQuestionIndex > 0)
                            OutlinedButton(
                              onPressed: () => setState(() => _currentQuestionIndex--),
                              child: const Text('Previous'),
                            ),
                          const SizedBox(width: 12),
                          if (_currentQuestionIndex < _questions.length - 1)
                            ElevatedButton(
                              onPressed: () => setState(() => _currentQuestionIndex++),
                              style: ElevatedButton.styleFrom(backgroundColor: Colors.indigo, foregroundColor: Colors.white),
                              child: const Text('Save & Next'),
                            )
                          else
                            ElevatedButton(
                              onPressed: _submitExam,
                              style: ElevatedButton.styleFrom(backgroundColor: Colors.green, foregroundColor: Colors.white),
                              child: const Text('Submit Exam'),
                            ),
                        ],
                      )
                    ],
                  ),
                )
              ],
            ),
          ),

          // Side Palette & Proctoring
          Container(
            width: 280,
            color: Colors.grey.shade50,
            child: Column(
              children: [
                // PiP Proctoring Camera
                Container(
                  height: 180,
                  width: double.infinity,
                  margin: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: Colors.black,
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: const Stack(
                    children: [
                      Center(child: Icon(Icons.person, color: Colors.white24, size: 64)),
                      Positioned(
                        top: 8, right: 8,
                        child: Row(
                          children: [
                            Icon(Icons.fiber_manual_record, color: Colors.red, size: 12),
                            SizedBox(width: 4),
                            Text('REC', style: TextStyle(color: Colors.white, fontSize: 10, fontWeight: FontWeight.bold)),
                          ],
                        ),
                      )
                    ],
                  ),
                ),
                
                const Divider(),
                const Padding(
                  padding: EdgeInsets.all(16.0),
                  child: Text('Question Palette', style: TextStyle(fontWeight: FontWeight.bold)),
                ),
                
                Expanded(
                  child: GridView.builder(
                    padding: const EdgeInsets.symmetric(horizontal: 16),
                    gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                      crossAxisCount: 4,
                      crossAxisSpacing: 8,
                      mainAxisSpacing: 8,
                    ),
                    itemCount: _questions.length,
                    itemBuilder: (context, index) {
                      bool isAnswered = _answers.containsKey(index);
                      bool isFlagged = _flaggedForReview.contains(index);
                      bool isCurrent = _currentQuestionIndex == index;

                      Color bgColor = Colors.white;
                      Color textColor = Colors.black87;
                      Color borderColor = Colors.grey.shade300;

                      if (isAnswered) {
                        bgColor = Colors.green;
                        textColor = Colors.white;
                        borderColor = Colors.green;
                      }
                      if (isFlagged) {
                        bgColor = isAnswered ? Colors.purple : Colors.orange;
                        textColor = Colors.white;
                        borderColor = bgColor;
                      }

                      return InkWell(
                        onTap: () => setState(() => _currentQuestionIndex = index),
                        child: Container(
                          decoration: BoxDecoration(
                            color: bgColor,
                            shape: BoxShape.circle,
                            border: Border.all(
                              color: isCurrent ? Colors.blue : borderColor,
                              width: isCurrent ? 3 : 1,
                            ),
                          ),
                          child: Center(
                            child: Text(
                              '${index + 1}',
                              style: TextStyle(color: textColor, fontWeight: FontWeight.bold),
                            ),
                          ),
                        ),
                      );
                    },
                  ),
                ),
              ],
            ),
          )
        ],
      ),
    );
  }
}
