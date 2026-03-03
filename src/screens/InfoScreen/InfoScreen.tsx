import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Linking,
  TouchableOpacity,
  Image,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../../store/useAppStore';
import { Location } from '../../types';
import { BRAND_COLOR, BACKGROUND_PAGE, BACKGROUND_CARD, BORDER_LIGHT, TEXT_PRIMARY, TEXT_SECONDARY } from '../../theme/colors';
import { FONT_FAMILY } from '../../theme/fonts';
import { RADIUS_CARD, SPACING_LG, SPACING_MD, SPACING_SM, SPACING_XS } from '../../theme/constants';
import { LogoImage } from '../../constants/logo';

const SOCIAL_LINKS = [
  { id: 'vk', icon: 'vk' as const, label: 'ВКонтакте', url: 'https://vk.com' },
  { id: 'telegram', icon: 'telegram' as const, label: 'Telegram', url: 'https://t.me' },
  { id: 'instagram', icon: 'instagram' as const, label: 'Instagram', url: 'https://instagram.com' },
];

const SUPPORT_PHONE = '+7 (999) 123-45-67';

export const InfoScreen: React.FC = () => {
  const { locations, loadLocations, isLoading } = useAppStore();
  const [aboutExpanded, setAboutExpanded] = useState(false);
  const [legalExpanded, setLegalExpanded] = useState(false);
  const [addressesExpanded, setAddressesExpanded] = useState(false);

  useEffect(() => {
    if (locations.length === 0) {
      loadLocations();
    }
  }, [loadLocations, locations.length]);

  const handlePhonePress = (phone: string) => {
    Linking.openURL(`tel:${phone.replace(/\s/g, '')}`);
  };

  const handleSocialPress = (url: string) => {
    Linking.openURL(url).catch(() => {});
  };

  const allLocations = locations.filter(l => l.isActive);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.logoSection}>
          <View style={styles.logoClip}>
            <View style={styles.logoImageWrap}>
              <Image source={LogoImage} style={styles.logoImage} resizeMode="contain" />
            </View>
          </View>
          <View style={styles.socialRow}>
            {SOCIAL_LINKS.map(({ id, icon, label, url }) => (
              <TouchableOpacity
                key={id}
                style={styles.socialButton}
                onPress={() => handleSocialPress(url)}
                activeOpacity={0.7}
                accessibilityLabel={label}
              >
                <FontAwesome5 name={icon} size={26} color={BRAND_COLOR} brand />
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity
            style={styles.supportPhoneRow}
            onPress={() => handlePhonePress(SUPPORT_PHONE)}
            activeOpacity={0.7}
            accessibilityLabel="Телефон поддержки"
          >
            <Ionicons name="call-outline" size={18} color={BRAND_COLOR} />
            <Text style={styles.supportPhoneLabel}>Телефон поддержки: </Text>
            <Text style={styles.supportPhoneNumber}>{SUPPORT_PHONE}</Text>
          </TouchableOpacity>
        </View>
        {/* О приложении — раскрывающаяся вкладка */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.accordionHeader}
            onPress={() => setAboutExpanded(v => !v)}
            activeOpacity={0.7}
            accessibilityLabel={aboutExpanded ? 'Свернуть описание' : 'О приложении Good Fish'}
            accessibilityState={{ expanded: aboutExpanded }}
          >
            <Text style={styles.accordionTitle}>О приложении Good Fish</Text>
            <Ionicons
              name={aboutExpanded ? 'chevron-up' : 'chevron-down'}
              size={26}
              color={TEXT_SECONDARY}
            />
          </TouchableOpacity>
          {aboutExpanded && (
            <Text style={[styles.paragraph, styles.accordionBody]}>
              Good Fish — удобный способ заказать свежие суши и роллы из сети суши-баров. Выбирайте точку, добавляйте блюда в корзину и оформляйте заказ с доставкой или самовывозом.
            </Text>
          )}
        </View>

        {/* Правовые документы — раскрывающаяся вкладка */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.accordionHeader}
            onPress={() => setLegalExpanded(v => !v)}
            activeOpacity={0.7}
            accessibilityLabel={legalExpanded ? 'Свернуть' : 'Правовые документы'}
            accessibilityState={{ expanded: legalExpanded }}
          >
            <Text style={styles.accordionTitle}>Правовые документы</Text>
            <Ionicons
              name={legalExpanded ? 'chevron-up' : 'chevron-down'}
              size={26}
              color={TEXT_SECONDARY}
            />
          </TouchableOpacity>
          {legalExpanded && (
            <Text style={[styles.paragraph, styles.accordionBody]}>
              Политика конфиденциальности, оферта и другие правовые документы вы можете запросить по контактам, указанным в разделе «Наши адреса», или написать в поддержку в соцсетях.
            </Text>
          )}
        </View>

        {/* Наши адреса — раскрывающаяся вкладка */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.accordionHeader}
            onPress={() => setAddressesExpanded(v => !v)}
            activeOpacity={0.7}
            accessibilityLabel={addressesExpanded ? 'Свернуть адреса' : 'Наши адреса'}
            accessibilityState={{ expanded: addressesExpanded }}
          >
            <Text style={styles.accordionTitle}>Наши адреса</Text>
            <Ionicons
              name={addressesExpanded ? 'chevron-up' : 'chevron-down'}
              size={26}
              color={TEXT_SECONDARY}
            />
          </TouchableOpacity>
          {addressesExpanded && (
            <View style={styles.accordionBody}>
              {isLoading && locations.length === 0 ? (
                <ActivityIndicator size="large" color={BRAND_COLOR} style={styles.loader} />
              ) : (
                allLocations.map((loc: Location) => (
                  <View key={loc.id} style={styles.locationCard}>
                    <Text style={styles.locationName}>{loc.name}</Text>
                    <Text style={styles.locationAddress}>{loc.address}</Text>
                    <Text style={styles.locationHours}>{loc.workingHours}</Text>
                    <TouchableOpacity
                      onPress={() => handlePhonePress(loc.phone)}
                      activeOpacity={0.7}
                      style={styles.phoneTouch}
                    >
                      <Text style={styles.locationPhone}>{loc.phone}</Text>
                    </TouchableOpacity>
                  </View>
                ))
              )}
              {!isLoading && locations.length > 0 && allLocations.length === 0 && (
                <Text style={styles.emptyText}>Нет доступных точек</Text>
              )}
            </View>
          )}
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>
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
  content: {
    paddingHorizontal: SPACING_LG,
    paddingTop: SPACING_XS,
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: SPACING_LG,
    paddingVertical: 0,
    backgroundColor: 'transparent',
  },
  logoClip: {
    width: 248,
    height: 148,
    overflow: 'hidden',
    alignSelf: 'center',
  },
  logoImageWrap: {
    position: 'absolute',
    left: -96,
    top: -58,
    width: 440,
    height: 264,
  },
  logoImage: {
    width: 440,
    height: 264,
    backgroundColor: 'transparent',
  },
  section: {
    marginBottom: 12,
  },
  accordionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: BACKGROUND_PAGE,
    paddingVertical: 18,
    paddingHorizontal: SPACING_MD,
    borderRadius: 24,
  },
  accordionTitle: {
    fontFamily: FONT_FAMILY,
    fontSize: 17,
    fontWeight: '600',
    color: TEXT_PRIMARY,
    flex: 1,
  },
  accordionBody: {
    marginTop: 8,
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontFamily: FONT_FAMILY,
    fontSize: 18,
    fontWeight: '700',
    color: TEXT_PRIMARY,
    marginBottom: SPACING_SM,
  },
  paragraph: {
    fontFamily: FONT_FAMILY,
    fontSize: 15,
    lineHeight: 22,
    color: TEXT_SECONDARY,
  },
  socialRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
    marginTop: SPACING_SM,
  },
  supportPhoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING_MD,
    paddingVertical: SPACING_XS,
    paddingHorizontal: SPACING_SM,
  },
  supportPhoneLabel: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    color: TEXT_SECONDARY,
    marginLeft: 6,
  },
  supportPhoneNumber: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    fontWeight: '600',
    color: BRAND_COLOR,
  },
  socialButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: BACKGROUND_CARD,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: BORDER_LIGHT,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.06,
        shadowRadius: 3,
      },
      android: { elevation: 3 },
    }),
  },
  locationCard: {
    backgroundColor: BACKGROUND_PAGE,
    borderRadius: 24,
    paddingVertical: 14,
    paddingHorizontal: SPACING_LG,
    marginBottom: SPACING_SM,
  },
  locationName: {
    fontFamily: FONT_FAMILY,
    fontSize: 15,
    fontWeight: '600',
    color: TEXT_PRIMARY,
    marginBottom: SPACING_XS,
  },
  locationAddress: {
    fontFamily: FONT_FAMILY,
    fontSize: 13,
    color: TEXT_SECONDARY,
    marginBottom: 2,
    lineHeight: 18,
  },
  locationHours: {
    fontFamily: FONT_FAMILY,
    fontSize: 13,
    color: TEXT_SECONDARY,
    marginBottom: SPACING_XS,
  },
  phoneTouch: {
    alignSelf: 'flex-start',
    marginTop: 2,
  },
  locationPhone: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    color: BRAND_COLOR,
  },
  loader: {
    marginVertical: 24,
  },
  emptyText: {
    fontFamily: FONT_FAMILY,
    fontSize: 15,
    color: TEXT_SECONDARY,
  },
  bottomPadding: {
    height: SPACING_LG,
  },
});
