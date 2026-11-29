import 'dart:async';

import 'package:file_picker/file_picker.dart';
import 'package:flutter/material.dart';
import 'package:permission_handler/permission_handler.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:webview_flutter/webview_flutter.dart';
import 'package:webview_flutter_android/webview_flutter_android.dart';
import 'package:webview_flutter_wkwebview/webview_flutter_wkwebview.dart';

import 'result.dart';
import 'session.dart';

const _closeDelay = Duration(milliseconds: 1500);

class SankaraVerificationView extends StatefulWidget {
  const SankaraVerificationView({super.key, required this.session, required this.onResult, this.onStep});

  final SankaraSession session;
  final ValueChanged<SankaraResult> onResult;
  final ValueChanged<String>? onStep;

  @override
  State<SankaraVerificationView> createState() => _SankaraVerificationViewState();
}

class _SankaraVerificationViewState extends State<SankaraVerificationView> {
  late final WebViewController _controller;
  SankaraResult? _outcome;
  Timer? _closing;
  bool _done = false;

  @override
  void initState() {
    super.initState();
    _controller = _build();
    _controller.loadRequest(widget.session.url());
  }

  WebViewController _build() {
    final params = WebViewPlatform.instance is WebKitWebViewPlatform
        ? WebKitWebViewControllerCreationParams(allowsInlineMediaPlayback: true, mediaTypesRequiringUserAction: const {})
        : const PlatformWebViewControllerCreationParams();
    final controller = WebViewController.fromPlatformCreationParams(params, onPermissionRequest: _onPermission)
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..addJavaScriptChannel('SankaraFlutter', onMessageReceived: (message) => _onMessage(message.message))
      ..setNavigationDelegate(NavigationDelegate(onNavigationRequest: _onNavigation, onWebResourceError: _onError));
    final platform = controller.platform;
    if (platform is AndroidWebViewController) {
      platform.setMediaPlaybackRequiresUserGesture(false);
      platform.setOnShowFileSelector(_pickFiles);
    }
    return controller;
  }

  Future<void> _onPermission(WebViewPermissionRequest request) async {
    final camera = request.types.contains(WebViewPermissionResourceType.camera);
    if (!camera) return request.deny();
    final status = await Permission.camera.request();
    if (status.isGranted) return request.grant();
    await request.deny();
  }

  Future<List<String>> _pickFiles(FileSelectorParams params) async {
    final picked = await FilePicker.platform.pickFiles(
      allowMultiple: params.mode == FileSelectorMode.openMultiple,
      type: FileType.custom,
      allowedExtensions: const ['jpg', 'jpeg', 'png', 'heic', 'pdf'],
    );
    return [for (final file in picked?.files ?? const <PlatformFile>[]) if (file.path != null) Uri.file(file.path!).toString()];
  }

  NavigationDecision _onNavigation(NavigationRequest request) {
    if (!request.isMainFrame) return NavigationDecision.navigate;
    final target = Uri.tryParse(request.url);
    final home = Uri.parse(widget.session.baseUrl);
    if (target != null && target.scheme == 'https' && target.host == home.host) return NavigationDecision.navigate;
    if (target != null) launchUrl(target, mode: LaunchMode.externalApplication);
    return NavigationDecision.prevent;
  }

  void _onError(WebResourceError error) {
    if (error.isForMainFrame ?? false) _onMessage('{"source":"sankara-id","event":"error","code":"network"}');
  }

  void _onMessage(String text) {
    final message = SankaraMessage.parse(text);
    if (message == null) return;
    if (message.event == 'step' && message.stepType != null) widget.onStep?.call(message.stepType!);
    final result = message.result;
    if (result == null) return;
    _outcome = result;
    if (result is SankaraCompleted) _closing = Timer(_closeDelay, () => _finish(result));
    if (result is SankaraCancelled) _finish(result);
  }

  void _finish(SankaraResult result) {
    if (_done) return;
    _done = true;
    widget.onResult(result);
  }

  @override
  void dispose() {
    _closing?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) _finish(_outcome ?? const SankaraCancelled());
      },
      child: WebViewWidget(controller: _controller),
    );
  }
}
