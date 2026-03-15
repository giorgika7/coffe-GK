import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, TextStyle } from 'react-native';

interface Props {
  children: string;
  style?: TextStyle;
  glowColor?: string;
  intensity?: number;
}

export default function GlowText({
  children,
  style,
  glowColor = '#d4af37',
  intensity = 1,
}: Props) {
  const glow = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glow, {
          toValue: 1,
          duration: 1800,
          useNativeDriver: false,
        }),
        Animated.timing(glow, {
          toValue: 0,
          duration: 1800,
          useNativeDriver: false,
        }),
      ])
    ).start();
  }, []);

  const shadowOpacity = glow.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3 * intensity, 0.9 * intensity],
  });

  return (
    <Animated.Text
      style={[
        style,
        {
          textShadowColor: glowColor,
          textShadowOffset: { width: 0, height: 0 },
          textShadowRadius: 12,
          shadowOpacity,
        },
      ]}
    >
      {children}
    </Animated.Text>
  );
}
