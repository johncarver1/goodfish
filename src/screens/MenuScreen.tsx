import React, { useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import { useAppStore } from '../store/useAppStore';
import { useCartStore } from '../store/useCartStore';
import { MenuItemCard } from '../components/MenuItemCard';
import { CartSummary } from '../components/CartSummary';
import { BackButton } from '../components/BackButton';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { HomeStackParamList } from '../navigation/AppNavigator';
import { FONT_FAMILY } from '../theme/fonts';

export const MenuScreen: React.FC = () => {
  const navigation = useNavigation();
  const { menu, selectedLocation, isLoading } = useAppStore();
  const { selectedLocationId } = useCartStore();

  useEffect(() => {
    if (!selectedLocation && selectedLocationId) {
      // Если точка не загружена, загружаем её
      // Это должно быть обработано в LocationSelectionScreen
    }
  }, []);

  const handleCheckout = () => {
    navigation.navigate('Checkout');
  };

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>Загрузка меню...</Text>
      </View>
    );
  }

  const renderCategory = (categoryId: string) => {
    const category = menu.categories.find(c => c.id === categoryId);
    const categoryItems = menu.items.filter(item => item.categoryId === categoryId);

    if (categoryItems.length === 0) {
      return null;
    }

    return (
      <View key={categoryId} style={styles.categorySection}>
        <Text style={styles.categoryTitle}>{category?.name}</Text>
        {categoryItems.map(item => (
          <MenuItemCard key={item.id} item={item} />
        ))}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <BackButton />
          <View style={styles.headerTextWrap}>
            <Text style={styles.locationName}>{selectedLocation?.name ?? 'Меню'}</Text>
            {selectedLocation?.address ? (
              <Text style={styles.locationAddress}>{selectedLocation.address}</Text>
            ) : null}
          </View>
        </View>
      </View>

      <FlatList
        data={menu.categories.sort((a, b) => a.order - b.order)}
        keyExtractor={item => item.id}
        renderItem={({ item }) => renderCategory(item.id)}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.center}>
            <Text style={styles.emptyText}>Меню пусто</Text>
          </View>
        }
      />

      <CartSummary onCheckout={handleCheckout} />
    </View>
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
  },
  header: {
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTextWrap: {
    flex: 1,
    minWidth: 0,
  },
  locationName: {
    fontFamily: FONT_FAMILY,
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  locationAddress: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    color: '#666',
  },
  list: {
    paddingBottom: 100, // Место для CartSummary
  },
  categorySection: {
    marginTop: 16,
  },
  categoryTitle: {
    fontFamily: FONT_FAMILY,
    fontSize: 20,
    fontWeight: 'bold',
    paddingHorizontal: 16,
    paddingVertical: 8,
    color: '#333',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 12,
    fontFamily: FONT_FAMILY,
    fontSize: 16,
    color: '#666',
  },
  emptyText: {
    fontFamily: FONT_FAMILY,
    fontSize: 16,
    color: '#666',
  },
});
