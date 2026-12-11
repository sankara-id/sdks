const sdkVersion = '1.0.1';

class SankaraSession {
  const SankaraSession({
    required this.sessionId,
    required this.token,
    this.baseUrl = 'https://www.sankara.africa',
  });

  final String sessionId;
  final String token;
  final String baseUrl;

  Uri url({String platform = 'flutter'}) {
    final base = Uri.parse(baseUrl);
    return base.replace(
      pathSegments: [...base.pathSegments.where((part) => part.isNotEmpty), 'v', sessionId],
      queryParameters: {'token': token, 'sdk': platform, 'v': sdkVersion},
    );
  }
}
