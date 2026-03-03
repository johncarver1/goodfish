import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Image, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { BRAND_COLOR, BACKGROUND_CARD, BORDER_INPUT, TEXT_PRIMARY, TEXT_SECONDARY, TEXT_TERTIARY, TEXT_ON_BRAND } from '../../theme/colors';
import { FONT_FAMILY } from '../../theme/fonts';
import { RADIUS_BUTTON, SPACING_XS, SPACING_SM, SPACING_MD, SPACING_LG, BUTTON_HEIGHT_PRIMARY } from '../../theme/constants';
import { LogoImage } from '../../constants/logo';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const LOGO_ASPECT = 1040 / 624;
const LOGO_MAX_HEIGHT = Math.min(SCREEN_HEIGHT * 0.38, SCREEN_WIDTH / LOGO_ASPECT);
/** Увеличиваем картинку и обрезаем края (белую рамку), чтобы логотип выглядел крупнее */
const LOGO_ZOOM = 2.7 * 1.15;

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const WelcomeScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateAnim = useRef(new Animated.Value(10)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(translateAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
    ]).start();
  }, [fadeAnim, translateAnim]);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.content}>
        <Animated.View style={[styles.logoWrap, { opacity: fadeAnim, transform: [{ translateY: translateAnim }] }]}>
          <Image source={LogoImage} style={styles.logoImage} resizeMode="contain" />
        </Animated.View>
        <Text style={styles.title}>Добро пожаловать!</Text>
        <Text style={styles.subtitle}>Войдите или зарегистрируйтесь, чтобы оформить заказ быстрее.</Text>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => navigation.navigate('Login')}
          activeOpacity={0.85}
        >
          <Text style={styles.primaryButtonText}>Войти</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => navigation.navigate('Register')}
          activeOpacity={0.85}
        >
          <Text style={styles.secondaryButtonText}>Регистрация</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.guestButton}
          onPress={() => {
            navigation.reset({
              index: 0,
              routes: [{ name: 'MainTabs' }],
            });
          }}
          activeOpacity={0.85}
        >
          <Text style={styles.guestButtonText}>Заказать без регистрации</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 12,
  },
  logoWrap: {
    width: '100%',
    height: LOGO_MAX_HEIGHT,
    marginBottom: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    overflow: 'hidden',
  },
  logoImage: {
    width: LOGO_MAX_HEIGHT * LOGO_ASPECT * LOGO_ZOOM,
    height: LOGO_MAX_HEIGHT * LOGO_ZOOM,
    backgroundColor: 'transparent',
  },
  title: {
    fontFamily: FONT_FAMILY,
    fontSize: 22,
    fontWeight: '600',
    color: TEXT_PRIMARY,
    marginBottom: SPACING_XS,
  },
  subtitle: {
    fontFamily: FONT_FAMILY,
    fontSize: 15,
    color: TEXT_SECONDARY,
    lineHeight: 22,
    marginBottom: SPACING_LG,
  },
  primaryButton: {
    backgroundColor: BRAND_COLOR,
    borderRadius: RADIUS_BUTTON,
    minHeight: BUTTON_HEIGHT_PRIMARY,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING_SM,
  },
  primaryButtonText: {
    color: TEXT_ON_BRAND,
    fontFamily: FONT_FAMILY,
    fontSize: 16,
  },
  secondaryButton: {
    backgroundColor: BACKGROUND_CARD,
    borderRadius: RADIUS_BUTTON,
    minHeight: BUTTON_HEIGHT_PRIMARY,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: BORDER_INPUT,
  },
  secondaryButtonText: {
    color: TEXT_PRIMARY,
    fontFamily: FONT_FAMILY,
    fontSize: 16,
  },
  guestButton: {
    marginTop: SPACING_XS,
    paddingVertical: SPACING_SM,
    alignItems: 'center',
  },
  guestButtonText: {
    color: TEXT_TERTIARY,
    fontFamily: FONT_FAMILY,
    fontSize: 15,
  },
});

