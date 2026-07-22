import 'package:equatable/equatable.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:dio/dio.dart';

// --- EVENTS ---
abstract class VideoPlayerEvent extends Equatable {
  const VideoPlayerEvent();
  @override
  List<Object?> get props => [];
}

class LoadLessonVideo extends VideoPlayerEvent {
  final String lessonId;
  final String videoUrl;
  final String? drmKeyId;

  const LoadLessonVideo({
    required this.lessonId,
    required this.videoUrl,
    this.drmKeyId,
  });

  @override
  List<Object?> get props => [lessonId, videoUrl, drmKeyId];
}

// --- STATES ---
abstract class VideoPlayerState extends Equatable {
  const VideoPlayerState();
  @override
  List<Object?> get props => [];
}

class VideoPlayerInitial extends VideoPlayerState {}
class VideoPlayerLoading extends VideoPlayerState {}

class VideoPlayerReady extends VideoPlayerState {
  final String videoUrl;
  final String? decryptedDrmKey;

  const VideoPlayerReady({
    required this.videoUrl,
    this.decryptedDrmKey,
  });

  @override
  List<Object?> get props => [videoUrl, decryptedDrmKey];
}

class VideoPlayerError extends VideoPlayerState {
  final String message;
  const VideoPlayerError(this.message);

  @override
  List<Object?> get props => [message];
}

// --- BLOC ---
class VideoPlayerBloc extends Bloc<VideoPlayerEvent, VideoPlayerState> {
  final Dio dio;

  VideoPlayerBloc({required this.dio}) : super(VideoPlayerInitial()) {
    on<LoadLessonVideo>(_onLoadLessonVideo);
  }

  Future<void> _onLoadLessonVideo(
      LoadLessonVideo event, Emitter<VideoPlayerState> emit) async {
    emit(VideoPlayerLoading());

    try {
      String? decryptedKey;

      if (event.drmKeyId != null) {
        // Fetch DRM Key from backend
        final response = await dio.get('/api/v1/media/drm/${event.lessonId}');
        
        // Assume response.data['key'] is the decrypted key for AES-128
        decryptedKey = response.data['key']; 
      }

      emit(VideoPlayerReady(
        videoUrl: event.videoUrl,
        decryptedDrmKey: decryptedKey,
      ));
    } on DioException catch (e) {
      if (e.response?.statusCode == 403) {
        emit(const VideoPlayerError('Access Denied: Not enrolled in this course.'));
      } else {
        emit(VideoPlayerError('Network Error: ${e.message}'));
      }
    } catch (e) {
      emit(VideoPlayerError('Failed to load video: $e'));
    }
  }
}
