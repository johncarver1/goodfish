import { Platform } from 'react-native';

export const FONT_FAMILY = Platform.select({
  android: 'sans-serif',
  web: 'sans-serif',
  default: undefined,
});
