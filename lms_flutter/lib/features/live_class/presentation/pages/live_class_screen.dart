import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:livekit_client/livekit_client.dart';
import '../bloc/livekit_bloc.dart';
import '../widgets/live_video_tile.dart';

class LiveClassScreen extends StatefulWidget {
  final String roomId;
  final String userDisplayName;

  const LiveClassScreen({
    super.key,
    required this.roomId,
    required this.userDisplayName,
  });

  @override
  State<LiveClassScreen> createState() => _LiveClassScreenState();
}

class _LiveClassScreenState extends State<LiveClassScreen> {
  bool _isGridView = true;

  @override
  void initState() {
    super.initState();
    context.read<LiveKitBloc>().add(
          JoinLiveRoom(
            roomId: widget.roomId,
            userDisplayName: widget.userDisplayName,
          ),
        );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF090D16),
      body: SafeArea(
        child: BlocConsumer<LiveKitBloc, LiveKitState>(
          listener: (context, state) {
            if (state is LiveKitError) {
              ScaffoldMessenger.of(context).showSnackBar(
                SnackBar(
                  content: Text(state.message),
                  backgroundColor: Colors.redAccent,
                ),
              );
            }
          },
          builder: (context, state) {
            if (state is LiveKitConnecting || state is LiveKitInitial) {
              return _buildConnectingState();
            } else if (state is LiveKitConnected) {
              return _buildConnectedRoomUI(state);
            } else if (state is LiveKitError) {
              return _buildErrorState(state.message);
            }
            return const SizedBox.shrink();
          },
        ),
      ),
    );
  }

  Widget _buildConnectingState() {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          const CircularProgressIndicator(color: Color(0xFF6366F1)),
          const SizedBox(height: 24),
          Text(
            'Joining Virtual Classroom...',
            style: TextStyle(
              color: Colors.white.withOpacity(0.9),
              fontSize: 16,
              fontWeight: FontWeight.w600,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            'Room ID: ${widget.roomId}',
            style: const TextStyle(
              color: Colors.white54,
              fontSize: 13,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildErrorState(String message) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.error_outline, size: 64, color: Colors.redAccent),
            const SizedBox(height: 16),
            const Text(
              'Connection Error',
              style: TextStyle(
                color: Colors.white,
                fontSize: 20,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 8),
            Text(
              message,
              textAlign: TextAlign.center,
              style: const TextStyle(color: Colors.white70, fontSize: 14),
            ),
            const SizedBox(height: 24),
            ElevatedButton.icon(
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF6366F1),
                padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 12),
              ),
              onPressed: () {
                context.read<LiveKitBloc>().add(
                      JoinLiveRoom(
                        roomId: widget.roomId,
                        userDisplayName: widget.userDisplayName,
                      ),
                    );
              },
              icon: const Icon(Icons.refresh, color: Colors.white),
              label: const Text('Retry Connection', style: TextStyle(color: Colors.white)),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildConnectedRoomUI(LiveKitConnected state) {
    final participants = state.participants;
    final activeSpeaker = state.activeSpeaker ?? (participants.isNotEmpty ? participants.first : null);

    return Column(
      children: [
        // Top Classroom Header
        _buildHeader(participants.length),

        // Video Grid or Spotlight Area
        Expanded(
          child: Padding(
            padding: const EdgeInsets.all(12.0),
            child: _isGridView || participants.length <= 1
                ? _buildGridView(participants, state.room.localParticipant)
                : _buildSpeakerView(activeSpeaker, participants, state.room.localParticipant),
          ),
        ),

        // Floating Control Bar
        _buildControlBar(state),
      ],
    );
  }

  Widget _buildHeader(int participantCount) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      decoration: const BoxDecoration(
        color: Color(0xFF0F172A),
        border: Border(bottom: BorderSide(color: Color(0xFF1E293B))),
      ),
      child: Row(
        children: [
          // Live Badge
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
            decoration: BoxDecoration(
              color: Colors.redAccent.withOpacity(0.2),
              borderRadius: BorderRadius.circular(6),
              border: Border.all(color: Colors.redAccent, width: 1),
            ),
            child: const Row(
              children: [
                Icon(Icons.fiber_manual_record, size: 10, color: Colors.redAccent),
                SizedBox(width: 4),
                Text(
                  'LIVE',
                  style: TextStyle(
                    color: Colors.redAccent,
                    fontSize: 11,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Text(
              'Classroom: ${widget.roomId}',
              style: const TextStyle(
                color: Colors.white,
                fontSize: 16,
                fontWeight: FontWeight.bold,
              ),
              overflow: TextOverflow.ellipsis,
            ),
          ),

          // View Mode Switcher
          IconButton(
            onPressed: () {
              setState(() {
                _isGridView = !_isGridView;
              });
            },
            icon: Icon(
              _isGridView ? Icons.view_sidebar : Icons.grid_view,
              color: Colors.white70,
            ),
            tooltip: _isGridView ? 'Switch to Speaker View' : 'Switch to Grid View',
          ),

          // Participant Count Badge
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
            decoration: BoxDecoration(
              color: const Color(0xFF1E293B),
              borderRadius: BorderRadius.circular(20),
            ),
            child: Row(
              children: [
                const Icon(Icons.people, size: 16, color: Colors.white70),
                const SizedBox(width: 6),
                Text(
                  '$participantCount',
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 13,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildGridView(List<Participant> participants, LocalParticipant? localParticipant) {
    if (participants.isEmpty && localParticipant != null) {
      participants = [localParticipant];
    }

    final crossAxisCount = participants.length > 4 ? 3 : (participants.length > 1 ? 2 : 1);

    return GridView.builder(
      gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: crossAxisCount,
        crossAxisSpacing: 12,
        mainAxisSpacing: 12,
        childAspectRatio: crossAxisCount == 1 ? 1.4 : 1.1,
      ),
      itemCount: participants.length,
      itemBuilder: (context, index) {
        final p = participants[index];
        final isLocal = p.identity == localParticipant?.identity;
        return LiveVideoTile(
          participant: p,
          isLocal: isLocal,
        );
      },
    );
  }

  Widget _buildSpeakerView(
    Participant? activeSpeaker,
    List<Participant> allParticipants,
    LocalParticipant? localParticipant,
  ) {
    final otherParticipants = allParticipants
        .where((p) => activeSpeaker == null || p.identity != activeSpeaker.identity)
        .toList();

    return Column(
      children: [
        // Main Active Speaker Area
        Expanded(
          flex: 4,
          child: activeSpeaker != null
              ? LiveVideoTile(
                  participant: activeSpeaker,
                  isLocal: activeSpeaker.identity == localParticipant?.identity,
                  isSpeakerSpotlight: true,
                )
              : const SizedBox.shrink(),
        ),
        if (otherParticipants.isNotEmpty) ...[
          const SizedBox(height: 12),
          // Strip of other participants
          SizedBox(
            height: 120,
            child: ListView.builder(
              scrollDirection: Axis.horizontal,
              itemCount: otherParticipants.length,
              itemBuilder: (context, index) {
                final p = otherParticipants[index];
                return Container(
                  width: 140,
                  margin: const EdgeInsets.only(right: 8),
                  child: LiveVideoTile(
                    participant: p,
                    isLocal: p.identity == localParticipant?.identity,
                  ),
                );
              },
            ),
          ),
        ],
      ],
    );
  }

  Widget _buildControlBar(LiveKitConnected state) {
    final isMicMuted = state.isMicMuted;
    final isCameraOff = state.isCameraOff;
    final isHandRaised = state.isHandRaised;

    return Container(
      padding: const EdgeInsets.all(16),
      decoration: const BoxDecoration(
        color: Color(0xFF0F172A),
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
        border: Border(top: BorderSide(color: Color(0xFF1E293B))),
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceEvenly,
        children: [
          // Audio / Mic Button
          _buildControlButton(
            icon: isMicMuted ? Icons.mic_off : Icons.mic,
            label: isMicMuted ? 'Unmute' : 'Mute',
            isActive: !isMicMuted,
            activeColor: const Color(0xFF10B981),
            inactiveColor: Colors.redAccent,
            onPressed: () {
              context.read<LiveKitBloc>().add(ToggleMicrophone());
            },
          ),

          // Video / Camera Button
          _buildControlButton(
            icon: isCameraOff ? Icons.videocam_off : Icons.videocam,
            label: isCameraOff ? 'Start Video' : 'Stop Video',
            isActive: !isCameraOff,
            activeColor: const Color(0xFF4F46E5),
            inactiveColor: Colors.redAccent,
            onPressed: () {
              context.read<LiveKitBloc>().add(ToggleCamera());
            },
          ),

          // Screen Share Button
          _buildControlButton(
            icon: Icons.screen_share,
            label: 'Share',
            isActive: false,
            activeColor: const Color(0xFF6366F1),
            onPressed: () {
              context.read<LiveKitBloc>().add(ToggleScreenShare());
            },
          ),

          // Raise Hand Button
          _buildControlButton(
            icon: Icons.back_hand,
            label: 'Raise Hand',
            isActive: isHandRaised,
            activeColor: Colors.amber,
            onPressed: () {
              context.read<LiveKitBloc>().add(RaiseHandEvent());
            },
          ),

          // Leave Room Button
          _buildControlButton(
            icon: Icons.call_end,
            label: 'Leave',
            isActive: false,
            activeColor: Colors.redAccent,
            inactiveColor: Colors.redAccent,
            onPressed: () {
              _confirmLeaveRoom();
            },
          ),
        ],
      ),
    );
  }

  Widget _buildControlButton({
    required IconData icon,
    required String label,
    required bool isActive,
    required Color activeColor,
    Color inactiveColor = const Color(0xFF334155),
    required VoidCallback onPressed,
  }) {
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        IconButton.filled(
          style: IconButton.styleFrom(
            backgroundColor: isActive ? activeColor : inactiveColor,
            padding: const EdgeInsets.all(14),
          ),
          onPressed: onPressed,
          icon: Icon(icon, color: Colors.white, size: 22),
        ),
        const SizedBox(height: 4),
        Text(
          label,
          style: const TextStyle(
            color: Colors.white70,
            fontSize: 11,
            fontWeight: FontWeight.w500,
          ),
        ),
      ],
    );
  }

  void _confirmLeaveRoom() {
    showDialog(
      context: context,
      builder: (dialogContext) => AlertDialog(
        backgroundColor: const Color(0xFF1E293B),
        title: const Text('Leave Class', style: TextStyle(color: Colors.white)),
        content: const Text(
          'Are you sure you want to disconnect from this live session?',
          style: TextStyle(color: Colors.white70),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(dialogContext).pop(),
            child: const Text('Cancel', style: TextStyle(color: Colors.white54)),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(backgroundColor: Colors.redAccent),
            onPressed: () {
              Navigator.of(dialogContext).pop();
              context.read<LiveKitBloc>().add(LeaveLiveRoom());
              if (Navigator.canPop(context)) {
                Navigator.of(context).pop();
              }
            },
            child: const Text('Leave', style: TextStyle(color: Colors.white)),
          ),
        ],
      ),
    );
  }
}
