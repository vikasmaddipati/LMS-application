import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:video_player/video_player.dart';
import 'package:chewie/chewie.dart';
import 'package:flutter_windowmanager/flutter_windowmanager.dart';

import 'video_player_bloc.dart';

class DrmVideoPlayerWidget extends StatefulWidget {
  final String lessonId;
  final String videoUrl;
  final String? drmKeyId;

  const DrmVideoPlayerWidget({
    Key? key,
    required this.lessonId,
    required this.videoUrl,
    this.drmKeyId,
  }) : super(key: key);

  @override
  State<DrmVideoPlayerWidget> createState() => _DrmVideoPlayerWidgetState();
}

class _DrmVideoPlayerWidgetState extends State<DrmVideoPlayerWidget> {
  VideoPlayerController? _videoPlayerController;
  ChewieController? _chewieController;

  @override
  void initState() {
    super.initState();
    _secureScreen();
    // Dispatch event to load the video and fetch DRM key if necessary
    context.read<VideoPlayerBloc>().add(LoadLessonVideo(
          lessonId: widget.lessonId,
          videoUrl: widget.videoUrl,
          drmKeyId: widget.drmKeyId,
        ));
  }

  Future<void> _secureScreen() async {
    if (Platform.isAndroid) {
      // Prevent screen recording and screenshots
      await FlutterWindowManager.addFlags(FlutterWindowManager.FLAG_SECURE);
    }
  }

  Future<void> _unsecureScreen() async {
    if (Platform.isAndroid) {
      // Re-enable screen recording when video is disposed
      await FlutterWindowManager.clearFlags(FlutterWindowManager.FLAG_SECURE);
    }
  }

  Future<void> _initializePlayer(String url, String? decryptedKey) async {
    // In a real AES-128 HLS implementation, you would pass the decryptedKey 
    // to a local proxy server or custom header mechanism for the video player 
    // to dynamically decrypt chunks. For now, we initialize standard HLS.
    
    _videoPlayerController = VideoPlayerController.networkUrl(
      Uri.parse(url),
      formatHint: VideoFormat.hls, // Hint for m3u8 playlists
    );

    await _videoPlayerController!.initialize();

    _chewieController = ChewieController(
      videoPlayerController: _videoPlayerController!,
      autoPlay: true,
      looping: false,
      aspectRatio: 16 / 9,
      allowFullScreen: true,
      errorBuilder: (context, errorMessage) {
        return Center(
          child: Text(
            errorMessage,
            style: const TextStyle(color: Colors.white),
          ),
        );
      },
    );

    if (mounted) setState(() {});
  }

  @override
  void dispose() {
    _unsecureScreen();
    _videoPlayerController?.dispose();
    _chewieController?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return BlocConsumer<VideoPlayerBloc, VideoPlayerState>(
      listener: (context, state) {
        if (state is VideoPlayerReady) {
          _initializePlayer(state.videoUrl, state.decryptedDrmKey);
        }
      },
      builder: (context, state) {
        if (state is VideoPlayerLoading || state is VideoPlayerInitial) {
          return const AspectRatio(
            aspectRatio: 16 / 9,
            child: Container(
              color: Colors.black,
              child: Center(child: CircularProgressIndicator()),
            ),
          );
        } else if (state is VideoPlayerError) {
          return AspectRatio(
            aspectRatio: 16 / 9,
            child: Container(
              color: Colors.black,
              child: Center(
                child: Text(
                  state.message,
                  style: const TextStyle(color: Colors.red),
                ),
              ),
            ),
          );
        } else if (state is VideoPlayerReady) {
          if (_chewieController != null && _chewieController!.videoPlayerController.value.isInitialized) {
            return AspectRatio(
              aspectRatio: 16 / 9,
              child: Chewie(controller: _chewieController!),
            );
          } else {
             return const AspectRatio(
              aspectRatio: 16 / 9,
              child: Container(
                color: Colors.black,
                child: Center(child: CircularProgressIndicator()),
              ),
            );
          }
        }
        return const SizedBox.shrink();
      },
    );
  }
}
