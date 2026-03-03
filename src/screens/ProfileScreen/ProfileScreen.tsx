import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
  Keyboard,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { CompositeNavigationProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainTabParamList } from '../../navigation/AppNavigator';
import { HomeStackParamList } from '../../navigation/AppNavigator';
import { useAppStore } from '../../store/useAppStore';
import { useCartStore } from '../../store/useCartStore';
import { FloatingCart } from '../../components/FloatingCart';
import { Order, SavedAddress } from '../../types';
import { EmptyState } from '../../components/EmptyState';
import { formatPrice } from '../../utils/formatPrice';
import { BRAND_COLOR, TEXT_PRIMARY, TEXT_SECONDARY, TEXT_ON_BRAND } from '../../theme/colors';
import { FONT_FAMILY } from '../../theme/fonts';

type ProfileNav = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'ProfileTab'>,
  NativeStackNavigationProp<HomeStackParamList>
>;

export const ProfileScreen: React.FC = () => {
  const navigation = useNavigation<ProfileNav>();
  const { orders, user, updateUser, logout, savedAddresses, addSavedAddress, removeSavedAddress } = useAppStore();
  const { addItem, setLocation } = useCartStore();
  const [isEditing, setIsEditing] = useState(false);
  const [userName, setUserName] = useState(user?.name ?? 'Гость');
  const [userPhone, setUserPhone] = useState(user?.phone ?? '');
  const [addressModalVisible, setAddressModalVisible] = useState(false);
  const [newStreet, setNewStreet] = useState('');
  const [newHouse, setNewHouse] = useState('');
  const [newEntrance, setNewEntrance] = useState('');
  const [newFloor, setNewFloor] = useState('');
  const [newApartment, setNewApartment] = useState('');
  const [newLabel, setNewLabel] = useState('');

  const handleEdit = useCallback(() => {
    setIsEditing(true);
  }, []);

  const handleSave = useCallback(() => {
    if (!userName.trim()) {
      Alert.alert('Ошибка', 'Введите имя');
      return;
    }
    if (!userPhone.trim()) {
      Alert.alert('Ошибка', 'Введите телефон');
      return;
    }
    updateUser({ name: userName.trim(), phone: userPhone.trim() });
    setIsEditing(false);
    Alert.alert('Успешно', 'Профиль обновлен');
  }, [userName, userPhone, updateUser]);

  const handleCancel = useCallback(() => {
    setIsEditing(false);
    setUserName(user?.name ?? 'Гость');
    setUserPhone(user?.phone ?? '');
  }, [user]);

  const openAddressModal = useCallback(() => {
    setNewStreet('');
    setNewHouse('');
    setNewEntrance('');
    setNewFloor('');
    setNewApartment('');
    setNewLabel('');
    setAddressModalVisible(true);
  }, []);

  const handleAddAddress = useCallback(() => {
    const street = newStreet.trim();
    const house = newHouse.trim();
    if (!street) {
      Alert.alert('Ошибка', 'Введите улицу');
      return;
    }
    if (!house) {
      Alert.alert('Ошибка', 'Введите дом');
      return;
    }
    addSavedAddress({
      street,
      house,
      entrance: newEntrance.trim() || undefined,
      floor: newFloor.trim() || undefined,
      apartment: newApartment.trim() || undefined,
      label: newLabel.trim() || undefined,
    });
    setAddressModalVisible(false);
    Alert.alert('Готово', 'Адрес сохранён');
  }, [newStreet, newHouse, newEntrance, newFloor, newApartment, newLabel, addSavedAddress]);

  const formatAddressLine = (a: SavedAddress): string => {
    const parts = [
      a.street && `ул. ${a.street}`,
      a.house && `д. ${a.house}`,
      a.entrance && `под. ${a.entrance}`,
      a.floor && `эт. ${a.floor}`,
      a.apartment && `кв. ${a.apartment}`,
    ].filter(Boolean);
    return parts.join(', ');
  };

  const formatOrderDate = (date: Date): string => {
    return new Intl.DateTimeFormat('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  const getOrderStatusText = (status: string): string => {
    switch ((status || '').toLowerCase()) {
      case 'pending':
        return 'Ожидает отправки';
      case 'sent':
        return 'Отправляется';
      case 'accepted':
        return 'Принят';
      case 'error':
        return 'Ошибка отправки';
      case 'confirmed':
        return 'В обработке';
      case 'preparing':
      case 'ready':
        return 'Готовится';
      case 'delivering':
        return 'В пути';
      case 'completed':
        return 'Завершено';
      case 'cancelled':
        return 'Отменён';
      default:
        return status || '—';
    }
  };

  const getOrderStatusColor = (status: string): string => {
    const s = (status || '').toLowerCase();
    switch (s) {
      case 'pending':
      case 'sent':
        return '#2196F3';
      case 'accepted':
        return '#4CAF50';
      case 'error':
        return '#F44336';
      case 'confirmed':
        return '#2196F3';
      case 'preparing':
      case 'ready':
        return '#9C27B0';
      case 'delivering':
        return '#FF9800';
      case 'completed':
        return '#4CAF50';
      case 'cancelled':
        return '#F44336';
      default:
        return '#666666';
    }
  };

  const handleRepeatOrder = useCallback(
    (order: Order) => {
      if (order.items.length === 0) return;
      setLocation(order.locationId);
      order.items.forEach((ci) => addItem(ci.menuItem, ci.quantity));
      navigation.navigate('HomeTab', { screen: 'Cart' });
    },
    [addItem, setLocation, navigation]
  );

  // Гость (зашёл по «Заказать без регистрации») — показываем приглашение войти/зарегистрироваться
  const rootNav = navigation.getParent()?.getParent() as { navigate: (name: string) => void } | undefined;
  const goToLogin = useCallback(() => {
    rootNav?.navigate('Login');
  }, [rootNav]);
  const goToRegister = useCallback(() => {
    rootNav?.navigate('Register');
  }, [rootNav]);

  if (!user) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.guestWrap}>
          <Text style={styles.guestTitle}>Профиль</Text>
          <Text style={styles.guestSubtitle}>
            Войдите или зарегистрируйтесь, чтобы видеть историю заказов и сохранять адреса.
          </Text>
          <TouchableOpacity style={styles.guestPrimaryButton} onPress={goToLogin} activeOpacity={0.85}>
            <Text style={styles.guestPrimaryButtonText}>Войти</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.guestSecondaryButton} onPress={goToRegister} activeOpacity={0.85}>
            <Text style={styles.guestSecondaryButtonText}>Зарегистрироваться</Text>
          </TouchableOpacity>
        </View>
        <FloatingCart />
      </SafeAreaView>
    );
  }

  // Сортируем заказы по дате (новые первые)
  const sortedOrders = [...orders].sort((a, b) => {
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.contentWrap}>
        {/* Профиль */}
        <View style={styles.profileSection}>
          <View style={styles.profileHeader}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {userName.charAt(0).toUpperCase()}
              </Text>
            </View>
            {!isEditing && (
              <View style={styles.actionsRow}>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={handleEdit}
                  activeOpacity={0.7}
                >
                  <Text style={styles.editButtonText}>Редактировать</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.logoutButton}
                  onPress={logout}
                  activeOpacity={0.7}
                >
                  <Text style={styles.logoutText}>Выйти</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          <View style={styles.profileInfo}>
            <Text style={styles.label}>Имя</Text>
            {isEditing ? (
              <TextInput
                style={styles.input}
                value={userName}
                onChangeText={setUserName}
                placeholder="Введите имя"
                placeholderTextColor="#999999"
              />
            ) : (
              <Text style={styles.value}>{userName}</Text>
            )}

            <Text style={[styles.label, styles.labelMargin]}>Телефон</Text>
            {isEditing ? (
              <TextInput
                style={styles.input}
                value={userPhone}
                onChangeText={setUserPhone}
                placeholder="Введите телефон"
                placeholderTextColor="#999999"
                keyboardType="phone-pad"
              />
            ) : (
              <Text style={styles.value}>{userPhone}</Text>
            )}

            {isEditing && (
              <View style={styles.editActions}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={handleCancel}
                  activeOpacity={0.7}
                >
                  <Text style={styles.cancelButtonText}>Отмена</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.saveButton}
                  onPress={handleSave}
                  activeOpacity={0.8}
                >
                  <Text style={styles.saveButtonText}>Сохранить</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>

        {/* Сохранённые адреса */}
        <View style={styles.addressesSection}>
          <Text style={styles.sectionTitle}>Сохранённые адреса</Text>
          {savedAddresses.length === 0 ? (
            <EmptyState
              message="Нет сохранённых адресов"
              actionLabel="Добавить адрес"
              onAction={openAddressModal}
            />
          ) : (
            savedAddresses.map((addr) => (
              <View key={addr.id} style={styles.addressCard}>
                <View style={styles.addressCardContent}>
                  {addr.label ? (
                    <Text style={styles.addressLabel}>{addr.label}</Text>
                  ) : null}
                  <Text style={styles.addressLine}>{formatAddressLine(addr)}</Text>
                </View>
                <TouchableOpacity
                  style={styles.addressDeleteBtn}
                  onPress={() => {
                    Alert.alert('Удалить адрес?', formatAddressLine(addr), [
                      { text: 'Отмена', style: 'cancel' },
                      { text: 'Удалить', style: 'destructive', onPress: () => removeSavedAddress(addr.id) },
                    ]);
                  }}
                  hitSlop={12}
                >
                  <Text style={styles.addressDeleteText}>✕</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
          {savedAddresses.length > 0 && (
            <TouchableOpacity style={styles.addAddressButton} onPress={openAddressModal} activeOpacity={0.8}>
              <Text style={styles.addAddressButtonText}>+ Добавить адрес</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* История заказов */}
        <View style={styles.ordersSection}>
          <Text style={styles.sectionTitle}>История заказов</Text>
          {sortedOrders.length === 0 ? (
            <EmptyState message="У вас пока нет заказов" />
          ) : (
            sortedOrders.map((order: Order) => (
              <TouchableOpacity
                key={order.id}
                style={styles.orderCard}
                activeOpacity={0.7}
                onPress={() => {
                  // Можно добавить детальный просмотр заказа
                }}
              >
                <View style={styles.orderHeader}>
                  <Text style={styles.orderNumber}>Заказ #{order.id}</Text>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: getOrderStatusColor(order.status) },
                    ]}
                  >
                    <Text style={styles.statusText}>
                      {getOrderStatusText(order.status)}
                    </Text>
                  </View>
                </View>
                <Text style={styles.orderDate}>
                  {formatOrderDate(new Date(order.createdAt))}
                </Text>
                <View style={styles.orderItems}>
                  <Text style={styles.orderItemsText}>
                    {order.items.length} товар{order.items.length > 1 ? 'а' : ''}
                  </Text>
                  <Text style={styles.orderTotal}>{formatPrice(order.totalAmount)}</Text>
                </View>
                <TouchableOpacity style={styles.repeatOrderButton} onPress={() => handleRepeatOrder(order)} activeOpacity={0.8}>
                  <Text style={styles.repeatOrderButtonText}>Повторить заказ</Text>
                </TouchableOpacity>
              </TouchableOpacity>
            ))
          )}
        </View>
          </View>
        </TouchableWithoutFeedback>
      </ScrollView>

      <Modal visible={addressModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={StyleSheet.absoluteFill} />
          </TouchableWithoutFeedback>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.modalKav}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}
          >
            <TouchableWithoutFeedback>
              <View style={styles.modalContent}>
                <ScrollView
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={true}
                  contentContainerStyle={styles.modalScrollContent}
                  scrollIndicatorInsets={{ right: 1 }}
                  indicatorStyle="black"
                  persistentScrollbar={true}
                >
                  <Text style={styles.modalTitle}>Новый адрес</Text>
                  <TextInput style={styles.input} placeholder="Улица *" placeholderTextColor="#999999" value={newStreet} onChangeText={setNewStreet} />
                  <TextInput style={styles.input} placeholder="Дом *" placeholderTextColor="#999999" value={newHouse} onChangeText={setNewHouse} />
                  <TextInput style={styles.input} placeholder="Подъезд" placeholderTextColor="#999999" value={newEntrance} onChangeText={setNewEntrance} />
                  <View style={styles.modalRow}>
                    <TextInput style={[styles.input, styles.inputHalf]} placeholder="Этаж" placeholderTextColor="#999999" value={newFloor} onChangeText={setNewFloor} keyboardType="number-pad" />
                    <TextInput style={[styles.input, styles.inputHalf]} placeholder="Квартира" placeholderTextColor="#999999" value={newApartment} onChangeText={setNewApartment} keyboardType="number-pad" />
                  </View>
                  <TextInput style={styles.input} placeholder="Название (Дом, Офис)" placeholderTextColor="#999999" value={newLabel} onChangeText={setNewLabel} />
                  <View style={styles.modalButtons}>
                    <TouchableOpacity style={styles.cancelButton} onPress={() => setAddressModalVisible(false)} activeOpacity={0.8}>
                      <Text style={styles.cancelButtonText}>Отмена</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.saveButton} onPress={handleAddAddress} activeOpacity={0.8}>
                      <Text style={styles.saveButtonText}>Сохранить</Text>
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              </View>
            </TouchableWithoutFeedback>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      <FloatingCart />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  guestWrap: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 48,
    alignItems: 'center',
  },
  guestTitle: {
    fontFamily: FONT_FAMILY,
    fontSize: 24,
    fontWeight: '800',
    color: TEXT_PRIMARY,
    marginBottom: 12,
  },
  guestSubtitle: {
    fontFamily: FONT_FAMILY,
    fontSize: 16,
    color: TEXT_SECONDARY,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
    paddingHorizontal: 8,
  },
  guestPrimaryButton: {
    width: '100%',
    backgroundColor: BRAND_COLOR,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: BRAND_COLOR,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 6,
  },
  guestPrimaryButtonText: {
    color: TEXT_ON_BRAND,
    fontFamily: FONT_FAMILY,
    fontSize: 16,
  },
  guestSecondaryButton: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: BRAND_COLOR,
  },
  guestSecondaryButtonText: {
    color: BRAND_COLOR,
    fontFamily: FONT_FAMILY,
    fontSize: 16,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingBottom: 100,
  },
  contentWrap: {},
  profileSection: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    marginTop: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  profileHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: BRAND_COLOR,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontFamily: FONT_FAMILY,
    fontSize: 32,
    fontWeight: 'bold',
    color: TEXT_ON_BRAND,
  },
  editButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: BRAND_COLOR,
  },
  editButtonText: {
    color: BRAND_COLOR,
    fontFamily: FONT_FAMILY,
    fontSize: 14,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  logoutButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
  },
  logoutText: {
    color: TEXT_PRIMARY,
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    fontWeight: '700',
  },
  profileInfo: {
    marginTop: 8,
  },
  label: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    color: TEXT_SECONDARY,
    marginBottom: 8,
  },
  labelMargin: {
    marginTop: 16,
  },
  value: {
    fontFamily: FONT_FAMILY,
    fontSize: 16,
    color: TEXT_PRIMARY,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    padding: 14,
    fontFamily: FONT_FAMILY,
    fontSize: 16,
    color: TEXT_PRIMARY,
    backgroundColor: '#FFFFFF',
  },
  editActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#666666',
    fontFamily: FONT_FAMILY,
    fontSize: 16,
  },
  saveButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: BRAND_COLOR,
    alignItems: 'center',
    shadowColor: BRAND_COLOR,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  saveButtonText: {
    color: TEXT_ON_BRAND,
    fontFamily: FONT_FAMILY,
    fontSize: 16,
  },
  addressesSection: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  emptyAddressesText: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    color: TEXT_SECONDARY,
    marginBottom: 12,
  },
  addressCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    backgroundColor: '#F9F9F9',
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  addressCardContent: { flex: 1 },
  addressLabel: {
    fontFamily: FONT_FAMILY,
    fontSize: 12,
    color: BRAND_COLOR,
    marginBottom: 4,
  },
  addressLine: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    color: TEXT_PRIMARY,
    lineHeight: 20,
  },
  addressDeleteBtn: {
    padding: 4,
  },
  addressDeleteText: {
    fontFamily: FONT_FAMILY,
    fontSize: 16,
    color: '#999999',
  },
  addAddressButton: {
    marginTop: 8,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: BRAND_COLOR,
    borderStyle: 'dashed',
    alignItems: 'center',
  },
  addAddressButtonText: {
    color: BRAND_COLOR,
    fontFamily: FONT_FAMILY,
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalKav: {
    width: '100%',
    maxHeight: '85%',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
  },
  modalScrollContent: {
    paddingBottom: 16,
    paddingLeft: 28,
    paddingRight: 28,
  },
  modalTitle: {
    fontFamily: FONT_FAMILY,
    fontSize: 18,
    fontWeight: 'bold',
    color: TEXT_PRIMARY,
    marginBottom: 16,
  },
  modalRow: {
    flexDirection: 'row',
    gap: 12,
  },
  inputHalf: {
    flex: 1,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  repeatOrderButton: {
    marginTop: 12,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  repeatOrderButtonText: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    fontWeight: '700',
    color: BRAND_COLOR,
  },
  ordersSection: {
    padding: 20,
  },
  sectionTitle: {
    fontFamily: FONT_FAMILY,
    fontSize: 20,
    fontWeight: 'bold',
    color: TEXT_PRIMARY,
    marginBottom: 16,
  },
  emptyOrders: {
    padding: 32,
    alignItems: 'center',
  },
  emptyOrdersText: {
    fontFamily: FONT_FAMILY,
    fontSize: 16,
    color: TEXT_SECONDARY,
  },
  orderCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  orderNumber: {
    fontFamily: FONT_FAMILY,
    fontSize: 16,
    color: TEXT_PRIMARY,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: TEXT_ON_BRAND,
    fontFamily: FONT_FAMILY,
    fontSize: 12,
  },
  orderDate: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    color: TEXT_SECONDARY,
    marginBottom: 12,
  },
  orderItems: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  orderItemsText: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    color: TEXT_SECONDARY,
  },
  orderTotal: {
    fontFamily: FONT_FAMILY,
    fontSize: 18,
    color: TEXT_PRIMARY,
  },
});
