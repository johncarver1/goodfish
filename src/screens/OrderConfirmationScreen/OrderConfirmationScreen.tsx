import React, { useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useNavigation, useRoute, RouteProp as RNRouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HomeStackParamList } from '../../navigation/AppNavigator';
import { Order } from '../../types';
import { FloatingCart } from '../../components/FloatingCart';
import { Header } from '../../components/Header';
import { formatPrice } from '../../utils/formatPrice';
import { useAppStore } from '../../store/useAppStore';
import { BRAND_COLOR } from '../../theme/colors';
import { FONT_FAMILY } from '../../theme/fonts';

type NavigationProp = NativeStackNavigationProp<HomeStackParamList>;
type OrderConfirmationRouteProp = RNRouteProp<HomeStackParamList, 'OrderConfirmation'>;

/** Короткий номер заказа для отображения (последние цифры/символы). */
function shortOrderId(id: string): string {
  const part = id.replace(/^order-/, '');
  return part.length > 8 ? part.slice(-8) : part;
}

export const OrderConfirmationScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<OrderConfirmationRouteProp>();
  const order = route.params?.order;
  const user = useAppStore(s => s.user);

  const handleBackToMenu = useCallback(() => {
    navigation.reset({
      index: 1,
      routes: [
        { name: 'LocationSelection' },
        { name: 'Home' },
      ],
    });
  }, [navigation]);

  const handleGoToProfile = useCallback(() => {
    navigation.reset({
      index: 1,
      routes: [
        { name: 'LocationSelection' },
        { name: 'Home' },
      ],
    });
    (navigation.getParent() as { navigate: (name: string) => void } | undefined)?.navigate('ProfileTab');
  }, [navigation]);

  if (!order) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <Header showBack onBackPress={handleBackToMenu} title="Заказ" />
        <View style={styles.center}>
          <Text style={styles.errorText}>Заказ не найден</Text>
          <TouchableOpacity
            style={styles.button}
            onPress={handleBackToMenu}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonText}>Вернуться в меню</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <Header showBack onBackPress={handleBackToMenu} title="Заказ оформлен" />
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <View style={styles.successContainer}>
          <Text style={styles.successIcon}>✓</Text>
          <Text style={styles.successTitle}>Заказ оформлен!</Text>
          <Text style={styles.orderNumber}>Номер заказа #{shortOrderId(order.id)}</Text>
        </View>

        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>Информация о заказе</Text>

          {(order.fulfillmentType === 'pickup' || order.fulfillmentType === 'delivery') && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Тип заказа:</Text>
              <Text style={styles.infoValue}>
                {order.fulfillmentType === 'pickup' ? 'Самовывоз' : 'Доставка'}
              </Text>
            </View>
          )}

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Имя:</Text>
            <Text style={styles.infoValue}>{order.customerName}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Телефон:</Text>
            <Text style={styles.infoValue}>{order.customerPhone}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>{order.fulfillmentType === 'pickup' ? 'Точка:' : 'Адрес:'}</Text>
            <Text style={styles.infoValue}>{order.deliveryAddress}</Text>
          </View>

          {order.deliveryTime && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>
                {order.fulfillmentType === 'pickup' ? 'Ко времени:' : 'Время доставки:'}
              </Text>
              <Text style={styles.infoValue}>{order.deliveryTime}</Text>
            </View>
          )}

          {order.paymentMethod && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Оплата:</Text>
              <Text style={styles.infoValue}>
                {order.paymentMethod === 'card_on_delivery'
                  ? 'Картой при получении'
                  : order.paymentMethod === 'sbp'
                    ? 'Переводом СБП'
                    : 'Наличными'}
              </Text>
            </View>
          )}

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Товаров:</Text>
            <Text style={styles.infoValue}>{order.items.length}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Сумма заказа:</Text>
            <Text style={styles.infoValue}>{formatPrice(order.totalAmount)}</Text>
          </View>

          {order.notes && (
            <View style={styles.notesContainer}>
              <Text style={styles.infoLabel}>Комментарий:</Text>
              <Text style={styles.notesValue}>{order.notes}</Text>
            </View>
          )}
        </View>

        <View style={styles.itemsSection}>
          <Text style={styles.sectionTitle}>Заказанные блюда</Text>
          {order.items.map((item, index) => (
            <View key={index} style={styles.itemRow}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>
                  {item.menuItem.name}
                </Text>
                <Text style={styles.itemQuantity}>× {item.quantity}</Text>
              </View>
              <Text style={styles.itemPrice}>
                {formatPrice(item.menuItem.price * item.quantity)}
              </Text>
            </View>
          ))}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Итого:</Text>
            <Text style={styles.totalAmount}>{formatPrice(order.totalAmount)}</Text>
          </View>
        </View>

        <View style={styles.messageContainer}>
          <Text style={styles.messageText}>
            Мы свяжемся с вами в ближайшее время для подтверждения заказа.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.button}
          onPress={handleBackToMenu}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>Вернуться в меню</Text>
        </TouchableOpacity>

        {user && (
          <TouchableOpacity
            style={styles.buttonSecondary}
            onPress={handleGoToProfile}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonSecondaryText}>Мои заказы</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
      <FloatingCart visible={false} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  successContainer: {
    backgroundColor: '#FFFFFF',
    padding: 24,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 2,
    borderColor: BRAND_COLOR,
  },
  successIcon: {
    fontFamily: FONT_FAMILY,
    fontSize: 64,
    color: BRAND_COLOR,
    marginBottom: 16,
  },
  successTitle: {
    fontFamily: FONT_FAMILY,
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 8,
  },
  orderNumber: {
    fontFamily: FONT_FAMILY,
    fontSize: 18,
    color: '#666666',
  },
  infoSection: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  itemsSection: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  sectionTitle: {
    fontFamily: FONT_FAMILY,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  infoLabel: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    color: '#666666',
    flex: 1,
  },
  infoValue: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    color: '#212121',
    flex: 2,
    textAlign: 'right',
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  itemInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  itemName: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    color: '#212121',
    fontWeight: '700',
  },
  itemQuantity: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    color: '#666666',
  },
  itemPrice: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    color: '#212121',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 2,
    borderTopColor: '#E0E0E0',
  },
  totalLabel: {
    fontFamily: FONT_FAMILY,
    fontSize: 18,
    color: '#212121',
  },
  totalAmount: {
    fontFamily: FONT_FAMILY,
    fontSize: 20,
    color: '#212121',
  },
  notesContainer: {
    marginTop: 8,
  },
  notesValue: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    color: '#212121',
    marginTop: 4,
    fontStyle: 'italic',
  },
  messageContainer: {
    backgroundColor: '#FFF5F5',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: BRAND_COLOR,
  },
  messageText: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    color: '#212121',
    textAlign: 'center',
    lineHeight: 20,
  },
  button: {
    backgroundColor: BRAND_COLOR,
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: BRAND_COLOR,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontFamily: FONT_FAMILY,
    fontSize: 18,
  },
  buttonSecondary: {
    marginTop: 12,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: BRAND_COLOR,
  },
  buttonSecondaryText: {
    color: BRAND_COLOR,
    fontFamily: FONT_FAMILY,
    fontSize: 16,
  },
  errorText: {
    fontFamily: FONT_FAMILY,
    fontSize: 16,
    color: BRAND_COLOR,
    textAlign: 'center',
    marginBottom: 24,
  },
});
