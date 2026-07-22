import 'dart:async';
import 'package:equatable/equatable.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:dio/dio.dart';

// --- EVENTS ---
abstract class ExamEvent extends Equatable {
  const ExamEvent();
  @override
  List<Object?> get props => [];
}

class StartOrResumeExam extends ExamEvent {
  final String attemptId;
  const StartOrResumeExam(this.attemptId);
  @override
  List<Object?> get props => [attemptId];
}

class SelectOptionEvent extends ExamEvent {
  final String questionId;
  final String optionId;
  const SelectOptionEvent({required this.questionId, required this.optionId});
  @override
  List<Object?> get props => [questionId, optionId];
}

class MarkForReviewEvent extends ExamEvent {
  final String questionId;
  const MarkForReviewEvent(this.questionId);
  @override
  List<Object?> get props => [questionId];
}

class TickTimerEvent extends ExamEvent {}

class SubmitExamEvent extends ExamEvent {
  final String attemptId;
  const SubmitExamEvent(this.attemptId);
  @override
  List<Object?> get props => [attemptId];
}

// --- STATES ---
abstract class ExamState extends Equatable {
  const ExamState();
  @override
  List<Object?> get props => [];
}

class ExamInitial extends ExamState {}
class ExamLoading extends ExamState {}

class ExamActive extends ExamState {
  final String attemptId;
  final Map<String, String> selectedOptions; // questionId -> optionId
  final Set<String> reviewFlagged;           // Set of questionIds
  final int remainingSeconds;

  const ExamActive({
    required this.attemptId,
    this.selectedOptions = const {},
    this.reviewFlagged = const {},
    required this.remainingSeconds,
  });

  ExamActive copyWith({
    Map<String, String>? selectedOptions,
    Set<String>? reviewFlagged,
    int? remainingSeconds,
  }) {
    return ExamActive(
      attemptId: attemptId,
      selectedOptions: selectedOptions ?? this.selectedOptions,
      reviewFlagged: reviewFlagged ?? this.reviewFlagged,
      remainingSeconds: remainingSeconds ?? this.remainingSeconds,
    );
  }

  @override
  List<Object?> get props => [attemptId, selectedOptions, reviewFlagged, remainingSeconds];
}

class ExamSubmitted extends ExamState {}
class ExamError extends ExamState {
  final String message;
  const ExamError(this.message);
  @override
  List<Object?> get props => [message];
}

// --- BLOC ---
class ExamBloc extends Bloc<ExamEvent, ExamState> {
  final Dio dio;
  Timer? _timer;

  ExamBloc({required this.dio}) : super(ExamInitial()) {
    on<StartOrResumeExam>(_onStartOrResume);
    on<SelectOptionEvent>(_onSelectOption);
    on<MarkForReviewEvent>(_onMarkForReview);
    on<TickTimerEvent>(_onTickTimer);
    on<SubmitExamEvent>(_onSubmitExam);
  }

  Future<void> _onStartOrResume(StartOrResumeExam event, Emitter<ExamState> emit) async {
    emit(ExamLoading());
    try {
      // 1. Fetch State from Redis via Backend
      final response = await dio.get('/api/v1/exams/attempts/${event.attemptId}/state');
      final data = response.data;

      final remainingSeconds = data['remainingSeconds'] ?? 7200; // Default 2 hours
      final selectedOptions = Map<String, String>.from(data['answers'] ?? {});
      final reviewFlagged = Set<String>.from(data['flagged'] ?? []);

      emit(ExamActive(
        attemptId: event.attemptId,
        selectedOptions: selectedOptions,
        reviewFlagged: reviewFlagged,
        remainingSeconds: remainingSeconds,
      ));

      // 2. Start high-precision ticker
      _timer?.cancel();
      _timer = Timer.periodic(const Duration(seconds: 1), (timer) {
        add(TickTimerEvent());
      });

    } catch (e) {
      emit(ExamError(e.toString()));
    }
  }

  void _onTickTimer(TickTimerEvent event, Emitter<ExamState> emit) {
    if (state is ExamActive) {
      final activeState = state as ExamActive;
      if (activeState.remainingSeconds > 0) {
        emit(activeState.copyWith(remainingSeconds: activeState.remainingSeconds - 1));
        
        // Every 30 seconds, background sync to Redis to prevent data loss
        if (activeState.remainingSeconds % 30 == 0) {
          _syncStateToRedis(activeState);
        }
      } else {
        // Auto-submit when time is up
        _timer?.cancel();
        add(SubmitExamEvent(activeState.attemptId));
      }
    }
  }

  void _onSelectOption(SelectOptionEvent event, Emitter<ExamState> emit) {
    if (state is ExamActive) {
      final activeState = state as ExamActive;
      final newOptions = Map<String, String>.from(activeState.selectedOptions);
      newOptions[event.questionId] = event.optionId;
      
      final newState = activeState.copyWith(selectedOptions: newOptions);
      emit(newState);
      
      // Instant dispatch on user interaction
      _syncStateToRedis(newState);
    }
  }

  void _onMarkForReview(MarkForReviewEvent event, Emitter<ExamState> emit) {
    if (state is ExamActive) {
      final activeState = state as ExamActive;
      final newFlags = Set<String>.from(activeState.reviewFlagged);
      
      if (newFlags.contains(event.questionId)) {
        newFlags.remove(event.questionId);
      } else {
        newFlags.add(event.questionId);
      }
      
      final newState = activeState.copyWith(reviewFlagged: newFlags);
      emit(newState);
      
      // Instant dispatch
      _syncStateToRedis(newState);
    }
  }

  Future<void> _onSubmitExam(SubmitExamEvent event, Emitter<ExamState> emit) async {
    _timer?.cancel();
    emit(ExamLoading());
    try {
      await dio.post('/api/v1/exams/attempts/${event.attemptId}/submit');
      emit(ExamSubmitted());
    } catch (e) {
      emit(ExamError('Failed to submit exam: $e'));
    }
  }

  Future<void> _syncStateToRedis(ExamActive activeState) async {
    try {
      await dio.post(
        '/api/v1/exams/attempts/${activeState.attemptId}/sync',
        data: {
          'answers': activeState.selectedOptions,
          'flagged': activeState.reviewFlagged.toList(),
          'remainingSeconds': activeState.remainingSeconds,
        },
      );
    } catch (e) {
      // Background sync failure - ideally log to a Crashlytics/Sentry system
      // Do not interrupt the UI thread.
    }
  }

  @override
  Future<void> close() {
    _timer?.cancel();
    return super.close();
  }
}
