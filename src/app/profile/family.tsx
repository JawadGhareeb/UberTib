import type { MockScenarioDefinition } from '@/shared/state/scenario-store';
import { useRouter, type Href } from 'expo-router';
import { Pressable, View, Image } from 'react-native';


import { useFamilyMembers } from '@/shared/state/family-members-store';

import { AppIcon, AppText, Button, ReadStateBoundary, Screen, ThemeToggle } from '@/shared/components/ui';
import { useMockScenario } from '@/shared/state/scenario-store';
import type { PropsWithChildren, ReactNode } from 'react';

import { KeyboardResponsiveScrollView } from '@/shared/components/ui/keyboard-responsive-scroll-view';
import { useAppTheme } from '@/shared/theme/use-app-theme';
import { Button as NavigationHeroButton } from 'heroui-native';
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


// Local representation training fixtures and helpers.
const mockGrants = [
  {
    id: 'grant-001',
    subjectPatientId: 'patient-002',
    subjectName: 'سارة خالد',
    granteeName: 'أحمد خالد',
    statusLabel: 'فعال',
    purpose: 'إدارة المواعيد ومتابعة الرعاية',
    actions: ['عرض المواعيد', 'إدارة الحجوزات', 'عرض ملخص الرعاية'],
    dataScope: 'بيانات المواعيد وملخص الرعاية',
    effectiveLabel: 'من 1 سبتمبر 2026 حتى 1 مارس 2027',
    basisLabel: 'تفويض موثّق بعد التحقق',
    directionLabel: 'أدير نيابة عنها',
  },
  {
    id: 'grant-002',
    subjectPatientId: 'patient-001',
    subjectName: 'أحمد خالد',
    granteeName: 'ليلى خالد',
    statusLabel: 'منتهي',
    purpose: 'متابعة موعد سابق',
    actions: ['عرض الموعد'],
    dataScope: 'الموعد المحدد فقط',
    effectiveLabel: 'من 1 أغسطس حتى 31 أغسطس 2026',
    basisLabel: 'تفويض مؤقت',
    directionLabel: 'منحتها تفويضاً',
  },
  {
    id: 'grant-003',
    subjectPatientId: 'patient-001',
    subjectName: 'أحمد خالد',
    granteeName: 'مها خالد',
    statusLabel: 'فعال',
    purpose: 'إدارة الحجوزات خلال فترة العلاج',
    actions: ['عرض المواعيد', 'إدارة الحجوزات'],
    dataScope: 'المواعيد والحجوزات فقط',
    effectiveLabel: 'من 20 سبتمبر 2026 حتى 20 ديسمبر 2026',
    basisLabel: 'تفويض مباشر من صاحب الحساب',
    directionLabel: 'منحتها تفويضاً',
  },
  {
    id: 'grant-004',
    subjectPatientId: 'patient-004',
    subjectName: 'خالد خالد',
    granteeName: 'أحمد خالد',
    statusLabel: 'فعال',
    purpose: 'تنسيق زيارات متابعة والدي',
    actions: ['عرض المواعيد', 'إدارة الحجوزات'],
    dataScope: 'المواعيد فقط',
    effectiveLabel: 'من 10 أكتوبر 2026 حتى 10 أبريل 2027',
    basisLabel: 'تفويض بعد التحقق من العلاقة',
    directionLabel: 'أدير نيابة عنه',
  },
  {
    id: 'grant-005',
    subjectPatientId: 'patient-003',
    subjectName: 'ليلى خالد',
    granteeName: 'أحمد خالد',
    statusLabel: 'قيد التحقق',
    purpose: 'متابعة حجوزات الأسرة',
    actions: ['عرض المواعيد', 'إدارة الحجوزات'],
    dataScope: 'تفاصيل المواعيد دون الملف الصحي',
    effectiveLabel: 'يبدأ بعد اكتمال التحقق',
    basisLabel: 'طلب تفويض غير معتمد',
    directionLabel: 'أدير نيابة عنها',
  },
] as const;

function getMockGrantsForScenario(scenario: MockScenarioDefinition) {
  if (!scenario.flags?.representationPending) {
    return mockGrants;
  }

  return mockGrants.map((grant, index) =>
    index === 0
      ? {
          ...grant,
          statusLabel: 'قيد التحقق',
          effectiveLabel: 'يبدأ بعد اكتمال التحقق',
          basisLabel: 'طلب تفويض قيد المراجعة',
        }
      : grant,
  );
}


export default function FamilyRepresentationScreen() {
  const router = useRouter();
  const { members } = useFamilyMembers();
  const getSurfaceState = useMockScenario((state) => state.getSurfaceState);
  const scenario = useMockScenario((state) => state.scenario);
  const readState = getSurfaceState('representation');
  const grants = getMockGrantsForScenario(scenario);
  const family = members.filter((person) => !person.active);
  return (
    <ProfileScreenShell
      eyebrow="أفراد الأسرة"
      title="أفراد أسرتي"
      description="أضف فرد من الأسرة، ووقت الحجز اختار لمين الموعد."
    >
      <ReadStateBoundary
        state={readState}
        emptyTitle="بيانات أفراد الأسرة غير متاحة"
        permissionTitle="ما في صلاحية لعرض أفراد الأسرة"
      >
        <View className="gap-3">
          <View className="flex-row-reverse items-center justify-between gap-3">
            <AppText variant="heading-4">أفراد الأسرة</AppText>
            <AppText variant="caption" className="text-content-secondary">
              {family.length} أفراد
            </AppText>
          </View>
          {family.length ? (
            family.map((person) => {
              const allowed = grants.some(
                (grant) =>
                  grant.subjectPatientId === person.id &&
                  grant.statusLabel === 'فعال' &&
                  grant.directionLabel.startsWith('أدير نيابة') &&
                  grant.actions.some((action) => action === 'إدارة الحجوزات'),
              );
              return (
                <View
                  key={person.id}
                  className="min-h-[78px] flex-row-reverse items-center gap-3 rounded-[14px] border border-border-subtle bg-surface-default p-3"
                >
                  <View className="h-11 w-11 shrink-0 items-center justify-center rounded-full bg-action-subtle">
                    <AppText variant="label" className="font-ui-semibold text-content-link">
                      {person.initials}
                    </AppText>
                  </View>
                  <View className="min-w-0 flex-1 items-end gap-1">
                    <AppText variant="label" align="right" className="font-ui-semibold">
                      {person.name}
                    </AppText>
                    <AppText variant="caption" align="right" className="text-content-secondary">
                      {person.relation}
                      {person.age !== null ? ' · ' + person.age + ' سنة' : ''}
                    </AppText>
                    <AppText
                      variant="caption"
                      align="right"
                      className={allowed ? 'text-content-link' : 'text-content-secondary'}
                    >
                      {allowed ? 'يمكن الحجز نيابةً عنه' : 'الحجز نيابةً عنه يحتاج صلاحية'}
                    </AppText>
                  </View>
                </View>
              );
            })
          ) : (
            <View className="items-center gap-2 rounded-[15px] bg-surface-subtle px-4 py-8">
              <AppIcon
                name={{ ios: 'person.2', android: 'group', web: 'group' }}
                size={28}
                tone="secondary"
              />
              <AppText align="center" variant="label">
                ما أضفت أفراد من الأسرة بعد
              </AppText>
            </View>
          )}
          <Button
            label="إضافة فرد من الأسرة"
            onPress={() => router.push('/profile/dependents/new')}
            className="min-h-[48px] rounded-[12px]"
          />
          <AppText align="right" variant="caption" className="text-content-secondary">
            إضافة فرد ما بتمنح صلاحية تلقائية للوصول لسجلاته الصحية أو الحجز نيابةً عنه.
          </AppText>
        </View>
        <View className="mt-6 gap-3">
          <View className="flex-row-reverse items-center justify-between gap-2">
            <AppText variant="heading-4">التفويضات</AppText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="إنشاء تفويض"
              className="min-h-[40px] justify-center px-2"
              onPress={() => router.push('/profile/grants/new')}
            >
              <AppText variant="label" className="font-ui-semibold text-content-link">
                إنشاء تفويض
              </AppText>
            </Pressable>
          </View>
          <View className="overflow-hidden rounded-[14px] border border-border-subtle bg-surface-default">
            {grants.map((grant, i) => (
              <Pressable
                key={grant.id}
                accessibilityRole="button"
                accessibilityLabel={'تفاصيل تفويض ' + grant.subjectName}
                onPress={() =>
                  router.push({
                    pathname: '/profile/grants/[grantId]',
                    params: { grantId: grant.id },
                  })
                }
                className={
                  'min-h-[69px] flex-row-reverse items-center gap-3 px-3 py-2.5 ' +
                  (i ? 'border-t border-border-subtle' : '')
                }
              >
                <View className="h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-action-subtle">
                  <AppIcon
                    name={{ ios: 'shield.lefthalf.filled', android: 'security', web: 'security' }}
                    size={18}
                    tone="action"
                  />
                </View>
                <View className="min-w-0 flex-1 items-end gap-1">
                  <AppText
                    align="right"
                    variant="label"
                    className="font-ui-semibold"
                    numberOfLines={1}
                  >
                    {grant.subjectName} · {grant.statusLabel}
                  </AppText>
                  <AppText
                    align="right"
                    variant="caption"
                    className="text-content-secondary"
                    numberOfLines={1}
                  >
                    {grant.directionLabel} · {grant.purpose}
                  </AppText>
                </View>
                <AppIcon
                  name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }}
                  size={16}
                  tone="secondary"
                />
              </Pressable>
            ))}
          </View>
        </View>
      </ReadStateBoundary>
    </ProfileScreenShell>
  );
}
