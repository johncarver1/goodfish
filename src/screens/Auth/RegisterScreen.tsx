import React, { useCallback, useRef, useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, TouchableWithoutFeedback, Alert, Animated, ActivityIndicator, KeyboardAvoidingView, ScrollView, Platform, Keyboard } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { BackButton } from '../../components/BackButton';
import { useAppStore } from '../../store/useAppStore';
import { backendApi } from '../../services/backendApi';
import { validatePhone } from '../../utils/validation';
import { formatPhone } from '../../utils/validation';
import { CODE_LENGTH_EXPORT } from '../../services/smsAuth';
import { BRAND_COLOR, BACKGROUND_CARD, BORDER_INPUT, TEXT_PRIMARY, TEXT_SECONDARY, TEXT_ON_BRAND } from '../../theme/colors';
import { FONT_FAMILY } from '../../theme/fonts';
import { RADIUS_INPUT, RADIUS_BUTTON, SPACING_SM, SPACING_MD, SPACING_LG, BUTTON_HEIGHT_PRIMARY } from '../../theme/constants';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const RESEND_COOLDOWN_SEC = 60;

export const RegisterScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const setUser = useAppStore(s => s.setUser);
  const loadUserData = useAppStore(s => s.loadUserData);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const [step, setStep] = useState<'form' | 'code'>('form');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setInterval(() => setResendCooldown((c) => (c <= 1 ? 0 : c - 1)), 1000);
    return () => clearInterval(t);
  }, [resendCooldown]);

  const animatePress = useCallback((cb: () => void) => {
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.96, duration: 90, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, tension: 300, friction: 5, useNativeDriver: true }),
    ]).start();
    cb();
  }, [scaleAnim]);

  const validateForm = useCallback((): boolean => {
    const n = name.trim();
    const p = phone.trim();
    if (!n) {
      Alert.alert('Ошибка', 'Введите имя');
      return false;
    }
    if (!p) {
      Alert.alert('Ошибка', 'Введите номер телефона');
      return false;
    }
    if (/[a-zA-Zа-яА-Я]/.test(p)) {
      Alert.alert('Ошибка', 'Номер должен содержать только цифры и символы + - ( )');
      return false;
    }
    if (!validatePhone(p)) {
      Alert.alert('Ошибка', 'Введите корректный номер: 10 или 11 цифр (например +7 999 123-45-67)');
      return false;
    }
    return true;
  }, [name, phone]);

  const handleRequestCode = useCallback(async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const result = await backendApi.sendCode(phone.trim());
      if (result.success) {
        if (result.devCode) {
          Alert.alert('Код для регистрации (только для разработки)', result.devCode);
        }
        setStep('code');
        setCode('');
        setResendCooldown(RESEND_COOLDOWN_SEC);
      } else {
        Alert.alert('Ошибка', 'Не удалось отправить код. Проверьте номер.');
      }
    } catch {
      Alert.alert('Ошибка', 'Не удалось отправить код. Попробуйте позже.');
    } finally {
      setLoading(false);
    }
  }, [name, phone, validateForm]);

  const handleRegister = useCallback(async () => {
    if (!validateForm()) return;

    const codeDigits = code.replace(/\D/g, '');
    if (codeDigits.length !== CODE_LENGTH_EXPORT) {
      Alert.alert('Ошибка', `Введите код из ${CODE_LENGTH_EXPORT} цифр`);
      return;
    }

    setLoading(true);
    try {
      const { token, user } = await backendApi.verifyAndRegister(phone.trim(), codeDigits, name.trim());
      await backendApi.setToken(token);
      setUser(user);
      await loadUserData();
      navigation.reset({
        index: 0,
        routes: [{ name: 'MainTabs' }],
      });
    } catch (e) {
      Alert.alert('Ошибка', e instanceof Error ? e.message : 'Неверный код. Запросите новый.');
    } finally {
      setLoading(false);
    }
  }, [name, phone, code, validateForm, setUser, loadUserData, navigation]);

  const handleBackToForm = useCallback(() => {
    setStep('form');
    setCode('');
  }, []);

  const maskedPhone = phone.trim() ? formatPhone(phone.trim()) : '';

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <View style={styles.header}>
          <BackButton />
          <View style={styles.headerCenter}>
            <Text style={styles.logo}>🐟 Good Fish</Text>
          </View>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.contentWrap}>
        {step === 'form' ? (
          <>
            <Text style={styles.title}>Регистрация</Text>
            <Text style={styles.subtitle}>Введите имя и телефон — мы отправим код в СМС</Text>

            <TextInput
              style={styles.input}
              placeholder="Имя"
              placeholderTextColor="#999999"
              value={name}
              onChangeText={setName}
              editable={!loading}
            />

            <TextInput
              style={styles.input}
              placeholder="+7 (999) 123-45-67"
              placeholderTextColor="#999999"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              editable={!loading}
            />

            <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
              <TouchableOpacity
                style={[styles.primaryButton, loading && styles.buttonDisabled]}
                onPress={() => animatePress(handleRequestCode)}
                activeOpacity={0.85}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color={TEXT_ON_BRAND} />
                ) : (
                  <Text style={styles.primaryButtonText}>Получить код</Text>
                )}
              </TouchableOpacity>
            </Animated.View>
          </>
        ) : (
          <>
            <Text style={styles.title}>Введите код</Text>
            <Text style={styles.subtitle}>
              Код из СМС отправлен на {maskedPhone || phone}
            </Text>

            <TouchableOpacity onPress={handleBackToForm} style={styles.changePhoneLink}>
              <Text style={styles.changePhoneText}>Изменить номер</Text>
            </TouchableOpacity>

            <TextInput
              style={styles.input}
              placeholder={`${CODE_LENGTH_EXPORT} цифры`}
              placeholderTextColor="#999999"
              value={code}
              onChangeText={(t) => setCode(t.replace(/\D/g, '').slice(0, CODE_LENGTH_EXPORT))}
              keyboardType="number-pad"
              maxLength={CODE_LENGTH_EXPORT}
              editable={!loading}
            />

            <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
              <TouchableOpacity
                style={[styles.primaryButton, loading && styles.buttonDisabled]}
                onPress={() => animatePress(handleRegister)}
                activeOpacity={0.85}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color={TEXT_ON_BRAND} />
                ) : (
                  <Text style={styles.primaryButtonText}>Зарегистрироваться</Text>
                )}
              </TouchableOpacity>
            </Animated.View>

            {resendCooldown > 0 ? (
              <Text style={styles.cooldownText}>Отправить повторно через {resendCooldown} с</Text>
            ) : (
              <TouchableOpacity
                style={styles.resendLink}
                onPress={handleRequestCode}
                disabled={loading}
              >
                <Text style={styles.resendLinkText}>Отправить код повторно</Text>
              </TouchableOpacity>
            )}
          </>
        )}

        <TouchableOpacity style={styles.link} onPress={() => navigation.navigate('Login')} activeOpacity={0.8}>
          <Text style={styles.linkText}>Уже есть аккаунт? Войти</Text>
        </TouchableOpacity>
          </View>
        </TouchableWithoutFeedback>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BACKGROUND_CARD, paddingHorizontal: SPACING_LG },
  keyboardAvoid: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  headerCenter: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerSpacer: { width: 44 },
  logo: { fontFamily: FONT_FAMILY, fontSize: 18, fontWeight: '600', color: TEXT_PRIMARY },
  scrollView: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', paddingBottom: SPACING_LG * 2 },
  contentWrap: {},
  title: { fontSize: 22, fontWeight: '600', color: TEXT_PRIMARY, marginBottom: 6 },
  subtitle: { fontSize: 14, color: TEXT_SECONDARY, marginBottom: SPACING_MD, lineHeight: 20 },
  changePhoneLink: { marginBottom: SPACING_SM },
  changePhoneText: { fontSize: 14, color: BRAND_COLOR },
  input: {
    borderWidth: 1,
    borderColor: BORDER_INPUT,
    borderRadius: RADIUS_INPUT,
    padding: SPACING_SM,
    fontFamily: FONT_FAMILY,
    fontSize: 16,
    color: TEXT_PRIMARY,
    marginBottom: SPACING_SM,
  },
  primaryButton: {
    backgroundColor: BRAND_COLOR,
    borderRadius: RADIUS_BUTTON,
    minHeight: BUTTON_HEIGHT_PRIMARY,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonDisabled: { opacity: 0.7 },
  primaryButtonText: { color: TEXT_ON_BRAND, fontSize: 16 },
  cooldownText: { marginTop: SPACING_SM, fontSize: 13, color: TEXT_SECONDARY, textAlign: 'center' },
  resendLink: { marginTop: SPACING_SM, alignItems: 'center' },
  resendLinkText: { fontSize: 14, color: BRAND_COLOR },
  link: { marginTop: SPACING_LG, alignItems: 'center' },
  linkText: { color: TEXT_PRIMARY },
});
