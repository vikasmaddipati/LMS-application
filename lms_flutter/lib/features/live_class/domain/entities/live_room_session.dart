import 'package:equatable/equatable.dart';

class LiveRoomSession extends Equatable {
  final String roomId;
  final String title;
  final String hostId;
  final bool isLive;

  const LiveRoomSession({
    required this.roomId,
    required this.title,
    required this.hostId,
    required this.isLive,
  });

  @override
  List<Object?> get props => [roomId, title, hostId, isLive];
}
