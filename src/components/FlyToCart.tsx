import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native';
import { FONT_FAMILY } from '../theme/fonts';
import { BRAND_COLOR_RGBA } from '../theme/colors';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const CART_TARGET_X = SCREEN_WIDTH - 50;
const CART_TARGET_Y = SCREEN_HEIGHT - 140;

interface FlyToCartProps {
  visible: boolean;
  startX: number;
  startY: number;
  onComplete: () => void;
}

export const FlyToCart: React.FC<FlyToCartProps> = ({
  visible,
  startX,
  startY,
  onComplete,
}) => {
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  const size = 40;
  const half = size / 2;

  useEffect(() => {
    if (!visible) return;

    translateX.setValue(startX - half);
    translateY.setValue(startY - half);
    scale.setValue(1);
    opacity.setValue(1);

    const duration = 480;
    Animated.parallel([
      Animated.timing(translateX, {
        toValue: CART_TARGET_X - half,
        duration,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: CART_TARGET_Y - half,
        duration,
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: 0.25,
        duration,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0.7,
        duration: duration * 0.85,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onComplete();
    });
  }, [visible, startX, startY, onComplete, translateX, translateY, scale, opacity]);

  if (!visible) return null;

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.flyDot,
        {
          width: size,
          height: size,
          borderRadius: half,
          transform: [{ translateX }, { translateY }, { scale }],
          opacity,
        },
      ]}
    >
      <Text style={styles.flyEmoji}>🍣</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  flyDot: {
    position: 'absolute',
    left: 0,
    top: 0,
    backgroundColor: BRAND_COLOR_RGBA,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  flyEmoji: {
    fontFamily: FONT_FAMILY,
    fontSize: 22,
  },
});
