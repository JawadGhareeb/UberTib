import type { MockScenarioDefinition } from '@/shared/state/scenario-store';
import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { useState, type PropsWithChildren, type ReactNode } from 'react';
import { ScrollView, View, Pressable, Image } from 'react-native';





import { AppIcon, AppText, Button, ConfirmationDialog, ReadStateBoundary, Screen, StateView, ThemeToggle } from '@/shared/components/ui';
import { useMockScenario } from '@/shared/state/scenario-store';
import { CompactBadgeLabel } from '@/shared/components/ui/compact-badge-label';
import type { AppIconName } from '@/shared/components/ui/app-icon';
import { useAppTheme } from '@/shared/theme/use-app-theme';
import { Button as NavigationHeroButton } from 'heroui-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { CenteredActionIcon } from '@/shared/components/ui/centered-action-icon';

interface BrandLogoProps {
  size?: number;
  layout?: 'horizontal' | 'stacked';
  appearance?: 'auto' | 'light' | 'dark';
}

const lightLogo = require('../../../../../shared/assets/black-logo-header.png');

const darkLogo = require('../../../../../shared/assets/white-logo-header.png');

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



function CareDetailRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <View className="min-h-[27px] flex-row items-center justify-between gap-2">
      <AppText
        align="left"
        className="min-w-0 flex-1 font-ui-semibold text-content-primary"
        direction={/^[A-Z0-9-]+$/.test(value) ? 'ltr' : undefined}
        numberOfLines={3}
        style={{ fontSize: 10.5, lineHeight: 17 }}
        variant="caption"
      >
        {value}
      </AppText>
      <AppText
        align="right"
        className="min-w-0 flex-1 text-content-secondary"
        numberOfLines={2}
        style={{ fontSize: 10, lineHeight: 17 }}
        variant="caption"
      >
        {label}
      </AppText>
    </View>
  );
}

function CareActionFooter({ children }: PropsWithChildren) {
  return (
    <View className="absolute bottom-0 left-0 right-0 border-t border-border-subtle bg-surface-default px-4 pb-2 pt-2">
      <View className="mx-auto w-full max-w-[430px] gap-2">{children}</View>
    </View>
  );
}

function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}

type Tone = 'primary' | 'success' | 'warning' | 'info' | 'danger' | 'neutral';

const toneClasses: Record<Tone, string> = {
  primary: 'bg-action-subtle',
  success: 'bg-tone-success-fill',
  warning: 'bg-tone-warning-fill',
  info: 'bg-tone-info-fill',
  danger: 'bg-tone-danger-fill',
  neutral: 'bg-surface-subtle',
};

const textToneClasses: Record<Tone, string> = {
  primary: 'text-content-link',
  success: 'text-tone-success-text',
  warning: 'text-tone-warning-text',
  info: 'text-tone-info-text',
  danger: 'text-tone-danger-text',
  neutral: 'text-content-secondary',
};

function CareV5Header({
  title,
  leftIcon = 'more',
  leftTone = 'primary',
  right = 'back',
  onLeftPress,
}: {
  title: string;
  leftIcon?:
    | 'calendar'
    | 'more'
    | 'history'
    | 'file'
    | 'image'
    | 'star'
    | 'question'
    | 'shield'
    | 'verified';
  leftTone?: Tone;
  right?: 'back' | 'bell' | 'chevron';
  onLeftPress?: () => void;
}) {
  const router = useRouter();
  const actions: Record<string, AppIconName> = {
    calendar: { ios: 'calendar', android: 'calendar_month', web: 'calendar_month' },
    more: { ios: 'ellipsis', android: 'more_horiz', web: 'more_horiz' },
    history: { ios: 'clock.arrow.circlepath', android: 'history', web: 'history' },
    file: { ios: 'doc.text.fill', android: 'receipt_long', web: 'receipt_long' },
    image: { ios: 'photo.fill', android: 'image', web: 'image' },
    star: { ios: 'star', android: 'star_outline', web: 'star_outline' },
    question: { ios: 'questionmark.circle', android: 'help_outline', web: 'help_outline' },
    shield: { ios: 'exclamationmark.shield', android: 'gpp_maybe', web: 'gpp_maybe' },
    verified: { ios: 'checkmark.seal.fill', android: 'verified', web: 'verified' },
  };
  const action = onLeftPress ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="خيارات الصفحة"
      className="h-11 w-11 items-center justify-center rounded-full bg-action-subtle"
      onPress={onLeftPress}
    >
      <AppIcon
        name={actions[leftIcon]!}
        size={20}
        tone={leftTone === 'primary' ? 'action' : leftTone}
      />
    </Pressable>
  ) : undefined;
  return (
    <AppHeader
      title={title}
      showBack={right !== 'bell'}
      showNotifications={right === 'bell'}
      endContent={action}
      onBackPress={() => {
        if (router.canGoBack()) router.back();
        else router.replace('/(tabs)/care');
      }}
    />
  );
}

function CareV5Card({ children, className }: PropsWithChildren<{ className?: string }>) {
  return (
    <View
      className={cn('rounded-[14px] border border-border-subtle bg-surface-default', className)}
    >
      {children}
    </View>
  );
}

function CareV5Badge({ label, tone = 'primary' }: { label: string; tone?: Tone }) {
  return (
    <View className={cn('max-w-full shrink rounded-[7px] px-1.5 py-0.5', toneClasses[tone])}>
      <CompactBadgeLabel label={label} className={textToneClasses[tone]} />
    </View>
  );
}


// Local care and record training fixtures.
type CareStageStatus = 'completed' | 'current' | 'upcoming';

interface MockCareStage {
  id: string;
  title: string;
  status: CareStageStatus;
  statusLabel: string;
  dateLabel: string;
  note: string;
  correction?: {
    previousStatusLabel: string;
    reason: string;
    correctedAtLabel: string;
  };
}

interface MockTreatmentPlanItem {
  id: string;
  title: string;
  quantityLabel: string;
  priceLabel: string;
  statusLabel: string;
}

interface MockPlanAmendment {
  caseId: string;
  proposedVersionLabel: string;
  supersedesVersionLabel: string;
  previousAcceptedTotalLabel: string;
  proposedTotalLabel: string;
  priceDifferenceLabel: string;
  reason: string;
  changedItems: {
    id: string;
    title: string;
    change: string;
  }[];
}

const mockPlanAmendment: MockPlanAmendment = {
  caseId: 'case-001',
  proposedVersionLabel: 'الخطة 3',
  supersedesVersionLabel: 'الخطة 2',
  previousAcceptedTotalLabel: '2,250 ل.س',
  proposedTotalLabel: '2,875 ل.س',
  priceDifferenceLabel: '+625 ل.س',
  reason: 'تم اقتراح تعديل على النسخة المقبولة بعد تقييم بنية السن وشرح خيارات الترميم للمريض.',
  changedItems: [
    {
      id: 'amendment-line-001',
      title: 'بناء قلب للضرس 46',
      change: 'إضافة بند جديد بقيمة 375 ل.س لدعم الترميم بعد تقييم بنية السن.',
    },
    {
      id: 'amendment-line-002',
      title: 'الترميم النهائي',
      change: 'تغيير المادة من كومبوزيت قياسي إلى ترميم خزفي مختبري بفرق 250 ل.س.',
    },
  ],
};

interface MockFollowUp {
  id: string;
  bookingId?: string;
  title: string;
  dateLabel: string;
  statusLabel: string;
  actionLabel: string;
  note: string;
  state?: 'scheduled' | 'due' | 'overdue' | 'completed' | 'later';
}

interface MockCareTimelineEvent {
  id: string;
  title: string;
  dateLabel: string;
  detail: string;
}

interface MockCareCase {
  id: string;
  title: string;
  service: string;
  provider: string;
  branch: string;
  statusLabel: string;
  progress: number;
  startedAtLabel: string;
  nextAction: string;
  nextDateLabel: string;
  acceptedTotalLabel: string;
  planVersionLabel: string;
  planAcceptedAtLabel: string;
  stages: MockCareStage[];
  treatmentPlan: MockTreatmentPlanItem[];
  followUps: MockFollowUp[];
  timeline: MockCareTimelineEvent[];
}

const mockCareCases: MockCareCase[] = [
  {
    id: 'case-001',
    title: '46 علاج جذور الضرس',
    service: 'علاج العصب',
    provider: 'د. ليان يوسف',
    branch: 'مركز نور الأسنان · الجميلية',
    statusLabel: 'قيد العلاج',
    progress: 66,
    startedAtLabel: 'بدأت في 7 سبتمبر 2026',
    nextAction: 'دليل مالي مطلوب قبل الإكمال',
    nextDateLabel: 'الأربعاء، 28 تشرين الأول · 4:00 م',
    acceptedTotalLabel: '2,250 ل.س',
    planVersionLabel: 'الخطة 2',
    planAcceptedAtLabel: 'تمت الموافقة في 8 سبتمبر 2026',
    stages: [
      {
        id: 'stage-assessment',
        title: 'الفحص والتشخيص',
        status: 'completed',
        statusLabel: 'مكتملة',
        dateLabel: '7 سبتمبر',
        note: 'تم تقييم السن وتأكيد الحاجة لعلاج العصب.',
      },
      {
        id: 'stage-root-canal',
        title: 'تنظيف وعلاج القنوات',
        status: 'current',
        statusLabel: 'الحالية',
        dateLabel: 'من 14 أيلول حتى 28 تشرين الأول',
        note: 'تمت الجلسة الأولى، والجلسة التالية لاستكمال تنظيف القنوات وإغلاقها.',
      },
      {
        id: 'stage-restoration',
        title: 'الترميم النهائي',
        status: 'upcoming',
        statusLabel: 'قادمة',
        dateLabel: 'بعد إكمال العلاج',
        note: 'تبدأ بعد إكمال مرحلة علاج القنوات وتقييم السن.',
      },
      {
        id: 'stage-followup-close',
        title: 'المتابعة وإغلاق الحالة',
        status: 'upcoming',
        statusLabel: 'قادمة',
        dateLabel: 'بعد الترميم النهائي',
        note: 'تُراجع الأدلة النهائية واستجابة السن بعد العلاج قبل إغلاق الحالة.',
      },
    ],
    treatmentPlan: [
      {
        id: 'plan-line-001',
        title: 'علاج عصب للضرس',
        quantityLabel: '1 سن',
        priceLabel: '1,750 ل.س',
        statusLabel: 'ضمن الخطة',
      },
      {
        id: 'plan-line-002',
        title: 'ترميم نهائي',
        quantityLabel: '1 سن',
        priceLabel: '500 ل.س',
        statusLabel: 'ضمن الخطة',
      },
    ],
    followUps: [
      {
        id: 'follow-up-001',
        bookingId: 'booking-016',
        title: 'جلسة استكمال علاج العصب',
        dateLabel: 'الأربعاء، 28 تشرين الأول · 4:00 م',
        statusLabel: 'محجوزة',
        state: 'scheduled',
        actionLabel: 'عرض الموعد',
        note: 'تجنب المضغ القاسي على الجهة المعالجة حتى موعد الجلسة.',
      },
      {
        id: 'follow-up-002',
        title: 'متابعة بعد إكمال العلاج',
        dateLabel: 'بعد 14 يوماً من الإكمال',
        statusLabel: 'لاحقاً',
        state: 'later',
        actionLabel: 'لا إجراء الآن',
        note: 'تظهر للتأكد من استقرار الحالة بعد إكمال الخطة.',
      },
    ],
    timeline: [
      {
        id: 'event-001',
        title: 'تقييم أولي مساعد',
        dateLabel: '7 سبتمبر',
        detail: 'الملخص الأولي لا يُعد تشخيصاً نهائياً؛ ينتظر الفحص السريري.',
      },
      {
        id: 'event-002',
        title: 'استجابة المركز والموعد',
        dateLabel: '7 سبتمبر',
        detail: 'قبل المركز الحالة وتم تسجيل الموعد في سجل الزيارة.',
      },
      {
        id: 'event-003',
        title: 'تشخيص الطبيب بعد الفحص',
        dateLabel: '8 سبتمبر',
        detail: 'التهاب لبي غير عكوس بالضرس 46؛ سُجّل التشخيص في ملف الحالة.',
      },
      {
        id: 'event-004',
        title: 'قبول الخطة والشروط',
        dateLabel: '8 سبتمبر',
        detail: 'تمت الموافقة على الخطة 2 وشروطها المالية حسب سجل الحالة.',
      },
      {
        id: 'event-005',
        title: 'المرحلة الأولى والأدلة',
        dateLabel: '14 سبتمبر',
        detail: 'انتهت الجلسة الأولى؛ ما زالت الأشعة النهائية مطلوبة للإكمال.',
      },
      {
        id: 'event-006',
        title: 'دفعة خارجية مسجلة',
        dateLabel: '14 سبتمبر',
        detail: 'تم تسجيل دفعة نقدية في العيادة بقيمة 750 ل.س في سجل الحالة.',
      },
      {
        id: 'event-007',
        title: 'متابعة مستحقة',
        dateLabel: '20 سبتمبر',
        detail: 'تذكير بموعد المتابعة مع حفظ سجل الزيارة.',
      },
    ],
  },
  {
    id: 'case-002',
    title: 'ترميم حشوة خلفية',
    service: 'حشوات الأسنان',
    provider: 'د. عمر الأحمد',
    branch: 'مركز الفرقان التخصصي',
    statusLabel: 'مكتملة',
    progress: 100,
    startedAtLabel: 'بدأت في 22 أغسطس 2026',
    nextAction: 'لا يوجد إجراء مطلوب',
    nextDateLabel: 'المتابعة الدورية بعد 6 أشهر',
    acceptedTotalLabel: '2,500 ل.س',
    planVersionLabel: 'الخطة 1',
    planAcceptedAtLabel: 'تمت الموافقة في 22 أغسطس 2026',
    stages: [
      {
        id: 'stage-filling-assessment',
        title: 'الفحص والتحضير',
        status: 'completed',
        statusLabel: 'مكتملة',
        dateLabel: '22 أغسطس',
        note: 'تم تقييم السن وتحضيره للترميم.',
      },
      {
        id: 'stage-filling',
        title: 'الترميم النهائي',
        status: 'completed',
        statusLabel: 'مكتملة',
        dateLabel: '24 أغسطس',
        note: 'تم إكمال الحشوة وفحص الإطباق.',
      },
    ],
    treatmentPlan: [
      {
        id: 'plan-line-filling',
        title: 'حشوة تجميلية',
        quantityLabel: '1 سن',
        priceLabel: '2,500 ل.س',
        statusLabel: 'مكتملة',
      },
    ],
    followUps: [
      {
        id: 'follow-up-filling',
        title: 'متابعة دورية',
        dateLabel: 'فبراير 2027',
        statusLabel: 'لاحقاً',
        state: 'later',
        actionLabel: 'لا إجراء الآن',
        note: 'متابعة روتينية ضمن الزيارة الدورية القادمة.',
      },
    ],
    timeline: [
      {
        id: 'event-filling-001',
        title: 'بدء الحالة',
        dateLabel: '22 أغسطس',
        detail: 'تم توثيق الحاجة للترميم بعد الفحص.',
      },
      {
        id: 'event-filling-002',
        title: 'إكمال العلاج',
        dateLabel: '24 أغسطس',
        detail: 'اكتمل الترميم النهائي وأغلقت الحالة.',
      },
    ],
  },
  {
    id: 'case-003',
    title: 'تنظيف وعلاج اللثة',
    service: 'علاج اللثة',
    provider: 'د. رنا الخطيب',
    branch: 'مركز الحمدانية لطب الأسنان',
    statusLabel: 'قيد العلاج',
    progress: 40,
    startedAtLabel: 'بدأت في 12 سبتمبر 2026',
    nextAction: 'جلسة تنظيف عميق للجهة اليسرى',
    nextDateLabel: 'الخميس، 29 تشرين الأول · 5:00 م',
    acceptedTotalLabel: '3,500 ل.س',
    planVersionLabel: 'الخطة 1',
    planAcceptedAtLabel: 'تمت الموافقة في 12 سبتمبر 2026',
    stages: [
      {
        id: 'stage-gum-assessment',
        title: 'فحص اللثة',
        status: 'completed',
        statusLabel: 'مكتملة',
        dateLabel: '12 سبتمبر',
        note: 'تم تقييم حالة اللثة وتحديد مناطق الالتهاب.',
      },
      {
        id: 'stage-deep-cleaning',
        title: 'التنظيف العميق',
        status: 'current',
        statusLabel: 'الحالية',
        dateLabel: 'من 18 أيلول حتى 29 تشرين الأول',
        note: 'بدأ تنظيف الجهة اليمنى، والجلسة القادمة لاستكمال الجهة اليسرى.',
      },
      {
        id: 'stage-gum-review',
        title: 'إعادة التقييم',
        status: 'upcoming',
        statusLabel: 'قادمة',
        dateLabel: 'بعد أسبوعين',
        note: 'إعادة فحص استجابة اللثة بعد إكمال جلسات التنظيف.',
      },
    ],
    treatmentPlan: [
      {
        id: 'plan-gum-001',
        title: 'تنظيف عميق للثة',
        quantityLabel: 'جلستان',
        priceLabel: '3,000 ل.س',
        statusLabel: 'ضمن الخطة',
      },
      {
        id: 'plan-gum-002',
        title: 'جلسة متابعة',
        quantityLabel: '1 جلسة',
        priceLabel: '500 ل.س',
        statusLabel: 'ضمن الخطة',
      },
    ],
    followUps: [
      {
        id: 'follow-up-gum-001',
        bookingId: 'booking-008',
        title: 'استكمال التنظيف العميق',
        dateLabel: 'الخميس، 29 تشرين الأول · 5:00 م',
        statusLabel: 'قادمة',
        state: 'scheduled',
        actionLabel: 'عرض التفاصيل',
        note: 'الاستمرار بالتنظيف المنزلي اللطيف حتى موعد الجلسة.',
      },
    ],
    timeline: [
      {
        id: 'event-gum-001',
        title: 'بدء خطة علاج اللثة',
        dateLabel: '12 سبتمبر',
        detail: 'تم اعتماد خطة العلاج بعد فحص اللثة.',
      },
      {
        id: 'event-gum-002',
        title: 'إكمال الجلسة الأولى',
        dateLabel: '18 سبتمبر',
        detail: 'تم تنظيف الجهة اليمنى وتسجيل استجابة جيدة.',
      },
    ],
  },
  {
    id: 'case-004',
    title: 'ترميم وتاج',
    service: 'التركيبات السنية',
    provider: 'د. نور الحسن',
    branch: 'مركز نور الأسنان · الجميلية',
    statusLabel: 'مكتملة',
    progress: 100,
    startedAtLabel: 'بدأت في 2 سبتمبر 2026',
    nextAction: 'متاحة لتقييم التجربة',
    nextDateLabel: 'اكتملت 20 سبتمبر 2026',
    acceptedTotalLabel: '9,000 ل.س',
    planVersionLabel: 'الخطة 1',
    planAcceptedAtLabel: 'تمت الموافقة في 2 سبتمبر 2026',
    stages: [
      {
        id: 'stage-crown-prep',
        title: 'تحضير السن',
        status: 'completed',
        statusLabel: 'مكتملة',
        dateLabel: '2 سبتمبر',
        note: 'تم تحضير السن وأخذ القياسات.',
      },
      {
        id: 'stage-crown-temp',
        title: 'التاج المؤقت',
        status: 'completed',
        statusLabel: 'مكتملة',
        dateLabel: '2 سبتمبر',
        note: 'تم تركيب تاج مؤقت لحين تجهيز التاج النهائي.',
      },
      {
        id: 'stage-crown-lab',
        title: 'تجهيز التاج',
        status: 'completed',
        statusLabel: 'مكتملة',
        dateLabel: '17 سبتمبر',
        note: 'وصل التاج النهائي من المختبر وتمت مراجعته.',
      },
      {
        id: 'stage-crown-fit',
        title: 'التثبيت النهائي',
        status: 'completed',
        statusLabel: 'مكتملة',
        dateLabel: '20 سبتمبر',
        note: 'تم تثبيت التاج وفحص الإطباق وأغلقت الحالة.',
      },
    ],
    treatmentPlan: [
      {
        id: 'plan-crown-001',
        title: 'تاج خزفي',
        quantityLabel: '1 تاج',
        priceLabel: '9,000 ل.س',
        statusLabel: 'ضمن الخطة',
      },
    ],
    followUps: [
      {
        id: 'follow-up-crown-001',
        bookingId: 'booking-009',
        title: 'تثبيت التاج النهائي',
        dateLabel: '20 سبتمبر · زيارة مكتملة',
        statusLabel: 'مكتملة',
        state: 'completed',
        actionLabel: 'لا إجراء مطلوب',
        note: 'تمت متابعة التثبيت وإغلاق العلاج.',
      },
    ],
    timeline: [
      {
        id: 'event-crown-001',
        title: 'تحضير السن وأخذ القياس',
        dateLabel: '2 سبتمبر',
        detail: 'تم تحضير السن وإرسال القياسات للمختبر.',
      },
      {
        id: 'event-crown-002',
        title: 'اكتملت زيارة التاج النهائي',
        dateLabel: '20 سبتمبر',
        detail: 'تم تثبيت التاج النهائي وتوثيق إكمال الحالة.',
      },
    ],
  },
];

function getMockCareCase(caseId: string): MockCareCase | undefined {
  return mockCareCases.find((item) => item.id === caseId);
}

function getMockCareCaseForScenario(
  caseId: string,
  scenario: MockScenarioDefinition,
): MockCareCase | undefined {
  const careCase = getMockCareCase(caseId);

  if (!careCase) {
    return undefined;
  }

  if (scenario.flags?.carePlanAmendmentAccepted && caseId === 'case-001') {
    return {
      ...careCase,
      acceptedTotalLabel: mockPlanAmendment.proposedTotalLabel,
      planVersionLabel: mockPlanAmendment.proposedVersionLabel,
      planAcceptedAtLabel: 'تمت الموافقة في 20 سبتمبر 2026',
      treatmentPlan: careCase.treatmentPlan.map((item) =>
        item.id === 'plan-line-002'
          ? {
              ...item,
              title: 'ترميم نهائي مدعّم',
              priceLabel: '1,125 ل.س',
              statusLabel: 'ضمن الخطة المقبولة',
            }
          : item,
      ),
      timeline: [
        ...careCase.timeline,
        {
          id: 'event-amendment-accepted',
          title: 'تم اعتماد تعديل الخطة',
          dateLabel: '20 سبتمبر · 11:40 ص',
          detail:
            'تمت ترقية الخطة 3 إلى النسخة الحاكمة بعد وصول تأكيد الموافقة، وبقيت الخطة 2 محفوظة كسجل تاريخي.',
        },
      ],
    };
  }

  if (scenario.flags?.careStageReopened && caseId === 'case-001') {
    return {
      ...careCase,
      stages: careCase.stages.map((stage) =>
        stage.id === 'stage-assessment'
          ? {
              ...stage,
              status: 'current',
              statusLabel: 'أُعيد فتحها للتصحيح',
              dateLabel: 'أعيد فتحها في 20 سبتمبر',
              note: 'تمت إعادة فتح المرحلة لتصحيح توثيق التشخيص قبل متابعة الخطة. الحدث السابق بقي محفوظاً في السجل.',
              correction: {
                previousStatusLabel: 'كانت مكتملة',
                reason:
                  'وردت ملاحظة سريرية موثقة تتطلب تصحيح تفاصيل التشخيص، لذلك أعيد فتح المرحلة بدلاً من تعديل السجل السابق بصمت.',
                correctedAtLabel: '20 سبتمبر 2026 · 9:10 ص',
              },
            }
          : stage,
      ),
    };
  }

  if (
    (scenario.flags?.followUpDue ||
      scenario.flags?.followUpOverdue ||
      scenario.flags?.followUpCompleted) &&
    caseId === 'case-001'
  ) {
    return {
      ...careCase,
      followUps: careCase.followUps.map((followUp, index) => {
        if (index !== 0) {
          return followUp;
        }

        if (scenario.flags?.followUpCompleted) {
          return {
            ...followUp,
            state: 'completed',
            statusLabel: 'مكتملة',
            actionLabel: 'عرض السجل',
            note: 'تم تسجيل تنفيذ المتابعة في 20 سبتمبر ولم يعد هناك إجراء مطلوب للمريض.',
          };
        }

        if (scenario.flags?.followUpOverdue) {
          return {
            ...followUp,
            bookingId: undefined,
            state: 'overdue',
            statusLabel: 'متأخرة',
            dateLabel: 'كان موعدها 18 سبتمبر',
            actionLabel: 'احجز المتابعة',
            note: 'موعد المتابعة المستحق مرّ بدون تسجيل إكمال. المتابعة ما زالت مطلوبة حتى يتم حجزها أو إغلاقها بمعلومة authoritative.',
          };
        }

        return {
          ...followUp,
          bookingId: undefined,
          state: 'due',
          statusLabel: 'مستحقة الآن',
          dateLabel: 'مستحقة اليوم',
          actionLabel: 'احجز المتابعة',
          note: 'المتابعة أصبحت مستحقة حسب الخطة، وتظل ظاهرة هنا حتى لو لم يصل أي إشعار خارجي.',
        };
      }),
    };
  }

  return careCase;
}

const mockClaims = [
  {
    id: 'claim-001',
    caseId: 'case-001',
    type: 'refund',
    typeLabel: 'طلب استرداد',
    title: 'طلب مراجعة جزء من التكلفة',
    amountLabel: '1,500 ل.س',
    statusLabel: 'قيد المراجعة',
    deadlineLabel: 'الرد المتوقع قبل 25 سبتمبر',
    evidenceProgressLabel: '2 من 3 مكتملة',
    evidence: [
      { id: 'e1', title: 'نسخة الخطة المقبولة', status: 'complete' as const },
      { id: 'e2', title: 'سجل الدفعة الخارجية', status: 'complete' as const },
      { id: 'e3', title: 'شرح سبب الطلب', status: 'pending' as const },
    ],
    history: [
      { id: 'h1', title: 'تم إنشاء الطلب', dateLabel: '17 سبتمبر · 9:20 ص' },
      { id: 'h2', title: 'بدأت المراجعة', dateLabel: '18 سبتمبر · 11:00 ص' },
    ],
    appealEligible: false,
  },
  {
    id: 'claim-002',
    caseId: 'case-001',
    type: 'protection',
    typeLabel: 'مطالبة حماية',
    title: 'مطالبة سابقة مرتبطة بالخدمة',
    amountLabel: '—',
    statusLabel: 'مغلقة',
    deadlineLabel: 'انتهت المراجعة',
    evidenceProgressLabel: '3 من 3 مكتملة',
    evidence: [
      { id: 'e1', title: 'السجل السريري المطلوب', status: 'complete' as const },
      { id: 'e2', title: 'إثبات الخطة الحاكمة', status: 'complete' as const },
      { id: 'e3', title: 'بيان سبب المطالبة', status: 'complete' as const },
    ],
    history: [
      { id: 'h1', title: 'تم إنشاء المطالبة', dateLabel: '3 سبتمبر' },
      { id: 'h2', title: 'اكتملت الأدلة', dateLabel: '5 سبتمبر' },
      { id: 'h3', title: 'أغلقت المراجعة', dateLabel: '14 سبتمبر' },
    ],
    appealEligible: false,
  },
  {
    id: 'claim-dispute-demo',
    caseId: 'case-001',
    type: 'external-payment-dispute',
    typeLabel: 'نزاع دفعة خارجية',
    title: 'قرار نزاع على دفعة شام كاش',
    amountLabel: '1,500 ل.س',
    statusLabel: 'قرار جزئي',
    deadlineLabel: 'الاستئناف حسب المهلة الحاكمة في هذه المعاينة',
    evidenceProgressLabel: '2 من 3 تمت مراجعتها',
    evidence: [
      { id: 'pd-1', title: 'إيصال الدفع الخارجي', status: 'complete' as const },
      { id: 'pd-2', title: 'إجابة العيادة', status: 'complete' as const },
      { id: 'pd-3', title: 'مرجع التحويل المتبقي', status: 'pending' as const },
    ],
    history: [
      { id: 'pd-h1', title: 'تم إنشاء النزاع', dateLabel: '22 حزيران' },
      { id: 'pd-h2', title: 'ردت العيادة', dateLabel: '23 حزيران' },
      { id: 'pd-h3', title: 'قرار جزئي موثّق', dateLabel: '24 حزيران' },
    ],
    decision: {
      outcomeLabel: 'مقبول جزئياً · 1,000 ل.س مثبت / 500 ل.س غير مثبت',
      confirmedAmountLabel: '1,000 ل.س',
      unverifiedAmountLabel: '500 ل.س',
      appealDeadlineLabel: '30 حزيران 2026 · مثال تصميمي',
      sourceLabel: 'فريق مراجعة المدفوعات · محاكاة',
      reason: 'ظهر إثبات خارجي لـ1,000 ل.س؛ لم يتوفر إثبات للمبلغ المتبقي في هذه المحاكاة.',
      effectLabel: 'القرار لا ينفذ أي تحويل؛ الدفعة تمت خارج المنصة.',
      decidedAtLabel: '24 حزيران 2026 · محاكاة',
      governingPolicyLabel: 'اللقطة المالية 2 · شروط النزاع',
    },
    appealEligible: true,
  },
  // Additional issue, refund and execution flows linked to actual care cases.
  {
    id: 'claim-003',
    caseId: 'case-003',
    type: 'clinical',
    typeLabel: 'مراجعة إجراء علاجي',
    title: 'مراجعة جلسة تنظيف عميق',
    amountLabel: '—',
    statusLabel: 'قيد المراجعة',
    deadlineLabel: 'الرد المتوقع في 30 تشرين الأول',
    evidenceProgressLabel: '2 من 3 مكتملة',
    evidence: [
      { id: 'claim-003-evidence-1', title: 'نسخة الخطة العلاجية', status: 'complete' as const },
      { id: 'claim-003-evidence-2', title: 'ملخص الجلسة الأولى', status: 'complete' as const },
      { id: 'claim-003-evidence-3', title: 'ملاحظات المريض', status: 'pending' as const },
    ],
    history: [
      { id: 'claim-003-history-1', title: 'إرسال الطلب', dateLabel: '19 تشرين الأول' },
      { id: 'claim-003-history-2', title: 'بدء المراجعة', dateLabel: '20 تشرين الأول' },
    ],
    appealEligible: false,
  },
  {
    id: 'claim-004',
    caseId: 'case-004',
    type: 'refund',
    typeLabel: 'طلب استرداد',
    title: 'مراجعة تكلفة تاج خزفي',
    amountLabel: '500 ل.س',
    statusLabel: 'مغلقة',
    deadlineLabel: 'اكتملت المراجعة في 1 تشرين الأول',
    evidenceProgressLabel: '3 من 3 مكتملة',
    evidence: [
      { id: 'claim-004-evidence-1', title: 'الخطة المقبولة', status: 'complete' as const },
      { id: 'claim-004-evidence-2', title: 'سجل التثبيت', status: 'complete' as const },
      { id: 'claim-004-evidence-3', title: 'تفاصيل الطلب', status: 'complete' as const },
    ],
    history: [
      { id: 'claim-004-history-1', title: 'إنشاء الطلب', dateLabel: '25 أيلول' },
      { id: 'claim-004-history-2', title: 'القرار النهائي', dateLabel: '1 تشرين الأول' },
    ],
    appealEligible: false,
  },
  {
    id: 'claim-005',
    caseId: 'case-007',
    type: 'appointment',
    typeLabel: 'اعتراض على موعد',
    title: 'تأجيل جلسة استكمال العلاج',
    amountLabel: '—',
    statusLabel: 'قيد المراجعة',
    deadlineLabel: 'الرد المتوقع في 23 تشرين الأول',
    evidenceProgressLabel: '2 من 3 مكتملة',
    evidence: [
      { id: 'claim-005-evidence-1', title: 'تأكيد الموعد السابق', status: 'complete' as const },
      { id: 'claim-005-evidence-2', title: 'شرح سبب الطلب', status: 'complete' as const },
      { id: 'claim-005-evidence-3', title: 'مرفقات إضافية', status: 'pending' as const },
    ],
    history: [
      { id: 'claim-005-history-1', title: 'تسجيل المشكلة', dateLabel: '20 تشرين الأول' },
      { id: 'claim-005-history-2', title: 'إحالة للعيادة', dateLabel: '21 تشرين الأول' },
    ],
    appealEligible: false,
  },
  {
    id: 'claim-006',
    caseId: 'case-009',
    type: 'refund-execution',
    typeLabel: 'متابعة تنفيذ استرداد',
    title: 'طلب إثبات استرداد خارجي',
    amountLabel: '600 ل.س',
    statusLabel: 'بانتظار مستند',
    deadlineLabel: 'بانتظار إثبات التحويل من العيادة',
    evidenceProgressLabel: '1 من 3 مكتملة',
    evidence: [
      { id: 'claim-006-evidence-1', title: 'القرار المعتمد', status: 'complete' as const },
      { id: 'claim-006-evidence-2', title: 'بيان التحويل الخارجي', status: 'pending' as const },
      { id: 'claim-006-evidence-3', title: 'رقم مرجع العملية', status: 'pending' as const },
    ],
    history: [
      { id: 'claim-006-history-1', title: 'تسجيل الاستحقاق', dateLabel: '13 تشرين الأول' },
      { id: 'claim-006-history-2', title: 'طلب مرجع التحويل', dateLabel: '18 تشرين الأول' },
    ],
    appealEligible: false,
  },
  {
    id: 'claim-007',
    caseId: 'case-005',
    type: 'clinical',
    typeLabel: 'استفسار عن العلاج',
    title: 'استفسار حول خيارات الترميم للطفل',
    amountLabel: '—',
    statusLabel: 'تم الرد',
    deadlineLabel: 'تم الرد في 19 تشرين الأول',
    evidenceProgressLabel: '2 من 2 مكتملة',
    evidence: [
      { id: 'claim-007-evidence-1', title: 'ملخص الحالة', status: 'complete' as const },
      { id: 'claim-007-evidence-2', title: 'استفسار ولي الأمر', status: 'complete' as const },
    ],
    history: [
      { id: 'claim-007-history-1', title: 'فتح الاستفسار', dateLabel: '17 تشرين الأول' },
      { id: 'claim-007-history-2', title: 'إضافة رد العيادة', dateLabel: '19 تشرين الأول' },
    ],
    appealEligible: false,
  },
] as const;

function getMockClaimsForScenario(scenario: MockScenarioDefinition) {
  if (scenario.flags?.claimDecision) {
    return mockClaims.map((claim, index) =>
      index === 0
        ? {
            ...claim,
            statusLabel: 'صدر القرار',
            deadlineLabel: 'أغلقت مرحلة المراجعة في 20 سبتمبر',
            evidenceProgressLabel: '3 من 3 مكتملة',
            evidence: claim.evidence.map((item) => ({ ...item, status: 'complete' as const })),
            history: [
              ...claim.history,
              {
                id: 'h3-decision',
                title: 'صدر قرار المراجعة البشرية',
                dateLabel: '20 سبتمبر · 10:15 ص',
              },
            ],
            decision: {
              outcomeLabel: 'مقبولة جزئياً',
              sourceLabel: 'مراجعة بشرية · فريق المطالبات',
              reason:
                'تم قبول الجزء المرتبط بالخدمة غير المنفذة ورفض الجزء الذي لا تغطيه الشروط الحاكمة.',
              effectLabel:
                'تم تسجيل التزام خارجي على الطرف المعني. UperTib لم يجمع أو يحول أو ينفذ أي مبلغ.',
              decidedAtLabel: '20 سبتمبر 2026 · 10:15 ص',
              governingPolicyLabel: 'سياسة المطالبات v2026.09',
            },
            appealEligible: false,
          }
        : claim,
    );
  }

  if (scenario.flags?.claimAppealEligible) {
    return mockClaims.map((claim, index) =>
      index === 0
        ? {
            ...claim,
            statusLabel: 'مرفوضة',
            deadlineLabel: 'الاستئناف متاح حتى 28 سبتمبر',
            evidenceProgressLabel: '3 من 3 مكتملة',
            evidence: claim.evidence.map((item) => ({ ...item, status: 'complete' as const })),
            history: [
              ...claim.history,
              { id: 'h3-scenario', title: 'صدر القرار: مرفوضة', dateLabel: '19 سبتمبر · 9:30 ص' },
            ],
            decision: {
              outcomeLabel: 'مرفوضة',
              sourceLabel: 'مراجعة بشرية · فريق المطالبات',
              reason: 'الأدلة المقدمة لا تحقق شرط الاستحقاق وفق النسخة والسياسة الحاكمة.',
              effectLabel: 'لم ينشأ التزام مالي جديد. القرار قابل للاستئناف ضمن المهلة الظاهرة.',
              decidedAtLabel: '19 سبتمبر 2026 · 9:30 ص',
              governingPolicyLabel: 'سياسة المطالبات v2026.09',
            },
            appealEligible: true,
          }
        : claim,
    );
  }

  if (scenario.flags?.claimUnderReview) {
    return mockClaims.map((claim) => ({
      ...claim,
      statusLabel: 'قيد المراجعة',
      deadlineLabel: 'الرد المتوقع قبل 25 سبتمبر',
      appealEligible: false,
    }));
  }

  return mockClaims;
}

function getMockClaimForScenario(claimId: string, scenario: MockScenarioDefinition) {
  return getMockClaimsForScenario(scenario).find((claim) => claim.id === claimId);
}


interface MockClaimDecision {
  reason: string;
  outcomeLabel: string;
  sourceLabel: string;
  decidedAtLabel: string;
  governingPolicyLabel: string;
  effectLabel: string;
  confirmedAmountLabel?: string;
  unverifiedAmountLabel?: string;
  appealDeadlineLabel?: string;
}

/**
 * The Pen decision screen is a state of one specific dispute, not a generic
 * confirmation page. A new mock complaint stays pending and receives no
 * fabricated human decision until a decision fixture exists for that ID.
 */
export default function ClaimDetailScreen() {
  const { caseId, claimId } = useLocalSearchParams<{ caseId: string; claimId: string }>();
  const router = useRouter();
  const claimAppealIds = useMockScenario((state) => state.claimAppealIds);
  const claimExplanationRequestIds = useMockScenario((state) => state.claimExplanationRequestIds);
  const claimSubmissions = useMockScenario((state) => state.claimSubmissions);
  const getSurfaceState = useMockScenario((state) => state.getSurfaceState);
  const requestClaimExplanation = useMockScenario((state) => state.requestClaimExplanation);
  const scenario = useMockScenario((state) => state.scenario);
  const [confirmingExplanation, setConfirmingExplanation] = useState(false);
  const readState = getSurfaceState('claims');
  const claim =
    claimSubmissions.find((entry) => entry.id === claimId && entry.caseId === caseId) ??
    getMockClaimForScenario(claimId, scenario);
  const matchingClaim = claim?.caseId === caseId ? claim : undefined;
  const careCase = getMockCareCaseForScenario(caseId, scenario);
  const hasDecision = Boolean(
    matchingClaim && 'decision' in matchingClaim && matchingClaim.decision,
  );
  const appealPending = claimAppealIds.includes(claimId);
  const canAppeal = Boolean(
    matchingClaim?.appealEligible && hasDecision && !appealPending && readState === 'success',
  );
  const explanationPending = claimExplanationRequestIds.includes(claimId);

  if (!matchingClaim) {
    return (
      <Screen contentClassName="px-0 py-0">
        <CareV5Header leftIcon="question" title="قرار النزاع والاستئناف" />
        <View className="px-4 pt-4">
          <StateView title="الطلب غير موجود ضمن هذه الحالة" />
        </View>
      </Screen>
    );
  }

  const decision = (
    'decision' in matchingClaim && matchingClaim.decision ? matchingClaim.decision : undefined
  ) as MockClaimDecision | undefined;

  return (
    <Screen contentClassName="px-0 py-0">
      <CareV5Header leftIcon="question" title="قرار النزاع والاستئناف" />
      <ReadStateBoundary
        emptyTitle="تفاصيل الطلب غير متاحة"
        permissionDescription="ما عاد في صلاحية لعرض هذا الطلب."
        permissionTitle="صلاحية عرض الطلب غير متاحة"
        state={readState}
        staleAtLabel="آخر تحديث محفوظ"
      >
        <ScrollView
          contentContainerClassName="mx-auto w-full max-w-[430px] px-4 pb-[120px] pt-2"
          showsVerticalScrollIndicator={false}
        >
          <View
            className={`rounded-[14px] border p-[11px] ${
              hasDecision
                ? 'border-tone-warning-border bg-tone-warning-fill'
                : 'border-tone-info-border bg-tone-info-fill'
            }`}
          >
            <View className="flex-row items-center gap-2">
              <View className="h-10 w-10 items-center justify-center rounded-[10px] bg-surface-default">
                <AppIcon
                  name={{ ios: 'scalemass', android: 'balance', web: 'balance' }}
                  size={21}
                  tone={hasDecision ? 'warning' : 'info'}
                />
              </View>
              <AppText
                align="right"
                className="min-w-0 flex-1 font-ui-bold text-content-primary"
                variant="label"
              >
                {matchingClaim.typeLabel}
              </AppText>
              <CareV5Badge
                label={matchingClaim.statusLabel}
                tone={hasDecision ? 'warning' : 'info'}
              />
            </View>
            <AppText align="right" className="mt-1 text-content-secondary" variant="caption">
              {matchingClaim.title} · الحالة {careCase?.title ?? 'العلاجية'}
            </AppText>
            {decision?.confirmedAmountLabel && decision.unverifiedAmountLabel ? (
              <View className="mt-2 flex-row gap-1.5">
                <View className="min-w-0 flex-1 rounded-[9px] bg-tone-success-fill p-2">
                  <AppText align="right" className="text-tone-success-text" variant="badge">
                    مبلغ مؤكد
                  </AppText>
                  <AppText
                    direction="ltr"
                    className="mt-1 font-ui-bold text-tone-success-text"
                    variant="label"
                  >
                    {decision.confirmedAmountLabel}
                  </AppText>
                </View>
                <View className="min-w-0 flex-1 rounded-[9px] bg-surface-default p-2">
                  <AppText align="right" className="text-tone-warning-text" variant="badge">
                    غير مثبت
                  </AppText>
                  <AppText
                    direction="ltr"
                    className="mt-1 font-ui-bold text-tone-warning-text"
                    variant="label"
                  >
                    {decision.unverifiedAmountLabel}
                  </AppText>
                </View>
              </View>
            ) : matchingClaim.amountLabel !== '—' ? (
              <AppText
                direction="ltr"
                className="mt-2 font-ui-bold text-content-primary"
                variant="body-strong"
              >
                {matchingClaim.amountLabel}
              </AppText>
            ) : null}
          </View>

          {decision ? (
            <CareV5Card className="mt-2 gap-2 rounded-[14px] p-3">
              <View className="flex-row items-center gap-2">
                <AppIcon
                  name={{
                    ios: 'person.crop.circle.badge.checkmark',
                    android: 'verified_user',
                    web: 'verified_user',
                  }}
                  size={17}
                  tone="info"
                />
                <AppText
                  align="right"
                  className="min-w-0 flex-1 font-ui-bold text-content-primary"
                  variant="label"
                >
                  سبب القرار
                </AppText>
                <CareV5Badge label="مراجعة بشرية" tone="info" />
              </View>
              <AppText align="right" className="text-content-secondary" variant="caption">
                {decision.reason}
              </AppText>
              <CareDetailRow label="صاحب القرار" value={decision.sourceLabel} />
              <CareDetailRow label="القرار الموثّق" value={decision.decidedAtLabel} />
              <CareDetailRow label="السياسة الحاكمة" value={decision.governingPolicyLabel} />
            </CareV5Card>
          ) : (
            <View className="mt-2 rounded-[12px] bg-tone-info-fill p-3">
              <AppText
                align="right"
                className="font-ui-semibold text-tone-info-text"
                variant="label"
              >
                قيد المراجعة
              </AppText>
              <AppText align="right" className="mt-1 text-content-secondary" variant="caption">
                الطلب محفوظ محلياً فقط؛ لم يصدر قرار بشري أو يُثبت استحقاق مالي.
              </AppText>
            </View>
          )}

          <CareV5Card className="mt-2 gap-2 rounded-[14px] p-3">
            <AppText align="right" className="font-ui-bold text-content-primary" variant="label">
              الأدلة التي تمت مراجعتها
            </AppText>
            {matchingClaim.evidence.map((item) => (
              <View className="flex-row items-center gap-2" key={item.id}>
                <CareV5Badge
                  label={item.status === 'complete' ? 'تمت مراجعته' : 'غير موفّر'}
                  tone={item.status === 'complete' ? 'success' : 'warning'}
                />
                <AppText
                  align="right"
                  className="min-w-0 flex-1 text-content-primary"
                  numberOfLines={2}
                  variant="caption"
                >
                  {item.title}
                </AppText>
                <AppIcon
                  name={
                    item.status === 'complete'
                      ? { ios: 'checkmark.square', android: 'fact_check', web: 'fact_check' }
                      : {
                          ios: 'xmark.square',
                          android: 'disabled_by_default',
                          web: 'disabled_by_default',
                        }
                  }
                  tone={item.status === 'complete' ? 'success' : 'warning'}
                  size={17}
                />
              </View>
            ))}
            <AppText align="right" className="text-content-secondary" variant="caption">
              {matchingClaim.evidenceProgressLabel} · أي دليل إضافي ينتظر المراجعة، ولا يُعتمد
              تلقائياً.
            </AppText>
          </CareV5Card>

          <View className="mt-2 rounded-[12px] bg-tone-info-fill p-3">
            <View className="flex-row items-center gap-2">
              <AppText
                align="right"
                className="min-w-0 flex-1 font-ui-semibold text-tone-info-text"
                variant="label"
              >
                {canAppeal ? 'مهلة الاستئناف' : 'حالة الاستئناف'}
              </AppText>
              <AppIcon
                name={{ ios: 'calendar', android: 'event', web: 'event' }}
                size={17}
                tone="info"
              />
            </View>
            <AppText align="right" className="mt-1 text-content-secondary" variant="caption">
              {appealPending
                ? 'الاستئناف قيد المراجعة، والقرار الأصلي ما زال محفوظاً.'
                : canAppeal
                  ? (decision?.appealDeadlineLabel ?? matchingClaim.deadlineLabel)
                  : 'الاستئناف غير متاح قبل صدور قرار قابل للاستئناف.'}
            </AppText>
            {decision ? (
              <AppText align="right" className="mt-1 text-content-secondary" variant="caption">
                {decision.effectLabel}
              </AppText>
            ) : null}
          </View>
          {decision ? (
            <View className="mt-2 flex-row flex-wrap gap-1.5">
              {matchingClaim.history.map((event) => (
                <CareV5Badge key={event.id} label={event.title} tone="info" />
              ))}
            </View>
          ) : null}
          {explanationPending ? (
            <View className="mt-2 rounded-[10px] bg-tone-info-fill px-3 py-2">
              <AppText align="right" className="text-tone-info-text" variant="caption">
                طلب شرح القرار محفوظ قيد المراجعة؛ ما وصل شرح جديد من جهة القرار بعد.
              </AppText>
            </View>
          ) : null}
        </ScrollView>

        {decision ? (
          <CareActionFooter>
            {canAppeal ? (
              <Button
                className="h-12 rounded-[12px]"
                endIcon={{ ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }}
                label="تقديم استئناف مع دليل جديد"
                onPress={() =>
                  router.push({
                    pathname: '/care/[caseId]/claims/[claimId]/appeal',
                    params: { caseId, claimId },
                  })
                }
              />
            ) : null}
            <Button
              className="h-11 rounded-[11px]"
              disabled={explanationPending || readState !== 'success'}
              endIcon={{
                ios: 'bubble.left',
                android: 'chat_bubble_outline',
                web: 'chat_bubble_outline',
              }}
              label={explanationPending ? 'طلب شرح القرار قيد المراجعة' : 'طلب شرح القرار'}
              onPress={() => setConfirmingExplanation(true)}
              variant="outline"
            />
          </CareActionFooter>
        ) : null}
        <ConfirmationDialog
          visible={confirmingExplanation && !explanationPending && Boolean(decision)}
          title="طلب شرح القرار"
          description="رح نحفظ طلب شرح إضافي ضمن التجربة، بدون افتراض أن فريق المراجعة استلمه أو رد عليه."
          confirmLabel="إرسال طلب الشرح"
          onCancel={() => setConfirmingExplanation(false)}
          onConfirm={() => {
            if (readState !== 'success' || !decision || explanationPending) return;
            requestClaimExplanation(claimId);
            setConfirmingExplanation(false);
          }}
        />
      </ReadStateBoundary>
    </Screen>
  );
}
