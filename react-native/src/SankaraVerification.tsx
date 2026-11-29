import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, Linking, PermissionsAndroid, Platform, StyleSheet, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { WebView } from 'react-native-webview';
import type { ShouldStartLoadRequest, WebViewMessageEvent } from 'react-native-webview/lib/WebViewTypes';

import { createFlow } from './flow.ts';
import { parseMessage } from './result.ts';
import type { SankaraResult } from './result.ts';
import { isTrusted, sessionUrl } from './session.ts';
import type { SankaraSession } from './session.ts';

export type SankaraVerificationProps = {
  session: SankaraSession;
  onResult: (result: SankaraResult) => void;
  onStep?: (stepType: string) => void;
  style?: StyleProp<ViewStyle>;
};

function useCameraReady() {
  const [ready, setReady] = useState(Platform.OS !== 'android');
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.CAMERA).finally(() => setReady(true));
  }, []);
  return ready;
}

export type SankaraVerificationHandle = { close: () => void };

export const SankaraVerification = forwardRef<SankaraVerificationHandle, SankaraVerificationProps>(function SankaraVerification(
  { session, onResult, onStep, style },
  ref,
) {
  const ready = useCameraReady();
  const handlers = useRef({ onResult, onStep });
  handlers.current = { onResult, onStep };
  const flow = useMemo(() => createFlow({
    onResult: (result) => handlers.current.onResult(result),
    onStep: (stepType) => handlers.current.onStep?.(stepType),
  }), [session.sessionId, session.token]);
  useImperativeHandle(ref, () => ({ close: flow.close }), [flow]);

  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      flow.close();
      return true;
    });
    return () => {
      back.remove();
      flow.dispose();
    };
  }, [flow]);

  const onMessage = (event: WebViewMessageEvent) => {
    if (!isTrusted(event.nativeEvent.url, session)) return;
    const message = parseMessage(event.nativeEvent.data);
    if (message) flow.receive(message);
  };

  const onNavigate = (request: ShouldStartLoadRequest) => {
    if (isTrusted(request.url, session) || request.isTopFrame === false) return true;
    Linking.openURL(request.url).catch(() => undefined);
    return false;
  };

  if (!ready) return <View style={[styles.fill, styles.center, style]}><ActivityIndicator /></View>;
  return (
    <WebView
      style={[styles.fill, style]}
      source={{ uri: sessionUrl(session) }}
      originWhitelist={['https://*']}
      onMessage={onMessage}
      onShouldStartLoadWithRequest={onNavigate}
      onError={() => flow.receive({ event: 'error', code: 'network' })}
      setSupportMultipleWindows={false}
      allowsInlineMediaPlayback
      mediaPlaybackRequiresUserAction={false}
      mediaCapturePermissionGrantType="grantIfSameHostElsePrompt"
      javaScriptEnabled
      domStorageEnabled
    />
  );
});

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#ffffff' },
  center: { alignItems: 'center', justifyContent: 'center' },
});
