import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { HeaderProps } from '../types';
import { BackIcon } from './icons/BackIcon';
import { ResetIcon } from './icons/ResetIcon';

export default function DefaultHeader({ canGoBack, onBack, onReset, title }: HeaderProps) {
  return (
    <View style={styles.container}>
      {canGoBack ? (
        <TouchableOpacity onPress={onBack} accessibilityRole="button" accessibilityLabel="Back">
          <Text style={styles.control}><BackIcon /></Text>
        </TouchableOpacity>
      ) : (
        <View style={{ width: 48 }} />
      )}
      <Text style={styles.title}>{title ?? ''}</Text>
      <TouchableOpacity onPress={onReset} accessibilityRole="button" accessibilityLabel="Reset">
        <Text style={styles.control}><ResetIcon /></Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 10, alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 18, fontWeight: '600' },
  control: { color: '#111', fontWeight: '600' },
});
