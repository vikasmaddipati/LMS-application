import 'package:flutter/material.dart';
import 'package:livekit_client/livekit_client.dart';

class LiveVideoTile extends StatelessWidget {
  final Participant participant;
  final bool isLocal;
  final bool isSpeakerSpotlight;

  const LiveVideoTile({
    super.key,
    required this.participant,
    this.isLocal = false,
    this.isSpeakerSpotlight = false,
  });

  @override
  Widget build(BuildContext context) {
    TrackPublication<VideoTrack>? videoPub;

    for (final pub in participant.videoTrackPublications) {
      if (pub.kind == TrackType.VIDEO && !pub.muted) {
        videoPub = pub;
        break;
      }
    }

    final videoTrack = videoPub?.track;
    final hasVideo = videoTrack != null && !videoTrack.muted;
    final isSpeaking = participant.isSpeaking;
    final isMicMuted = !participant.isMicrophoneEnabled();

    return Container(
      decoration: BoxDecoration(
        color: const Color(0xFF1E293B),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: isSpeaking
              ? const Color(0xFF10B981) // Emerald active speaker border
              : const Color(0xFF334155),
          width: isSpeaking ? 2.5 : 1.0,
        ),
        boxShadow: [
          if (isSpeaking)
            BoxShadow(
              color: const Color(0xFF10B981).withOpacity(0.3),
              blurRadius: 12,
              spreadRadius: 2,
            ),
        ],
      ),
      clipBehavior: Clip.antiAlias,
      child: Stack(
        children: [
          // Video or Fallback Avatar
          Positioned.fill(
            child: hasVideo
                ? VideoTrackWidget(
                    videoTrack,
                    fit: VideoViewFit.cover,
                    mirrorMode: isLocal
                        ? VideoViewMirrorMode.mirror
                        : VideoViewMirrorMode.off,
                  )
                : _buildAvatarPlaceholder(),
          ),

          // Top Right Badges (Hand raised / Host badge)
          Positioned(
            top: 12,
            right: 12,
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                if (participant.permissions.roomAdmin)
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                    decoration: BoxDecoration(
                      color: const Color(0xFF6366F1),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: const Text(
                      'HOST',
                      style: TextStyle(
                        color: Colors.white,
                        fontSize: 10,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
              ],
            ),
          ),

          // Bottom Bar (Participant Name & Mic Status)
          Positioned(
            left: 12,
            bottom: 12,
            right: 12,
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
              decoration: BoxDecoration(
                color: Colors.black.withOpacity(0.65),
                borderRadius: BorderRadius.circular(8),
              ),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Icon(
                    isMicMuted ? Icons.mic_off : Icons.mic,
                    size: 14,
                    color: isMicMuted ? Colors.redAccent : const Color(0xFF10B981),
                  ),
                  const SizedBox(width: 6),
                  Flexible(
                    child: Text(
                      isLocal
                          ? '${participant.name.isNotEmpty ? participant.name : 'You'} (You)'
                          : participant.name.isNotEmpty
                              ? participant.name
                              : 'Participant',
                      style: const TextStyle(
                        color: Colors.white,
                        fontSize: 12,
                        fontWeight: FontWeight.w600,
                      ),
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildAvatarPlaceholder() {
    final nameStr = participant.name.isNotEmpty ? participant.name : 'User';
    final initial = nameStr.substring(0, 1).toUpperCase();

    return Container(
      color: const Color(0xFF0F172A),
      child: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            CircleAvatar(
              radius: isSpeakerSpotlight ? 48 : 32,
              backgroundColor: const Color(0xFF4F46E5),
              child: Text(
                initial,
                style: TextStyle(
                  color: Colors.white,
                  fontSize: isSpeakerSpotlight ? 36 : 22,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ),
            const SizedBox(height: 8),
            Text(
              nameStr,
              style: const TextStyle(
                color: Colors.white70,
                fontSize: 14,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
