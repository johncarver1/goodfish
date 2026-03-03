import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { FONT_FAMILY } from '../theme/fonts';
import { BRAND_COLOR, TEXT_SECONDARY, TEXT_ON_BRAND } from '../theme/colors';
import { RADIUS_BUTTON, SPACING_SM, SPACING_MD, SPACING_LG, SPACING_XL } from '../theme/constants';
import { AppText } from './AppText';

interface EmptyStateProps {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  message,
  actionLabel,
  onAction,
  icon,
}) => {
  return (
    <View style={styles.wrap}>
      {icon ? <Text style={styles.icon}>{icon}</Text> : null}
      <AppText style={styles.message}>{message}</AppText>
      {actionLabel && onAction ? (
        <TouchableOpacity style={styles.button} onPress={onAction} activeOpacity={0.97}>
          <AppText style={styles.buttonText}>{actionLabel}</AppText>
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING_XL,
    paddingHorizontal: SPACING_LG,
  },
  icon: {
    fontSize: 48,
    marginBottom: SPACING_MD,
  },
  message: {
    fontFamily: FONT_FAMILY,
    fontSize: 16,
    color: TEXT_SECONDARY,
    textAlign: 'center',
    marginBottom: SPACING_LG,
  },
  button: {
    paddingHorizontal: SPACING_LG,
    paddingVertical: SPACING_SM,
    borderRadius: RADIUS_BUTTON,
    backgroundColor: BRAND_COLOR,
  },
  buttonText: {
    fontFamily: FONT_FAMILY,
    fontSize: 16,
    color: TEXT_ON_BRAND,
  },
});
