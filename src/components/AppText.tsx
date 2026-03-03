import React, { useMemo } from 'react';
import { Text, TextProps, StyleSheet, useWindowDimensions } from 'react-native';

/**
 * Текст с поддержкой масштаба шрифта из системных настроек (увеличение шрифта).
 */
export const AppText: React.FC<TextProps> = ({ style, ...props }) => {
  const { fontScale } = useWindowDimensions();
  const scaledStyle = useMemo(() => {
    const flat = StyleSheet.flatten(style ?? {});
    if (!flat || typeof flat !== 'object') return style;
    const next: Record<string, unknown> = { ...flat };
    if (typeof (flat as { fontSize?: number }).fontSize === 'number') {
      next.fontSize = Math.round((flat as { fontSize: number }).fontSize * fontScale);
    }
    return next;
  }, [style, fontScale]);

  return <Text {...props} style={scaledStyle} allowFontScaling={true} />;
};
