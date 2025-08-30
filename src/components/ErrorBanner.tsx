import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function ErrorBanner({ errors }: { errors: Record<string, string> }) {
  const msgs = Object.values(errors);
  if (!msgs.length) return null;
  return (
    <View style={styles.wrap} accessibilityRole="alert">
      {msgs.slice(0, 3).map((m, i) => (
        <Text key={i} style={styles.text}>• {m}</Text>
      ))}
      {msgs.length > 3 && <Text style={styles.text}>+ {msgs.length - 3} more…</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: '#fee2e2', borderColor: '#fecaca', borderWidth: 1, padding: 10, borderRadius: 10, marginHorizontal: 16, marginBottom: 8 },
  text: { color: '#991b1b' },
});
