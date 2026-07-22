import 'dart:async';
import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:camera/camera.dart';
import 'package:socket_io_client/socket_io_client.dart' as IO;

class LiveProctoringCameraOverlay extends StatefulWidget {
  final String attemptId;
  final String socketServerUrl;
  final String jwtToken;
  final VoidCallback onExamTerminated;

  const LiveProctoringCameraOverlay({
    Key? key,
    required this.attemptId,
    required this.socketServerUrl,
    required this.jwtToken,
    required this.onExamTerminated,
  }) : super(key: key);

  @override
  State<LiveProctoringCameraOverlay> createState() =>
      _LiveProctoringCameraOverlayState();
}

class _LiveProctoringCameraOverlayState
    extends State<LiveProctoringCameraOverlay> {
  CameraController? _cameraController;
  IO.Socket? _socket;
  Timer? _frameTimer;
  int _violationCount = 0;
  String _warningMessage = '';

  @override
  void initState() {
    super.initState();
    _initWebSocket();
    _initCamera();
  }

  void _initWebSocket() {
    _socket = IO.io('${widget.socketServerUrl}/proctoring', <String, dynamic>{
      'transports': ['websocket'],
      'autoConnect': false,
      'extraHeaders': {'Authorization': 'Bearer ${widget.jwtToken}'},
    });

    _socket?.connect();

    _socket?.on('proctor:telemetry_result', (data) {
      if (mounted) {
        setState(() {
          _violationCount = data['currentViolations'] ?? 0;
          if (data['status'] == 'WARNING') {
            _warningMessage = 'Violation Detected: ${data['violationType']}';
          } else {
            _warningMessage = '';
          }
        });
      }
    });

    _socket?.on('proctor:exam_terminated', (_) {
      _frameTimer?.cancel();
      widget.onExamTerminated();
    });
  }

  Future<void> _initCamera() async {
    final cameras = await availableCameras();
    final frontCamera = cameras.firstWhere(
      (c) => c.lensDirection == CameraLensDirection.front,
      orElse: () => cameras.first,
    );

    _cameraController = CameraController(
      frontCamera,
      ResolutionPreset.low, // Keep resolution low to minimize frame payload
      enableAudio: false,
    );

    await _cameraController?.initialize();
    if (mounted) setState(() {});

    // Periodic frame streaming every 2 seconds
    _frameTimer = Timer.periodic(const Duration(seconds: 2), (_) => _captureAndSendFrame());
  }

  Future<void> _captureAndSendFrame() async {
    if (_cameraController == null || !_cameraController!.value.isInitialized) return;

    try {
      final XFile imageFile = await _cameraController!.takePicture();
      final bytes = await imageFile.readAsBytes();
      final base64Image = base64Encode(bytes);

      _socket?.emit('proctor:telemetry_frame', {
        'attemptId': widget.attemptId,
        'imageBase64': base64Image,
      });
    } catch (_) {
      // Handle transient frame acquisition drops gracefully
    }
  }

  @override
  void dispose() {
    _frameTimer?.cancel();
    _cameraController?.dispose();
    _socket?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (_cameraController == null || !_cameraController!.value.isInitialized) {
      return const SizedBox.shrink();
    }

    return Positioned(
      top: 40,
      right: 16,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.end,
        children: [
          Container(
            width: 110,
            height: 140,
            decoration: BoxDecoration(
              border: Border.all(
                color: _warningMessage.isNotEmpty ? Colors.red : Colors.green,
                width: 3,
              ),
              borderRadius: BorderRadius.circular(10),
            ),
            child: ClipRRect(
              borderRadius: BorderRadius.circular(8),
              child: CameraPreview(_cameraController!),
            ),
          ),
          if (_warningMessage.isNotEmpty)
            Container(
              margin: const EdgeInsets.only(top: 6),
              padding: const EdgeInsets.all(6),
              color: Colors.red.withOpacity(0.85),
              child: Text(
                _warningMessage,
                style: const TextStyle(color: Colors.white, fontSize: 10),
              ),
            ),
          Text(
            'Violations: $_violationCount/3',
            style: const TextStyle(color: Colors.red, fontWeight: FontWeight.bold),
          ),
        ],
      ),
    );
  }
}
