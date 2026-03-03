import { Platform, Vibration } from 'react-native';
import * as Haptics from 'expo-haptics';

/** Короткий тактильный отклик при нажатии кнопки (iOS — Taptic Engine, Android — вибрация). */
export function triggerLightHaptic(): void {
  try {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch {
    if (Platform.OS === 'android') {
      Vibration.vibrate(10);
    }
  }
}
