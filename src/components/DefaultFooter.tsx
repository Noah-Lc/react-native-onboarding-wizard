import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { FooterProps } from '../types';
import DefaultButton from './DefaultButton';

export default function DefaultFooter({ isLast, canNext, onNext, labels, useSkipLabel }: FooterProps) {
  const label = isLast ? labels.finish : (useSkipLabel ? labels.skip : labels.next);
  // If we're skipping, we don't gate on validation; otherwise we disable when invalid.
  const disabled = useSkipLabel ? false : !canNext;

  return (
    <View style={styles.container}>
      <DefaultButton
        label={label}
        disabled={disabled}
        onPress={onNext}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16, paddingBottom: 12, width: '100%' },
});
