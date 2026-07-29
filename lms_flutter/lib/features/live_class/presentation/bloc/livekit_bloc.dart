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
      final tokenResult = await repository.getLiveKitToken(event.roomId, event.userDisplayName);
      final serverUrl = tokenResult.serverUrl.isNotEmpty 
          ? tokenResult.serverUrl 
          : 'wss://webrtc.hacksinfo.org:15001';

      // Low Latency WebRTC Room Configurations
      final roomOptions = RoomOptions(
        fastConnect: true, // Sub-100ms connection initialization
        adaptiveStream: true, // Downscales stream to visible tile size to avoid decode delay
        dynacast: true, // Pauses un-rendered video layers to minimize network buffer latency
        defaultAudioPublishOptions: const AudioPublishOptions(
          audioBitrate: 32000, // 32kbps Opus optimized for speech
          dtx: true, // Discontinuous Transmission reduces network packet jitter delay
          stopMicTrackOnMute: false, // Prevents SDP re-negotiation delay on mute/unmute
        ),
        defaultVideoPublishOptions: const VideoPublishOptions(
          simulcast: false, // Low latency encoding pipeline without multi-layer overhead
          videoCodec: 'H264', // Hardware accelerated decoding/encoding (<50ms latency)
          videoEncoding: VideoEncoding(
            maxBitrate: 1500000, // 1.5 Mbps ceiling to prevent bufferbloat
            maxFramerate: 30,
          ),
        ),
        defaultAudioCaptureOptions: const AudioCaptureOptions(
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          highpassFilter: true,
          typingNoiseDetection: true,
        ),
        defaultVideoCaptureOptions: const VideoCaptureOptions(
          resolution: VideoParameters.preset720p30,
          cameraPosition: CameraPosition.front,
        ),
      );

      _room = Room();

      // Setup Room & Participant Listeners
      _listener = _room!.createListener();
      _listener!.on<RoomEvent>((e) {
        if (!isClosed && _room != null) {
          add(_RoomUpdated(_room!));
        }
      });

      if (tokenResult.token.isNotEmpty) {
        await _room!.connect(serverUrl, tokenResult.token, roomOptions: roomOptions);
        
        // Optimize hardware audio routing for zero-delay speaker output
        try {
          await Hardware.instance.setPreferSpeakerOutput(true);
          await _room!.startAudio();
        } catch (_) {}
      }

      final allParticipants = <Participant>[];
      if (_room!.localParticipant != null) {
        allParticipants.add(_room!.localParticipant!);
      }
      allParticipants.addAll(_room!.remoteParticipants.values);

      final isMicEnabled = _room!.localParticipant?.isMicrophoneEnabled() ?? false;
      final isCamEnabled = _room!.localParticipant?.isCameraEnabled() ?? false;

      emit(LiveKitConnected(
        room: _room!,
        participants: allParticipants,
        isMicMuted: !isMicEnabled,
        isCameraOff: !isCamEnabled,
        isHandRaised: false,
      ));
    } catch (e) {
      emit(LiveKitError('Failed to join LiveKit Room: $e'));
    }
  }

  void _onRoomUpdated(_RoomUpdated event, Emitter<LiveKitState> emit) {
    if (state is LiveKitConnected) {
      final current = state as LiveKitConnected;

      final allParticipants = <Participant>[];
      if (event.room.localParticipant != null) {
        allParticipants.add(event.room.localParticipant!);
      }
      allParticipants.addAll(event.room.remoteParticipants.values);

      final sortedParticipants = List<Participant>.from(allParticipants)
        ..sort((a, b) {
          if (a.isSpeaking && !b.isSpeaking) return -1;
          if (!a.isSpeaking && b.isSpeaking) return 1;
          return 0;
        });

      Participant? active;
      if (sortedParticipants.isNotEmpty && sortedParticipants.first.isSpeaking) {
        active = sortedParticipants.first;
      }

      final isMicEnabled = event.room.localParticipant?.isMicrophoneEnabled() ?? false;
      final isCamEnabled = event.room.localParticipant?.isCameraEnabled() ?? false;

      emit(current.copyWith(
        room: event.room,
        participants: sortedParticipants,
        activeSpeaker: active,
        isMicMuted: !isMicEnabled,
        isCameraOff: !isCamEnabled,
      ));
    }
  }

  Future<void> _onToggleMicrophone(ToggleMicrophone event, Emitter<LiveKitState> emit) async {
    if (state is LiveKitConnected && _room != null) {
      final current = state as LiveKitConnected;
      final targetEnable = current.isMicMuted;
      
      try {
        await _room!.localParticipant?.setMicrophoneEnabled(targetEnable);
        final isEnabled = _room!.localParticipant?.isMicrophoneEnabled() ?? targetEnable;
        emit(current.copyWith(isMicMuted: !isEnabled));
      } catch (e) {
        emit(current.copyWith(isMicMuted: !targetEnable));
      }
    }
  }

  Future<void> _onToggleCamera(ToggleCamera event, Emitter<LiveKitState> emit) async {
    if (state is LiveKitConnected && _room != null) {
      final current = state as LiveKitConnected;
      final targetEnable = current.isCameraOff;

      try {
        await _room!.localParticipant?.setCameraEnabled(targetEnable);
        final isEnabled = _room!.localParticipant?.isCameraEnabled() ?? targetEnable;
        emit(current.copyWith(isCameraOff: !isEnabled));
      } catch (e) {
        emit(current.copyWith(isCameraOff: !targetEnable));
      }
    }
  }

  Future<void> _onToggleScreenShare(ToggleScreenShare event, Emitter<LiveKitState> emit) async {
    if (state is LiveKitConnected && _room != null) {
      final isSharing = _room!.localParticipant?.isScreenShareEnabled() ?? false;
      try {
        await _room!.localParticipant?.setScreenShareEnabled(!isSharing);
        add(_RoomUpdated(_room!));
      } catch (_) {}
    }
  }

  Future<void> _onRaiseHandEvent(RaiseHandEvent event, Emitter<LiveKitState> emit) async {
    if (state is LiveKitConnected && _room != null) {
      final current = state as LiveKitConnected;
      final isRaised = !current.isHandRaised;

      try {
        final strData = isRaised ? 'RAISE_HAND' : 'LOWER_HAND';
        await _room!.localParticipant?.publishData(strData.codeUnits);
      } catch (_) {}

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
