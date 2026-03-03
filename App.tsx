import React, { useEffect } from 'react';
import { Text, TextInput, AppState, AppStateStatus } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppNavigator } from './src/navigation/AppNavigator';
import { useAppStore } from './src/store/useAppStore';

// Поддержка увеличения шрифта из системных настроек
if (Text.defaultProps == null) Text.defaultProps = {};
Text.defaultProps.allowFontScaling = true;
if (TextInput.defaultProps == null) TextInput.defaultProps = {};
TextInput.defaultProps.allowFontScaling = true;

export default function App() {
  const processNextOrder = useAppStore((s) => s.processNextOrder);
  const restoreSession = useAppStore((s) => s.restoreSession);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  useEffect(() => {
    const handleAppStateChange = (nextState: AppStateStatus) => {
      if (nextState === 'active') {
        processNextOrder();
      }
    };
    const sub = AppState.addEventListener('change', handleAppStateChange);
    const t = setTimeout(() => processNextOrder(), 500);
    return () => {
      sub.remove();
      clearTimeout(t);
    };
  }, [processNextOrder]);

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" translucent={false} backgroundColor="#ffffff" />
      <AppNavigator />
    </SafeAreaProvider>
  );
}
