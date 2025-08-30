import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity } from 'react-native';
import type { ButtonProps, ThemeTokens } from '../types';

export default function DefaultButton({ label, onPress, disabled, loading, testID }: ButtonProps & { theme?: ThemeTokens }) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      testID={testID}
      activeOpacity={0.7}
      onPress={onPress}
      disabled={disabled || loading}
      style={[styles.btn,  { opacity: !disabled ? 1 : 0.6 }]}
    >
      {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>{label}</Text>}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: { paddingVertical: 14, borderRadius: 12, alignItems: 'center', backgroundColor: '#6a8eee' },
  btnText: { color: 'white', fontSize: 16, fontWeight: '600' },
});
