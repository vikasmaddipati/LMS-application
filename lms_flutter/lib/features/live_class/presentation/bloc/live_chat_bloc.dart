import 'dart:async';
import 'dart:convert';
import 'package:equatable/equatable.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:web_socket_channel/web_socket_channel.dart';
import '../../domain/repositories/live_class_repository.dart';

// --- EVENTS ---
abstract class LiveChatEvent extends Equatable {
  const LiveChatEvent();
  @override
  List<Object?> get props => [];
}

class ConnectChat extends LiveChatEvent {
  final String roomId;
  const ConnectChat(this.roomId);
  @override
  List<Object?> get props => [roomId];
}

class SendChatMessage extends LiveChatEvent {
  final String message;
  const SendChatMessage(this.message);
  @override
  List<Object?> get props => [message];
}

class _MessageReceived extends LiveChatEvent {
  final Map<String, dynamic> payload;
  const _MessageReceived(this.payload);
}

class DisconnectChat extends LiveChatEvent {}

// --- STATES ---
class LiveChatState extends Equatable {
  final List<Map<String, dynamic>> messages;
  final bool isConnected;
  final String? error;

  const LiveChatState({
    this.messages = const [],
    this.isConnected = false,
    this.error,
  });

  LiveChatState copyWith({
    List<Map<String, dynamic>>? messages,
    bool? isConnected,
    String? error,
  }) {
    return LiveChatState(
      messages: messages ?? this.messages,
      isConnected: isConnected ?? this.isConnected,
      error: error,
    );
  }

  @override
  List<Object?> get props => [messages, isConnected, error];
}

// --- BLOC ---
class LiveChatBloc extends Bloc<LiveChatEvent, LiveChatState> {
  final LiveClassRepository repository;
  WebSocketChannel? _channel;
  StreamSubscription? _subscription;

  LiveChatBloc({required this.repository}) : super(const LiveChatState()) {
    on<ConnectChat>(_onConnectChat);
    on<SendChatMessage>(_onSendChatMessage);
    on<_MessageReceived>(_onMessageReceived);
    on<DisconnectChat>(_onDisconnectChat);
  }

  Future<void> _onConnectChat(ConnectChat event, Emitter<LiveChatState> emit) async {
    try {
      final wsUrl = await repository.getChatWebSocketUrl(event.roomId);
      _channel = WebSocketChannel.connect(Uri.parse(wsUrl));
      
      _subscription = _channel!.stream.listen(
        (data) {
          if (!isClosed) {
            add(_MessageReceived(jsonDecode(data)));
          }
        },
        onError: (e) {
          if (!isClosed) {
            // handle error
          }
        },
        onDone: () {
          if (!isClosed) {
            add(DisconnectChat());
          }
        }
      );

      emit(state.copyWith(isConnected: true));
    } catch (e) {
      emit(state.copyWith(error: 'Failed to connect to chat: $e'));
    }
  }

  void _onSendChatMessage(SendChatMessage event, Emitter<LiveChatState> emit) {
    if (state.isConnected && _channel != null) {
      final payload = jsonEncode({
        'type': 'MESSAGE',
        'content': event.message,
      });
      _channel!.sink.add(payload);
    }
  }

  void _onMessageReceived(_MessageReceived event, Emitter<LiveChatState> emit) {
    final updatedMessages = List<Map<String, dynamic>>.from(state.messages)..add(event.payload);
    emit(state.copyWith(messages: updatedMessages));
  }

  void _onDisconnectChat(DisconnectChat event, Emitter<LiveChatState> emit) {
    _subscription?.cancel();
    _channel?.sink.close();
    _channel = null;
    emit(state.copyWith(isConnected: false));
  }

  @override
  Future<void> close() {
    _subscription?.cancel();
    _channel?.sink.close();
    return super.close();
  }
}
