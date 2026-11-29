import { useState } from 'react';
import { Button, SafeAreaView, StyleSheet, Text, TextInput } from 'react-native';
import { SankaraVerificationModal } from '@sankara-id/react-native';
import type { SankaraResult, SankaraSession } from '@sankara-id/react-native';

function describe(result: SankaraResult): string {
  switch (result.type) {
    case 'completed': return 'Parcours terminé. Lisez la décision sur votre serveur.';
    case 'interrupted': return `Parcours interrompu : ${result.reason}`;
    case 'cancelled': return 'Parcours quitté.';
    case 'expired': return 'Session expirée. Créez une nouvelle session.';
    case 'failed': return `Erreur : ${result.code}`;
  }
}

export default function App() {
  const [sessionId, setSessionId] = useState('');
  const [token, setToken] = useState('');
  const [session, setSession] = useState<SankaraSession | null>(null);
  const [status, setStatus] = useState('');

  const onResult = (result: SankaraResult) => {
    setSession(null);
    setStatus(describe(result));
  };

  return (
    <SafeAreaView style={styles.page}>
      <Text style={styles.title}>Sankara ID</Text>
      <TextInput style={styles.input} placeholder="uid de la session" value={sessionId} onChangeText={setSessionId} autoCapitalize="none" />
      <TextInput style={styles.input} placeholder="session_token" value={token} onChangeText={setToken} autoCapitalize="none" />
      <Button title="Lancer la vérification" disabled={!sessionId || !token} onPress={() => setSession({ sessionId, token })} />
      <Text style={styles.status}>{status}</Text>
      <SankaraVerificationModal session={session} onResult={onResult} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, padding: 24, gap: 12, justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 12 },
  input: { borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 8, padding: 12 },
  status: { marginTop: 12, color: '#475569' },
});
