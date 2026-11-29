import 'dart:convert';

sealed class SankaraResult {
  const SankaraResult();
}

class SankaraCompleted extends SankaraResult {
  const SankaraCompleted();
}

class SankaraInterrupted extends SankaraResult {
  const SankaraInterrupted(this.reason);
  final String reason;
}

class SankaraCancelled extends SankaraResult {
  const SankaraCancelled();
}

class SankaraExpired extends SankaraResult {
  const SankaraExpired();
}

class SankaraFailed extends SankaraResult {
  const SankaraFailed(this.code);
  final String code;
}

class SankaraMessage {
  const SankaraMessage(this.event, {this.reason, this.code, this.stepType});

  final String event;
  final String? reason;
  final String? code;
  final String? stepType;

  static SankaraMessage? parse(String text) {
    final Object? decoded;
    try {
      decoded = jsonDecode(text);
    } on FormatException {
      return null;
    }
    if (decoded is! Map || decoded['source'] != 'sankara-id') return null;
    final event = decoded['event'];
    if (event is! String || event.isEmpty) return null;
    return SankaraMessage(
      event,
      reason: decoded['reason'] as String?,
      code: decoded['code'] as String?,
      stepType: decoded['step_type'] as String?,
    );
  }

  SankaraResult? get result => switch (event) {
        'completed' => const SankaraCompleted(),
        'interrupted' => SankaraInterrupted(reason ?? 'stopped'),
        'cancelled' => const SankaraCancelled(),
        'expired' => const SankaraExpired(),
        'error' => SankaraFailed(code ?? 'unknown'),
        _ => null,
      };
}
