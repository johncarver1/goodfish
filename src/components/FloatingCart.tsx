import React, { useCallback, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCartStore } from '../store/useCartStore';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { HomeStackParamList } from '../navigation/AppNavigator';
import { formatPrice } from '../utils/formatPrice';
import { triggerLightHaptic } from '../utils/haptic';
import { BRAND_COLOR, BACKGROUND_CARD, TEXT_PRIMARY, TEXT_ON_BRAND } from '../theme/colors';
import { FONT_FAMILY } from '../theme/fonts';
import { RADIUS_CARD, RADIUS_BUTTON, SPACING_MD, SPACING_LG, SHADOW_FLOAT } from '../theme/constants';

const TAB_BAR_HEIGHT = 56;
const CIRCLE_SIZE = 62;

type NavigationProp = NativeStackNavigationProp<HomeStackParamList>;

interface FloatingCartProps {
  visible?: boolean;
  /** 'bar' — плашка как у Самоката (кол-во, сумма, «Перейти в корзину»); 'circle' — красный круг с бейджем */
  variant?: 'circle' | 'bar';
}

export const FloatingCart: React.FC<FloatingCartProps> = ({
  visible = true,
  variant = 'circle',
}) => {
  const navigation = useNavigation<NavigationProp>();
  const insets = useSafeAreaInsets();
  const { getItemCount, getTotalAmount } = useCartStore();
  const itemCount = getItemCount();
  const total = getTotalAmount();
  const bottomOffset = TAB_BAR_HEIGHT + Math.max(insets.bottom, 8);

  const scaleAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(100)).current;

  useEffect(() => {
    if (itemCount > 0 && visible) {
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 80,
        friction: 8,
        useNativeDriver: true,
      }).start();
      if (variant === 'bar') {
        Animated.spring(slideAnim, {
          toValue: 0,
          tension: 65,
          friction: 11,
          useNativeDriver: true,
        }).start();
      }
    } else {
      scaleAnim.setValue(0);
      slideAnim.setValue(100);
    }
  }, [itemCount, visible, scaleAnim, slideAnim, variant]);

  const handlePress = useCallback(() => {
    triggerLightHaptic();
    if (itemCount > 0) {
      navigation.navigate('Cart');
    }
  }, [navigation, itemCount]);

  if (!visible || itemCount === 0) {
    return null;
  }

  if (variant === 'bar') {
    return (
      <Animated.View
        style={[
          styles.barWrapper,
          {
            bottom: bottomOffset,
            paddingBottom: Math.max(insets.bottom, 8),
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        <TouchableOpacity
          style={styles.barTouchable}
          onPress={handlePress}
          activeOpacity={0.9}
        >
          <View style={styles.barLeft}>
            <Text style={styles.barCount}>
              {itemCount} {itemCount === 1 ? 'товар' : itemCount < 5 ? 'товара' : 'товаров'}
            </Text>
            <Text style={styles.barSum}>{formatPrice(total)}</Text>
          </View>
          <View style={styles.barButton}>
            <Text style={styles.barButtonText}>Перейти в корзину</Text>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  }

  const circleBottom = 16 + Math.max(insets.bottom, 8);

  return (
    <Animated.View
      style={[
        styles.wrapper,
        styles.wrapperRight,
        {
          bottom: circleBottom,
          transform: [{ scale: scaleAnim }],
        },
      ]}
    >
      <TouchableOpacity
        style={styles.circle}
        onPress={handlePress}
        activeOpacity={0.85}
      >
        <Text style={styles.icon}>🛒</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText} numberOfLines={1}>
            {itemCount > 99 ? '99+' : itemCount}
          </Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    zIndex: 1000,
  },
  wrapperRight: {
    right: 20,
  },
  circle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    backgroundColor: BRAND_COLOR,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOW_FLOAT,
  },
  icon: {
    fontFamily: FONT_FAMILY,
    fontSize: 28,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: BACKGROUND_CARD,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  badgeText: {
    fontFamily: FONT_FAMILY,
    fontSize: 13,
    color: BRAND_COLOR,
  },
  barWrapper: {
    position: 'absolute',
    left: SPACING_MD,
    right: SPACING_MD,
    zIndex: 1000,
    paddingHorizontal: SPACING_MD,
    paddingTop: 14,
    backgroundColor: BACKGROUND_CARD,
    borderRadius: RADIUS_CARD,
    ...SHADOW_FLOAT,
  },
  barTouchable: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  barLeft: {
    flex: 1,
  },
  barCount: {
    fontFamily: FONT_FAMILY,
    fontSize: 15,
    color: TEXT_PRIMARY,
  },
  barSum: {
    fontFamily: FONT_FAMILY,
    fontSize: 18,
    color: BRAND_COLOR,
    marginTop: 2,
  },
  barButton: {
    backgroundColor: BRAND_COLOR,
    paddingVertical: 14,
    paddingHorizontal: SPACING_LG,
    borderRadius: RADIUS_BUTTON,
  },
  barButtonText: {
    color: TEXT_ON_BRAND,
    fontFamily: FONT_FAMILY,
    fontSize: 16,
  },
});
