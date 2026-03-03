import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  Dimensions,
  Pressable,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MenuItem } from '../types';
import { useCartStore } from '../store/useCartStore';
import { useFavoritesStore } from '../store/useFavoritesStore';
import { formatPrice } from '../utils/formatPrice';
import { getProductImageUrl } from '../utils/productImage';
import { triggerLightHaptic } from '../utils/haptic';
import { Ionicons } from '@expo/vector-icons';
import { BRAND_COLOR, BACKGROUND_CARD, TEXT_ON_BRAND, TEXT_TERTIARY, TEXT_PRIMARY, BORDER_MEDIUM } from '../theme/colors';
import { FONT_FAMILY } from '../theme/fonts';
import { RADIUS_BUTTON_SM, SPACING_XS, SPACING_SM, SHADOW_BUTTON } from '../theme/constants';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const MAX_MODAL_HEIGHT = SCREEN_HEIGHT * 0.55;
const IMAGE_HEIGHT = SCREEN_WIDTH * 0.72;

interface ProductDetailModalProps {
  visible: boolean;
  menuItem: MenuItem | null;
  onClose: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  visible,
  menuItem,
  onClose,
}) => {
  const insets = useSafeAreaInsets();
  const { addItem, removeItem, updateQuantity, getItemQuantity } = useCartStore();
  const { isFavorite, toggle: toggleFavorite } = useFavoritesStore();
  const favorite = menuItem ? isFavorite(menuItem.id) : false;
  const quantity = menuItem ? getItemQuantity(menuItem.id) : 0;
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [menuItem?.id]);

  if (!menuItem) return null;

  const imageSource = menuItem.imageUrl && !imageError
    ? { uri: menuItem.imageUrl }
    : { uri: getProductImageUrl(menuItem.id, menuItem.categoryId) };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={[styles.overlay, { paddingTop: insets.top }]} onPress={onClose}>
        <Pressable style={[styles.content, { maxHeight: SCREEN_HEIGHT - insets.top }]} onPress={e => e.stopPropagation()}>
          <TouchableOpacity
            style={styles.closeBtn}
            onPress={() => {
              triggerLightHaptic();
              onClose();
            }}
            hitSlop={12}
          >
            <Text style={styles.closeBtnText}>✕</Text>
          </TouchableOpacity>
          {menuItem && (
            <TouchableOpacity
              style={styles.favoriteBtn}
              onPress={() => {
                triggerLightHaptic();
                toggleFavorite(menuItem);
              }}
              hitSlop={12}
              accessibilityLabel={favorite ? 'Убрать из избранного' : 'Добавить в избранное'}
            >
              <Ionicons
                name={favorite ? 'heart' : 'heart-outline'}
                size={24}
                color={favorite ? BRAND_COLOR : '#424242'}
              />
            </TouchableOpacity>
          )}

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

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.name}>{menuItem.name}</Text>

            {menuItem.description ? (
              <Text style={styles.description}>{menuItem.description}</Text>
            ) : null}

            {menuItem.weight ? (
              <View style={styles.metaRow}>
                <Text style={styles.weight}>{menuItem.weight}</Text>
              </View>
            ) : null}
          </ScrollView>

          {menuItem.isAvailable ? (
            quantity > 0 ? (
              <View style={styles.footer}>
                <View style={styles.controls}>
                  <TouchableOpacity
                    style={styles.controlBtn}
                    onPress={() => {
                      triggerLightHaptic();
                      if (quantity > 1) {
                        updateQuantity(menuItem.id, quantity - 1);
                      } else {
                        removeItem(menuItem.id);
                      }
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.controlBtnText}>−</Text>
                  </TouchableOpacity>
                  <Text style={styles.quantity}>{quantity}</Text>
                  <TouchableOpacity
                    style={styles.controlBtn}
                    onPress={() => {
                      triggerLightHaptic();
                      addItem(menuItem, 1);
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.controlBtnText}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <View style={styles.footer}>
                <TouchableOpacity
                  style={styles.addBtn}
                  onPress={() => {
                    triggerLightHaptic();
                    addItem(menuItem, 1);
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={styles.addBtnPrice}>{formatPrice(menuItem.price)}</Text>
                  <Text style={styles.addBtnPlus}>+</Text>
                </TouchableOpacity>
              </View>
            )
          ) : (
            <View style={styles.footer}>
              <View style={styles.addBtnDisabled}>
                <Text style={styles.addBtnDisabledText}>Нет в наличии</Text>
              </View>
            </View>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-start',
    alignItems: 'center',
    padding: 0,
  },
  content: {
    width: '100%',
    flex: 1,
    height: MAX_MODAL_HEIGHT,
    maxHeight: MAX_MODAL_HEIGHT,
    backgroundColor: BACKGROUND_CARD,
    borderRadius: 20,
    overflow: 'hidden',
  },
  closeBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  closeBtnText: {
    fontFamily: FONT_FAMILY,
    fontSize: 18,
    color: '#424242',
  },
  favoriteBtn: {
    position: 'absolute',
    top: 12,
    left: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 16,
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: SPACING_SM,
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
  },
  imageWrap: {
    width: '100%',
    height: IMAGE_HEIGHT,
    backgroundColor: '#F0F0F0',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#E8E8E8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePlaceholderEmoji: {
    fontFamily: FONT_FAMILY,
    fontSize: 80,
  },
  name: {
    fontFamily: FONT_FAMILY,
    fontSize: 20,
    fontWeight: '700',
    color: '#212121',
    marginBottom: 10,
    textAlign: 'center',
  },
  description: {
    fontFamily: FONT_FAMILY,
    fontSize: 15,
    lineHeight: 22,
    color: '#616161',
    marginBottom: 10,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    marginBottom: 0,
  },
  weight: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    color: '#757575',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 40,
    borderRadius: RADIUS_BUTTON_SM,
    borderWidth: 1,
    borderColor: BORDER_MEDIUM,
    backgroundColor: BACKGROUND_CARD,
    gap: SPACING_XS,
  },
  addBtnPrice: {
    fontFamily: FONT_FAMILY,
    fontSize: 15,
    fontWeight: '700',
    color: TEXT_PRIMARY,
  },
  addBtnPlus: {
    fontFamily: FONT_FAMILY,
    fontSize: 18,
    fontWeight: '700',
    color: TEXT_PRIMARY,
  },
  addBtnDisabled: {
    height: 40,
    borderRadius: RADIUS_BUTTON_SM,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addBtnDisabledText: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    color: TEXT_TERTIARY,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 40,
    borderRadius: RADIUS_BUTTON_SM,
    backgroundColor: BRAND_COLOR,
    paddingVertical: 6,
    paddingHorizontal: SPACING_XS,
    gap: 4,
    ...SHADOW_BUTTON,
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
