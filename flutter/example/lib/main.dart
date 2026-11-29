import 'package:flutter/material.dart';
import 'package:sankara_id/sankara_id.dart';

void main() => runApp(const MaterialApp(title: 'Sankara ID Exemple', home: ExamplePage()));

class ExamplePage extends StatefulWidget {
  const ExamplePage({super.key});

  @override
  State<ExamplePage> createState() => _ExamplePageState();
}

class _ExamplePageState extends State<ExamplePage> {
  final _uid = TextEditingController();
  final _token = TextEditingController();
  String _status = '';

  Future<void> _start() async {
    final session = SankaraSession(sessionId: _uid.text.trim(), token: _token.text.trim());
    final result = await SankaraId.start(context, session);
    setState(() => _status = describe(result));
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Sankara ID Exemple')),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            TextField(controller: _uid, decoration: const InputDecoration(labelText: 'uid de la session')),
            TextField(controller: _token, decoration: const InputDecoration(labelText: 'session_token')),
            const SizedBox(height: 24),
            FilledButton(onPressed: _start, child: const Text('Vérifier mon identité')),
            const SizedBox(height: 24),
            Text(_status),
          ],
        ),
      ),
    );
  }
}

String describe(SankaraResult result) => switch (result) {
      SankaraCompleted() => 'Parcours terminé. Lisez la décision sur votre serveur.',
      SankaraInterrupted(:final reason) => 'Parcours interrompu : $reason',
      SankaraCancelled() => 'Parcours annulé.',
      SankaraExpired() => 'Session expirée. Créez une nouvelle session.',
      SankaraFailed(:final code) => 'Erreur : $code',
    };
