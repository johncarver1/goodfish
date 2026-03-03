import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { HomeStackParamList } from '../navigation/AppNavigator';
import { BRAND_COLOR, TEXT_PRIMARY } from '../theme/colors';
import { FONT_FAMILY } from '../theme/fonts';
import { BackButton } from './BackButton';

type NavigationProp = NativeStackNavigationProp<HomeStackParamList>;

interface HeaderProps {
  showBack?: boolean;
  /** Кастомное действие при нажатии «назад» (иначе navigation.goBack()) */
  onBackPress?: () => void;
  title?: string;
  showCart?: boolean;
  cartItemCount?: number;
  onCartPress?: () => void;
  showProfile?: boolean;
  onProfilePress?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  showBack = false,
  onBackPress,
  title,
  showCart = false,
  cartItemCount = 0,
  onCartPress,
  showProfile = false,
  onProfilePress,
}) => {
  const navigation = useNavigation<NavigationProp>();
  const canGoBack = navigation.canGoBack();
  const showBackButton = showBack && (canGoBack || !!onBackPress || !!title);

  const handleProfilePress = () => {
    if (onProfilePress) {
      onProfilePress();
    } else {
      (navigation.getParent() as { navigate?: (name: string) => void } | undefined)?.navigate?.('ProfileTab');
    }
  };

  return (
    <View style={styles.header}>
      <View style={styles.leftSection}>
        {showBackButton && <BackButton onPress={onBackPress} />}
        {title ? (
          <Text style={styles.titleText} numberOfLines={1}>{title}</Text>
        ) : (
          <View style={styles.logoContainer}>
            <Text style={styles.logoText}>🐟</Text>
            <Text style={styles.logoTitle}>Good Fish</Text>
          </View>
        )}
      </View>
      <View style={styles.rightActions}>
        {showCart && (
          <TouchableOpacity
            style={styles.cartButton}
            onPress={onCartPress}
            activeOpacity={0.7}
          >
            <View style={styles.cartIconContainer}>
              <Text style={styles.cartIcon}>🛒</Text>
            </View>
          </TouchableOpacity>
        )}
        {showProfile && (
          <TouchableOpacity
            style={styles.profileButton}
            onPress={handleProfilePress}
            activeOpacity={0.7}
          >
            <Text style={styles.profileIcon}>👤</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingTop: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
  },
  titleText: {
    fontFamily: FONT_FAMILY,
    fontSize: 18,
    fontWeight: '600',
    color: TEXT_PRIMARY,
    marginLeft: 4,
    flex: 1,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoText: {
    fontFamily: FONT_FAMILY,
    fontSize: 24,
  },
  logoTitle: {
    fontFamily: FONT_FAMILY,
    fontSize: 20,
    fontWeight: '600',
    color: BRAND_COLOR,
    letterSpacing: 0.5,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  profileButton: {
    padding: 8,
  },
  profileIcon: {
    fontFamily: FONT_FAMILY,
    fontSize: 24,
  },
  cartButton: {
    padding: 8,
  },
  cartIconContainer: {
    position: 'relative',
  },
  cartIcon: {
    fontFamily: FONT_FAMILY,
    fontSize: 24,
  },
});
