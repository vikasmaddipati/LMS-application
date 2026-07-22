import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:sqflite/sqflite.dart';

abstract class OfflineSyncEvent {}
class SyncLessonOffline extends OfflineSyncEvent {
  final String lessonId;
  final String encryptedVideoUrl;
  SyncLessonOffline(this.lessonId, this.encryptedVideoUrl);
}

class OfflineSyncState {
  final bool isDownloading;
  final double progress;
  final bool isSynced;

  OfflineSyncState({required this.isDownloading, required this.progress, required this.isSynced});
}

class OfflineSyncBloc extends Bloc<OfflineSyncEvent, OfflineSyncState> {
  final Database db;

  OfflineSyncBloc(this.db) : super(OfflineSyncState(isDownloading: false, progress: 0.0, isSynced: false)) {
    on<SyncLessonOffline>((event, emit) async {
      emit(OfflineSyncState(isDownloading: true, progress: 0.1, isSynced: false));
      
      // 1. Download encrypted payload
      // 2. Write key/blob to secure sqlite sandbox
      await db.insert('offline_lessons', {
        'id': event.lessonId,
        'local_path': '/encrypted_storage/${event.lessonId}.drm',
        'synced_at': DateTime.now().toIso8601String(),
      });

      emit(OfflineSyncState(isDownloading: false, progress: 1.0, isSynced: true));
    });
  }
}
