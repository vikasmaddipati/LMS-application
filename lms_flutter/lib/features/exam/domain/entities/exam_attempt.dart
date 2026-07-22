import 'package:equatable/equatable.dart';

class ExamAttempt extends Equatable {
  final String id;
  final String examId;
  final int remainingSeconds;
  final Map<String, String> answers;
  final List<String> flagged;

  const ExamAttempt({
    required this.id,
    required this.examId,
    required this.remainingSeconds,
    this.answers = const {},
    this.flagged = const [],
  });

  @override
  List<Object?> get props => [id, examId, remainingSeconds, answers, flagged];
}
