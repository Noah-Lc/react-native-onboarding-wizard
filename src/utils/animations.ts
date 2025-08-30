import { Animated, Easing } from 'react-native';

export function slideTransition(animX: Animated.Value, to: number, duration: number = 220) {
  Animated.timing(animX, { toValue: to, duration, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
}

export function fadeTransition(animOpacity: Animated.Value, to: number, duration: number = 180) {
  Animated.timing(animOpacity, { toValue: to, duration, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
}
