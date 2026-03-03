import React, { useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useFavoritesStore } from '../../store/useFavoritesStore';
import { useCartStore } from '../../store/useCartStore';
import { HomeProductCard } from '../../components/HomeProductCard';
import { BackButton } from '../../components/BackButton';
import { EmptyState } from '../../components/EmptyState';
import { FlyToCart } from '../../components/FlyToCart';
import { FloatingCart } from '../../components/FloatingCart';
import { MenuItem } from '../../types';
import { HomeStackParamList } from '../../navigation/AppNavigator';
import { BACKGROUND_PAGE, TEXT_PRIMARY } from '../../theme/colors';
import { FONT_FAMILY } from '../../theme/fonts';
import { SPACING_MD, SPACING_LG } from '../../theme/constants';

type NavigationProp = NativeStackNavigationProp<HomeStackParamList>;

export const FavoritesScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { width } = useWindowDimensions();
  const { items: favoriteItems } = useFavoritesStore();
  const { addItem } = useCartStore();
  const [flyStart, setFlyStart] = React.useState<{ x: number; y: number } | null>(null);

  const handleAddWithFly = useCallback((item: MenuItem, centerX: number, centerY: number) => {
    setFlyStart({ x: centerX, y: centerY });
    addItem(item, 1);
  }, [addItem]);

  const handleFlyComplete = useCallback(() => setFlyStart(null), []);

  const cardWidth = (width - SPACING_LG * 2 - SPACING_MD) / 2;

  const renderItem = useCallback(
    ({ item }: { item: MenuItem }) => (
      <View style={[styles.cell, { width: cardWidth }]}>
        <HomeProductCard
          menuItem={item}
          onAddWithFly={handleAddWithFly}
          fullWidth
          imageAspectRatio={0.85}
          compact
        />
      </View>
    ),
    [cardWidth, handleAddWithFly]
  );

  const keyExtractor = useCallback((item: MenuItem) => item.id, []);

  const ListEmptyComponent = useCallback(
    () => (
      <EmptyState
        icon="❤️"
        message="В избранном пока ничего нет. Нажимайте на сердечко на карточке товара, чтобы добавить его сюда."
        actionLabel="Перейти в меню"
        onAction={() => navigation.navigate('Home')}
      />
    ),
    [navigation]
  );

  const ListHeaderComponent = useCallback(
    () => (
      <View style={styles.header}>
        <BackButton />
        <Text style={styles.title}>Избранное</Text>
        <View style={styles.headerRight} />
      </View>
    ),
    []
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <FlatList
        data={favoriteItems}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={[
          styles.content,
          favoriteItems.length === 0 && styles.contentEmpty,
        ]}
        ListHeaderComponent={ListHeaderComponent}
        ListEmptyComponent={ListEmptyComponent}
        showsVerticalScrollIndicator={false}
      />
      {flyStart && (
        <FlyToCart
          visible
          startX={flyStart.x}
          startY={flyStart.y}
          onComplete={handleFlyComplete}
        />
      )}
      <FloatingCart />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BACKGROUND_PAGE,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING_MD,
    paddingVertical: SPACING_MD,
    paddingTop: SPACING_LG,
  },
  title: {
    fontFamily: FONT_FAMILY,
    fontSize: 18,
    fontWeight: '700',
    color: TEXT_PRIMARY,
  },
  headerRight: {
    width: 44,
  },
  content: {
    paddingHorizontal: SPACING_LG,
    paddingBottom: 120,
  },
  contentEmpty: {
    flexGrow: 1,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: SPACING_MD,
  },
  cell: {
    maxWidth: '48%',
  },
});
