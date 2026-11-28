import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button, FieldError, InputOTP, REGEXP_ONLY_DIGITS, Typography, Button as NavigationHeroButton } from 'heroui-native';
import { useEffect, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, View , Image} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { KeyboardResponsiveScrollView } from '@/shared/components/ui/keyboard-responsive-scroll-view';


import { resolveSafeReturnTo } from '@/shared/navigation/auth-intent';

import { useAuthSession } from '@/shared/state/auth-session-store';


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
const CODE_LENGTH = 6;

function countdown(raw: string | undefined, defaultSeconds: number): number {
  const value = Number(raw);
  return Number.isFinite(value) && value > 0 ? Math.min(Math.floor(value), 900) : defaultSeconds;
}

function displayPhone(value?: string): string {
  if (!value) return 'رقم موبايلك';
  const international = value.replace(/[^\d+]/g, '');
  const ending = international.slice(-3);
  const prefix = international.slice(0, -Math.min(6, international.length));
  return prefix + '•••' + ending;
}

function formatTimer(seconds: number): string {
  return (
    String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0')
  );
}


// Local demo verification (no backend request).
function mockDelay(milliseconds = 320): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

const MOCK_VERIFICATION_CODE = '000000';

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

async function verifyMockCode(
  code: string,
  scenario?: MockScenarioDefinition,
): Promise<void> {
  await mockDelay();

  if (!/^\d{6}$/.test(code)) {
    throw new Error('أدخل رمز التحقق المكوّن من ستة أرقام.');
  }

  if (code !== MOCK_VERIFICATION_CODE) {
    throw new Error('رمز التحقق غير صحيح.');
  }

  if (scenario?.flags?.authChallengeExpired) {
    throw new Error('انتهت صلاحية رمز التحقق. اطلب رمزاً جديداً للمتابعة.');
  }

  if (scenario?.flags?.authAttemptLimit) {
    throw new Error('تم بلوغ حد محاولات التحقق لهذا الرمز. اطلب رمزاً جديداً.');
  }

  if (scenario?.flags?.authChallengeUsed) {
    throw new Error('تم استخدام رمز التحقق هذا سابقاً ولا يمكن استعماله مرة ثانية.');
  }
}

export default function CodeVerificationScreen() {
  const router = useRouter();
  const { phone, returnTo, mode, resendAfterSeconds, expiresInSeconds } = useLocalSearchParams<{
    phone?: string;
    returnTo?: string;
    mode?: 'register';
    resendAfterSeconds?: string;
    expiresInSeconds?: string;
  }>();
  const { signInMock } = useAuthSession();
  const scenario = useMockScenario((state) => state.scenario);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [remaining, setRemaining] = useState(() => countdown(resendAfterSeconds, 30));
  const [expiresIn, setExpiresIn] = useState(() => countdown(expiresInSeconds, 120));

  const maskedPhone = useMemo(() => displayPhone(phone), [phone]);
  const expired = expiresIn === 0;
  const canVerify = Boolean(phone) && code.length === CODE_LENGTH && !expired && !submitting;

  useEffect(() => {
    if (remaining === 0 && expiresIn === 0) return;
    const interval = setInterval(() => {
      setRemaining((value) => Math.max(value - 1, 0));
      setExpiresIn((value) => Math.max(value - 1, 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [remaining, expiresIn]);

  const verifyCode = async () => {
    if (!phone || submitting) return;
    if (expired) {
      setError('انتهت صلاحية الرمز، اطلب رمزاً جديداً.');
      return;
    }
    if (code.length !== CODE_LENGTH) {
      setError('أدخل رمز التحقق المكوّن من ستة أرقام.');
      return;
    }

    setSubmitting(true);
    setError(undefined);
    try {
      await verifyMockCode(code, scenario);
      signInMock();
      if (mode === 'register') {
        router.push({
          pathname: '/auth/profile-setup',
          params: returnTo ? { returnTo } : undefined,
        });
      } else {
        router.replace(resolveSafeReturnTo(returnTo));
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'تعذّر التحقق من الرمز.');
    } finally {
      setSubmitting(false);
    }
  };

  const resendCode = async () => {
    if (!phone || remaining > 0 || resending) return;
    setResending(true);
    setError(undefined);
    try {
      const response = await requestMockVerification(phone, scenario);
      setRemaining(response.resendAfterSeconds);
      setExpiresIn(response.expiresInSeconds);
      setCode('');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'تعذّرت إعادة إرسال الرمز.');
    } finally {
      setResending(false);
    }
  };

  const changeNumber = () =>
    router.replace({
      pathname: '/auth/phone',
      params: {
        ...(returnTo ? { returnTo } : {}),
        ...(mode === 'register' ? { mode } : {}),
      },
    });

  return (
    <SafeAreaView className="flex-1 bg-surface-canvas" style={{ flex: 1 }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding" enabled={Platform.OS === 'ios'}>
        <KeyboardResponsiveScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="mx-auto w-full max-w-[430px] px-6 pb-8 pt-6" style={{ flexGrow: 1 }}>
            <View className="flex-row items-center justify-between" style={{ direction: 'ltr' }}>
              <BrandLogo size={32} />
              <AuthBackButton onPress={changeNumber} />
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
                تحقق من رقمك
              </Typography.Heading>
              <Typography.Paragraph
                className="font-ui-regular text-text-secondary"
                style={{ textAlign: 'right', writingDirection: 'rtl' }}
              >
                أرسلنا رمزاً من 6 أرقام إلى رقم موبايلك. اكتبه لنتأكد إنه إلك.
              </Typography.Paragraph>

              <View className="flex-row items-center justify-end gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="rounded-form-field"
                  onPress={changeNumber}
                >
                  <Button.Label className="font-ui-semibold text-action-secondary-text">
                    تغيير الرقم
                  </Button.Label>
                </Button>
                <Typography.Paragraph
                  className="font-ui-medium text-text-primary"
                  style={{ writingDirection: 'ltr', textAlign: 'right' }}
                >
                  {maskedPhone}
                </Typography.Paragraph>
              </View>
            </View>

            <View className="mt-10 gap-4">
              <InputOTP
                textInputProps={{
                  accessibilityLabel: 'رمز التحقق من ستة أرقام',
                  autoComplete: 'one-time-code',
                }}
                maxLength={CODE_LENGTH}
                pattern={REGEXP_ONLY_DIGITS}
                inputMode="numeric"
                value={code}
                onChange={(value) => {
                  setCode(value.replace(/\D/g, '').slice(0, CODE_LENGTH));
                  if (error) setError(undefined);
                }}
                isInvalid={Boolean(error)}
                isDisabled={submitting || resending}
                className="w-full"
              >
                <InputOTP.Group
                  className="w-full flex-row items-center justify-between gap-1.5"
                  style={{ direction: 'ltr' }}
                >
                  {Array.from({ length: CODE_LENGTH }, (_, index) => (
                    <InputOTP.Slot
                      index={index}
                      key={index}
                      variant="secondary"
                      className="h-14 w-[46px] rounded-form-field border border-border-default bg-surface-default"
                    />
                  ))}
                </InputOTP.Group>
              </InputOTP>
              <FieldError isInvalid={Boolean(error)}>{error}</FieldError>
              <Typography.Paragraph
                type="body-sm"
                className="font-ui-regular text-text-secondary"
                style={{ textAlign: 'right', writingDirection: 'rtl' }}
              >
                {expired
                  ? 'انتهت صلاحية الرمز، يمكنك طلب رمز جديد.'
                  : 'صلاحية الرمز: ' + formatTimer(expiresIn)}
              </Typography.Paragraph>
              <View className="flex-row items-center justify-end gap-2">
                {remaining > 0 ? (
                  <Typography.Paragraph
                    type="body-sm"
                    className="font-ui-regular text-text-secondary"
                    style={{ textAlign: 'right', writingDirection: 'rtl' }}
                  >
                    إعادة الإرسال بعد {formatTimer(remaining)}
                  </Typography.Paragraph>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="rounded-form-field"
                    isDisabled={resending}
                    onPress={() => void resendCode()}
                  >
                    <Button.Label className="font-ui-semibold text-action-secondary-text">
                      {resending ? 'جاري الإرسال...' : 'إعادة إرسال الرمز'}
                    </Button.Label>
                  </Button>
                )}
              </View>
            </View>

            <View className="mt-auto min-h-10" />

            <View className="mt-8 gap-4">
              <Button
                size="lg"
                variant="primary"
                className="min-h-[52px] rounded-form-field bg-action-primary"
                isDisabled={!canVerify}
                onPress={() => void verifyCode()}
              >
                <Button.Label className="font-ui-semibold text-text-on-action">
                  {submitting ? 'جاري التحقق...' : 'تحقق ومتابعة'}
                </Button.Label>
              </Button>
              <Typography.Paragraph
                type="body-sm"
                className="font-ui-regular text-text-secondary"
                style={{ textAlign: 'center', writingDirection: 'rtl' }}
              >
                ما وصلك الرمز؟ تأكد من رقمك أو أعد إرساله بعد انتهاء العدّاد.
              </Typography.Paragraph>
            </View>
          </View>
        </KeyboardResponsiveScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
