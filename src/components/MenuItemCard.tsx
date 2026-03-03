import React, { useCallback, useRef, useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Animated } from 'react-native';
import { MenuItem, ProductSticker } from '../types';
import { useCartStore } from '../store/useCartStore';
import { useFavoritesStore } from '../store/useFavoritesStore';
import { ProductDetailModal } from './ProductDetailModal';
import { formatPrice } from '../utils/formatPrice';
import { BRAND_COLOR } from '../theme/colors';
import { FONT_FAMILY } from '../theme/fonts';
import { triggerLightHaptic } from '../utils/haptic';
import { Ionicons } from '@expo/vector-icons';

interface MenuItemCardProps {
  menuItem: MenuItem;
}

const getImageUrl = (itemId: string): string => {
  return `https://picsum.photos/seed/${encodeURIComponent(itemId)}/240/240`;
};

const STICKER_LABELS: Record<ProductSticker, string> = {
  hit: '🔥 Хит',
  deal: '💰 Выгодно',
  new: '🆕 Новинка',
};

export const MenuItemCard: React.FC<MenuItemCardProps> = ({ menuItem }) => {
  const { addItem, removeItem, getItemQuantity } = useCartStore();
  const { isFavorite, toggle: toggleFavorite } = useFavoritesStore();
  const favorite = isFavorite(menuItem.id);
  const quantity = getItemQuantity(menuItem.id);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const prevQuantityRef = useRef(quantity);
  const [imageError, setImageError] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);

  useEffect(() => {
    if (quantity > prevQuantityRef.current) {
      // Анимация при добавлении
      Animated.sequence([
        Animated.spring(scaleAnim, {
          toValue: 1.2,
          tension: 300,
          friction: 3,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 300,
          friction: 3,
          useNativeDriver: true,
        }),
      ]).start();
    }
    prevQuantityRef.current = quantity;
  }, [quantity]);

  const handleAdd = useCallback(() => {
    // Анимация перед добавлением
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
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
    
    addItem(menuItem, 1);
  }, [addItem, menuItem, scaleAnim]);

  const handleRemove = useCallback(() => {
    if (quantity > 0) {
      removeItem(menuItem.id);
    }
  }, [quantity, removeItem, menuItem.id]);

  const imageSource = menuItem.imageUrl && !imageError
    ? { uri: menuItem.imageUrl }
    : { uri: getImageUrl(menuItem.id) };

  if (!menuItem.isAvailable) {
    return (
      <View style={[styles.card, styles.unavailableCard]}>
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => setDetailVisible(true)}
          style={styles.cardTouchable}
        >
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
            {menuItem.sticker && (
              <View style={styles.sticker}>
                <Text style={styles.stickerText}>{STICKER_LABELS[menuItem.sticker]}</Text>
              </View>
            )}
            <TouchableOpacity
              style={styles.favoriteBtn}
              onPress={() => {
                triggerLightHaptic();
                toggleFavorite(menuItem);
              }}
              hitSlop={8}
              accessibilityLabel={favorite ? 'Убрать из избранного' : 'Добавить в избранное'}
            >
              <Ionicons
                name={favorite ? 'heart' : 'heart-outline'}
                size={20}
                color={favorite ? BRAND_COLOR : 'rgba(255,255,255,0.9)'}
              />
            </TouchableOpacity>
          </View>
          <View style={styles.info}>
            <Text style={styles.name}>{menuItem.name}</Text>
            {menuItem.description && (
              <Text style={styles.description}>{menuItem.description}</Text>
            )}
            <View style={styles.priceRow}>
              <Text style={styles.price}>{formatPrice(menuItem.price)}</Text>
              {menuItem.weight && (
                <Text style={styles.weight}>{menuItem.weight}</Text>
              )}
            </View>
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.addButton, styles.disabledButton]}
          disabled
          activeOpacity={0.6}
        >
          <Text style={[styles.addButtonText, styles.disabledButtonText]}>
            Нет в наличии
          </Text>
        </TouchableOpacity>
        <ProductDetailModal
          visible={detailVisible}
          menuItem={menuItem}
          onClose={() => setDetailVisible(false)}
        />
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => setDetailVisible(true)}
        style={styles.cardTouchable}
      >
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
          {menuItem.sticker && (
            <View style={styles.sticker}>
              <Text style={styles.stickerText}>{STICKER_LABELS[menuItem.sticker]}</Text>
            </View>
          )}
          <TouchableOpacity
            style={styles.favoriteBtn}
            onPress={() => {
              triggerLightHaptic();
              toggleFavorite(menuItem);
            }}
            hitSlop={8}
            accessibilityLabel={favorite ? 'Убрать из избранного' : 'Добавить в избранное'}
          >
            <Ionicons
              name={favorite ? 'heart' : 'heart-outline'}
              size={20}
              color={favorite ? BRAND_COLOR : 'rgba(255,255,255,0.9)'}
            />
          </TouchableOpacity>
        </View>
        <View style={styles.info}>
          <Text style={styles.name}>{menuItem.name}</Text>
          {menuItem.description && (
            <Text style={styles.description}>{menuItem.description}</Text>
          )}
          <View style={styles.priceRow}>
            <Text style={styles.price}>{formatPrice(menuItem.price)}</Text>
            {menuItem.weight && (
              <Text style={styles.weight}>{menuItem.weight}</Text>
            )}
          </View>
        </View>
      </TouchableOpacity>

      {quantity > 0 ? (
        <Animated.View
          style={[
            styles.quantityControls,
            {
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <TouchableOpacity
            style={styles.quantityButton}
            onPress={handleRemove}
            activeOpacity={0.7}
          >
            <Text style={styles.quantityButtonText}>-</Text>
          </TouchableOpacity>
          <Text style={styles.quantity}>{quantity}</Text>
          <TouchableOpacity
            style={styles.quantityButton}
            onPress={handleAdd}
            activeOpacity={0.7}
          >
            <Text style={styles.quantityButtonText}>+</Text>
          </TouchableOpacity>
        </Animated.View>
      ) : (
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <TouchableOpacity
            style={styles.addButton}
            onPress={handleAdd}
            activeOpacity={0.8}
          >
            <Text style={styles.addButtonText}>Добавить</Text>
          </TouchableOpacity>
        </Animated.View>
      )}
      <ProductDetailModal
        visible={detailVisible}
        menuItem={menuItem}
        onClose={() => setDetailVisible(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    marginVertical: 8,
    marginHorizontal: 16,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
    overflow: 'hidden',
    minHeight: 120,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  unavailableCard: {
    opacity: 0.6,
  },
  cardTouchable: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  imageWrap: {
    width: 110,
    height: 110,
    backgroundColor: '#F0F0F0',
    position: 'relative',
  },
  image: {
    width: 110,
    height: 110,
    backgroundColor: '#F0F0F0',
  },
  imagePlaceholder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#E8E8E8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePlaceholderEmoji: {
    fontFamily: FONT_FAMILY,
    fontSize: 40,
  },
  sticker: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
  },
  stickerText: {
    fontFamily: FONT_FAMILY,
    fontSize: 10,
    color: '#FFFFFF',
  },
  favoriteBtn: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  info: {
    flex: 1,
    padding: 12,
  },
  name: {
    fontFamily: FONT_FAMILY,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
    color: '#212121',
  },
  description: {
    fontFamily: FONT_FAMILY,
    fontSize: 13,
    color: '#666666',
    marginBottom: 8,
    lineHeight: 18,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  price: {
    fontFamily: FONT_FAMILY,
    fontSize: 18,
    color: '#1A1A1A',
  },
  weight: {
    fontFamily: FONT_FAMILY,
    fontSize: 12,
    color: '#999999',
  },
  addButton: {
    backgroundColor: BRAND_COLOR,
    paddingHorizontal: 24,
    paddingVertical: 12,
    marginRight: 12,
    borderRadius: 10,
    shadowColor: BRAND_COLOR,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontFamily: FONT_FAMILY,
    fontSize: 14,
  },
  disabledButton: {
    backgroundColor: '#CCCCCC',
    marginRight: 12,
  },
  disabledButtonText: {
    color: '#666666',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginRight: 12,
  },
  quantityButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: BRAND_COLOR,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: BRAND_COLOR,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  quantityButtonText: {
    color: '#FFFFFF',
    fontFamily: FONT_FAMILY,
    fontSize: 20,
  },
  quantity: {
    fontFamily: FONT_FAMILY,
    fontSize: 16,
    minWidth: 24,
    textAlign: 'center',
    color: '#212121',
  },
});
