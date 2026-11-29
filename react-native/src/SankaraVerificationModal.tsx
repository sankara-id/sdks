import { useRef } from 'react';
import { Modal, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';

import type { SankaraResult } from './result.ts';
import type { SankaraSession } from './session.ts';
import { SankaraVerification } from './SankaraVerification.tsx';
import type { SankaraVerificationHandle } from './SankaraVerification.tsx';

export type SankaraVerificationModalProps = {
  session: SankaraSession | null;
  onResult: (result: SankaraResult) => void;
  onStep?: (stepType: string) => void;
};

export function SankaraVerificationModal({ session, onResult, onStep }: SankaraVerificationModalProps) {
  const flow = useRef<SankaraVerificationHandle>(null);
  const close = () => (flow.current ? flow.current.close() : onResult({ type: 'cancelled' }));

  return (
    <Modal visible={session !== null} animationType="slide" presentationStyle="fullScreen" onRequestClose={close}>
      <SafeAreaView style={styles.page}>
        <View style={styles.bar}>
          <Pressable accessibilityRole="button" hitSlop={12} onPress={close}>
            <Text style={styles.close}>Fermer</Text>
          </Pressable>
        </View>
        {session && <SankaraVerification ref={flow} session={session} onResult={onResult} onStep={onStep} />}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#ffffff' },
  bar: { alignItems: 'flex-end', paddingHorizontal: 16, paddingVertical: 10 },
  close: { color: '#0f172a', fontSize: 16, fontWeight: '600' },
});
