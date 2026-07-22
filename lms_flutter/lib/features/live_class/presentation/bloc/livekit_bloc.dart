import 'dart:async';
import 'package:equatable/equatable.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:livekit_client/livekit_client.dart';
import '../../domain/repositories/live_class_repository.dart';

// --- EVENTS ---
abstract class LiveKitEvent extends Equatable {
  const LiveKitEvent();
  @override
  List<Object?> get props => [];
}

class JoinLiveRoom extends LiveKitEvent {
  final String roomId;
  final String userDisplayName;

  const JoinLiveRoom({required this.roomId, required this.userDisplayName});

  @override
  List<Object?> get props => [roomId, userDisplayName];
}

class ToggleMicrophone extends LiveKitEvent {}
class ToggleCamera extends LiveKitEvent {}
class ToggleScreenShare extends LiveKitEvent {}
class RaiseHandEvent extends LiveKitEvent {}
class LeaveLiveRoom extends LiveKitEvent {}

// Internal events for Room callbacks
class _RoomUpdated extends LiveKitEvent {
  final Room room;
  const _RoomUpdated(this.room);
}

// --- STATES ---
abstract class LiveKitState extends Equatable {
  const LiveKitState();
  @override
  List<Object?> get props => [];
}

class LiveKitInitial extends LiveKitState {}
class LiveKitConnecting extends LiveKitState {}

class LiveKitConnected extends LiveKitState {
  final Room room;
  final List<Participant> participants;
  final Participant? activeSpeaker;
  final bool isMicMuted;
  final bool isCameraOff;
  final bool isHandRaised;

  const LiveKitConnected({
    required this.room,
    required this.participants,
    this.activeSpeaker,
    required this.isMicMuted,
    required this.isCameraOff,
    required this.isHandRaised,
  });

  LiveKitConnected copyWith({
    Room? room,
    List<Participant>? participants,
    Participant? activeSpeaker,
    bool? isMicMuted,
    bool? isCameraOff,
    bool? isHandRaised,
  }) {
    return LiveKitConnected(
      room: room ?? this.room,
      participants: participants ?? this.participants,
      activeSpeaker: activeSpeaker ?? this.activeSpeaker,
      isMicMuted: isMicMuted ?? this.isMicMuted,
      isCameraOff: isCameraOff ?? this.isCameraOff,
      isHandRaised: isHandRaised ?? this.isHandRaised,
    );
  }

  @override
  List<Object?> get props => [
        room,
        participants,
        activeSpeaker,
        isMicMuted,
        isCameraOff,
        isHandRaised,
      ];
}

class LiveKitError extends LiveKitState {
  final String message;
  const LiveKitError(this.message);

  @override
  List<Object?> get props => [message];
}

// --- BLOC ---
class LiveKitBloc extends Bloc<LiveKitEvent, LiveKitState> {
  final LiveClassRepository repository;
  Room? _room;
  EventsListener<RoomEvent>? _listener;

  LiveKitBloc({required this.repository}) : super(LiveKitInitial()) {
    on<JoinLiveRoom>(_onJoinLiveRoom);
    on<ToggleMicrophone>(_onToggleMicrophone);
    on<ToggleCamera>(_onToggleCamera);
    on<ToggleScreenShare>(_onToggleScreenShare);
    on<RaiseHandEvent>(_onRaiseHandEvent);
    on<LeaveLiveRoom>(_onLeaveLiveRoom);
    on<_RoomUpdated>(_onRoomUpdated);
  }

  Future<void> _onJoinLiveRoom(JoinLiveRoom event, Emitter<LiveKitState> emit) async {
    emit(LiveKitConnecting());
    try {
      final token = await repository.getLiveKitToken(event.roomId, event.userDisplayName);
      
      final roomOptions = const RoomOptions(
        adaptiveStream: true,
        dynacast: true,
      );

      _room = Room();
      
      // Setup Room Listeners
      _listener = _room!.createListener();
      _listener!.on<RoomEvent>((e) {
        if (!isClosed) {
          add(_RoomUpdated(_room!));
        }
      });

      await _room!.connect('ws://localhost:7880', token, roomOptions: roomOptions);
      
      emit(LiveKitConnected(
        room: _room!,
        participants: _room!.participants.values.toList(),
        isMicMuted: true,
        isCameraOff: true,
        isHandRaised: false,
      ));
    } catch (e) {
      emit(LiveKitError('Failed to join LiveKit Room: $e'));
    }
  }

  void _onRoomUpdated(_RoomUpdated event, Emitter<LiveKitState> emit) {
    if (state is LiveKitConnected) {
      final current = state as LiveKitConnected;
      
      final sortedParticipants = event.room.participants.values.toList()
        ..sort((a, b) {
          if (a.isSpeaking && !b.isSpeaking) return -1;
          if (!a.isSpeaking && b.isSpeaking) return 1;
          return 0;
        });

      Participant? active;
      if (sortedParticipants.isNotEmpty && sortedParticipants.first.isSpeaking) {
        active = sortedParticipants.first;
      }

      emit(current.copyWith(
        room: event.room,
        participants: sortedParticipants,
        activeSpeaker: active,
      ));
    }
  }

  Future<void> _onToggleMicrophone(ToggleMicrophone event, Emitter<LiveKitState> emit) async {
    if (state is LiveKitConnected && _room != null) {
      final current = state as LiveKitConnected;
      final isMuted = !current.isMicMuted; // Toggle
      await _room!.localParticipant?.setMicrophoneEnabled(!isMuted);
      emit(current.copyWith(isMicMuted: isMuted));
    }
  }

  Future<void> _onToggleCamera(ToggleCamera event, Emitter<LiveKitState> emit) async {
    if (state is LiveKitConnected && _room != null) {
      final current = state as LiveKitConnected;
      final isOff = !current.isCameraOff; // Toggle
      await _room!.localParticipant?.setCameraEnabled(!isOff);
      emit(current.copyWith(isCameraOff: isOff));
    }
  }

  Future<void> _onToggleScreenShare(ToggleScreenShare event, Emitter<LiveKitState> emit) async {
    if (state is LiveKitConnected && _room != null) {
      final isSharing = _room!.localParticipant?.isScreenShareEnabled() ?? false;
      await _room!.localParticipant?.setScreenShareEnabled(!isSharing);
      // Room event listener will trigger state update
    }
  }

  Future<void> _onRaiseHandEvent(RaiseHandEvent event, Emitter<LiveKitState> emit) async {
    if (state is LiveKitConnected && _room != null) {
      final current = state as LiveKitConnected;
      final isRaised = !current.isHandRaised;
      
      // Dispatch data packet to room
      final strData = isRaised ? 'RAISE_HAND' : 'LOWER_HAND';
      await _room!.localParticipant?.publishData(strData.codeUnits);
      
      emit(current.copyWith(isHandRaised: isRaised));
    }
  }

  Future<void> _onLeaveLiveRoom(LeaveLiveRoom event, Emitter<LiveKitState> emit) async {
    await _room?.disconnect();
    _room = null;
    emit(LiveKitInitial());
  }

  @override
  Future<void> close() {
    _listener?.dispose();
    _room?.disconnect();
    return super.close();
  }
}
