import React, { useEffect, useCallback, useMemo, useState, useRef } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  SectionList,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  TextInput,
  Dimensions,
  Animated,
  Pressable,
  type SectionListRenderItemInfo,
  type ViewToken,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppStore } from '../../store/useAppStore';
import { useCartStore } from '../../store/useCartStore';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { HomeStackParamList } from '../../navigation/AppNavigator';
import { FloatingCart } from '../../components/FloatingCart';
import { FlyToCart } from '../../components/FlyToCart';
import { HomeProductCard } from '../../components/HomeProductCard';
import { useFavoritesStore } from '../../store/useFavoritesStore';
import { MenuItem } from '../../types';
import {
  BRAND_COLOR,
  BACKGROUND_PAGE,
  BACKGROUND_CARD,
  BORDER_LIGHT,
  BORDER_INPUT,
  TEXT_PRIMARY,
  TEXT_SECONDARY,
  TEXT_TERTIARY,
  TEXT_ON_BRAND,
} from '../../theme/colors';
import { FONT_FAMILY } from '../../theme/fonts';
import {
  RADIUS_CARD,
  RADIUS_MODAL,
  RADIUS_INPUT,
  RADIUS_BADGE,
  SPACING_XS,
  SPACING_SM,
  SPACING_MD,
  SPACING_LG,
  SHADOW_CARD,
} from '../../theme/constants';
import { triggerLightHaptic } from '../../utils/haptic';
import { Ionicons } from '@expo/vector-icons';

const SECTION_PADDING = SPACING_LG;
const SCREEN_WIDTH = Dimensions.get('window').width;
const BANNER_CARD_WIDTH = SCREEN_WIDTH * 0.88;
const BANNER_AUTO_SCROLL_INTERVAL_MS = 4000; // смена баннера каждые 4 сек
const BANNER_PADDING_HORIZONTAL = (SCREEN_WIDTH - BANNER_CARD_WIDTH) / 2; // чтобы баннеры были по центру

type NavigationProp = NativeStackNavigationProp<HomeStackParamList>;

// Id товаров для блока «Хиты сегодня» (часто заказывают).
const HIT_IDS = ['1', '2', '4', '6', '14'];

const PROMO_CATEGORY_ID = '0';
// Заглушки-картинки для рекламы роллов (можно заменить на локальные require() или URL с бэкенда)
const PROMO_BANNER_IMAGES = [
  'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400', // роллы
  'https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=400', // суши
  'https://images.unsplash.com/photo-1553621042-f6e147245754?w=400',  // сет
];
const BANNERS_MOCK: Array<{ id: string; title: string; subtitle: string; imageUri: string }> = [
  { id: 'b1', title: 'Комбо «Два ролла»', subtitle: 'Филадельфия + Дракон', imageUri: PROMO_BANNER_IMAGES[0] },
  { id: 'b2', title: 'Хит недели', subtitle: 'Сет «Большой» 30 шт.', imageUri: PROMO_BANNER_IMAGES[1] },
  { id: 'b3', title: 'Доставка за 35 мин', subtitle: 'При заказе от 800 ₽', imageUri: PROMO_BANNER_IMAGES[2] },
];

/** Один элемент секции = массив товаров для вложенного FlatList с numColumns */
type SectionDataItem = MenuItem[];
type MenuSection = { title: string; data: SectionDataItem[]; categoryId: string };

const CategoryChip: React.FC<{
  title: string;
  count: number;
  isActive: boolean;
  onPress: () => void;
  onLayout: (e: { nativeEvent: { layout: { x: number; width: number } } }) => void;
}> = ({ title, count, isActive, onPress, onLayout }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const handlePressIn = useCallback(() => {
    Animated.timing(scaleAnim, { toValue: 0.98, duration: 80, useNativeDriver: true }).start();
  }, [scaleAnim]);
  const handlePressOut = useCallback(() => {
    Animated.spring(scaleAnim, { toValue: 1, tension: 300, friction: 10, useNativeDriver: true }).start();
  }, [scaleAnim]);
  return (
    <Pressable onPress={onPress} onLayout={onLayout} onPressIn={handlePressIn} onPressOut={handlePressOut}>
      <Animated.View
        style={[
          styles.categoryChip,
          isActive && styles.categoryChipActive,
          { transform: [{ scale: scaleAnim }] },
        ]}
      >
        <Text style={[styles.categoryChipText, isActive && styles.categoryChipTextActive]} numberOfLines={1}>
          {title}
        </Text>
        {count > 0 && (
          <View style={[styles.categoryBadge, isActive && styles.categoryBadgeActive]}>
            <Text style={[styles.categoryBadgeText, isActive && styles.categoryBadgeTextActive]}>{count}</Text>
          </View>
        )}
      </Animated.View>
    </Pressable>
  );
};

export const HomeScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { locations, selectedLocation, menu, isLoading, error, loadLocations, selectLocation, user } = useAppStore();
  const { setLocation, addItem } = useCartStore();
  const favoritesCount = useFavoritesStore((s) => (s.items?.length ?? 0));
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const [flyStart, setFlyStart] = useState<{ x: number; y: number } | null>(null);
  const sectionListRef = useRef<SectionList<SectionDataItem, MenuSection>>(null);
  const categoriesScrollRef = useRef<ScrollView>(null);
  const bannersScrollRef = useRef<ScrollView>(null);
  const bannerIndexRef = useRef(0);
  const categoryChipLayouts = useRef<Record<string, { x: number; width: number }>>({});
  const indicatorLeft = useRef(new Animated.Value(0)).current;
  const indicatorWidth = useRef(new Animated.Value(0)).current;
  const sectionsRef = useRef<MenuSection[]>([]);
  const isManualScrollRef = useRef(false);
  const listFadeAnim = useRef(new Animated.Value(0)).current;

  const INDICATOR_DURATION = 220;

  const animateCategoryIndicator = useCallback((x: number, width: number) => {
    Animated.parallel([
      Animated.timing(indicatorLeft, {
        toValue: x,
        duration: INDICATOR_DURATION,
        useNativeDriver: false,
      }),
      Animated.timing(indicatorWidth, {
        toValue: width,
        duration: INDICATOR_DURATION,
        useNativeDriver: false,
      }),
    ]).start();
  }, [indicatorLeft, indicatorWidth]);

  const handleAddWithFly = useCallback((_item: MenuItem, centerX: number, centerY: number) => {
    setFlyStart({ x: centerX, y: centerY });
  }, []);
  const handleFlyComplete = useCallback(() => setFlyStart(null), []);

  useEffect(() => {
    if (locations.length === 0) loadLocations();
  }, [loadLocations, locations.length]);

  // После приветственного экрана точка не выбирается вручную — подставляем первую активную
  useEffect(() => {
    const activeLocations = locations.filter(loc => loc.isActive);
    if (activeLocations.length > 0 && !isLoading && locations.length > 0 && !selectedLocation) {
      const locationId = activeLocations[0].id;
      const t = setTimeout(() => handleSelectLocation(locationId), 300);
      return () => clearTimeout(t);
    }
  }, [locations.length, isLoading, selectedLocation]);

  const handleSelectLocation = useCallback(async (locationId: string) => {
    try {
      await selectLocation(locationId);
      setLocation(locationId);
    } catch (e) {
      console.error(e);
    }
  }, [selectLocation, setLocation]);

  const categories = useMemo(() => {
    return [...menu.categories].sort((a, b) => a.order - b.order);
  }, [menu.categories]);

  // Автопрокрутка баннеров по горизонтали каждые несколько секунд
  const hasBanners = categories.some(c => c.id === PROMO_CATEGORY_ID);
  const stepBanners = BANNER_CARD_WIDTH + SPACING_MD;
  const syncBannerIndex = useCallback((contentOffsetX: number) => {
    const index = Math.round(contentOffsetX / stepBanners);
    bannerIndexRef.current = Math.max(0, Math.min(index, BANNERS_MOCK.length - 1));
  }, []);
  useEffect(() => {
    if (!hasBanners || BANNERS_MOCK.length <= 1) return;
    const timer = setInterval(() => {
      bannerIndexRef.current = (bannerIndexRef.current + 1) % BANNERS_MOCK.length;
      const x = bannerIndexRef.current * stepBanners;
      bannersScrollRef.current?.scrollTo({ x, animated: true });
    }, BANNER_AUTO_SCROLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [hasBanners]);

  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) return categories;
    const q = searchQuery.toLowerCase().trim();
    return categories.filter(cat =>
      cat.name.toLowerCase().includes(q) ||
      menu.items.some(item => item.categoryId === cat.id && (item.name.toLowerCase().includes(q) || (item.description?.toLowerCase().includes(q))))
    );
  }, [categories, menu.items, searchQuery]);

  const itemsByCategory = useMemo(() => {
    const map: Record<string, MenuItem[]> = {};
    categories.forEach(cat => {
      const items = menu.items.filter(
        item => item.categoryId === cat.id && item.isAvailable
      );
      if (items.length > 0) map[cat.id] = items;
    });
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      Object.keys(map).forEach(catId => {
        map[catId] = map[catId].filter(
          item =>
            item.name.toLowerCase().includes(q) ||
            item.description?.toLowerCase().includes(q)
        );
        if (map[catId].length === 0) delete map[catId];
      });
    }
    return map;
  }, [categories, menu.items, searchQuery]);

  const hitItems = useMemo(() => {
    const list = menu.items.filter(i => i.isAvailable && HIT_IDS.includes(i.id));
    return HIT_IDS.map(id => list.find(i => i.id === id)).filter((x): x is MenuItem => x != null);
  }, [menu.items]);

  const sections = useMemo((): MenuSection[] => {
    return categories
      .filter(cat => cat.id !== PROMO_CATEGORY_ID)
      .map(cat => ({
        title: cat.name,
        data: [itemsByCategory[cat.id] ?? []],
        categoryId: cat.id,
      }))
      .filter(sec => sec.data[0].length > 0);
  }, [categories, itemsByCategory]);

  useEffect(() => {
    sectionsRef.current = sections;
  }, [sections]);

  useEffect(() => {
    if (!activeCategoryId) return;
    const layout = categoryChipLayouts.current[activeCategoryId];
    if (layout) animateCategoryIndicator(layout.x, layout.width);
  }, [activeCategoryId, animateCategoryIndicator]);

  // При нажатии на вкладку «Главная» — прокрутить в самый верх, вернуть ползунок и строку категорий к первой
  useEffect(() => {
    const parent = navigation.getParent();
    const unsubscribe = parent?.addListener('tabPress', () => {
      const firstCategoryId = sections[0]?.categoryId ?? null;
      if (firstCategoryId) {
        lastViewedCategoryRef.current = firstCategoryId;
        setActiveCategoryId(firstCategoryId);
      }
      categoriesScrollRef.current?.scrollTo({ x: 0, animated: true });
      const listRef = sectionListRef.current;
      if (!listRef) return;
      const scrollResponder = typeof listRef.getScrollResponder === 'function' ? listRef.getScrollResponder() : null;
      if (scrollResponder && typeof scrollResponder.scrollTo === 'function') {
        scrollResponder.scrollTo({ y: 0, animated: true });
      } else {
        listRef.scrollToLocation({
          sectionIndex: 0,
          itemIndex: 0,
          animated: true,
          viewPosition: 0,
        });
      }
    });
    return () => unsubscribe?.();
  }, [navigation, sections]);

  useEffect(() => {
    if (sections.length > 0) {
      Animated.timing(listFadeAnim, {
        toValue: 1,
        duration: 280,
        useNativeDriver: true,
      }).start();
    }
  }, [sections.length, listFadeAnim]);

  const scrollToCategory = useCallback((categoryId: string) => {
    isManualScrollRef.current = true;
    lastViewedCategoryRef.current = categoryId;
    setActiveCategoryId(categoryId);
    const sectionIndex = sections.findIndex(s => s.categoryId === categoryId);
    if (sectionIndex >= 0 && sectionListRef.current) {
      sectionListRef.current.scrollToLocation({
        sectionIndex,
        itemIndex: 0,
        animated: true,
        viewPosition: 0,
        viewOffset: 56,
      });
    }
    const layout = categoryChipLayouts.current[categoryId];
    if (layout && categoriesScrollRef.current) {
      const { width: screenWidth } = Dimensions.get('window');
      const scrollX = Math.max(0, layout.x - screenWidth / 2 + layout.width / 2);
      categoriesScrollRef.current.scrollTo({ x: scrollX, animated: true });
    }
    setTimeout(() => {
      isManualScrollRef.current = false;
    }, 450);
  }, [sections]);

  const lastViewedCategoryRef = useRef<string | null>(null);
  const onViewableItemsChangedRef = useRef<(info: { viewableItems: ViewToken[] }) => void>(() => {});
  useEffect(() => {
    onViewableItemsChangedRef.current = (info: { viewableItems: ViewToken[] }) => {
      if (isManualScrollRef.current) return;
      const items = info.viewableItems;
      if (items.length === 0) return;
      const first = items[0];
      const section = first.section as MenuSection | undefined;
      if (!section?.categoryId) return;
      if (lastViewedCategoryRef.current === section.categoryId) return;
      lastViewedCategoryRef.current = section.categoryId;
      setActiveCategoryId(section.categoryId);
      const layout = categoryChipLayouts.current[section.categoryId];
      if (layout && categoriesScrollRef.current) {
        const { width: screenWidth } = Dimensions.get('window');
        const scrollX = Math.max(0, layout.x - screenWidth / 2 + layout.width / 2);
        categoriesScrollRef.current.scrollTo({ x: scrollX, animated: true });
      }
    };
  });

  const onViewableItemsChanged = useCallback((info: { viewableItems: ViewToken[] }) => {
    onViewableItemsChangedRef.current(info);
  }, []);

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 65,
    minimumViewTime: 100,
  }).current;

  const ListHeaderComponent = useMemo(() => (
    <>
      {categories.some(c => c.id === PROMO_CATEGORY_ID) && (
        <View style={styles.bannersSection}>
          <ScrollView
            ref={bannersScrollRef}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.bannersRow}
            onMomentumScrollEnd={(e) => syncBannerIndex(e.nativeEvent.contentOffset.x)}
            onScrollEndDrag={(e) => syncBannerIndex(e.nativeEvent.contentOffset.x)}
          >
            {BANNERS_MOCK.map(banner => (
              <View key={banner.id} style={styles.bannerCard}>
                <View style={styles.bannerImage}>
                  <Image
                    source={{ uri: banner.imageUri }}
                    style={styles.bannerImagePhoto}
                    resizeMode="cover"
                  />
                </View>
                <View style={styles.bannerBody}>
                  <Text style={styles.bannerTitle}>{banner.title}</Text>
                  <Text style={styles.bannerSubtitle}>{banner.subtitle}</Text>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      )}
      {hitItems.length > 0 && (
        <View style={styles.hitsSection}>
          <Text style={styles.sectionTitle}>Рекомендуем 🔥</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.productsRow}
          >
            {hitItems.map(item => (
              <HomeProductCard key={item.id} menuItem={item} onAddWithFly={handleAddWithFly} />
            ))}
          </ScrollView>
        </View>
      )}
    </>
  ), [categories, hitItems, handleAddWithFly, syncBannerIndex]);

  const renderSectionHeader = useCallback(({ section }: { section: MenuSection }) => {
    const isFirst = sectionsRef.current[0]?.categoryId === section.categoryId;
    return (
      <View style={[styles.sectionHeader, isFirst && styles.sectionHeaderFirst]}>
        <Text style={styles.sectionHeaderTitle}>{section.title}</Text>
      </View>
    );
  }, []);

  const renderSectionGrid = useCallback((items: MenuItem[]) => (
    <FlatList
      data={items}
      numColumns={2}
      scrollEnabled={false}
      keyExtractor={item => item.id}
      renderItem={({ item }) => (
        <View style={styles.gridCell}>
          <HomeProductCard
            menuItem={item}
            onAddWithFly={handleAddWithFly}
            fullWidth
            imageAspectRatio={0.8}
            compact
          />
        </View>
      )}
      columnWrapperStyle={styles.gridRow}
      contentContainerStyle={styles.gridContent}
    />
  ), [handleAddWithFly]);

  const renderItem = useCallback(({ item }: SectionListRenderItemInfo<SectionDataItem, MenuSection>) => (
    renderSectionGrid(item)
  ), [renderSectionGrid]);

  const keyExtractor = useCallback((item: SectionDataItem) => item[0]?.categoryId ?? '', []);

  const displayName = user?.name?.trim() && user.name !== 'Гость' ? user.name : null;

  // ——— Состояния: загрузка, ошибка, выбор точки ———
  if (isLoading && locations.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={BRAND_COLOR} />
          <Text style={styles.loadingText}>Загрузка...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error && locations.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!selectedLocation) {
    const activeLocations = locations.filter(loc => loc.isActive);
    if (activeLocations.length === 0) {
      return (
        <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
          <View style={styles.center}>
            <Text style={styles.emptyText}>Нет доступных точек доставки</Text>
          </View>
        </SafeAreaView>
      );
    }
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={BRAND_COLOR} />
          <Text style={styles.loadingText}>Загрузка меню...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ——— Главный контент (точка выбирается только при оформлении заказа) ———
  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* Приветствие */}
      {displayName && (
        <View style={styles.greetingWrap}>
          <Text style={styles.greetingText}>
            {new Date().getHours() < 12 ? 'Доброе утро' : new Date().getHours() < 18 ? 'Добрый день' : 'Добрый вечер'}
            , {displayName}
          </Text>
        </View>
      )}

      {/* Поиск и избранное */}
      <View style={styles.searchRow}>
        <View style={styles.searchWrap}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Найти роллы, суши, напитки…"
            placeholderTextColor="#9E9E9E"
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={12}>
              <Text style={styles.searchClear}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity
          style={styles.favoritesBtn}
          onPress={() => {
            triggerLightHaptic();
            navigation.navigate('Favorites');
          }}
          hitSlop={8}
          accessibilityLabel="Избранное"
        >
          <Ionicons name="heart-outline" size={24} color={BRAND_COLOR} />
          {favoritesCount > 0 && (
            <View style={styles.favoritesBadge}>
              <Text style={styles.favoritesBadgeText}>
                {favoritesCount > 99 ? '99+' : favoritesCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* 3. Категории — горизонтальная строка (в порядке секций) */}
      {sections.length > 0 && (
        <View style={styles.categoriesStrip}>
          <ScrollView
            ref={categoriesScrollRef}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesScrollContent}
          >
            <View style={styles.categoriesRow}>
              {sections.map(sec => {
                const isActive = activeCategoryId === sec.categoryId;
                const count = sec.data[0].length;
                return (
                  <CategoryChip
                    key={sec.categoryId}
                    title={sec.title}
                    count={count}
                    isActive={isActive}
                    onPress={() => {
                      triggerLightHaptic();
                      scrollToCategory(sec.categoryId);
                    }}
                    onLayout={e => {
                      const { x, width } = e.nativeEvent.layout;
                      categoryChipLayouts.current[sec.categoryId] = { x, width };
                      if (sec.categoryId === activeCategoryId) {
                        animateCategoryIndicator(x, width);
                      }
                    }}
                  />
                );
              })}
            </View>
            <View style={styles.categoryTrack}>
              <Animated.View
                style={[
                  styles.categoryIndicator,
                  {
                    left: indicatorLeft,
                    width: indicatorWidth,
                  },
                ]}
              />
            </View>
          </ScrollView>
        </View>
      )}

      {/* 4. Список секций (категории + товары вертикально) */}
      <Animated.View style={[styles.listWrap, { opacity: listFadeAnim }]}>
        <SectionList<SectionDataItem, MenuSection>
          ref={sectionListRef}
          sections={sections}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          renderSectionHeader={renderSectionHeader}
          ListHeaderComponent={ListHeaderComponent}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
          stickySectionHeadersEnabled={false}
        />
      </Animated.View>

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
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: SPACING_SM,
    fontFamily: FONT_FAMILY,
    fontSize: 16,
    color: TEXT_SECONDARY,
  },
  errorText: {
    fontFamily: FONT_FAMILY,
    fontSize: 16,
    color: BRAND_COLOR,
    textAlign: 'center',
    padding: SPACING_MD,
  },
  emptyText: {
    fontFamily: FONT_FAMILY,
    fontSize: 16,
    color: TEXT_SECONDARY,
    textAlign: 'center',
  },
  listWrap: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 140,
  },
  sectionHeader: {
    paddingHorizontal: SPACING_MD,
    paddingTop: SPACING_LG,
    paddingBottom: SPACING_SM,
    backgroundColor: BACKGROUND_PAGE,
  },
  sectionHeaderFirst: {
    marginTop: 24,
  },
  sectionHeaderTitle: {
    fontFamily: FONT_FAMILY,
    fontSize: 21,
    fontWeight: '600',
    color: TEXT_PRIMARY,
  },
  gridRow: {
    justifyContent: 'space-between',
    paddingHorizontal: SPACING_MD,
    marginBottom: 6,
  },
  gridCell: {
    width: '48%',
  },
  gridContent: {
    paddingBottom: SPACING_SM,
  },
  hitsSection: {
    marginTop: SPACING_SM,
    marginBottom: SPACING_XS,
  },
  locationSelectContent: {
    paddingTop: SPACING_XS,
    paddingHorizontal: SECTION_PADDING,
    paddingBottom: SPACING_LG,
  },
  sectionTitle: {
    fontFamily: FONT_FAMILY,
    fontSize: 18,
    fontWeight: '600',
    color: TEXT_PRIMARY,
    marginBottom: SPACING_MD,
    paddingHorizontal: SPACING_MD,
  },
  locationCard: {
    backgroundColor: BACKGROUND_CARD,
    padding: SPACING_MD,
    marginVertical: SPACING_XS,
    borderRadius: RADIUS_CARD,
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    ...SHADOW_CARD,
  },
  locationName: {
    fontFamily: FONT_FAMILY,
    fontSize: 17,
    fontWeight: '600',
    color: TEXT_PRIMARY,
    marginBottom: SPACING_XS,
  },
  locationAddress: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    color: TEXT_SECONDARY,
  },
  locationHours: {
    fontFamily: FONT_FAMILY,
    fontSize: 12,
    color: TEXT_TERTIARY,
    marginTop: SPACING_XS,
  },
  greetingWrap: {
    paddingHorizontal: SECTION_PADDING,
    paddingTop: SPACING_SM,
    paddingBottom: SPACING_XS,
  },
  greetingText: {
    fontFamily: FONT_FAMILY,
    fontSize: 20,
    fontWeight: '600',
    color: TEXT_PRIMARY,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: BACKGROUND_CARD,
    marginTop: SPACING_XS,
    marginBottom: SPACING_XS,
    paddingVertical: SPACING_SM,
    paddingHorizontal: SPACING_SM,
    borderRadius: RADIUS_INPUT,
    borderWidth: 1,
    borderColor: BORDER_INPUT,
    flex: 1,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: SECTION_PADDING,
    gap: SPACING_SM,
  },
  favoritesBtn: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  favoritesBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: BRAND_COLOR,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  favoritesBadgeText: {
    fontFamily: FONT_FAMILY,
    fontSize: 10,
    fontWeight: '700',
    color: TEXT_ON_BRAND,
  },
  searchIcon: {
    fontFamily: FONT_FAMILY,
    fontSize: 18,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontFamily: FONT_FAMILY,
    fontSize: 16,
    color: TEXT_PRIMARY,
    paddingVertical: 0,
  },
  searchClear: {
    fontFamily: FONT_FAMILY,
    fontSize: 16,
    color: TEXT_TERTIARY,
    padding: SPACING_XS,
  },
  categoriesStrip: {
    backgroundColor: BACKGROUND_CARD,
    paddingVertical: SPACING_LG,
    borderBottomWidth: 1,
    borderBottomColor: BORDER_LIGHT,
  },
  categoriesScrollContent: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  categoriesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING_MD,
    paddingHorizontal: SECTION_PADDING,
  },
  categoryTrack: {
    height: 3,
    width: '100%',
    backgroundColor: BORDER_LIGHT,
    marginTop: SPACING_MD,
    alignSelf: 'stretch',
    position: 'relative',
  },
  categoryIndicator: {
    position: 'absolute',
    height: 3,
    backgroundColor: BRAND_COLOR,
    borderRadius: 2,
    top: 0,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: SPACING_LG,
    borderRadius: 24,
    backgroundColor: BACKGROUND_PAGE,
  },
  categoryChipActive: {
    backgroundColor: '#2C2C2E',
  },
  categoryChipText: {
    fontFamily: FONT_FAMILY,
    fontSize: 15,
    color: TEXT_SECONDARY,
    maxWidth: 130,
  },
  categoryChipTextActive: {
    color: '#FFFFFF',
  },
  categoryBadge: {
    backgroundColor: 'rgba(0,0,0,0.06)',
    borderRadius: RADIUS_BADGE,
    minWidth: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: SPACING_XS,
    paddingHorizontal: SPACING_XS,
  },
  categoryBadgeActive: {
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  categoryBadgeText: {
    fontFamily: FONT_FAMILY,
    fontSize: 10,
    color: TEXT_SECONDARY,
  },
  categoryBadgeTextActive: {
    color: '#FFFFFF',
  },
  productsRow: {
    paddingHorizontal: SECTION_PADDING,
    gap: 0,
    paddingRight: SECTION_PADDING + SPACING_LG,
  },
  bannersSection: {
    marginTop: SPACING_SM,
    marginBottom: SPACING_XS,
  },
  bannersRow: {
    paddingHorizontal: BANNER_PADDING_HORIZONTAL,
    gap: SPACING_MD,
  },
  bannerCard: {
    width: BANNER_CARD_WIDTH,
    height: 140,
    backgroundColor: BACKGROUND_CARD,
    borderRadius: RADIUS_MODAL,
    overflow: 'hidden',
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
  },
  bannerImage: {
    width: BANNER_CARD_WIDTH * 0.45,
    height: 140,
    backgroundColor: BORDER_INPUT,
    overflow: 'hidden',
  },
  bannerImagePhoto: {
    width: '100%',
    height: 140,
  },
  bannerBody: {
    flex: 1,
    padding: SPACING_LG,
    justifyContent: 'center',
  },
  bannerTitle: {
    fontFamily: FONT_FAMILY,
    fontSize: 18,
    fontWeight: '600',
    color: TEXT_PRIMARY,
    marginBottom: 6,
  },
  bannerSubtitle: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    color: TEXT_TERTIARY,
    lineHeight: 20,
  },
});
