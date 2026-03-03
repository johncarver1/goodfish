import React, { useEffect, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppStore } from '../store/useAppStore';
import { useCartStore } from '../store/useCartStore';
import { LocationCard } from '../components/LocationCard';
import { Header } from '../components/Header';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { HomeStackParamList } from '../navigation/AppNavigator';
import { BRAND_COLOR } from '../theme/colors';
import { FONT_FAMILY } from '../theme/fonts';

type NavigationProp = NativeStackNavigationProp<HomeStackParamList>;

export const LocationSelectionScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { locations, isLoading, error, loadLocations, selectLocation } = useAppStore();
  const { setLocation } = useCartStore();

  // Загрузка точек при монтировании
  useEffect(() => {
    loadLocations();
  }, [loadLocations]);

  // Автоматический выбор, если точка одна
  useEffect(() => {
    const activeLocations = locations.filter(loc => loc.isActive);
    
    // Автоматически выбираем, если точка одна и еще не выбрана
    if (activeLocations.length === 1 && !isLoading && locations.length > 0) {
      const locationId = activeLocations[0].id;
      
      // Небольшая задержка для лучшего UX (чтобы пользователь увидел список)
      const timer = setTimeout(() => {
        handleSelectLocation(locationId);
      }, 500);
      
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locations.length, isLoading]); // Используем locations.length чтобы избежать лишних перерендеров

  // Обработка выбора точки
  const handleSelectLocation = useCallback(async (locationId: string) => {
    try {
      // Сохраняем выбранную точку в глобальный store
      await selectLocation(locationId);
      
      // Сохраняем в корзине (для связи заказа с точкой)
      setLocation(locationId);
      
      // Переходим на главный экран
      navigation.navigate('Home');
    } catch (error) {
      // Ошибка уже обработана в selectLocation
      console.error('Error selecting location:', error);
    }
  }, [selectLocation, setLocation, navigation]);

  // Состояние загрузки
  if (isLoading && locations.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={BRAND_COLOR} />
          <Text style={styles.loadingText}>Загрузка точек...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Состояние ошибки
  if (error) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <Header showBack title="Выбор точки" />
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <Text style={styles.errorHint}>Попробуйте перезапустить приложение</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Фильтруем только активные точки
  const activeLocations = locations.filter(loc => loc.isActive);

  // Пустой список
  if (activeLocations.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <Header showBack title="Выбор точки" />
        <View style={styles.center}>
          <Text style={styles.emptyText}>Нет доступных точек доставки</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <Header showBack title="Выбор точки" />
      <Text style={styles.title}>Выберите точку доставки</Text>
      <FlatList
        data={activeLocations}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <LocationCard
            location={item}
            onSelect={handleSelectLocation}
          />
        )}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontFamily: FONT_FAMILY,
    fontSize: 22,
    fontWeight: 'bold',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    color: '#212121',
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  loadingText: {
    marginTop: 12,
    fontFamily: FONT_FAMILY,
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    fontFamily: FONT_FAMILY,
    fontSize: 16,
    color: '#f44336',
    textAlign: 'center',
    padding: 16,
  },
  errorHint: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    padding: 8,
    marginTop: 8,
  },
  emptyText: {
    fontFamily: FONT_FAMILY,
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
});
