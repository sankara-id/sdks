import 'package:flutter_test/flutter_test.dart';
import 'package:sankara_id/sankara_id.dart';

void main() {
  test('the session url opens the hosted flow in Flutter mode', () {
    const session = SankaraSession(sessionId: 'abc', token: 't0k');
    final url = session.url();
    expect(url.toString(), 'https://www.sankara.africa/v/abc?token=t0k&sdk=flutter&v=$sdkVersion');
  });

  test('a completed message gives a completed result', () {
    final message = SankaraMessage.parse('{"source":"sankara-id","version":1,"event":"completed"}');
    expect(message?.result, isA<SankaraCompleted>());
  });

  test('an interruption keeps its reason', () {
    final result = SankaraMessage.parse('{"source":"sankara-id","event":"interrupted","reason":"company_link_not_confirmed"}')?.result;
    expect((result as SankaraInterrupted).reason, 'company_link_not_confirmed');
  });

  test('a step is reported but is not a result', () {
    final message = SankaraMessage.parse('{"source":"sankara-id","event":"step","step_type":"liveness"}');
    expect(message?.stepType, 'liveness');
    expect(message?.result, isNull);
  });

  test('foreign or broken messages are ignored', () {
    expect(SankaraMessage.parse('{"source":"other","event":"completed"}'), isNull);
    expect(SankaraMessage.parse('not json'), isNull);
  });
}
