import React, { useEffect, useCallback, useMemo, useState } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppStore } from '../../store/useAppStore';
import { useCartStore } from '../../store/useCartStore';
import { MenuItemCard } from '../../components/MenuItemCard';
import { FloatingCart } from '../../components/FloatingCart';
import { useNavigation, useRoute, RouteProp as RNRouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { HomeStackParamList } from '../../navigation/AppNavigator';
import { MenuCategory, MenuItem } from '../../types';
import { BRAND_COLOR, TEXT_SECONDARY } from '../../theme/colors';
import { FONT_FAMILY } from '../../theme/fonts';

type NavigationProp = NativeStackNavigationProp<HomeStackParamList>;
type MenuRouteProp = RNRouteProp<HomeStackParamList, 'Menu'>;

export const MenuScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<MenuRouteProp>();
  const selectedCategoryId = route.params?.categoryId;
  
  const { selectedLocation, menu, isLoading, error, selectLocation } = useAppStore();
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(selectedCategoryId || null);

  // Меню уже загружается через selectLocation в LocationSelectionScreen
  // Если меню не загружено, загружаем при монтировании
  useEffect(() => {
    if (selectedLocation?.id && (!menu.categories.length || !menu.items.length)) {
      selectLocation(selectedLocation.id).catch(error => {
        console.error('Error loading menu:', error);
      });
    }
  }, [selectedLocation?.id, menu.categories.length, menu.items.length, selectLocation]);

  // Устанавливаем активную категорию из route params
  useEffect(() => {
    if (selectedCategoryId) {
      setActiveCategoryId(selectedCategoryId);
    }
  }, [selectedCategoryId]);

  // Сортируем категории
  const sortedCategories = useMemo(() => {
    return [...menu.categories].sort((a, b) => a.order - b.order);
  }, [menu.categories]);

  // Название активной категории для хлебных крошек
  const activeCategoryName = useMemo(() => {
    if (!activeCategoryId) return null;
    const cat = menu.categories.find(c => c.id === activeCategoryId);
    return cat?.name ?? null;
  }, [activeCategoryId, menu.categories]);

  // Фильтруем блюда по выбранной категории
  const filteredItems = useMemo<MenuItem[]>(() => {
    if (!activeCategoryId) {
      return menu.items.filter(item => item.isAvailable);
    }
    return menu.items.filter(
      item => item.categoryId === activeCategoryId && item.isAvailable
    );
  }, [menu.items, activeCategoryId]);

  const handleCategoryPress = useCallback((categoryId: string) => {
    setActiveCategoryId(categoryId);
  }, []);

  // Состояние загрузки
  if (isLoading && menu.items.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={BRAND_COLOR} />
          <Text style={styles.loadingText}>Загрузка меню...</Text>
        </View>
        <FloatingCart />
      </SafeAreaView>
    );
  }

  // Состояние ошибки
  if (error) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
        <FloatingCart />
      </SafeAreaView>
    );
  }

  // Пустое меню
  if (menu.items.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <View style={styles.center}>
          <Text style={styles.emptyText}>Меню пусто</Text>
        </View>
        <FloatingCart />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* Хлебные крошки */}
      <View style={styles.breadcrumbsWrap}>
        <Text style={styles.breadcrumbs} numberOfLines={1}>
          Главная → Меню{activeCategoryName ? ` → ${activeCategoryName}` : ''}
        </Text>
      </View>

      {/* Информация о точке */}
      {selectedLocation && (
        <View style={styles.locationInfo}>
          <Text style={styles.locationName}>{selectedLocation.name}</Text>
          <Text style={styles.locationAddress}>{selectedLocation.address}</Text>
        </View>
      )}

      {/* Фильтры категорий сверху */}
      {sortedCategories.length > 0 && (
        <View style={styles.filtersSection}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filtersContainer}
          >
            <TouchableOpacity
              style={[styles.filterChip, !activeCategoryId && styles.filterChipActive]}
              onPress={() => setActiveCategoryId(null)}
              activeOpacity={0.7}
            >
              <Text style={[styles.filterChipText, !activeCategoryId && styles.filterChipTextActive]}>
                Все
              </Text>
            </TouchableOpacity>
            {sortedCategories.map(category => {
              const isActive = activeCategoryId === category.id;
              const categoryItems = menu.items.filter(item => item.categoryId === category.id);
              return (
                <TouchableOpacity
                  key={category.id}
                  style={[styles.filterChip, isActive && styles.filterChipActive]}
                  onPress={() => handleCategoryPress(category.id)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.filterChipText, isActive && styles.filterChipTextActive]}>
                    {category.name}
                  </Text>
                  {categoryItems.length > 0 && (
                    <View style={[styles.filterBadge, isActive && styles.filterBadgeActive]}>
                      <Text style={styles.filterBadgeText}>{categoryItems.length}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}

      {/* Список блюд */}
      <FlatList
        data={filteredItems}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <MenuItemCard menuItem={item} />}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>В этой категории пока нет блюд</Text>
          </View>
        }
      />

      <FloatingCart />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  breadcrumbsWrap: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  breadcrumbs: {
    fontFamily: FONT_FAMILY,
    fontSize: 13,
    color: TEXT_SECONDARY,
  },
  locationInfo: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  locationName: {
    fontFamily: FONT_FAMILY,
    fontSize: 18,
    fontWeight: '700',
    color: '#212121',
    marginBottom: 4,
  },
  locationAddress: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    color: '#666666',
  },
  filtersSection: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    paddingVertical: 12,
  },
  filtersContainer: {
    paddingHorizontal: 20,
    gap: 10,
  },
  filterChip: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginRight: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  filterChipActive: {
    backgroundColor: BRAND_COLOR,
    borderColor: BRAND_COLOR,
    shadowColor: BRAND_COLOR,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  filterChipText: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    color: '#212121',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  filterBadge: {
    backgroundColor: '#F0F0F0',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  filterBadgeActive: {
    backgroundColor: '#FFFFFF',
  },
  filterBadgeText: {
    color: '#212121',
    fontFamily: FONT_FAMILY,
    fontSize: 11,
  },
  list: {
    paddingBottom: 100, // Место для плавающей корзины
    paddingTop: 8,
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontFamily: FONT_FAMILY,
    fontSize: 16,
    color: '#666666',
  },
  errorText: {
    fontFamily: FONT_FAMILY,
    fontSize: 16,
    color: BRAND_COLOR,
    textAlign: 'center',
    padding: 16,
  },
  emptyText: {
    fontFamily: FONT_FAMILY,
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
  },
});
