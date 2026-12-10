import { useState } from 'react';
import {
  ActivityIndicator,
  Button,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Speech from 'expo-speech';
import { translateText } from './src/api/translator';

// Adresse de votre PC sur le Wi-Fi (le téléphone ne voit pas localhost)
const DEFAULT_URL = process.env.EXPO_PUBLIC_API_URL || 'http://192.168.1.10:8080/api/translate';

export default function App() {
  const [url, setUrl] = useState(DEFAULT_URL);
  const [username, setUsername] = useState('translator');
  // Saisi à l'écran, jamais écrit dans le code ni dans le bundle
  const [password, setPassword] = useState('');
  const [text, setText] = useState('');
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleTranslate() {
    setLoading(true);
    setError('');
    setResult('');
    try {
      setResult(await translateText({ url, username, password, text }));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Traducteur EN → Darija</Text>

        <Text style={styles.section}>Configuration</Text>
        <TextInput
          style={styles.input}
          value={url}
          onChangeText={setUrl}
          autoCapitalize="none"
          placeholder="URL du backend"
        />
        <TextInput
          style={styles.input}
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          placeholder="Utilisateur"
        />
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="Mot de passe"
        />

        <Text style={styles.section}>Texte anglais</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          value={text}
          onChangeText={setText}
          multiline
          placeholder="Écrivez ou collez un texte..."
        />

        <Button
          title={loading ? 'Traduction...' : 'Traduire'}
          onPress={handleTranslate}
          disabled={loading || !text.trim() || !password}
        />
        {loading && <ActivityIndicator style={styles.spinner} />}
        {!!error && <Text style={styles.error}>{error}</Text>}

        <Text style={styles.section}>Traduction en Darija</Text>
        <View style={styles.resultBox}>
          <Text style={styles.result}>{result}</Text>
        </View>
        <Button
          title="Écouter"
          onPress={() => Speech.speak(result, { language: 'ar' })}
          disabled={!result}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f8fafc' },
  container: { padding: 16, gap: 8 },
  title: { fontSize: 20, fontWeight: '700', color: '#0f172a', marginBottom: 8 },
  section: { fontSize: 13, fontWeight: '600', color: '#334155', marginTop: 8 },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    padding: 10,
    backgroundColor: '#fff',
    fontSize: 15,
  },
  multiline: { minHeight: 100, textAlignVertical: 'top' },
  spinner: { marginVertical: 8 },
  error: {
    color: '#b91c1c',
    backgroundColor: '#fee2e2',
    padding: 10,
    borderRadius: 8,
  },
  resultBox: {
    minHeight: 90,
    padding: 14,
    borderRadius: 8,
    backgroundColor: '#eef2ff',
    borderWidth: 1,
    borderColor: '#c7d2fe',
  },
  result: {
    fontSize: 18,
    lineHeight: 30,
    color: '#0f172a',
    textAlign: 'right',
    writingDirection: 'rtl',
  },
});
