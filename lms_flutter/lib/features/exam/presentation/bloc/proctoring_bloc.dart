import 'dart:async';
import 'package:equatable/equatable.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:dio/dio.dart';
import 'package:camera/camera.dart';

// --- EVENTS ---
abstract class ProctoringEvent extends Equatable {
  const ProctoringEvent();
  @override
  List<Object?> get props => [];
}

class StartProctoring extends ProctoringEvent {
  final String attemptId;
  const StartProctoring(this.attemptId);
  @override
  List<Object?> get props => [attemptId];
}

class AnalyzeFrame extends ProctoringEvent {}

class StopProctoring extends ProctoringEvent {}

// --- STATES ---
abstract class ProctoringState extends Equatable {
  const ProctoringState();
  @override
  List<Object?> get props => [];
}

class ProctoringInitial extends ProctoringState {}

class ProctoringActive extends ProctoringState {
  final int violationCount;
  final int maxViolations;

  const ProctoringActive({
    required this.violationCount,
    required this.maxViolations,
  });

  @override
  List<Object?> get props => [violationCount, maxViolations];
}

class ProctoringWarningReceived extends ProctoringState {
  final String warningMessage;
  final int currentViolations;

  const ProctoringWarningReceived({
    required this.warningMessage,
    required this.currentViolations,
  });

  @override
  List<Object?> get props => [warningMessage, currentViolations];
}

class ExamTerminatedByProctor extends ProctoringState {
  final String reason;
  const ExamTerminatedByProctor(this.reason);

  @override
  List<Object?> get props => [reason];
}

// --- BLOC ---
class ProctoringBloc extends Bloc<ProctoringEvent, ProctoringState> {
  final Dio dio;
  CameraController? _cameraController;
  Timer? _frameTimer;
  String? _attemptId;
  bool _isProcessingFrame = false;

  ProctoringBloc({required this.dio}) : super(ProctoringInitial()) {
    on<StartProctoring>(_onStartProctoring);
    on<AnalyzeFrame>(_onAnalyzeFrame);
    on<StopProctoring>(_onStopProctoring);
  }

  Future<void> _onStartProctoring(StartProctoring event, Emitter<ProctoringState> emit) async {
    _attemptId = event.attemptId;

    try {
      // 1. Initialize Front Camera
      final cameras = await availableCameras();
      final frontCamera = cameras.firstWhere(
        (c) => c.lensDirection == CameraLensDirection.front,
        orElse: () => cameras.first,
      );

      _cameraController = CameraController(
        frontCamera,
        ResolutionPreset.low,
        enableAudio: false,
        imageFormatGroup: ImageFormatGroup.jpeg,
      );

      await _cameraController!.initialize();

      emit(const ProctoringActive(violationCount: 0, maxViolations: 3));

      // 2. Start Periodic Frame Collector
      _frameTimer = Timer.periodic(const Duration(seconds: 5), (timer) {
        add(AnalyzeFrame());
      });
    } catch (e) {
      // If camera fails (e.g. denied permissions), immediately terminate
      emit(ExamTerminatedByProctor('Camera initialization failed or permission denied: $e'));
    }
  }

  Future<void> _onAnalyzeFrame(AnalyzeFrame event, Emitter<ProctoringState> emit) async {
    if (_cameraController == null || !_cameraController!.value.isInitialized || _isProcessingFrame) {
      return;
    }

    _isProcessingFrame = true;

    try {
      // Capture frame asynchronously
      final XFile picture = await _cameraController!.takePicture();
      
      // Dispatch frame payload
      final formData = FormData.fromMap({
        'attemptId': _attemptId,
        'frame': await MultipartFile.fromFile(picture.path, filename: 'frame.jpg'),
      });

      final response = await dio.post(
        '/api/v1/proctoring/analyze-frame',
        data: formData,
      );

      final data = response.data;
      final status = data['status'];
      final currentViolations = data['currentViolations'];

      if (status == 'TERMINATED_BY_PROCTOR') {
        _frameTimer?.cancel();
        emit(ExamTerminatedByProctor(data['reason'] ?? 'Maximum violations reached.'));
      } else if (status == 'WARNING') {
        emit(ProctoringWarningReceived(
          warningMessage: data['message'] ?? 'Violation detected.',
          currentViolations: currentViolations,
        ));
      } else {
        // Return to active state if compliant
        emit(ProctoringActive(violationCount: currentViolations, maxViolations: 3));
      }
    } catch (e) {
      // Network failure on frame upload, ignore and try again next tick
    } finally {
      _isProcessingFrame = false;
    }
  }

  void _onStopProctoring(StopProctoring event, Emitter<ProctoringState> emit) {
    _frameTimer?.cancel();
    _cameraController?.dispose();
    _cameraController = null;
    emit(ProctoringInitial());
  }

  @override
  Future<void> close() {
    _frameTimer?.cancel();
    _cameraController?.dispose();
    return super.close();
  }
}
