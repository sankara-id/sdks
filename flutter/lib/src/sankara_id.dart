import 'package:flutter/material.dart';

import 'result.dart';
import 'session.dart';
import 'verification_view.dart';

class SankaraId {
  const SankaraId._();

  static Future<SankaraResult> start(BuildContext context, SankaraSession session) async {
    final result = await Navigator.of(context).push<SankaraResult>(
      MaterialPageRoute(
        fullscreenDialog: true,
        builder: (page) => Scaffold(
          body: SafeArea(
            child: SankaraVerificationView(
              session: session,
              onResult: (result) => Navigator.of(page).pop(result),
            ),
          ),
        ),
      ),
    );
    return result ?? const SankaraCancelled();
  }
}
