import React, { useCallback, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Animated } from 'react-native';
import { CartItem } from '../types';
import { useCartStore } from '../store/useCartStore';
import { formatPrice } from '../utils/formatPrice';
import { getProductImageUrl } from '../utils/productImage';
import { triggerLightHaptic } from '../utils/haptic';
import { BRAND_COLOR, BACKGROUND_CARD, BORDER_LIGHT, BORDER_INPUT, TEXT_PRIMARY, TEXT_TERTIARY, TEXT_ON_BRAND } from '../theme/colors';
import { FONT_FAMILY } from '../theme/fonts';
import { RADIUS_CARD, RADIUS_INPUT, SPACING_XS, SPACING_SM, SHADOW_CARD, SHADOW_BUTTON } from '../theme/constants';

interface CartItemCardProps {
  cartItem: CartItem;
}

export const CartItemCard: React.FC<CartItemCardProps> = ({ cartItem }) => {
  const { updateQuantity, removeItem } = useCartStore();
  const { menuItem, quantity } = cartItem;
  const itemTotal = menuItem.price * quantity;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const [imageError, setImageError] = useState(false);

  const animateButton = useCallback((callback: () => void) => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 300,
        friction: 3,
        useNativeDriver: true,
      }),
    ]).start();
    callback();
  }, [scaleAnim]);

  const handleIncrease = useCallback(() => {
    triggerLightHaptic();
    animateButton(() => updateQuantity(menuItem.id, quantity + 1));
  }, [updateQuantity, menuItem.id, quantity, animateButton]);

  const handleDecrease = useCallback(() => {
    triggerLightHaptic();
    animateButton(() => {
      if (quantity > 1) {
        updateQuantity(menuItem.id, quantity - 1);
      } else {
        removeItem(menuItem.id);
      }
    });
  }, [updateQuantity, removeItem, menuItem.id, quantity, animateButton]);

  const imageSource = menuItem.imageUrl && !imageError
    ? { uri: menuItem.imageUrl }
    : { uri: getProductImageUrl(menuItem.id, menuItem.categoryId) };

  return (
    <View style={styles.card}>
      <View style={styles.imageWrap}>
        <Image
          source={imageSource}
          style={styles.image}
          resizeMode="cover"
          onError={() => setImageError(true)}
        />
        {imageError && (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.imagePlaceholderEmoji}>🍣</Text>
          </View>
        )}
      </View>
      <View style={styles.info}>
        <View style={styles.infoTop}>
          <Text style={styles.name} numberOfLines={2}>{menuItem.name}</Text>
          <Text style={styles.subtotal}>{formatPrice(itemTotal)}</Text>
        </View>
        <Text style={styles.price}>{formatPrice(menuItem.price)} × {quantity}</Text>
        <View style={styles.controls}>
          <Animated.View style={[styles.quantityControls, { transform: [{ scale: scaleAnim }] }]}>
            <TouchableOpacity
              style={styles.quantityButton}
              onPress={handleDecrease}
              activeOpacity={0.7}
            >
              <Text style={styles.quantityButtonText}>-</Text>
            </TouchableOpacity>
            <Text style={styles.quantity}>{quantity}</Text>
            <TouchableOpacity
              style={styles.quantityButton}
              onPress={handleIncrease}
              activeOpacity={0.7}
            >
              <Text style={styles.quantityButtonText}>+</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: BACKGROUND_CARD,
    marginBottom: SPACING_SM,
    borderRadius: RADIUS_CARD,
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING_SM,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    ...SHADOW_CARD,
  },
  imageWrap: {
    width: 88,
    height: 88,
    borderRadius: RADIUS_INPUT,
    marginRight: SPACING_SM,
    backgroundColor: BORDER_INPUT,
    position: 'relative',
    overflow: 'hidden',
  },
  image: {
    width: 88,
    height: 88,
    borderRadius: RADIUS_INPUT,
    backgroundColor: BORDER_INPUT,
  },
  imagePlaceholder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: BORDER_INPUT,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePlaceholderEmoji: {
    fontFamily: FONT_FAMILY,
    fontSize: 36,
  },
  info: {
    flex: 1,
    minWidth: 0,
  },
  infoTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: SPACING_XS,
    marginBottom: SPACING_XS,
  },
  name: {
    flex: 1,
    fontFamily: FONT_FAMILY,
    fontSize: 16,
    fontWeight: '600',
    color: TEXT_PRIMARY,
  },
  subtotal: {
    fontFamily: FONT_FAMILY,
    fontSize: 16,
    color: TEXT_PRIMARY,
  },
  price: {
    fontFamily: FONT_FAMILY,
    fontSize: 13,
    color: '#1A1A1A',
    marginBottom: 10,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING_SM,
  },
  quantityButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: BRAND_COLOR,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOW_BUTTON,
  },
  quantityButtonText: {
    color: TEXT_ON_BRAND,
    fontFamily: FONT_FAMILY,
    fontSize: 18,
  },
  quantity: {
    fontFamily: FONT_FAMILY,
    fontSize: 16,
    minWidth: 24,
    textAlign: 'center',
    color: TEXT_PRIMARY,
  },
});
