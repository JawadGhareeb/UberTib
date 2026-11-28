import { useRouter, type Href } from 'expo-router';
import { useState, type PropsWithChildren, useRef, useEffect, type ReactNode } from 'react';
import { Pressable, View, Modal, Platform, KeyboardAvoidingView as NativeKeyboardAvoidingView, Image } from 'react-native';



import { useProfilePrivacy } from '@/shared/state/profile-privacy-store';
import { useAccountDetails } from '@/shared/state/account-details-store';
import { AppIcon, AppText, ConfirmationDialog, ReadStateBoundary, Screen, defaultPhoneCountry, toE164, PhoneNumberField, Button, ThemeToggle } from '@/shared/components/ui';
import { useMockScenario, type MockScenarioDefinition } from '@/shared/state/scenario-store';

import { KeyboardResponsiveScrollView } from '@/shared/components/ui/keyboard-responsive-scroll-view';
import { useAppTheme } from '@/shared/theme/use-app-theme';
import type { CountryOption } from '@/shared/components/ui/country-select';
import { KeyboardAvoidingView as ControllerKeyboardAvoidingView } from 'react-native-keyboard-controller';
import { InputOTP, REGEXP_ONLY_DIGITS, Button as NavigationHeroButton } from 'heroui-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { CenteredActionIcon } from '@/shared/components/ui/centered-action-icon';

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

type AppDirection = 'rtl' | 'ltr';

type AppDirectionValue = {
  direction: AppDirection;
  isRTL: boolean;
  rowClassName: 'flex-row-reverse' | 'flex-row';
  rowReverseClassName: 'flex-row' | 'flex-row-reverse';
  startClassName: 'self-end' | 'self-start';
  endClassName: 'self-start' | 'self-end';
  textAlign: 'right' | 'left';
  writingDirection: AppDirection;
};

const rtl: AppDirectionValue = {
  direction: 'rtl',
  isRTL: true,
  rowClassName: 'flex-row-reverse',
  rowReverseClassName: 'flex-row',
  startClassName: 'self-end',
  endClassName: 'self-start',
  textAlign: 'right',
  writingDirection: 'rtl',
};

function useAppDirection(): AppDirectionValue {
  return rtl;
}

interface AppHeaderProps {
  title?: string;
  titleDirection?: 'rtl' | 'ltr';
  showBack?: boolean;
  backLabel?: string;
  showTheme?: boolean;
  showNotifications?: boolean;
  /** Contextual action for detail headers only; main-tab positions are fixed. */
  startContent?: ReactNode;
  /** Alternative left logo/action slot in detail header only. */
  endContent?: ReactNode;
  onBackPress?: () => void;
  className?: string;
  variant?: 'detail' | 'primary';
}

function AppHeader({
  title,
  titleDirection = 'rtl',
  showBack = false,
  backLabel = 'رجوع',
  showTheme = false,
  showNotifications,
  startContent,
  endContent,
  onBackPress,
  className,
  variant = 'detail',
}: AppHeaderProps) {
  const { rowClassName } = useAppDirection();
  const primary = variant === 'primary';
  const notificationsVisible = showNotifications ?? primary;
  const rightControl = showBack ? (
    <BackAction alignToStart={false} label={backLabel} onPress={onBackPress} />
  ) : notificationsVisible ? (
    <HeaderNotificationButton />
  ) : (
    (startContent ?? null)
  );

  return (
    <View
      className={cn(
        'w-full bg-surface-default',
        !primary && 'border-b border-border-subtle',
        className,
      )}
    >
      <View className={cn(rowClassName, 'h-16 w-full items-center px-4')}>
        <View className="h-16 items-end justify-center" style={{ width: 112 }}>
          {rightControl}
        </View>

        <View className="min-w-0 flex-1 items-center justify-center px-1">
          <AppText
            align="center"
            className="w-full"
            direction={titleDirection}
            numberOfLines={primary ? 1 : 2}
            style={{ textAlign: 'center' }}
            variant="body-strong"
          >
            {title ?? (primary ? 'الرئيسية' : '')}
          </AppText>
        </View>

        <View className="h-16 items-start justify-center" style={{ width: 112 }}>
          {!primary && endContent ? (
            endContent
          ) : showTheme ? (
            <ThemeToggle alignToStart={false} />
          ) : (
            <BrandLogo size={30} />
          )}
        </View>
      </View>
    </View>
  );
}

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

function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}

interface BackActionProps {
  label?: string;
  alignToStart?: boolean;
  className?: string;
  onPress?: () => void;
}

function BackAction({
  label = 'رجوع',
  alignToStart = true,
  className,
  onPress,
}: BackActionProps) {
  const router = useRouter();
  const { startClassName } = useAppDirection();
  return (
    <View className={cn(alignToStart && startClassName, className)}>
      <AuthBackButton
        label={label}
        onPress={() => {
          if (onPress) return onPress();
          if (router.canGoBack()) router.back();
          else router.replace('/(tabs)/home');
        }}
      />
    </View>
  );
}

interface MockNotification {
  id: string;
  title: string;
  detail: string;
  timeLabel: string;
  unread: boolean;
  href: Href;
}

const mockNotifications: MockNotification[] = [
  {
    id: 'notification-001',
    title: 'تم تأكيد موعدك',
    detail: 'فحص الأسنان مع د. ليان يوسف.',
    timeLabel: '18 تشرين الأول',
    unread: true,
    href: '/booking/booking-001' as const,
  },
  {
    id: 'notification-002',
    title: 'تم تحديث الحالة العلاجية',
    detail: 'أصبحت مرحلة علاج القنوات هي المرحلة الحالية.',
    timeLabel: '14 أيلول',
    unread: true,
    href: '/care/case-001/timeline' as const,
  },
  {
    id: 'notification-003',
    title: 'الخطة العلاجية مقبولة',
    detail: 'يمكنك الرجوع لنسخة الخطة والمبلغ المقبول من حالة العلاج.',
    timeLabel: '8 سبتمبر',
    unread: false,
    href: '/care/case-001/plan' as const,
  },
];

function getMockNotificationsForScenario(scenario: MockScenarioDefinition) {
  const items = [...mockNotifications];

  if (scenario.flags?.emptyNewPatient) return [];

  if (scenario.flags?.bookingAlternative) {
    items.unshift({
      id: 'notification-booking-alternative',
      title: 'العيادة اقترحت موعداً بديلاً',
      detail: 'طلب الحجز ما زال غير مؤكد ويحتاج قرارك قبل انتهاء المهلة.',
      timeLabel: 'الآن',
      unread: true,
      href: '/booking/booking-001/alternative' as const,
    });
  }

  if (scenario.flags?.bookingAlternativeExpired) {
    items.unshift({
      id: 'notification-booking-alternative-expired',
      title: 'انتهت مهلة الموعد البديل',
      detail: 'أُغلق طلب الحجز بدون تأكيد وبدون عقوبة عليك.',
      timeLabel: 'الآن',
      unread: true,
      href: '/booking/booking-001' as const,
    });
  }

  if (scenario.flags?.bookingEligibilityReview) {
    items.unshift({
      id: 'notification-booking-eligibility-review',
      title: 'موعدك تحت مراجعة الأهلية',
      detail: 'لا تتوجه للموعد حتى يكتمل التحقق وتظهر الحالة النهائية.',
      timeLabel: 'الآن',
      unread: true,
      href: '/booking/booking-001' as const,
    });
  }

  if (scenario.flags?.bookingEligibilityRestored) {
    items.unshift({
      id: 'notification-booking-eligibility-restored',
      title: 'تم تأكيد الموعد بعد مراجعة الأهلية',
      detail: 'اكتمل التحقق وعاد الحجز إلى الحالة المؤكدة.',
      timeLabel: 'الآن',
      unread: true,
      href: '/booking/booking-001' as const,
    });
  }

  if (scenario.flags?.bookingEligibilityCancelled) {
    items.unshift({
      id: 'notification-booking-eligibility-cancelled',
      title: 'أُلغي الموعد بسبب أهلية مقدم الخدمة',
      detail: 'الإلغاء تم بدون عقوبة عليك ويمكنك اختيار موعد أو مقدم خدمة جديد.',
      timeLabel: 'الآن',
      unread: true,
      href: '/booking/booking-001' as const,
    });
  }

  if (scenario.flags?.providerEligibilityUnavailable) {
    items.unshift({
      id: 'notification-provider-unavailable',
      title: 'تغيرت أهلية خيار كنت تراجعه',
      detail: 'تم سحب إجراء الحجز من بطاقة الطبيب. افتح النتائج لاختيار خيار مؤهل حالياً.',
      timeLabel: 'الآن',
      unread: true,
      href: '/discover/providers/results' as const,
    });
  }

  if (scenario.flags?.carePlanAmended) {
    items.unshift({
      id: 'notification-plan-amended',
      title: 'وصل تعديل على خطتك العلاجية',
      detail: 'النسخة المقبولة الحالية ما زالت الحاكمة حتى توافق على التعديل ويُؤكد.',
      timeLabel: 'الآن',
      unread: true,
      href: '/care/case-001/plan' as const,
    });
  }

  if (scenario.flags?.carePlanAmendmentAccepted) {
    items.unshift({
      id: 'notification-plan-amendment-accepted',
      title: 'تم اعتماد النسخة الجديدة من الخطة',
      detail: 'الخطة 3 أصبحت النسخة الحاكمة وتم إنشاء لقطة مالية جديدة مع حفظ النسخة السابقة.',
      timeLabel: 'الآن',
      unread: true,
      href: '/care/case-001/plan' as const,
    });
  }

  if (scenario.flags?.careStageReopened) {
    items.unshift({
      id: 'notification-stage-reopened',
      title: 'تم تصحيح مرحلة علاجية',
      detail: 'أعيد فتح مرحلة سابقة مع حفظ سبب التصحيح والسجل السابق.',
      timeLabel: 'الآن',
      unread: true,
      href: '/care/case-001/stage/stage-assessment' as const,
    });
  }

  if (scenario.flags?.followUpDue || scenario.flags?.followUpOverdue) {
    items.unshift({
      id: 'notification-follow-up',
      title: scenario.flags?.followUpOverdue ? 'المتابعة أصبحت متأخرة' : 'المتابعة مستحقة الآن',
      detail: 'افتح الحالة لمراجعة المتابعة والإجراء المطلوب.',
      timeLabel: 'الآن',
      unread: true,
      href: '/care/case-001/follow-ups' as const,
    });
  }

  if (scenario.flags?.followUpCompleted) {
    items.unshift({
      id: 'notification-follow-up-completed',
      title: 'تم تسجيل المتابعة كمكتملة',
      detail: 'لم يعد هناك إجراء مطلوب لهذه المتابعة.',
      timeLabel: 'الآن',
      unread: true,
      href: '/care/case-001/follow-ups' as const,
    });
  }

  if (scenario.flags?.reviewVerificationPending) {
    items.unshift({
      id: 'notification-review-verification',
      title: 'تقييمك قيد التحقق',
      detail: 'تم استلام التقييم لكنه لم يصبح منشوراً قبل اكتمال التحقق.',
      timeLabel: 'الآن',
      unread: true,
      href: '/care/case-001/reviews/review-001' as const,
    });
  }

  if (scenario.flags?.claimDecision) {
    items.unshift({
      id: 'notification-claim-decision',
      title: 'صدر قرار على مطالبتك',
      detail: 'افتح المطالبة لعرض مصدر القرار وسببه وأثره.',
      timeLabel: 'الآن',
      unread: true,
      href: '/care/case-001/claims/claim-001' as const,
    });
  }

  if (scenario.flags?.financeLifecycle) {
    items.unshift({
      id: 'notification-finance-disputed',
      title: 'يوجد حدث مالي يحتاج توضيحاً',
      detail: 'تم تسجيل اعتراض على حدث مالي، والسجل الأصلي ما زال محفوظاً.',
      timeLabel: 'الآن',
      unread: true,
      href: '/care/case-001/financial/timeline' as const,
    });
  }

  return items;
}

function HeaderNotificationButton() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const scenario = useMockScenario((state) => state.scenario);
  const getSurfaceState = useMockScenario((state) => state.getSurfaceState);
  const readNotificationIds = useMockScenario((state) => state.readNotificationIds);
  const hasUnreadNotifications =
    getSurfaceState('notifications') !== 'empty-no-data' &&
    getMockNotificationsForScenario(scenario).some(
      (notification) => notification.unread && !readNotificationIds.includes(notification.id),
    );

  return (
    <Pressable
      accessibilityLabel="الإشعارات"
      accessibilityRole="button"
      className="rounded-[13px] active:bg-state-selected"
      style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
      hitSlop={4}
      onPress={() => router.push('/notifications')}
    >
      <CenteredActionIcon name="bell" frameSize={44} iconSize={22} color={colors.text.primary} />
      {hasUnreadNotifications ? (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 7,
            right: 7,
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: colors.tone.danger.text,
          }}
        />
      ) : null}
    </Pressable>
  );
}


function normalizeDigits(input: string): string {
  return input
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/\D/g, '');
}

const CODE_LENGTH = 6;

function formatTimer(seconds: number): string {
  return (
    String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0')
  );
}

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

type Stage = 'number' | 'otp' | null;

const KeyboardContainer =
  Platform.OS === 'android' ? ControllerKeyboardAvoidingView : NativeKeyboardAvoidingView;

function ProfilePhoneChangeDialogs({
  visible,
  onClose,
  initialPhone,
  onVerified,
}: {
  visible: boolean;
  onClose: () => void;
  /** When a new number was entered in account edit, open directly at OTP. */
  initialPhone?: string;
  onVerified?: () => void;
}) {
  const { colors } = useAppTheme();
  const { phone, setVerifiedPhone } = useAccountDetails();
  const scenario = useMockScenario((state) => state.scenario);
  const [stage, setStage] = useState<Stage>(initialPhone ? 'otp' : 'number');
  const autoRequestStarted = useRef(false);
  const [country, setCountry] = useState<CountryOption>(defaultPhoneCountry);
  const [national, setNational] = useState('');
  const [pendingPhone, setPendingPhone] = useState(initialPhone ?? '');
  const [otp, setOtp] = useState('');
  const [remaining, setRemaining] = useState(0);
  const [expiry, setExpiry] = useState(0);
  const [busy, setBusy] = useState(Boolean(initialPhone));
  const [error, setError] = useState('');
  const nextPhone = toE164(country, national);
  const valid =
    /^\+[1-9]\d{7,14}$/.test(nextPhone) &&
    (country.iso !== 'SY' || /^9\d{8}$/.test(normalizeDigits(national))) &&
    nextPhone !== phone.replace(/\s/g, '');

  useEffect(() => {
    if (stage !== 'otp' || (remaining <= 0 && expiry <= 0)) return;
    const timer = setInterval(() => {
      setRemaining((n) => Math.max(0, n - 1));
      setExpiry((n) => Math.max(0, n - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [stage, remaining, expiry]);

  const close = () => {
    if (busy) return;
    setStage(null);
    onClose();
  };
  const send = async (number: string) => {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const result = await requestMockVerification(number, scenario);
      setPendingPhone(number);
      setOtp('');
      setRemaining(result.resendAfterSeconds);
      setExpiry(result.expiresInSeconds);
      setStage('otp');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'تعذّر بدء التحقق، حاول مجدداً.');
    } finally {
      setBusy(false);
    }
  };
  useEffect(() => {
    if (!visible || !initialPhone || autoRequestStarted.current) return;
    autoRequestStarted.current = true;
    let active = true;
    void (async () => {
      setBusy(true);
      setError('');
      try {
        const result = await requestMockVerification(initialPhone, scenario);
        if (!active) return;
        setPendingPhone(initialPhone);
        setOtp('');
        setRemaining(result.resendAfterSeconds);
        setExpiry(result.expiresInSeconds);
        setStage('otp');
      } catch (cause) {
        if (!active) return;
        setError(cause instanceof Error ? cause.message : 'تعذّر طلب رمز التحقق.');
        setStage('number');
      } finally {
        if (active) setBusy(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [visible, initialPhone, scenario]);

  const verify = async () => {
    if (busy || otp.length !== CODE_LENGTH || expiry <= 0) return;
    setBusy(true);
    setError('');
    try {
      // Demo does not send SMS. Never accept arbitrary six digits for an account change.
      await verifyMockCode(otp, scenario);
      if (otp !== MOCK_VERIFICATION_CODE) throw new Error('رمز التحقق غير صحيح.');
      setVerifiedPhone(pendingPhone);
      onVerified?.();
      onClose();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'تعذّر التحقق من الرمز.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      visible={visible && stage !== null}
      animationType="fade"
      transparent
      statusBarTranslucent
      onRequestClose={close}
    >
      <KeyboardContainer className="flex-1 items-center justify-center px-5" behavior="padding">
        <Pressable
          accessibilityLabel="إغلاق النافذة"
          className="absolute inset-0"
          onPress={close}
          style={{ backgroundColor: colors.surface.scrim, opacity: 0.54 }}
        />
        <View className="w-full max-w-[390px] gap-4 rounded-[20px] border border-border-subtle bg-surface-default p-4">
          <View className="flex-row-reverse items-center justify-between">
            <View className="flex-1 items-end gap-1">
              <AppText align="right" variant="heading-4" className="font-ui-bold">
                {stage === 'number' ? 'تغيير رقم الهاتف' : 'التحقق من الرقم الجديد'}
              </AppText>
              {stage === 'otp' ? (
                <AppText
                  direction="ltr"
                  align="right"
                  variant="caption"
                  className="text-content-secondary"
                >
                  {pendingPhone}
                </AppText>
              ) : null}
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="إغلاق"
              disabled={busy}
              className="h-10 w-10 items-center justify-center rounded-full bg-surface-subtle"
              onPress={close}
            >
              <AppIcon
                name={{ ios: 'xmark', android: 'close', web: 'close' }}
                size={17}
                tone="secondary"
              />
            </Pressable>
          </View>

          {stage === 'number' ? (
            <>
              <PhoneNumberField
                country={country}
                number={national}
                onCountryChange={setCountry}
                onNumberChange={(value) => setNational(normalizeDigits(value))}
                disabled={busy}
                helperText="أدخل رقم الهاتف الجديد، ورح يطلب منك التطبيق رمز التحقق."
              />
              <Button
                label={busy ? 'جاري طلب الرمز...' : 'حفظ وإرسال رمز التحقق'}
                disabled={!valid || busy}
                loading={busy}
                onPress={() => void send(nextPhone)}
              />
            </>
          ) : (
            <>
              <AppText align="right" variant="caption" className="text-content-secondary">
                أدخل رمز التحقق المكوّن من 6 أرقام. رمز التحقق الحالي: {MOCK_VERIFICATION_CODE}.
              </AppText>
              <InputOTP
                maxLength={CODE_LENGTH}
                pattern={REGEXP_ONLY_DIGITS}
                inputMode="numeric"
                value={otp}
                onChange={(value) => {
                  setOtp(normalizeDigits(value).slice(0, CODE_LENGTH));
                  setError('');
                }}
                isDisabled={busy}
                className="w-full"
              >
                <InputOTP.Group
                  className="w-full flex-row items-center justify-between gap-1"
                  style={{ direction: 'ltr' }}
                >
                  {Array.from({ length: CODE_LENGTH }, (_, i) => (
                    <InputOTP.Slot
                      index={i}
                      key={i}
                      variant="secondary"
                      className="h-12 w-[43px] rounded-[11px] border border-border-default bg-surface-default"
                    />
                  ))}
                </InputOTP.Group>
              </InputOTP>
              <AppText align="right" variant="caption" className="text-content-secondary">
                {expiry > 0 ? 'صلاحية الرمز: ' + formatTimer(expiry) : 'انتهت صلاحية الرمز.'}
              </AppText>
              {remaining > 0 ? (
                <AppText align="right" variant="caption" className="text-content-secondary">
                  إعادة الإرسال بعد {formatTimer(remaining)}
                </AppText>
              ) : (
                <Button
                  variant="outline"
                  label="إعادة إرسال الرمز"
                  disabled={busy}
                  onPress={() => void send(pendingPhone)}
                />
              )}
              <Button
                label={busy ? 'جاري التحقق...' : 'تأكيد الرقم الجديد'}
                loading={busy}
                disabled={busy || otp.length !== CODE_LENGTH || expiry <= 0}
                onPress={() => void verify()}
              />
            </>
          )}
          {error ? (
            <AppText align="right" variant="caption" className="text-tone-danger-text">
              {error}
            </AppText>
          ) : null}
          <Button variant="outline" label="إلغاء" disabled={busy} onPress={close} />
        </View>
      </KeyboardContainer>
    </Modal>
  );
}

interface ProfileScreenShellProps extends PropsWithChildren {
  eyebrow: string;
  title: string;
  description?: string;
  showBack?: boolean;
  layout?: 'default' | 'reference';
}

function ProfileScreenShell({ title, showBack = true, children }: ProfileScreenShellProps) {
  return (
    <Screen
      contentClassName="px-0 py-0"
      header={<AppHeader title={title} showBack={showBack} variant="detail" />}
    >
      <KeyboardResponsiveScrollView
        className="flex-1 bg-surface-canvas"
        contentContainerClassName="mx-auto w-full max-w-[430px] px-4 pb-12 pt-4"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {children}
      </KeyboardResponsiveScrollView>
    </Screen>
  );
}


export default function AccountSecurityScreen() {
  const router = useRouter();
  const getSurfaceState = useMockScenario((state) => state.getSurfaceState);
  useMockScenario((state) => state.scenarioId);
  const { phone } = useAccountDetails();
  const { securityMethod, sessions, endSession, endOtherSessions } = useProfilePrivacy();
  const [phoneDialogOpen, setPhoneDialogOpen] = useState(false);
  const [pending, setPending] = useState<{ type: 'session'; id: string } | { type: 'all' } | null>(
    null,
  );

  return (
    <ProfileScreenShell
      eyebrow="الحساب والأمان"
      title="الحساب والأمان"
      description="معلومات الحماية والتحكم بالجلسات على أجهزتك."
    >
      <ReadStateBoundary
        state={getSurfaceState('profile')}
        emptyTitle="معلومات الأمان غير متاحة"
        permissionTitle="ما عندك صلاحية لعرض معلومات الأمان"
      >
        <View className="gap-2">
          <AppText variant="heading-4" align="right">
            معلومات الأمان
          </AppText>
          <View className="overflow-hidden rounded-[15px] border border-border-subtle bg-surface-default">
            <View className="min-h-[62px] flex-row-reverse items-center gap-3 px-3 py-3">
              <AppIcon
                name={{ ios: 'phone', android: 'phone', web: 'phone' }}
                size={21}
                tone="action"
              />
              <View className="min-w-0 flex-1 items-end gap-0.5">
                <AppText align="right" variant="label" className="font-ui-semibold">
                  رقم الهاتف الموثّق
                </AppText>
                <AppText
                  align="right"
                  direction="ltr"
                  variant="caption"
                  className="text-content-secondary"
                >
                  {phone}
                </AppText>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="تغيير رقم الهاتف"
                className="min-h-[42px] justify-center rounded-[10px] bg-action-subtle px-3"
                onPress={() => setPhoneDialogOpen(true)}
              >
                <AppText variant="label" className="font-ui-semibold text-content-link">
                  تغيير
                </AppText>
              </Pressable>
            </View>
            <View className="h-px bg-border-subtle" />
            <View className="min-h-[62px] flex-row-reverse items-center gap-3 px-3 py-3">
              <AppIcon
                name={{ ios: 'lock.shield', android: 'verified_user', web: 'verified_user' }}
                size={21}
                tone="action"
              />
              <View className="min-w-0 flex-1 items-end gap-0.5">
                <AppText align="right" variant="label" className="font-ui-semibold">
                  طريقة حماية الحساب
                </AppText>
                <AppText align="right" variant="caption" className="text-content-secondary">
                  {securityMethod}
                </AppText>
              </View>
            </View>
          </View>
        </View>

        <View className="mt-5 gap-2">
          <AppText align="right" variant="heading-4">
            الجلسات والأجهزة
          </AppText>
          <View className="overflow-hidden rounded-[15px] border border-border-subtle bg-surface-default">
            {sessions.map((session, index) => (
              <View
                key={session.id}
                className={
                  'min-h-[64px] flex-row-reverse items-center gap-3 px-3 py-3 ' +
                  (index ? 'border-t border-border-subtle' : '')
                }
              >
                <AppIcon
                  name={{ ios: 'iphone', android: 'smartphone', web: 'smartphone' }}
                  size={22}
                  tone="secondary"
                />
                <View className="min-w-0 flex-1 items-end gap-1">
                  <AppText align="right" variant="label" className="font-ui-semibold">
                    {session.label}
                  </AppText>
                  <AppText
                    align="right"
                    variant="caption"
                    className="text-content-secondary"
                    numberOfLines={2}
                  >
                    {session.activityLabel}
                  </AppText>
                </View>
                {session.current ? (
                  <AppText variant="caption" className="text-content-link">
                    هذا الجهاز
                  </AppText>
                ) : (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={'إنهاء جلسة ' + session.label}
                    onPress={() => setPending({ type: 'session', id: session.id })}
                    className="min-h-[40px] justify-center rounded-[10px] bg-tone-danger-fill px-2"
                  >
                    <AppText variant="caption" className="font-ui-semibold text-tone-danger-text">
                      إنهاء
                    </AppText>
                  </Pressable>
                )}
              </View>
            ))}
          </View>
          {sessions.some((session) => !session.current) ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => setPending({ type: 'all' })}
              className="min-h-[44px] self-end justify-center px-2"
            >
              <AppText variant="label" className="text-tone-danger-text">
                إنهاء الجلسات الأخرى
              </AppText>
            </Pressable>
          ) : null}
          <AppText variant="caption" align="right" className="text-content-secondary">
            إجراءات إدارة الأجهزة تحتاج مزامنة مع حسابك حتى تُطبّق على الأجهزة الأخرى.
          </AppText>
        </View>

        <View className="mt-5 gap-2">
          <AppText variant="heading-4" align="right">
            إجراءات الحساب
          </AppText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="إغلاق الحساب أو طلب الحذف"
            onPress={() => router.push('/profile/account-closure')}
            className="min-h-[58px] flex-row-reverse items-center gap-3 rounded-[14px] border border-border-subtle bg-surface-default px-3"
          >
            <AppIcon
              name={{
                ios: 'person.crop.circle.badge.xmark',
                android: 'person_off',
                web: 'person_off',
              }}
              size={20}
              tone="danger"
            />
            <View className="min-w-0 flex-1 items-end">
              <AppText variant="label" className="font-ui-semibold text-tone-danger-text">
                إغلاق الحساب / طلب الحذف
              </AppText>
            </View>
            <AppIcon
              name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }}
              size={17}
              tone="secondary"
            />
          </Pressable>
        </View>
      </ReadStateBoundary>
      {phoneDialogOpen ? (
        <ProfilePhoneChangeDialogs visible onClose={() => setPhoneDialogOpen(false)} />
      ) : null}
      <ConfirmationDialog
        visible={pending !== null}
        title="إنهاء الجلسة؟"
        description="سيُحدّث سجل الجلسات في التطبيق. إنهاء الجلسات على الأجهزة الأخرى يتطلب تأكيد الحساب."
        confirmLabel="إنهاء"
        cancelLabel="إلغاء"
        destructive
        onCancel={() => setPending(null)}
        onConfirm={() => {
          if (pending?.type === 'session') endSession(pending.id);
          if (pending?.type === 'all') endOtherSessions();
          setPending(null);
        }}
      />
    </ProfileScreenShell>
  );
}
