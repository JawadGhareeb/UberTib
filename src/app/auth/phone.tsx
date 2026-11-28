import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button, FieldError, Input, Label, TextField, Typography, Button as NavigationHeroButton } from 'heroui-native';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, View , Image} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { KeyboardResponsiveScrollView } from '@/shared/components/ui/keyboard-responsive-scroll-view';

import { CountryDialCodeSelect } from '@/shared/components/ui/country-dial-code-select';




import { phoneCountries, type CountryOption } from '@/shared/components/ui/country-select';
import { toE164 } from '@/shared/components/ui/phone-number-field';
import { useMockScenario, type MockScenarioDefinition } from '@/shared/state/scenario-store';
import { useAppTheme } from '@/shared/theme/use-app-theme';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

type OutlineIconName =
  | 'user-round'
  | 'mars'
  | 'venus'
  | 'calendar-days'
  | 'camera'
  | 'images'
  | 'file'
  | 'pencil'
  | 'arrow-right'
  | 'map-pin';

function OutlineIcon({
  name,
  size = 24,
  color = 'currentColor',
  strokeWidth = 2,
}: {
  name: OutlineIconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {name === 'user-round' ? (
        <>
          <Circle cx={12} cy={8} r={5} />
          <Path d="M20 21a8 8 0 0 0-16 0" />
        </>
      ) : name === 'mars' ? (
        <>
          <Path d="M16 3h5v5" />
          <Path d="m21 3-6.75 6.75" />
          <Circle cx={10} cy={14} r={6} />
        </>
      ) : name === 'venus' ? (
        <>
          <Path d="M12 15v7" />
          <Path d="M9 19h6" />
          <Circle cx={12} cy={9} r={6} />
        </>
      ) : name === 'calendar-days' ? (
        <>
          <Rect x={3} y={3} width={18} height={18} rx={2} />
          <Path d="M8 2v4M16 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" />
        </>
      ) : name === 'arrow-right' ? (
        <Path d="M5 12h14m-7-7 7 7-7 7" />
      ) : name === 'map-pin' ? (
        <>
          <Path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
          <Circle cx={12} cy={10} r={2} />
        </>
      ) : name === 'camera' ? (
        <>
          <Path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z" />
          <Circle cx={12} cy={13} r={3} />
        </>
      ) : name === 'images' ? (
        <>
          <Rect x={8} y={8} width={13} height={13} rx={2} />
          <Path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
          <Circle cx={15} cy={13} r={1} />
          <Path d="m9 20 4-4 2 2 2-2 4 4" />
        </>
      ) : name === 'file' ? (
        <>
          <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <Path d="M14 2v6h6M8 13h8M8 17h8" />
        </>
      ) : (
        <>
          <Path d="m16 5 3 3M4 20l4.5-1 11-11a2.1 2.1 0 0 0-3-3l-11 11z" />
        </>
      )}
    </Svg>
  );
}

function AuthBackButton({
  onPress,
  label = 'رجوع',
}: {
  onPress: () => void;
  label?: string;
}) {
  const { colors } = useAppTheme();
  return (
    <NavigationHeroButton
      variant="ghost"
      size="sm"
      className="h-11 w-11 items-center justify-center rounded-[13px] bg-action-subtle p-0"
      onPress={onPress}
      accessibilityLabel={label}
    >
      <OutlineIcon name="arrow-right" size={24} color={colors.action.primary} />
    </NavigationHeroButton>
  );
}


interface BrandLogoProps {
  size?: number;
  layout?: 'horizontal' | 'stacked';
  appearance?: 'auto' | 'light' | 'dark';
}

const lightLogo = require('../../shared/assets/black-logo-header.png');

const darkLogo = require('../../shared/assets/white-logo-header.png');

function BrandLogo({
  size = 36,
  layout = 'horizontal',
  appearance = 'auto',
}: BrandLogoProps) {
  const { scheme } = useAppTheme();
  const useDarkLogo = appearance === 'dark' || (appearance === 'auto' && scheme === 'dark');
  const width = size * (layout === 'stacked' ? 4 : 3.6);
  const dimensions = { width, height: width / 2 };

  return (
    <View accessibilityLabel="UberTib" accessibilityRole="image" style={dimensions}>
      <Image
        fadeDuration={0}
        resizeMode="contain"
        source={lightLogo}
        style={[dimensions, { position: 'absolute', opacity: useDarkLogo ? 0 : 1 }]}
      />
      <Image
        fadeDuration={0}
        resizeMode="contain"
        source={darkLogo}
        style={[dimensions, { position: 'absolute', opacity: useDarkLogo ? 1 : 0 }]}
      />
    </View>
  );
}


// Local phone and verification utilities.
function normalizeDigits(input: string): string {
  return input
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/\D/g, '');
}


// Local demo verification (no backend request).
function mockDelay(milliseconds = 320): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

interface MockVerificationRequest {
  requestId: string;
  phone: string;
  expiresInSeconds: number;
  resendAfterSeconds: number;
}

async function requestMockVerification(
  phone: string,
  scenario?: MockScenarioDefinition,
): Promise<MockVerificationRequest> {
  await mockDelay();

  if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
    throw new Error('أدخل رقم هاتف صالحاً بعد اختيار الدولة.');
  }

  if (scenario?.flags?.authResendThrottled) {
    throw new Error('إعادة إرسال الرمز متاحة بعد انتهاء مهلة الانتظار الحالية.');
  }

  return {
    requestId: 'mock-verification-request',
    phone,
    expiresInSeconds: 120,
    resendAfterSeconds: 30,
  };
}

/** Switch login/register intent without duplicating the existing phone + OTP screens. */
function AuthModeSwitch({
  isRegister,
  onSwitch,
}: {
  isRegister: boolean;
  onSwitch: () => void;
}) {
  const action = isRegister ? 'تسجيل الدخول' : 'إنشاء حساب';

  return (
    <View className="min-h-[44px] flex-row-reverse flex-wrap items-center justify-center gap-x-1.5">
      <Typography.Paragraph
        type="body-sm"
        className="font-ui-regular text-text-secondary"
        style={{ writingDirection: 'rtl', textAlign: 'center' }}
      >
        {isRegister ? 'لديك حساب؟' : 'ليس لديك حساب؟'}
      </Typography.Paragraph>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={action}
        className="min-h-[44px] justify-center rounded-[10px] px-1.5"
        onPress={onSwitch}
      >
        <Typography.Paragraph
          type="body-sm"
          className="font-ui-semibold text-content-link"
          style={{ writingDirection: 'rtl', textAlign: 'center' }}
        >
          {action}
        </Typography.Paragraph>
      </Pressable>
    </View>
  );
}

const DEFAULT_COUNTRY = phoneCountries[0]!;

export default function PhoneEntryScreen() {
  const router = useRouter();
  const { returnTo, mode } = useLocalSearchParams<{ returnTo?: string; mode?: 'register' }>();
  const scenario = useMockScenario((state) => state.scenario);
  const [country, setCountry] = useState<CountryOption>(DEFAULT_COUNTRY);
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);

  const e164Phone = toE164(country, phone);
  const national = phone;
  const canSubmit =
    /^\+[1-9]\d{7,14}$/.test(e164Phone) && (country.iso !== 'SY' || /^9\d{8}$/.test(national));

  const switchAuthMode = () => {
    setError(undefined);
    router.replace({
      pathname: '/auth/phone',
      params: {
        ...(returnTo ? { returnTo } : {}),
        ...(mode === 'register' ? {} : { mode: 'register' }),
      },
    });
  };

  const submitPhone = async () => {
    if (submitting) return;
    if (!canSubmit) {
      setError(
        country.iso === 'SY'
          ? 'أدخل رقم موبايل سوري صحيحاً من 9 أرقام يبدأ بـ 9.'
          : 'أدخل رقم هاتف صحيحاً.',
      );
      return;
    }
    setSubmitting(true);
    setError(undefined);
    try {
      const verification = await requestMockVerification(e164Phone, scenario);
      router.push({
        pathname: '/auth/code',
        params: {
          phone: e164Phone,
          returnTo,
          ...(mode === 'register' ? { mode } : {}),
          expiresInSeconds: String(verification.expiresInSeconds),
          resendAfterSeconds: String(verification.resendAfterSeconds),
        },
      });
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'تعذّر إرسال رمز التحقق.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-surface-canvas" style={{ flex: 1 }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding" enabled={Platform.OS === 'ios'}>
        <KeyboardResponsiveScrollView
          className="flex-1"
          style={{ flex: 1 }}
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="mx-auto w-full max-w-[430px] px-6 pb-8 pt-6" style={{ flexGrow: 1 }}>
            <View className="flex-row items-center justify-between" style={{ direction: 'ltr' }}>
              <BrandLogo size={32} />
              <AuthBackButton
                onPress={() => {
                  if (returnTo && router.canGoBack()) router.back();
                  else router.replace('/(tabs)/home');
                }}
              />
            </View>

            <View className="mt-14 gap-3">
              <Typography.Heading
                type="h1"
                className="font-ui-bold text-text-primary"
                style={{
                  textAlign: 'right',
                  writingDirection: 'rtl',
                  lineHeight: 53,
                  paddingTop: 9,
                  paddingBottom: 6,
                }}
              >
                {mode === 'register' ? 'أنشئ حسابك في أوبرطب' : 'أهلاً بك في أوبرطب'}
              </Typography.Heading>
              <Typography.Paragraph
                className="font-ui-regular text-text-secondary"
                style={{ textAlign: 'right', writingDirection: 'rtl' }}
              >
                {mode === 'register'
                  ? 'أنشئ حسابك برقم الموبايل، ومنكمل بياناتك الأساسية بعد التحقق.'
                  : 'أدخل رقم موبايلك لنبعتلك رمز التحقق وتكمّل حجزك بسهولة.'}
              </Typography.Paragraph>
            </View>

            <TextField className="mt-9 gap-3" isInvalid={Boolean(error)} isDisabled={submitting}>
              <Label className="self-end font-ui-semibold text-text-primary">رقم الموبايل</Label>
              <View className="flex-row items-center gap-2" style={{ direction: 'ltr' }}>
                <CountryDialCodeSelect
                  country={country}
                  onCountryChange={(next) => {
                    setCountry(next);
                    setError(undefined);
                  }}
                  disabled={submitting}
                />

                <Input
                  accessibilityLabel="رقم الموبايل بدون رمز الدولة"
                  accessibilityHint="أدخل الرقم المحلي بعد رمز الدولة بدون صفر في البداية. الرقم السوري يبدأ بـ 9."
                  autoComplete="tel"
                  keyboardType="phone-pad"
                  textContentType="telephoneNumber"
                  maxLength={country.iso === 'SY' ? 9 : 15}
                  placeholder={country.iso === 'SY' ? '9XXXXXXXX' : 'رقم الهاتف'}
                  className="h-14 min-w-0 flex-1 rounded-form-field border border-border-default bg-surface-default px-4 font-ui-medium text-base text-text-primary focus:border-action-primary"
                  placeholderColorClassName="text-text-placeholder"
                  selectionColorClassName="text-action-primary"
                  variant="secondary"
                  value={phone}
                  onChangeText={(value) => {
                    setPhone(normalizeDigits(value).replace(/^0+/, ''));
                    if (error) setError(undefined);
                  }}
                  returnKeyType="done"
                  onSubmitEditing={() => void submitPhone()}
                  style={{ textAlign: 'left', writingDirection: 'ltr' }}
                />
              </View>
              <FieldError>{error}</FieldError>
            </TextField>

            <Typography.Paragraph
              type="body-sm"
              className="mt-3 font-ui-regular text-text-secondary"
              style={{ textAlign: 'right', writingDirection: 'rtl' }}
            >
              {country.iso === 'SY'
                ? 'مثال: 9XXXXXXXX — بدون صفر في البداية'
                : 'اكتب الرقم المحلي بدون رمز الاتصال الدولي.'}
            </Typography.Paragraph>

            <View className="mt-auto min-h-10" />

            <View className="mt-8 gap-4">
              <Button
                size="lg"
                variant="primary"
                isDisabled={!canSubmit || submitting}
                onPress={() => void submitPhone()}
                className="min-h-[52px] rounded-form-field bg-action-primary"
                accessibilityLabel="إرسال رمز التحقق"
              >
                <Button.Label className="font-ui-semibold text-text-on-action">
                  {submitting ? 'جاري إرسال الرمز...' : 'إرسال رمز التحقق'}
                </Button.Label>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="min-h-[52px] rounded-form-field"
                onPress={() => router.replace('/(tabs)/home')}
                accessibilityLabel="تصفح كزائر"
              >
                <Button.Label className="font-ui-semibold">تصفح كزائر</Button.Label>
              </Button>
              <AuthModeSwitch isRegister={mode === 'register'} onSwitch={switchAuthMode} />
              <Typography.Paragraph
                type="body-sm"
                className="font-ui-regular text-text-secondary"
                style={{ textAlign: 'center', writingDirection: 'rtl' }}
              >
                بالمتابعة، أنت توافق على شروط الاستخدام وسياسة الخصوصية.
              </Typography.Paragraph>
            </View>
          </View>
        </KeyboardResponsiveScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
