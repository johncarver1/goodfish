import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Alert,
  ActivityIndicator,
  Platform,
  Keyboard,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppStore } from '../../store/useAppStore';
import { useCartStore } from '../../store/useCartStore';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { HomeStackParamList } from '../../navigation/AppNavigator';
import { FloatingCart } from '../../components/FloatingCart';
import { Header } from '../../components/Header';
import { FulfillmentType, OrderStatus, PaymentMethod } from '../../types';
import { validatePhone } from '../../utils/validation';
import { formatPrice } from '../../utils/formatPrice';
import { BRAND_COLOR, BRAND_DARK, BACKGROUND_CARD, BACKGROUND_PAGE, BORDER_LIGHT, BORDER_INPUT, ACCENT_LIGHT, TEXT_PRIMARY, TEXT_ON_BRAND } from '../../theme/colors';
import { FONT_FAMILY } from '../../theme/fonts';
import { RADIUS_CARD, RADIUS_BUTTON, RADIUS_INPUT, RADIUS_BADGE, SPACING_XS, SPACING_SM, SPACING_MD, SPACING_LG, BUTTON_HEIGHT_PRIMARY } from '../../theme/constants';

type NavigationProp = NativeStackNavigationProp<HomeStackParamList>;

export const CheckoutScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { items, getTotalAmount, selectedLocationId, clearCart, peopleCount } = useCartStore();
  const { selectedLocation, createOrder, trySendOrderToCrm, isLoading, locations, user, savedAddresses } = useAppStore();

  const scrollViewRef = useRef<ScrollView>(null);
  const deliveryTimeSectionY = useRef(0);
  const notesSectionY = useRef(0);
  const promoSectionY = useRef(0);
  const contactSectionY = useRef(0);
  const deliverySectionY = useRef(0);

  const scrollToSection = useCallback((sectionY: React.MutableRefObject<number>, offset = 80) => {
    setTimeout(() => {
      scrollViewRef.current?.scrollTo({
        y: Math.max(0, sectionY.current - offset),
        animated: true,
      });
    }, 300);
  }, []);

  const [customerName, setCustomerName] = useState(user?.name ?? '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone ?? '');
  const [deliveryStreet, setDeliveryStreet] = useState('');
  const [deliveryHouse, setDeliveryHouse] = useState('');
  const [deliveryEntrance, setDeliveryEntrance] = useState('');
  const [deliveryFloor, setDeliveryFloor] = useState('');
  const [deliveryApartment, setDeliveryApartment] = useState('');
  const [selectedDeliveryTime, setSelectedDeliveryTime] = useState<string>('');
  const [scheduledDeliveryDate, setScheduledDeliveryDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [notes, setNotes] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card_on_delivery');
  const [fulfillmentType, setFulfillmentType] = useState<FulfillmentType>('delivery');
  const [pickupLocationId, setPickupLocationId] = useState<string>('');
  const [selectedSavedAddressId, setSelectedSavedAddressId] = useState<string | null>(null);
  const [showSuccessLoader, setShowSuccessLoader] = useState(false);

  // При появлении экрана в фокусе убираем лоадер (возврат с экрана подтверждения заказа)
  useFocusEffect(
    React.useCallback(() => {
      setShowSuccessLoader(false);
      return () => {};
    }, [])
  );

  // Синхронизация полей с данными пользователя при входе/смене профиля
  useEffect(() => {
    if (user?.name) setCustomerName(prev => (prev === '' ? user.name : prev));
    if (user?.phone) setCustomerPhone(prev => (prev === '' ? user.phone : prev));
  }, [user?.name, user?.phone]);

  // Подстановка сохранённого адреса
  useEffect(() => {
    if (!selectedSavedAddressId) return;
    const addr = savedAddresses.find(a => a.id === selectedSavedAddressId);
    if (addr) {
      setDeliveryStreet(addr.street);
      setDeliveryHouse(addr.house);
      setDeliveryEntrance(addr.entrance ?? '');
      setDeliveryFloor(addr.floor ?? '');
      setDeliveryApartment(addr.apartment ?? '');
    }
  }, [selectedSavedAddressId, savedAddresses]);

  // При смене типа получения сбрасываем время — минимум разный (доставка 3 ч, самовывоз 1 ч)
  useEffect(() => {
    setSelectedDeliveryTime('');
    setScheduledDeliveryDate(null);
    setShowDatePicker(false);
    setErrors(e => ({ ...e, deliveryTime: undefined }));
  }, [fulfillmentType]);

  // Состояния для валидации
  const [errors, setErrors] = useState<{
    customerName?: string;
    customerPhone?: string;
    deliveryStreet?: string;
    deliveryHouse?: string;
    pickupLocationId?: string;
    deliveryTime?: string;
  }>({});

  // Варианты времени: в ближайшее время или выбрать дату и время (макс. 2 недели вперёд)
  // Доставка: не раньше чем через 3 часа. Самовывоз: не раньше чем через 1 час.
  const ASAP = 'asap';
  const SCHEDULED = 'scheduled';
  const minDeliveryDate = (() => {
    const d = new Date();
    if (fulfillmentType === 'pickup') {
      d.setHours(d.getHours() + 1);
    } else {
      d.setHours(d.getHours() + 3);
    }
    d.setSeconds(0, 0);
    d.setMilliseconds(0);
    return d;
  })();
  const maxDeliveryDate = (() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    d.setHours(23, 59, 59, 999);
    return d;
  })();

  const formatDeliveryDateTime = (date: Date): string => {
    return new Intl.DateTimeFormat('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  const timeSectionTitle = fulfillmentType === 'pickup' ? 'Ко скольки подготовить?' : 'Время доставки';

  const total = getTotalAmount();

  const validateField = (field: 'customerName' | 'customerPhone' | 'deliveryStreet' | 'deliveryHouse', value: string) => {
    const newErrors = { ...errors };
    
    if (field === 'customerName') {
      if (!value.trim()) {
        newErrors.customerName = 'Введите ваше имя';
      } else {
        delete newErrors.customerName;
      }
    } else if (field === 'customerPhone') {
      if (!value.trim()) {
        newErrors.customerPhone = 'Введите номер телефона';
      } else if (/[a-zA-Zа-яА-Я]/.test(value.trim())) {
        newErrors.customerPhone = 'Только цифры и символы + - ( )';
      } else if (!validatePhone(value.trim())) {
        newErrors.customerPhone = 'Введите 10 или 11 цифр (например +7 999 123-45-67)';
      } else {
        delete newErrors.customerPhone;
      }
    } else if (field === 'deliveryStreet') {
      if (fulfillmentType === 'delivery' && !value.trim()) {
        newErrors.deliveryStreet = 'Введите улицу';
      } else {
        delete newErrors.deliveryStreet;
      }
    } else if (field === 'deliveryHouse') {
      if (fulfillmentType === 'delivery' && !value.trim()) {
        newErrors.deliveryHouse = 'Введите дом';
      } else {
        delete newErrors.deliveryHouse;
      }
    }
    
    setErrors(newErrors);
  };

  const validateForm = (): boolean => {
    const newErrors: typeof errors = {};
    
    if (fulfillmentType === 'pickup' && !pickupLocationId) {
      newErrors.pickupLocationId = 'Выберите точку самовывоза';
    }
    if (fulfillmentType === 'delivery') {
      const useSaved = selectedSavedAddressId && savedAddresses.find(a => a.id === selectedSavedAddressId);
      if (!useSaved) {
        if (!deliveryStreet.trim()) newErrors.deliveryStreet = 'Введите улицу';
        if (!deliveryHouse.trim()) newErrors.deliveryHouse = 'Введите дом';
      }
    }
    if (!(customerName.trim() || user?.name)) {
      newErrors.customerName = 'Введите ваше имя';
    }
    if (!(customerPhone.trim() || user?.phone)) {
      newErrors.customerPhone = 'Введите номер телефона';
    } else if (customerPhone.trim()) {
      if (/[a-zA-Zа-яА-Я]/.test(customerPhone.trim())) {
        newErrors.customerPhone = 'Только цифры и символы + - ( )';
      } else if (!validatePhone(customerPhone.trim())) {
        newErrors.customerPhone = 'Введите 10 или 11 цифр (например +7 999 123-45-67)';
      }
    }

    if (!selectedDeliveryTime) {
      newErrors.deliveryTime = 'Выберите время';
    } else if (selectedDeliveryTime === SCHEDULED) {
      if (!scheduledDeliveryDate || scheduledDeliveryDate.getTime() < minDeliveryDate.getTime()) {
        newErrors.deliveryTime = fulfillmentType === 'pickup'
          ? 'Выберите время не раньше чем через час'
          : 'Выберите время не раньше чем через 3 часа';
      }
    }

    setErrors(newErrors);
    
    if (Object.keys(newErrors).length > 0) {
      setTimeout(() => {
        scrollViewRef.current?.scrollTo({ y: 0, animated: true });
      }, 100);
      return false;
    }
    
    if (items.length === 0) {
      Alert.alert('Ошибка', 'Корзина пуста');
      return false;
    }
    const MIN_ORDER = 500;
    if (total < MIN_ORDER) {
      Alert.alert(
        'Минимальный заказ',
        `Сумма заказа должна быть не менее ${formatPrice(MIN_ORDER)}. Добавьте ещё товаров в корзину.`
      );
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      const resolvedName = customerName.trim() || user?.name || '';
      const resolvedPhone = customerPhone.trim() || user?.phone || '';

      // mock: определяем точку, из которой поедет доставка
      const activeLocations = locations.filter(l => l.isActive);
      const fallbackLocation = selectedLocation ?? activeLocations[0] ?? null;
      const deliverySource = fallbackLocation;

      const finalLocationId =
        fulfillmentType === 'pickup'
          ? pickupLocationId
          : (deliverySource?.id ?? selectedLocationId ?? '');

      let deliveryAddressStr = 'Самовывоз';
      if (fulfillmentType === 'delivery') {
        const savedAddr = selectedSavedAddressId ? savedAddresses.find(a => a.id === selectedSavedAddressId) : null;
        if (savedAddr) {
          deliveryAddressStr = [
            savedAddr.street && `ул. ${savedAddr.street}`,
            savedAddr.house && `д. ${savedAddr.house}`,
            savedAddr.entrance && `под. ${savedAddr.entrance}`,
            savedAddr.floor && `эт. ${savedAddr.floor}`,
            savedAddr.apartment && `кв. ${savedAddr.apartment}`,
          ]
            .filter(Boolean)
            .join(', ');
        } else {
          deliveryAddressStr = [
            deliveryStreet.trim() && `ул. ${deliveryStreet.trim()}`,
            deliveryHouse.trim() && `д. ${deliveryHouse.trim()}`,
            deliveryEntrance.trim() && `под. ${deliveryEntrance.trim()}`,
            deliveryFloor.trim() && `эт. ${deliveryFloor.trim()}`,
            deliveryApartment.trim() && `кв. ${deliveryApartment.trim()}`,
          ]
            .filter(Boolean)
            .join(', ');
        }
      }

      // 1. Сохраняем заказ локально (pending) — заказ не теряется даже при сбое сети
      const order = await createOrder({
        locationId: finalLocationId,
        items,
        customerName: resolvedName,
        customerPhone: resolvedPhone,
        deliveryAddress: deliveryAddressStr,
        deliveryTime: selectedDeliveryTime === ASAP ? 'В ближайшее время' : (scheduledDeliveryDate ? formatDeliveryDateTime(scheduledDeliveryDate) : undefined),
        totalAmount: total,
        notes: notes.trim() || undefined,
        promoCode: promoCode.trim() || undefined,
        paymentMethod,
        fulfillmentType,
        pickupLocationId: fulfillmentType === 'pickup' ? pickupLocationId : undefined,
        peopleCount,
      });

      // 2. Отправляем в CRM; корзину и экран успеха — только при явном accepted
      const sendResult = await trySendOrderToCrm(order);

      if (sendResult === 'accepted') {
        clearCart();
        setShowSuccessLoader(true);
        setTimeout(() => {
          navigation.navigate('OrderConfirmation', { order: { ...order, status: OrderStatus.ACCEPTED } });
        }, 1000);
      } else {
        Alert.alert(
          'Заказ сохранён',
          'Заказ сохранён и будет отправлен автоматически при появлении связи. Вы можете закрыть экран или подождать.',
          [{ text: 'OK' }]
        );
      }
    } catch (error: unknown) {
      Alert.alert('Ошибка', error instanceof Error ? error.message : 'Не удалось оформить заказ');
    }
  };

  const errorMessages: string[] = [];
  if (errors.locationId) errorMessages.push('Точка доставки');
  if (errors.customerName) errorMessages.push('Имя');
  if (errors.customerPhone) errorMessages.push('Телефон');
  if (errors.deliveryStreet || errors.deliveryHouse) errorMessages.push('Адрес доставки');
  if (errors.pickupLocationId) errorMessages.push('Точка самовывоза');
  if (errors.deliveryTime) errorMessages.push('Время');
  const hasValidationErrors = errorMessages.length > 0;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {showSuccessLoader && (
        <View style={styles.loaderOverlay}>
          <ActivityIndicator size="large" color={BRAND_COLOR} />
        </View>
      )}
      <Header showBack title="Оформление заказа" />
      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.contentWrap}>
        {hasValidationErrors && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerTitle}>Заполните обязательные поля:</Text>
            <Text style={styles.errorBannerList}>{errorMessages.join(' • ')}</Text>
          </View>
        )}

        <View
          style={styles.section}
          onLayout={(e) => {
            contactSectionY.current = e.nativeEvent.layout.y;
          }}
        >
          <Text style={styles.sectionTitle}>Контактная информация</Text>
          <View>
            <TextInput
              style={[styles.input, errors.customerName && styles.inputError]}
              placeholder="Ваше имя *"
              placeholderTextColor="#999999"
              value={customerName}
              onChangeText={(text) => {
                setCustomerName(text);
                if (errors.customerName) {
                  validateField('customerName', text);
                }
              }}
              onBlur={() => validateField('customerName', customerName)}
              onFocus={() => scrollToSection(contactSectionY)}
            />
            {errors.customerName && (
              <Text style={styles.errorText}>{errors.customerName}</Text>
            )}
          </View>
          <View style={styles.inputContainer}>
            <TextInput
              style={[styles.input, errors.customerPhone && styles.inputError]}
              placeholder="Телефон *"
              placeholderTextColor="#999999"
              value={customerPhone}
              onChangeText={(text) => {
                setCustomerPhone(text);
                if (errors.customerPhone) {
                  validateField('customerPhone', text);
                }
              }}
              onBlur={() => validateField('customerPhone', customerPhone)}
              keyboardType="phone-pad"
              onFocus={() => scrollToSection(contactSectionY)}
            />
            {errors.customerPhone && (
              <Text style={styles.errorText}>{errors.customerPhone}</Text>
            )}
          </View>
        </View>

        <View
          style={styles.section}
          onLayout={(e) => {
            deliverySectionY.current = e.nativeEvent.layout.y;
          }}
        >
          <Text style={styles.sectionTitle}>Тип получения</Text>
          <View style={styles.segmented}>
            <TouchableOpacity
              style={[styles.segment, fulfillmentType === 'delivery' && styles.segmentActive]}
              onPress={() => setFulfillmentType('delivery')}
              activeOpacity={0.97}
            >
              <Text style={[styles.segmentText, fulfillmentType === 'delivery' && styles.segmentTextActive]}>🚚 Доставка</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.segment, fulfillmentType === 'pickup' && styles.segmentActive]}
              onPress={() => setFulfillmentType('pickup')}
              activeOpacity={0.97}
            >
              <Text style={[styles.segmentText, fulfillmentType === 'pickup' && styles.segmentTextActive]}>🚶 Самовывоз</Text>
            </TouchableOpacity>
          </View>

          {fulfillmentType === 'delivery' ? (
            <View style={{ marginTop: 14 }}>
              <Text style={styles.helperText}>
                Заказ будет доставлен из точки: <Text style={styles.helperTextStrong}>{(selectedLocation?.name || locations.find(l => l.isActive)?.name || 'Good Fish')}</Text>
              </Text>
              {savedAddresses.length > 0 && (
                <View style={{ marginTop: 12 }}>
                  <Text style={styles.helperText}>Сохранённые адреса:</Text>
                  {savedAddresses.map((addr) => {
                    const line = [addr.street && `ул. ${addr.street}`, addr.house && `д. ${addr.house}`, addr.entrance && `под. ${addr.entrance}`, addr.floor && `эт. ${addr.floor}`, addr.apartment && `кв. ${addr.apartment}`].filter(Boolean).join(', ');
                    const selected = selectedSavedAddressId === addr.id;
                    return (
                      <TouchableOpacity
                        key={addr.id}
                        style={[styles.pickupCard, selected && styles.pickupCardSelected]}
                        onPress={() => {
                          setSelectedSavedAddressId(selected ? null : addr.id);
                          setErrors(e => ({ ...e, deliveryStreet: undefined, deliveryHouse: undefined }));
                        }}
                        activeOpacity={0.97}
                      >
                        {addr.label ? <Text style={[styles.pickupTitle, selected && styles.pickupTitleSelected]}>{addr.label}</Text> : null}
                        <Text style={styles.pickupSubtitle}>{line}</Text>
                      </TouchableOpacity>
                    );
                  })}
                  <TouchableOpacity
                    style={styles.newAddressLink}
                    onPress={() => setSelectedSavedAddressId(null)}
                    activeOpacity={0.97}
                  >
                    <Text style={styles.newAddressLinkText}>+ Ввести новый адрес</Text>
                  </TouchableOpacity>
                </View>
              )}
              <View style={{ marginTop: 10 }}>
                <TextInput
                  style={[styles.input, errors.deliveryStreet && styles.inputError]}
                  placeholder="Улица *"
                  placeholderTextColor="#999999"
                  value={deliveryStreet}
                  onChangeText={(text) => {
                    setDeliveryStreet(text);
                    setSelectedSavedAddressId(null);
                    if (errors.deliveryStreet) validateField('deliveryStreet', text);
                  }}
                  onBlur={() => validateField('deliveryStreet', deliveryStreet)}
                  onFocus={() => scrollToSection(deliverySectionY)}
                />
                {errors.deliveryStreet && (
                  <Text style={styles.errorText}>{errors.deliveryStreet}</Text>
                )}
              </View>
              <View style={{ marginTop: 10, flexDirection: 'row', gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <TextInput
                    style={[styles.input, errors.deliveryHouse && styles.inputError]}
                    placeholder="Дом *"
                    placeholderTextColor="#999999"
                    value={deliveryHouse}
                    onChangeText={(text) => {
                      setDeliveryHouse(text);
                      setSelectedSavedAddressId(null);
                      if (errors.deliveryHouse) validateField('deliveryHouse', text);
                    }}
                    onBlur={() => validateField('deliveryHouse', deliveryHouse)}
                    onFocus={() => scrollToSection(deliverySectionY)}
                  />
                  {errors.deliveryHouse && (
                    <Text style={styles.errorText}>{errors.deliveryHouse}</Text>
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <TextInput
                    style={styles.input}
                    placeholder="Подъезд"
                    placeholderTextColor="#999999"
                    value={deliveryEntrance}
                    onChangeText={setDeliveryEntrance}
                    onFocus={() => scrollToSection(deliverySectionY)}
                  />
                </View>
              </View>
              <View style={{ marginTop: 10, flexDirection: 'row', gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <TextInput
                    style={styles.input}
                    placeholder="Этаж"
                    placeholderTextColor="#999999"
                    value={deliveryFloor}
                    onChangeText={setDeliveryFloor}
                    keyboardType="number-pad"
                    onFocus={() => scrollToSection(deliverySectionY)}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <TextInput
                    style={styles.input}
                    placeholder="Квартира"
                    placeholderTextColor="#999999"
                    value={deliveryApartment}
                    onChangeText={setDeliveryApartment}
                    keyboardType="number-pad"
                    onFocus={() => scrollToSection(deliverySectionY)}
                  />
                </View>
              </View>
            </View>
          ) : (
            <View style={{ marginTop: 14 }}>
              <Text style={styles.helperText}>Выберите точку для самовывоза:</Text>
              {errors.pickupLocationId && <Text style={styles.errorText}>{errors.pickupLocationId}</Text>}
              <View style={{ marginTop: 10 }}>
                {locations.filter(l => l.isActive).map(loc => {
                  const selected = pickupLocationId === loc.id;
                  return (
                    <TouchableOpacity
                      key={loc.id}
                      style={[styles.pickupCard, selected && styles.pickupCardSelected]}
                      onPress={() => {
                        setPickupLocationId(loc.id);
                        setErrors(e => ({ ...e, pickupLocationId: undefined }));
                      }}
                      activeOpacity={0.97}
                    >
                      <Text style={[styles.pickupTitle, selected && styles.pickupTitleSelected]}>{loc.name}</Text>
                      <Text style={styles.pickupSubtitle}>{loc.address}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Оплата</Text>
          <View style={styles.paymentOptions}>
            <TouchableOpacity
              style={[styles.paymentOption, paymentMethod === 'card_on_delivery' && styles.paymentOptionSelected]}
              onPress={() => setPaymentMethod('card_on_delivery')}
              activeOpacity={0.97}
            >
              <Text style={[styles.paymentOptionText, paymentMethod === 'card_on_delivery' && styles.paymentOptionTextSelected]}>💳 Картой при получении</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.paymentOption, paymentMethod === 'sbp' && styles.paymentOptionSelected]}
              onPress={() => setPaymentMethod('sbp')}
              activeOpacity={0.97}
            >
              <Text style={[styles.paymentOptionText, paymentMethod === 'sbp' && styles.paymentOptionTextSelected]}>📱 Переводом СБП</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.paymentOption, paymentMethod === 'cash_on_delivery' && styles.paymentOptionSelected]}
              onPress={() => setPaymentMethod('cash_on_delivery')}
              activeOpacity={0.97}
            >
              <Text style={[styles.paymentOptionText, paymentMethod === 'cash_on_delivery' && styles.paymentOptionTextSelected]}>💵 Наличными</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View
          style={styles.section}
          onLayout={(e) => {
            deliveryTimeSectionY.current = e.nativeEvent.layout.y;
          }}
        >
          <Text style={styles.sectionTitle}>{timeSectionTitle}</Text>
          <View style={styles.deliveryTimeOptions}>
            <TouchableOpacity
              style={[
                styles.deliveryTimeOption,
                selectedDeliveryTime === ASAP && styles.deliveryTimeOptionSelected,
              ]}
              onPress={() => {
                setSelectedDeliveryTime(ASAP);
                setScheduledDeliveryDate(null);
                setShowDatePicker(false);
                setErrors(e => ({ ...e, deliveryTime: undefined }));
              }}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.deliveryTimeOptionText,
                  selectedDeliveryTime === ASAP && styles.deliveryTimeOptionTextSelected,
                ]}
              >
                В ближайшее время
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.deliveryTimeOption,
                selectedDeliveryTime === SCHEDULED && styles.deliveryTimeOptionSelected,
              ]}
              onPress={() => {
                setSelectedDeliveryTime(SCHEDULED);
                setScheduledDeliveryDate(prev => prev || minDeliveryDate);
                setShowDatePicker(true);
                setErrors(e => ({ ...e, deliveryTime: undefined }));
                setTimeout(() => {
                  scrollViewRef.current?.scrollTo({
                    y: Math.max(0, deliveryTimeSectionY.current - 60),
                    animated: true,
                  });
                }, 200);
              }}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.deliveryTimeOptionText,
                  selectedDeliveryTime === SCHEDULED && styles.deliveryTimeOptionTextSelected,
                ]}
              >
                {scheduledDeliveryDate ? formatDeliveryDateTime(scheduledDeliveryDate) : 'Выбрать дату и время'}
              </Text>
            </TouchableOpacity>
          </View>
          {showDatePicker && (
            <View style={styles.datePickerWrap}>
              <DateTimePicker
                value={scheduledDeliveryDate || minDeliveryDate}
                mode="datetime"
                minimumDate={minDeliveryDate}
                maximumDate={maxDeliveryDate}
                locale={Platform.OS === 'ios' ? 'ru-RU' : undefined}
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(event, date) => {
                  if (Platform.OS === 'android') setShowDatePicker(false);
                  if (event.type === 'set' && date) {
                    setScheduledDeliveryDate(date);
                    setSelectedDeliveryTime(SCHEDULED);
                    setErrors(e => ({ ...e, deliveryTime: undefined }));
                  }
                }}
              />
              {Platform.OS === 'ios' && (
                <TouchableOpacity
                  style={styles.datePickerDone}
                  onPress={() => setShowDatePicker(false)}
                  activeOpacity={0.97}
                >
                  <Text style={styles.datePickerDoneText}>Готово</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
          {errors.deliveryTime && (
            <Text style={styles.errorText}>{errors.deliveryTime}</Text>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Состав заказа</Text>
          {items.map((item, index) => (
            <View key={index} style={styles.orderItem}>
              <Text style={styles.orderItemName}>
                {item.menuItem.name} × {item.quantity}
              </Text>
              <Text style={styles.orderItemPrice}>
                {formatPrice(item.menuItem.price * item.quantity)}
              </Text>
            </View>
          ))}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Итого:</Text>
            <Text style={styles.totalAmount}>{formatPrice(total)}</Text>
          </View>
        </View>

        <View
          style={styles.section}
          onLayout={(e) => {
            promoSectionY.current = e.nativeEvent.layout.y;
          }}
        >
          <Text style={styles.sectionTitle}>Промокод</Text>
          <TextInput
            style={styles.input}
            placeholder="Промокод"
            placeholderTextColor="#999999"
            value={promoCode}
            onChangeText={setPromoCode}
            onFocus={() => scrollToSection(promoSectionY)}
            autoCapitalize="characters"
            autoCorrect={false}
          />
        </View>

        <View
          style={styles.section}
          onLayout={(e) => {
            notesSectionY.current = e.nativeEvent.layout.y;
          }}
        >
          <Text style={styles.sectionTitle}>Комментарий к заказу</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Дополнительные пожелания (необязательно)"
            placeholderTextColor="#999999"
            value={notes}
            onChangeText={setNotes}
            onFocus={() => scrollToSection(notesSectionY)}
            multiline
            numberOfLines={4}
          />
        </View>

        <TouchableOpacity
          style={[styles.submitButton, isLoading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={isLoading}
          activeOpacity={0.97}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitButtonText}>Подтвердить заказ</Text>
          )}
        </TouchableOpacity>
          </View>
        </TouchableWithoutFeedback>
      </ScrollView>
      <FloatingCart visible={false} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BACKGROUND_PAGE,
  },
  loaderOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.92)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingBottom: 100,
  },
  contentWrap: {},
  section: {
    backgroundColor: BACKGROUND_CARD,
    padding: SPACING_LG,
    marginTop: SPACING_XS,
  },
  sectionTitle: {
    fontFamily: FONT_FAMILY,
    fontSize: 18,
    fontWeight: '600',
    marginBottom: SPACING_MD,
    color: TEXT_PRIMARY,
  },
  inputContainer: {
    marginTop: SPACING_XS,
  },
  input: {
    borderWidth: 1,
    borderColor: BORDER_INPUT,
    borderRadius: RADIUS_INPUT,
    padding: SPACING_SM,
    fontFamily: FONT_FAMILY,
    fontSize: 16,
    backgroundColor: BACKGROUND_CARD,
    color: TEXT_PRIMARY,
  },
  inputError: {
    borderColor: BRAND_COLOR,
    backgroundColor: ACCENT_LIGHT,
  },
  errorText: {
    color: BRAND_COLOR,
    fontFamily: FONT_FAMILY,
    fontSize: 12,
    marginTop: SPACING_XS,
    marginBottom: SPACING_XS,
    marginLeft: SPACING_XS,
  },
  errorBanner: {
    backgroundColor: ACCENT_LIGHT,
    borderLeftWidth: 4,
    borderLeftColor: BRAND_COLOR,
    padding: SPACING_SM,
    marginHorizontal: SPACING_LG,
    marginTop: SPACING_SM,
    marginBottom: SPACING_XS,
    borderRadius: RADIUS_BADGE,
  },
  errorBannerTitle: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    color: BRAND_COLOR,
    marginBottom: SPACING_XS,
  },
  errorBannerList: {
    fontFamily: FONT_FAMILY,
    fontSize: 13,
    color: BRAND_DARK,
  },
  locationErrorBox: {
    backgroundColor: ACCENT_LIGHT,
    borderWidth: 1,
    borderColor: BRAND_COLOR,
    borderRadius: RADIUS_INPUT,
    padding: SPACING_SM,
  },
  locationErrorText: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    color: BRAND_COLOR,
  },
  segmented: {
    flexDirection: 'row',
    backgroundColor: BACKGROUND_PAGE,
    borderRadius: RADIUS_BUTTON,
    padding: SPACING_XS,
  },
  segment: {
    flex: 1,
    paddingVertical: SPACING_SM,
    borderRadius: RADIUS_INPUT,
    alignItems: 'center',
  },
  segmentActive: {
    backgroundColor: BACKGROUND_CARD,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  segmentText: {
    color: TEXT_PRIMARY,
  },
  segmentTextActive: {
    color: BRAND_COLOR,
  },
  paymentOptions: {
    gap: 10,
  },
  paymentOption: {
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    padding: 14,
    backgroundColor: '#FFFFFF',
  },
  paymentOptionSelected: {
    borderColor: BRAND_COLOR,
    backgroundColor: '#FFF5F5',
  },
  paymentOptionText: {
    fontFamily: FONT_FAMILY,
    fontSize: 16,
    color: '#212121',
  },
  paymentOptionTextSelected: {
    color: BRAND_COLOR,
    fontWeight: '600',
  },
  helperText: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
  },
  helperTextStrong: {
    color: '#212121',
  },
  pickupCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },
  pickupCardSelected: {
    borderColor: BRAND_COLOR,
    backgroundColor: '#FFF5F5',
  },
  pickupTitle: {
    fontFamily: FONT_FAMILY,
    fontSize: 15,
    fontWeight: '700',
    color: '#212121',
    marginBottom: 4,
  },
  pickupTitleSelected: {
    color: BRAND_COLOR,
  },
  pickupSubtitle: {
    fontFamily: FONT_FAMILY,
    fontSize: 13,
    color: '#666666',
    lineHeight: 18,
  },
  newAddressLink: {
    paddingVertical: 10,
    marginTop: 4,
  },
  newAddressLinkText: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    color: BRAND_COLOR,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  orderItemName: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    color: '#212121',
    flex: 1,
  },
  orderItemPrice: {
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
  note: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    color: '#666666',
    fontStyle: 'italic',
  },
  deliveryTimeOptions: {
    gap: 12,
  },
  deliveryTimeOption: {
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    padding: 14,
    backgroundColor: '#FFFFFF',
  },
  deliveryTimeOptionSelected: {
    borderColor: BRAND_COLOR,
    backgroundColor: '#FFF5F5',
  },
  deliveryTimeOptionText: {
    fontFamily: FONT_FAMILY,
    fontSize: 16,
    color: '#212121',
  },
  deliveryTimeOptionTextSelected: {
    color: BRAND_COLOR,
  },
  datePickerWrap: {
    marginTop: 12,
    alignItems: 'center',
  },
  datePickerDone: {
    marginTop: 12,
    paddingVertical: 10,
    paddingHorizontal: 24,
    backgroundColor: BRAND_COLOR,
    borderRadius: 10,
    alignSelf: 'center',
  },
  datePickerDoneText: {
    color: '#FFFFFF',
    fontFamily: FONT_FAMILY,
    fontSize: 16,
  },
  submitButton: {
    backgroundColor: BRAND_COLOR,
    minHeight: BUTTON_HEIGHT_PRIMARY,
    justifyContent: 'center',
    margin: SPACING_LG,
    marginBottom: SPACING_LG,
    borderRadius: RADIUS_BUTTON,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: TEXT_ON_BRAND,
    fontFamily: FONT_FAMILY,
    fontSize: 18,
  },
});
