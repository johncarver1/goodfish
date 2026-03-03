import React from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { BRAND_COLOR } from '../theme/colors';
import { triggerLightHaptic } from '../utils/haptic';

export const BackButton: React.FC<{ onPress?: () => void }> = ({ onPress }) => {
  const navigation = useNavigation();
  const canGoBack = navigation.canGoBack();

  if (!canGoBack && !onPress) return null;

  const handlePress = () => {
    triggerLightHaptic();
    if (onPress) {
      onPress();
    } else {
      navigation.goBack();
    }
  };

  return (
    <TouchableOpacity
      style={styles.button}
      onPress={handlePress}
      activeOpacity={0.7}
      hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
    >
      <Ionicons name="chevron-back" size={28} color={BRAND_COLOR} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: -8,
  },
});
