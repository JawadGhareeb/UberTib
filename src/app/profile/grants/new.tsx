import { useRouter, type Href } from 'expo-router';
import { useState, type PropsWithChildren, type ReactNode } from 'react';
import { View, Pressable, Image } from 'react-native';
import { Checkbox, Radio, Button as NavigationHeroButton } from 'heroui-native';




import { AppIcon, AppText, Button, ConfirmationDialog, ReadStateBoundary, TextField, Screen, ThemeToggle } from '@/shared/components/ui';
import { useMockScenario, type MockScenarioDefinition } from '@/shared/state/scenario-store';

import { KeyboardResponsiveScrollView } from '@/shared/components/ui/keyboard-responsive-scroll-view';
import { useAppTheme } from '@/shared/theme/use-app-theme';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { CenteredActionIcon } from '@/shared/components/ui/centered-action-icon';

interface BrandLogoProps {
  size?: number;
  layout?: 'horizontal' | 'stacked';
  appearance?: 'auto' | 'light' | 'dark';
}

const lightLogo = require('../../../shared/assets/black-logo-header.png');

const darkLogo = require('../../../shared/assets/white-logo-header.png');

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


// Local styling and direction utilities.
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

function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}



// Local representation training fixtures and helpers.
const mockDependents = [
  {
    id: 'patient-001',
    name: 'أحمد خالد',
    relation: 'حسابي',
    initials: 'أخ',
    statusLabel: 'المريض النشط',
    active: true,
  },
  {
    id: 'patient-002',
    name: 'سارة خالد',
    relation: 'ابنتي',
    initials: 'سخ',
    statusLabel: 'تم التحقق من العلاقة',
    active: false,
  },
  {
    id: 'patient-003',
    name: 'ليلى خالد',
    relation: 'زوجتي',
    initials: 'لخ',
    statusLabel: 'تم التحقق من العلاقة',
    active: false,
  },
  {
    id: 'patient-004',
    name: 'خالد خالد',
    relation: 'والدي',
    initials: 'خخ',
    statusLabel: 'تم التحقق من العلاقة',
    active: false,
  },
  // ريم ما زالت بطلب إضافة قيد التحقق، فلا تدخل قائمة المرضى القابلين للتفويض.
] as const;


const grantActions = ['عرض المواعيد', 'إدارة الحجوزات', 'عرض ملخص الرعاية'] as const;
const dataScopes = ['المواعيد فقط', 'المواعيد وملخص الرعاية'] as const;
const periods = ['شهر واحد', '3 أشهر', '6 أشهر'] as const;

function Choice({
  label,
  selected,
  onPress,
  disabled = false,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Radio
      isSelected={selected}
      isDisabled={disabled}
      onSelectedChange={onPress}
      className={cn(
        'min-h-target-comfortable flex-row-reverse items-center gap-2 rounded-control border px-3 py-2.5',
        selected
          ? 'border-state-selected-border bg-state-selected'
          : 'border-action-primary bg-surface-default active:bg-action-subtle',
        disabled && 'opacity-50',
      )}
    >
      <Radio.Indicator />
      <AppText variant="label">{label}</AppText>
    </Radio>
  );
}

export default function CreateGrantScreen() {
  const router = useRouter();
  const { rowClassName } = useAppDirection();
  const getSurfaceState = useMockScenario((state) => state.getSurfaceState);
  const submitGrantRequest = useMockScenario((state) => state.submitGrantRequest);
  useMockScenario((state) => state.scenarioId);
  const readState = getSurfaceState('representation');
  const [subjectId, setSubjectId] = useState('patient-001');
  const [granteeName, setGranteeName] = useState('');
  const [selectedActions, setSelectedActions] = useState<string[]>(['عرض المواعيد']);
  const [dataScope, setDataScope] = useState<(typeof dataScopes)[number]>('المواعيد فقط');
  const [period, setPeriod] = useState<(typeof periods)[number]>('3 أشهر');
  const [purpose, setPurpose] = useState('');
  const legalBasis = 'تفويض مباشر من صاحب الحساب';
  const [submitted, setSubmitted] = useState(false);
  const [confirmingGrant, setConfirmingGrant] = useState(false);

  const toggleAction = (action: string) => {
    setSelectedActions((current) =>
      current.includes(action) ? current.filter((item) => item !== action) : [...current, action],
    );
  };

  const subject = mockDependents.find((person) => person.id === subjectId);
  const canSubmit =
    readState === 'success' &&
    Boolean(
      subjectId &&
      subject?.active === true &&
      granteeName.trim() &&
      selectedActions.length > 0 &&
      dataScope &&
      period &&
      purpose.trim(),
    );

  return (
    <ProfileScreenShell
      description={
        submitted
          ? 'استلمنا الطلب، لكنه لا يمنح أي صلاحية قبل اكتمال التحقق.'
          : 'حدد الشخص، الصلاحيات، نطاق البيانات، الغرض والمدة بشكل واضح قبل إرسال الطلب.'
      }
      eyebrow="إنشاء تفويض"
      title={submitted ? 'طلب التفويض قيد التحقق' : 'تفويض محدد وواضح'}
    >
      <ReadStateBoundary
        emptyTitle="إنشاء التفويض غير متاح"
        permissionDescription="صلاحيتك الحالية ما عاد تسمح بإنشاء تفويض جديد."
        permissionTitle="ما عاد في صلاحية لإنشاء التفويض"
        state={readState}
        staleAtLabel="آخر تحديث محفوظ"
      >
        {submitted ? (
          <View className="mt-0">
            <View className="rounded-surface border border-tone-warning-border bg-tone-warning-fill p-4">
              <View className={cn('items-start gap-3', rowClassName)}>
                <AppIcon
                  name={{ ios: 'clock.fill', android: 'schedule', web: 'schedule' }}
                  size={20}
                  tone="warning"
                />
                <View className="min-w-0 flex-1">
                  <AppText className="text-tone-warning-text" variant="body-strong">
                    ما صار التفويض فعال بعد
                  </AppText>
                  <AppText className="mt-1 text-tone-warning-text" variant="caption">
                    الطلب محفوظ للمراجعة. النطاق الذي اخترته لا يعمل قبل اعتماد التفويض.
                  </AppText>
                </View>
              </View>
            </View>

            <Button
              className="mt-6"
              label="العودة للعائلة والتفويضات"
              onPress={() => router.replace('/profile/family')}
            />
          </View>
        ) : (
          <>
            <View>
              <AppText variant="heading-4">1. صاحب البيانات</AppText>
              <AppText className="mt-1 text-content-secondary" variant="caption">
                اختر الحساب الذي سيكون التفويض عليه.
              </AppText>
              <View accessibilityRole="radiogroup" className="mt-3 gap-2">
                {mockDependents.map((person) => (
                  <Choice
                    disabled={!person.active}
                    key={person.id}
                    label={
                      person.active
                        ? `${person.name} · ${person.relation}`
                        : `${person.name} · يتطلب مسار تحقق قانوني`
                    }
                    onPress={() => setSubjectId(person.id)}
                    selected={subjectId === person.id}
                  />
                ))}
              </View>
              <View className="mt-3 rounded-control border border-tone-info-border bg-tone-info-fill p-3">
                <AppText className="text-tone-info-text" variant="caption">
                  التفويض المباشر من هذه الشاشة يكون على حسابك أنت فقط. التفويض على تابع لا يمكن
                  للولي منحه لنفسه؛ يبدأ من طلب التمثيل ويحتاج تحققاً مستقلاً.
                </AppText>
              </View>
            </View>

            <View className="mt-6">
              <AppText variant="heading-4">2. الشخص المفوّض</AppText>
              <View className="mt-3">
                <TextField
                  label="اسم الشخص"
                  onChangeText={setGranteeName}
                  placeholder="الاسم الكامل"
                  value={granteeName}
                />
              </View>
            </View>

            <View className="mt-6">
              <AppText variant="heading-4">3. ماذا يستطيع أن يفعل؟</AppText>
              <AppText className="mt-1 text-content-secondary" variant="caption">
                اختر الصلاحيات المطلوبة فقط.
              </AppText>
              <View className="mt-3 gap-2">
                {grantActions.map((action) => {
                  const selected = selectedActions.includes(action);

                  return (
                    <Checkbox
                      key={action}
                      isSelected={selected}
                      onSelectedChange={() => toggleAction(action)}
                      className={cn(
                        rowClassName,
                        'min-h-target-comfortable items-center gap-3 rounded-control border px-3 py-2.5',
                        selected
                          ? 'border-state-selected-border bg-state-selected'
                          : 'border-action-primary bg-surface-default active:bg-action-subtle',
                      )}
                    >
                      <Checkbox.Indicator />
                      <AppText className="min-w-0 flex-1" variant="label">
                        {action}
                      </AppText>
                    </Checkbox>
                  );
                })}
              </View>
            </View>

            <View className="mt-6">
              <AppText variant="heading-4">4. نطاق البيانات</AppText>
              <View accessibilityRole="radiogroup" className="mt-3 gap-2">
                {dataScopes.map((scope) => (
                  <Choice
                    key={scope}
                    label={scope}
                    onPress={() => setDataScope(scope)}
                    selected={dataScope === scope}
                  />
                ))}
              </View>
            </View>

            <View className="mt-6">
              <AppText variant="heading-4">5. المدة والغرض</AppText>
              <View accessibilityRole="radiogroup" className="mt-3 gap-2">
                {periods.map((item) => (
                  <Choice
                    key={item}
                    label={item}
                    onPress={() => setPeriod(item)}
                    selected={period === item}
                  />
                ))}
              </View>
              <View className="mt-3">
                <TextField
                  label="الغرض من التفويض"
                  onChangeText={setPurpose}
                  placeholder="مثال: متابعة المواعيد خلال فترة العلاج"
                  value={purpose}
                />
              </View>
            </View>

            <View className="mt-5 rounded-surface border border-tone-info-border bg-tone-info-fill p-4">
              <View className={cn('items-start gap-3', rowClassName)}>
                <AppIcon
                  name={{ ios: 'lock.shield.fill', android: 'verified_user', web: 'verified_user' }}
                  size={20}
                  tone="info"
                />
                <View className="min-w-0 flex-1">
                  <AppText className="text-tone-info-text" variant="body-strong">
                    أساس الطلب: {legalBasis}
                  </AppText>
                  <AppText className="mt-1 text-tone-info-text" variant="caption">
                    المسار القانوني أو تمثيل التابع لا يمكن اعتماده ذاتياً من هذه الشاشة.
                  </AppText>
                </View>
              </View>
            </View>

            <Button
              className="mt-6"
              disabled={!canSubmit}
              label="إرسال طلب التفويض"
              onPress={() => setConfirmingGrant(true)}
            />
            <Button
              className="mt-2"
              label="إلغاء"
              onPress={() => router.back()}
              variant="secondary"
            />
          </>
        )}
        <ConfirmationDialog
          visible={confirmingGrant && !submitted}
          title="إرسال طلب التفويض؟"
          description="راجع الشخص والصلاحيات والنطاق والمدة. لن يصبح التفويض فعالاً قبل التحقق واعتماد الطلب من الجهة المخوّلة."
          confirmLabel="إرسال طلب التفويض"
          onCancel={() => setConfirmingGrant(false)}
          onConfirm={() => {
            if (!subject || !canSubmit) return;
            submitGrantRequest({
              subjectId: subject.id,
              subjectName: subject.name,
              granteeName: granteeName.trim(),
              actions: selectedActions,
              dataScope,
              period,
              purpose: purpose.trim(),
              legalBasis,
            });
            setSubmitted(true);
            setConfirmingGrant(false);
          }}
        />
      </ReadStateBoundary>
    </ProfileScreenShell>
  );
}
