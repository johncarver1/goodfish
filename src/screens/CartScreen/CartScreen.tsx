import React, { useCallback, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, type NativeSyntheticEvent, type NativeScrollEvent } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCartStore } from '../../store/useCartStore';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { HomeStackParamList } from '../../navigation/AppNavigator';
import { CartItemCard } from '../../components/CartItemCard';
import { FloatingCart } from '../../components/FloatingCart';
import { Header } from '../../components/Header';
import { EmptyState } from '../../components/EmptyState';
import { MenuItem } from '../../types';
import { BRAND_COLOR, BACKGROUND_PAGE, BACKGROUND_CARD, BORDER_LIGHT, TEXT_PRIMARY, TEXT_SECONDARY, TEXT_ON_BRAND } from '../../theme/colors';
import { FONT_FAMILY } from '../../theme/fonts';
import { RADIUS_CARD, RADIUS_BUTTON, RADIUS_BUTTON_SM, SPACING_XS, SPACING_SM, SPACING_MD, SPACING_LG, SHADOW_FLOAT, BUTTON_HEIGHT_PRIMARY } from '../../theme/constants';
import { formatPrice } from '../../utils/formatPrice';

type NavigationProp = NativeStackNavigationProp<HomeStackParamList>;

export const CartScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const insets = useSafeAreaInsets();
  const { items, getTotalAmount, addItem, peopleCount, incrementPeople, decrementPeople } = useCartStore();
  const total = getTotalAmount();
  const scrollRef = useRef<ScrollView>(null);
  const scrollYRef = useRef(0);
  const pendingScrollRestoreRef = useRef<number | null>(null);

  const handleScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrollYRef.current = e.nativeEvent.contentOffset.y;
  }, []);

  const handleContentSizeChange = useCallback((_w: number, _h: number) => {
    const y = pendingScrollRestoreRef.current;
    if (y === null || !scrollRef.current) return;
    pendingScrollRestoreRef.current = null;
    // Восстанавливаем после того как нативный скролл применил layout
    setTimeout(() => {
      scrollRef.current?.scrollTo({ y, animated: false });
    }, 0);
  }, []);

  const handleUpsellAdd = useCallback((item: MenuItem) => {
    pendingScrollRestoreRef.current = scrollYRef.current;
    addItem(item, 1);
  }, [addItem]);

  const upsellItems: Array<{ item: MenuItem; label: string }> = [
    { label: 'Соус', item: { id: 'upsell-sauce', name: 'Соус', price: 39, categoryId: 'upsell', isAvailable: true } },
    { label: 'Васаби', item: { id: 'upsell-wasabi', name: 'Васаби', price: 29, categoryId: 'upsell', isAvailable: true } },
    { label: 'Имбирь', item: { id: 'upsell-ginger', name: 'Имбирь', price: 29, categoryId: 'upsell', isAvailable: true } },
    { label: 'Картошка', item: { id: 'upsell-fries', name: 'Картошка фри', price: 149, categoryId: 'upsell', isAvailable: true } },
    { label: 'Наггетсы', item: { id: 'upsell-nuggets', name: 'Наггетсы', price: 179, categoryId: 'upsell', isAvailable: true } },
  ];

  const handleCheckout = useCallback(() => {
    if (items.length === 0) {
      return;
    }
    navigation.navigate('Checkout');
  }, [navigation, items.length]);

  // Пустая корзина
  if (items.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <Header showBack title="Корзина" />
        <EmptyState
          icon="🛒"
          message="Корзина пуста"
          actionLabel="Вернуться в меню"
          onAction={() => navigation.goBack()}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header showBack title="Корзина" />
      <ScrollView
        ref={scrollRef}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        onContentSizeChange={handleContentSizeChange}
      >
        <View style={styles.orderHeader}>
          <Text style={styles.orderTitle}>Ваш заказ</Text>
          <Text style={styles.orderCount}>
            {items.length} {items.length === 1 ? 'позиция' : items.length < 5 ? 'позиции' : 'позиций'}
          </Text>
        </View>

        <View style={styles.list}>
          {items.map((cartItem) => (
            <CartItemCard key={cartItem.menuItem.id} cartItem={cartItem} />
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Приборы</Text>
          <View style={styles.peopleCard}>
            <TouchableOpacity style={styles.peopleBtn} onPress={decrementPeople} activeOpacity={0.8}>
              <Text style={styles.peopleBtnText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.peopleCount}>{peopleCount}</Text>
            <TouchableOpacity style={styles.peopleBtn} onPress={incrementPeople} activeOpacity={0.8}>
              <Text style={styles.peopleBtnText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.upsellSection}>
          <Text style={styles.upsellSectionTitle}>Часто берут вместе</Text>
          {upsellItems.map(({ item, label }) => (
            <View key={item.id} style={styles.upsellRow}>
              <Text style={styles.upsellName}>{label}</Text>
              <Text style={styles.upsellPrice}>{formatPrice(item.price)}</Text>
              <TouchableOpacity
                style={styles.upsellBtn}
                onPress={() => handleUpsellAdd(item)}
                activeOpacity={0.85}
              >
                <Text style={styles.upsellBtnText}>Добавить</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        <View style={styles.footerSpacer} />
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(SPACING_LG, insets.bottom) }]}>
        <View style={styles.totalContainer}>
          <Text style={styles.totalLabel}>Итого</Text>
          <Text style={styles.totalAmount}>{formatPrice(total)}</Text>
        </View>
        <TouchableOpacity
          style={styles.checkoutButton}
          onPress={handleCheckout}
          activeOpacity={0.8}
        >
          <Text style={styles.checkoutButtonText}>Оформить заказ</Text>
        </TouchableOpacity>
      </View>
      <FloatingCart visible={false} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BACKGROUND_PAGE,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: SPACING_LG,
  },
  orderHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING_LG,
    paddingTop: SPACING_MD,
    paddingBottom: SPACING_SM,
  },
  orderTitle: {
    fontFamily: FONT_FAMILY,
    fontSize: 20,
    fontWeight: '600',
    color: TEXT_PRIMARY,
  },
  orderCount: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    color: TEXT_SECONDARY,
  },
  list: {
    paddingHorizontal: SPACING_MD,
    paddingBottom: SPACING_XS,
  },
  section: {
    paddingHorizontal: SPACING_LG,
    paddingTop: SPACING_LG,
    paddingBottom: SPACING_XS,
  },
  sectionTitle: {
    fontFamily: FONT_FAMILY,
    fontSize: 18,
    fontWeight: '600',
    color: TEXT_PRIMARY,
    marginBottom: SPACING_SM,
  },
  peopleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    backgroundColor: BACKGROUND_CARD,
    borderRadius: RADIUS_CARD,
    paddingVertical: SPACING_MD,
    paddingHorizontal: SPACING_LG,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
  },
  peopleBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: BRAND_COLOR,
    justifyContent: 'center',
    alignItems: 'center',
  },
  peopleBtnText: {
    color: TEXT_ON_BRAND,
    fontFamily: FONT_FAMILY,
    fontSize: 22,
  },
  peopleCount: {
    fontFamily: FONT_FAMILY,
    fontSize: 20,
    color: TEXT_PRIMARY,
    minWidth: 32,
    textAlign: 'center',
  },
  upsellSection: {
    paddingHorizontal: SPACING_LG,
    paddingTop: SPACING_LG,
  },
  upsellSectionTitle: {
    fontFamily: FONT_FAMILY,
    fontSize: 18,
    fontWeight: '600',
    color: TEXT_PRIMARY,
    marginBottom: SPACING_SM,
  },
  upsellRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: BACKGROUND_CARD,
    borderRadius: RADIUS_BUTTON,
    paddingVertical: SPACING_SM,
    paddingHorizontal: SPACING_MD,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    gap: SPACING_SM,
  },
  upsellName: {
    flex: 1,
    fontFamily: FONT_FAMILY,
    fontSize: 15,
    fontWeight: '600',
    color: TEXT_PRIMARY,
  },
  upsellPrice: {
    fontFamily: FONT_FAMILY,
    fontSize: 15,
    color: TEXT_SECONDARY,
  },
  upsellBtn: {
    backgroundColor: BRAND_COLOR,
    paddingHorizontal: SPACING_MD,
    paddingVertical: 10,
    borderRadius: RADIUS_BUTTON_SM,
  },
  upsellBtnText: {
    color: TEXT_ON_BRAND,
    fontFamily: FONT_FAMILY,
    fontSize: 14,
  },
  footerSpacer: {
    height: SPACING_LG,
  },
  footer: {
    backgroundColor: BACKGROUND_CARD,
    paddingHorizontal: SPACING_LG,
    paddingTop: SPACING_MD,
    paddingBottom: SPACING_LG,
    borderTopWidth: 1,
    borderTopColor: BORDER_LIGHT,
    ...SHADOW_FLOAT,
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING_SM,
  },
  totalLabel: {
    fontFamily: FONT_FAMILY,
    fontSize: 18,
    color: TEXT_PRIMARY,
  },
  totalAmount: {
    fontFamily: FONT_FAMILY,
    fontSize: 22,
    fontWeight: '600',
    color: TEXT_PRIMARY,
  },
  checkoutButton: {
    backgroundColor: BRAND_COLOR,
    minHeight: BUTTON_HEIGHT_PRIMARY,
    justifyContent: 'center',
    borderRadius: RADIUS_BUTTON,
    alignItems: 'center',
  },
  checkoutButtonText: {
    color: TEXT_ON_BRAND,
    fontFamily: FONT_FAMILY,
    fontSize: 17,
  },
});
