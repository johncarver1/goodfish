import React, { useCallback, useRef, useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Animated } from 'react-native';
import { MenuItem, ProductSticker } from '../types';
import { useCartStore } from '../store/useCartStore';
import { useFavoritesStore } from '../store/useFavoritesStore';
import { ProductDetailModal } from './ProductDetailModal';
import { formatPrice } from '../utils/formatPrice';
import { getProductImageUrl } from '../utils/productImage';
import { triggerLightHaptic } from '../utils/haptic';
import { Ionicons } from '@expo/vector-icons';
import { BRAND_COLOR, BACKGROUND_CARD, BORDER_INPUT, BORDER_MEDIUM, TEXT_PRIMARY, TEXT_TERTIARY, TEXT_ON_BRAND } from '../theme/colors';
import { FONT_FAMILY } from '../theme/fonts';
import { RADIUS_CARD, RADIUS_BADGE, RADIUS_BUTTON_SM, SPACING_XS, SPACING_SM, SHADOW_CARD, SHADOW_BUTTON } from '../theme/constants';

interface HomeProductCardProps {
  menuItem: MenuItem;
  /** При добавлении в корзину — вызвать с координатами кнопки для анимации «улетания» */
  onAddWithFly?: (menuItem: MenuItem, centerX: number, centerY: number) => void;
  /** Сетка/вертикальный список: карточка заполняет контейнер по ширине */
  fullWidth?: boolean;
  /** Соотношение сторон изображения (1 = квадрат, 0.8 = 4:5). По умолчанию 1 */
  imageAspectRatio?: number;
  /** Сетка: без marginBottom для компактного списка */
  compact?: boolean;
}

const STICKER_LABELS: Record<ProductSticker, string> = {
  hit: '🔥 Хит',
  deal: '💰 Выгодно',
  new: '🆕 Новинка',
};

export const HomeProductCard: React.FC<HomeProductCardProps> = ({ menuItem, onAddWithFly, fullWidth, imageAspectRatio = 1, compact }) => {
  const { addItem, removeItem, updateQuantity, getItemQuantity } = useCartStore();
  const { isFavorite, toggle: toggleFavorite } = useFavoritesStore();
  const favorite = isFavorite(menuItem.id);
  const quantity = getItemQuantity(menuItem.id);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const addButtonRef = useRef<View>(null);
  const [imageError, setImageError] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);

  useEffect(() => {
    if (quantity > 0) {
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.05,
          duration: 80,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 300,
          friction: 8,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [quantity, scaleAnim]);

  const handleAdd = useCallback(() => {
    triggerLightHaptic();
    addItem(menuItem, 1);
    if (onAddWithFly && addButtonRef.current) {
      addButtonRef.current.measureInWindow((x, y, w, h) => {
        onAddWithFly(menuItem, x + w / 2, y + h / 2);
      });
    }
  }, [addItem, menuItem, onAddWithFly]);

  const handleRemove = useCallback(() => {
    triggerLightHaptic();
    if (quantity > 1) {
      updateQuantity(menuItem.id, quantity - 1);
    } else {
      removeItem(menuItem.id);
    }
  }, [quantity, removeItem, updateQuantity, menuItem.id]);

  const imageSource = menuItem.imageUrl && !imageError
    ? { uri: menuItem.imageUrl }
    : { uri: getProductImageUrl(menuItem.id, menuItem.categoryId) };

  if (!menuItem.isAvailable) {
    return (
      <View style={[styles.card, fullWidth && styles.cardFullWidth, compact && styles.cardCompact, styles.unavailable]}>
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => setDetailVisible(true)}
          style={styles.cardTouchable}
        >
          <View style={[styles.imageWrap, { aspectRatio: imageAspectRatio }]}>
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
                size={22}
                color={favorite ? BRAND_COLOR : 'rgba(255,255,255,0.9)'}
              />
            </TouchableOpacity>
          </View>
          <View style={styles.body}>
            <Text style={styles.name} numberOfLines={2}>{menuItem.name}</Text>
            {menuItem.description ? (
              <View style={styles.descWrap}>
                <Text style={styles.desc} numberOfLines={1} ellipsizeMode="tail">{menuItem.description}</Text>
              </View>
            ) : null}
            </View>
        </TouchableOpacity>
        <View style={[styles.addWrap, styles.disabled]}>
          <Text style={styles.disabledText}>Нет в наличии</Text>
        </View>
        <ProductDetailModal
          visible={detailVisible}
          menuItem={menuItem}
          onClose={() => setDetailVisible(false)}
        />
      </View>
    );
  }

  return (
    <View style={[styles.card, fullWidth && styles.cardFullWidth, compact && styles.cardCompact]}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => setDetailVisible(true)}
        style={styles.cardTouchable}
      >
        <View style={[styles.imageWrap, { aspectRatio: imageAspectRatio }]}>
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
              size={22}
              color={favorite ? BRAND_COLOR : 'rgba(255,255,255,0.9)'}
            />
          </TouchableOpacity>
        </View>
        <View style={styles.body}>
          <Text style={styles.name} numberOfLines={2}>{menuItem.name}</Text>
          {menuItem.description ? (
            <View style={styles.descWrap}>
              <Text style={styles.desc} numberOfLines={1} ellipsizeMode="tail">{menuItem.description}</Text>
            </View>
          ) : null}
          {menuItem.weight ? <Text style={styles.weight}>{menuItem.weight}</Text> : null}
        </View>
      </TouchableOpacity>
      {quantity > 0 ? (
        <View ref={addButtonRef} collapsable={false}>
          <Animated.View style={[styles.hybridBtn, styles.hybridBtnFilled, { transform: [{ scale: scaleAnim }] }]}>
            <TouchableOpacity style={styles.controlBtn} onPress={handleRemove} activeOpacity={0.7}>
              <Text style={styles.controlBtnText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.quantity}>{quantity}</Text>
            <TouchableOpacity style={styles.controlBtn} onPress={handleAdd} activeOpacity={0.7}>
              <Text style={styles.controlBtnText}>+</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      ) : (
        <View ref={addButtonRef} collapsable={false}>
          <TouchableOpacity style={[styles.hybridBtn, styles.hybridBtnEmpty]} onPress={handleAdd} activeOpacity={0.8}>
            <Text style={styles.hybridPrice}>{formatPrice(menuItem.price)}</Text>
            <Text style={styles.hybridPlus}>+</Text>
          </TouchableOpacity>
        </View>
      )}
      <ProductDetailModal
        visible={detailVisible}
        menuItem={menuItem}
        onClose={() => setDetailVisible(false)}
      />
    </View>
  );
};

const CARD_SIZE = 160;

const styles = StyleSheet.create({
  card: {
    width: CARD_SIZE,
    backgroundColor: BACKGROUND_CARD,
    borderRadius: RADIUS_CARD,
    overflow: 'hidden',
    marginRight: SPACING_SM,
    borderWidth: 1,
    borderColor: BORDER_INPUT,
    ...SHADOW_CARD,
  },
  cardFullWidth: {
    width: '100%',
    marginRight: 0,
    marginBottom: SPACING_SM,
  },
  cardCompact: {
    marginBottom: 0,
  },
  unavailable: {
    opacity: 0.65,
  },
  cardTouchable: {
    // без flex:1 — область нажатия не растягивается, нет пустого места до кнопки
  },
  imageWrap: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: BORDER_INPUT,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: BORDER_INPUT,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePlaceholderEmoji: {
    fontFamily: FONT_FAMILY,
    fontSize: 48,
  },
  sticker: {
    position: 'absolute',
    top: SPACING_XS,
    left: SPACING_XS,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: SPACING_XS,
    paddingVertical: SPACING_XS / 2,
    borderRadius: RADIUS_BADGE,
  },
  stickerText: {
    fontFamily: FONT_FAMILY,
    fontSize: 11,
    color: TEXT_ON_BRAND,
  },
  favoriteBtn: {
    position: 'absolute',
    top: SPACING_XS,
    right: SPACING_XS,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  body: {
    paddingTop: SPACING_SM,
    paddingHorizontal: SPACING_SM,
    paddingBottom: 0,
    height: 80,
    overflow: 'hidden',
  },
  name: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    fontWeight: '600',
    color: TEXT_PRIMARY,
    marginBottom: 2,
    lineHeight: 18,
  },
  descWrap: {
    marginBottom: 2,
  },
  desc: {
    fontFamily: FONT_FAMILY,
    fontSize: 11,
    color: TEXT_TERTIARY,
    lineHeight: 14,
  },
  weight: {
    fontFamily: FONT_FAMILY,
    fontSize: 10,
    color: TEXT_TERTIARY,
    marginBottom: 0,
  },
  hybridBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 10,
    marginBottom: 10,
    height: 40,
    borderRadius: RADIUS_BUTTON_SM,
    minWidth: 100,
  },
  hybridBtnEmpty: {
    backgroundColor: BACKGROUND_CARD,
    borderWidth: 1,
    borderColor: BORDER_MEDIUM,
    gap: SPACING_XS,
  },
  hybridPrice: {
    fontFamily: FONT_FAMILY,
    fontSize: 15,
    fontWeight: '700',
    color: TEXT_PRIMARY,
  },
  hybridPlus: {
    fontFamily: FONT_FAMILY,
    fontSize: 18,
    fontWeight: '700',
    color: TEXT_PRIMARY,
  },
  hybridBtnFilled: {
    backgroundColor: BRAND_COLOR,
    paddingVertical: 6,
    paddingHorizontal: SPACING_XS,
    gap: 4,
    ...SHADOW_BUTTON,
  },
  disabled: {
    backgroundColor: BORDER_MEDIUM,
    marginHorizontal: 10,
    marginBottom: 10,
    width: 'auto',
    paddingHorizontal: SPACING_SM,
    borderRadius: RADIUS_BUTTON_SM,
    height: 40,
  },
  disabledText: {
    color: TEXT_TERTIARY,
    fontFamily: FONT_FAMILY,
    fontSize: 12,
  },
  controlBtn: {
    width: 24,
    height: 24,
    borderRadius: RADIUS_BUTTON_SM,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlBtnText: {
    color: TEXT_ON_BRAND,
    fontFamily: FONT_FAMILY,
    fontSize: 16,
  },
  quantity: {
    color: TEXT_ON_BRAND,
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    minWidth: 18,
    textAlign: 'center',
  },
});
