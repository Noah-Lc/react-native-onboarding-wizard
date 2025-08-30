import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import type { IndicatorsProps } from '../types';

export default function DefaultIndicators({ index, count, goTo, clickable }: IndicatorsProps) {
  return (
    <View style={styles.container}>
      {Array.from({ length: count }).map((_, i) => {
        const active = i === index;
        const dot = <View key={i} style={[styles.dot, active && styles.activeDot]} />;
        if (clickable && goTo) {
          return (
            <TouchableOpacity key={i} onPress={() => goTo(i)} accessibilityRole="button" accessibilityLabel={`Go to step ${i+1}`}>
              {dot}
            </TouchableOpacity>
          );
        }
        return dot;
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', justifyContent: 'center', marginTop: 12 },
  dot: { height: 3, width: 12, backgroundColor: 'grey', marginHorizontal: 3, borderRadius: 2 },
  activeDot: { backgroundColor: '#6a8eee', width: 28 },
});
