import type { MockScenarioDefinition } from '@/shared/state/scenario-store';
import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { useState, type PropsWithChildren, type ReactNode } from 'react';
import { ScrollView, View, Pressable, Image } from 'react-native';





import { AppIcon, AppText, Button, ReadStateBoundary, Screen, StateView, ThemeToggle } from '@/shared/components/ui';
import { SectionTabs } from '@/shared/components/ui/section-tabs';
import { useMockScenario } from '@/shared/state/scenario-store';
import type { AppIconName } from '@/shared/components/ui/app-icon';

import { CompactBadgeLabel } from '@/shared/components/ui/compact-badge-label';
import { useAppTheme } from '@/shared/theme/use-app-theme';
import { Button as NavigationHeroButton } from 'heroui-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { CenteredActionIcon } from '@/shared/components/ui/centered-action-icon';

interface BrandLogoProps {
  size?: number;
  layout?: 'horizontal' | 'stacked';
  appearance?: 'auto' | 'light' | 'dark';
}

const lightLogo = require('../../../../shared/assets/black-logo-header.png');

const darkLogo = require('../../../../shared/assets/white-logo-header.png');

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


type FinancialPage = 'ledger' | 'payment' | 'refund';

const financialPageHeaders = {
  ledger: { title: 'السجل المالي', icon: 'file', tone: 'primary' },
  payment: { title: 'تأكيد الدفعة', icon: 'verified', tone: 'warning' },
  refund: { title: 'طلب الاسترداد', icon: 'history', tone: 'success' },
} as const;

function CareFinancialPageHeader({ page }: { page: FinancialPage }) {
  const options = financialPageHeaders[page];
  return (
    <CareV5Header
      title={options.title}
      leftIcon={options.icon}
      leftTone={options.tone}
    />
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

function FinancialCaseUnavailable({
  title,
}: {
  title: string;
}) {
  const router = useRouter();
  const page: FinancialPage =
    title === 'تأكيد الدفعة' ? 'payment' : title === 'طلب الاسترداد' ? 'refund' : 'ledger';

  return (
    <Screen contentClassName="px-0 py-0">
      <CareFinancialPageHeader page={page} />
      <View className="flex-1 px-4 py-6">
        <StateView
          title="ما في سجل مالي لهالحالة"
          description="ما منعرض بيانات دفعة أو استرداد تخص حالة ثانية. بتظهر تفاصيل الحالة لما تتوفر."
          actionLabel="العودة إلى علاجي"
          onAction={() => router.replace('/(tabs)/care')}
        />
      </View>
    </Screen>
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

const mockFinancialRecord = {
  caseId: 'case-001',
  acceptedTerms: {
    snapshotReference: 'FTS-CASE001-V2',
    planVersionLabel: 'الخطة 2',
    service: 'علاج العصب',
    patient: 'أحمد خالد',
    totalLabel: '2,250 ل.س',
    acceptedAtLabel: '8 سبتمبر 2026 · 10:05 ص',
    provider: 'د. ليان يوسف',
    branch: 'مركز نور الأسنان · الجميلية',
    paymentModeLabel: 'دفع مباشر للعيادة',
    currencyLabel: 'ليرة سورية',
    stagesLabel: '3 مراحل علاجية',
    dueStructureLabel: 'دفعتان خارج UperTib حسب تقدم الخطة',
    cancellationTermsLabel: 'الإلغاء يخضع لحالة الموعد والخدمة وقت الطلب وفق النسخة الحاكمة.',
    refundTermsLabel: 'أي طلب استرداد يُراجع وفق الشروط المقبولة والأحداث المالية المسجلة.',
    protectionStateLabel: 'الحماية الممولة غير مفعلة لهذه النسخة',
    protectionClaimEligible: false,
    policyVersionLabel: 'سياسة الشروط المالية v2026.09',
  },
  events: [
    {
      id: 'financial-event-001',
      title: 'دفعة خارج المنصة',
      amountLabel: '750 ل.س',
      dateLabel: '14 سبتمبر 2026 · 5:40 م',
      statusLabel: 'مؤكدة من العيادة',
      state: 'confirmed' as const,
      detail: 'تم تسجيل الدفعة كحدث مالي خارجي مرتبط بالخطة المقبولة.',
    },
    {
      id: 'financial-event-002',
      title: 'المبلغ المتبقي وفق الخطة',
      amountLabel: '1,500 ل.س',
      dateLabel: 'بعد تأكيد الدفعة الأولى',
      statusLabel: 'معلومة مرجعية',
      state: 'agreed' as const,
      detail: 'القيمة مرتبطة بلقطة الخطة الحالية ولا تعني أن المنصة تحتفظ بالمبلغ.',
    },
  ],
} as const;

const additionalFinancialEvents: Record<
  string,
  {
    id: string;
    title: string;
    amountLabel: string;
    dateLabel: string;
    statusLabel: string;
    state: 'confirmed' | 'agreed' | 'reported';
    detail: string;
  }[]
> = {
  'case-002': [
    {
      id: 'case-002-financial-1',
      title: 'دفعة نقدية موثقة',
      amountLabel: '2,500 ل.س',
      dateLabel: '24 آب 2026 · 1:00 م',
      statusLabel: 'مؤكدة من العيادة',
      state: 'confirmed',
      detail: 'تم توثيق استلام مبلغ الحشوة بعد إكمال الزيارة.',
    },
  ],
  'case-003': [
    {
      id: 'case-003-financial-1',
      title: 'دفعة مباشرة للعيادة',
      amountLabel: '1,500 ل.س',
      dateLabel: '18 أيلول 2026 · 3:30 م',
      statusLabel: 'مؤكدة من العيادة',
      state: 'confirmed',
      detail: 'سجلت العيادة استلام الدفعة الأولى من خطة اللثة.',
    },
    {
      id: 'case-003-financial-2',
      title: 'المبلغ المتبقي حسب الخطة',
      amountLabel: '2,000 ل.س',
      dateLabel: 'بعد الجلسة القادمة',
      statusLabel: 'معلومة مرجعية',
      state: 'agreed',
      detail: 'هذا الاستحقاق مرجعي وليس إثباتاً للدفع.',
    },
  ],
  'case-004': [
    {
      id: 'case-004-financial-1',
      title: 'دفعة تاج خزفي مؤكدة',
      amountLabel: '9,000 ل.س',
      dateLabel: '20 أيلول 2026 · 12:15 م',
      statusLabel: 'مؤكدة من العيادة',
      state: 'confirmed',
      detail: 'تم توثيق استلام الدفعة من العيادة وإغلاق الحالة.',
    },
  ],
  'case-005': [
    {
      id: 'case-005-financial-1',
      title: 'المبلغ المتفق عليه ضمن الخطة',
      amountLabel: '3,500 ل.س',
      dateLabel: 'بعد جلسة تقييم الطفل',
      statusLabel: 'معلومة مرجعية',
      state: 'agreed',
      detail: 'لا يوجد إيصال دفع مؤكد في السجل.',
    },
  ],
  'case-007': [
    {
      id: 'case-007-financial-1',
      title: 'دفعة أبلغ عنها المريض',
      amountLabel: '1,100 ل.س',
      dateLabel: '14 تشرين الأول 2026 · 6:00 م',
      statusLabel: 'مبلّغ عنها · غير مؤكدة',
      state: 'reported',
      detail: 'إبلاغ المريض لا يُعد تأكيد استلام من العيادة.',
    },
    {
      id: 'case-007-financial-2',
      title: 'الرصيد المتفق عليه',
      amountLabel: '2,100 ل.س',
      dateLabel: 'حسب مراحل الخطة',
      statusLabel: 'معلومة مرجعية',
      state: 'agreed',
      detail: 'القيمة لا تعني تنفيذ تحويل مالي.',
    },
  ],
  'case-008': [
    {
      id: 'case-008-financial-1',
      title: 'رسوم جلسة التبييض',
      amountLabel: '4,750 ل.س',
      dateLabel: '12 آب 2026 · 6:10 م',
      statusLabel: 'مؤكدة من العيادة',
      state: 'confirmed',
      detail: 'وثقت العيادة استلام كامل الرسوم بعد الجلسة.',
    },
  ],
  'case-009': [
    {
      id: 'case-009-financial-1',
      title: 'دفعة تصنيع الطقم',
      amountLabel: '4,300 ل.س',
      dateLabel: '16 سبتمبر 2026 · 2:00 م',
      statusLabel: 'مؤكدة من العيادة',
      state: 'confirmed',
      detail: 'تم توثيق الدفعة الأولى للخطة المقبولة.',
    },
    {
      id: 'case-009-financial-2',
      title: 'الرصيد المتبقي للتسليم',
      amountLabel: '4,400 ل.س',
      dateLabel: 'عند التسليم النهائي',
      statusLabel: 'معلومة مرجعية',
      state: 'agreed',
      detail: 'يخضع السداد للشروط المقبولة عند التسليم.',
    },
  ],
  'case-010': [
    {
      id: 'case-010-financial-1',
      title: 'دفعة الدعامات',
      amountLabel: '4,000 ل.س',
      dateLabel: '15 سبتمبر 2026 · 3:00 م',
      statusLabel: 'مؤكدة من العيادة',
      state: 'confirmed',
      detail: 'تم توثيق استلام الدفعة الأولى.',
    },
    {
      id: 'case-010-financial-2',
      title: 'الرصيد المتبقي للتاج',
      amountLabel: '7,000 ل.س',
      dateLabel: 'عند تركيب التعويض',
      statusLabel: 'معلومة مرجعية',
      state: 'agreed',
      detail: 'المبلغ المتبقي ليس دفعة مؤكدة بعد.',
    },
  ],
};

function getMockFinancialEventsForScenario(
  scenario: MockScenarioDefinition,
  caseId = 'case-001',
) {
  if (caseId !== 'case-001') return additionalFinancialEvents[caseId] ?? [];
  // Accepted amendment changes the due balance, not the previously confirmed payment.
  const activeEvents = scenario.flags?.carePlanAmendmentAccepted
    ? mockFinancialRecord.events.map((event) =>
        event.id === 'financial-event-002' ? { ...event, amountLabel: '2,125 ل.س' } : event,
      )
    : mockFinancialRecord.events;
  if (!scenario.flags?.financeLifecycle) {
    return activeEvents;
  }

  return [
    {
      id: 'financial-event-reported',
      title: 'دفعة أبلغ عنها المريض',
      amountLabel: '1,000 ل.س',
      dateLabel: '20 سبتمبر 2026 · 8:25 ص',
      statusLabel: 'مبلّغ عنها · غير مؤكدة',
      state: 'reported' as const,
      detail:
        'المريض سجل دفعة خارج المنصة. هذا Assertion فقط ولا يصبح حقيقة مالية مستقرة قبل رد الطرف المقابل.',
    },
    {
      id: 'financial-event-disputed',
      title: 'حدث مالي محل اعتراض',
      amountLabel: '750 ل.س',
      dateLabel: '19 سبتمبر 2026 · 4:10 م',
      statusLabel: 'متنازع عليه',
      state: 'disputed' as const,
      detail:
        'تم تسجيل اعتراض على الحدث الأصلي، والاعتراض أُضيف كسجل مستقل بدون تعديل الـAssertion السابق.',
    },
    {
      id: 'financial-event-refund-pending',
      title: 'استرداد معتمد بانتظار التنفيذ الخارجي',
      amountLabel: '500 ل.س',
      dateLabel: '18 سبتمبر 2026 · 12:40 م',
      statusLabel: 'بانتظار تنفيذ خارجي',
      state: 'refund-pending' as const,
      detail:
        'الاستحقاق والقرار مسجلان، لكن تنفيذ الاسترداد نفسه يتم خارج UperTib ولم يتم تأكيده بعد.',
    },
    {
      id: 'financial-event-refunded',
      title: 'استرداد منفذ خارج المنصة',
      amountLabel: '400 ل.س',
      dateLabel: '15 سبتمبر 2026 · 3:15 م',
      statusLabel: 'تم الاسترداد',
      state: 'refunded' as const,
      detail: 'تم توثيق تنفيذ الاسترداد الخارجي بعد تأكيده من الأطراف، والمنصة سجلت الحدث فقط.',
    },
    ...activeEvents,
  ];
}

function getMockFinancialRecordForScenario(
  scenario: MockScenarioDefinition,
  caseId = 'case-001',
) {
  if (caseId !== 'case-001') {
    const careCase = getMockCareCase(caseId);
    if (!careCase || careCase.planAcceptedAtLabel === 'بانتظار موافقة المريض') {
      // No accepted financial snapshot exists for proposed-only plans.
      return { ...mockFinancialRecord, caseId: 'unavailable' };
    }
    return {
      ...mockFinancialRecord,
      caseId,
      acceptedTerms: {
        ...mockFinancialRecord.acceptedTerms,
        snapshotReference: `FTS-${caseId.toUpperCase()}-V1`,
        planVersionLabel: careCase.planVersionLabel,
        service: careCase.service,
        patient: caseId === 'case-005' ? 'سارة خالد' : 'أحمد خالد',
        totalLabel: careCase.acceptedTotalLabel,
        acceptedAtLabel: careCase.planAcceptedAtLabel,
        provider: careCase.provider,
        branch: careCase.branch,
        stagesLabel: `${careCase.stages.length} مراحل علاجية`,
        dueStructureLabel: 'دفعات مباشرة للعيادة حسب الخطة المقبولة',
        protectionStateLabel: 'الحماية الممولة غير مفعلة لهذه الخدمة',
        protectionClaimEligible: false,
      },
    };
  }
  if (scenario.flags?.carePlanAmendmentAccepted) {
    return {
      ...mockFinancialRecord,
      acceptedTerms: {
        ...mockFinancialRecord.acceptedTerms,
        snapshotReference: 'FTS-CASE001-V3',
        supersedesSnapshotReference: mockFinancialRecord.acceptedTerms.snapshotReference,
        planVersionLabel: 'الخطة 3',
        totalLabel: '2,875 ل.س',
        acceptedAtLabel: '20 سبتمبر 2026 · 11:40 ص',
        dueStructureLabel: 'دفعتان خارج UperTib حسب الخطة 3 المقبولة',
        policyVersionLabel: 'سياسة الشروط المالية v2026.09',
      },
    };
  }

  if (!scenario.flags?.protectionClaimEligible) {
    return mockFinancialRecord;
  }

  return {
    ...mockFinancialRecord,
    acceptedTerms: {
      ...mockFinancialRecord.acceptedTerms,
      protectionStateLabel: 'حماية فعالة على هذه النسخة المقبولة',
      protectionClaimEligible: true,
      policyVersionLabel: 'سياسة الحماية v2026.09',
    },
  };
}


type FinanceTab = 'transactions' | 'terms';
const tabs: { value: FinanceTab; label: string }[] = [
  { value: 'transactions', label: 'حركات الدفعات' },
  { value: 'terms', label: 'الشروط المقبولة' },
];

/** Terms are a versioned snapshot; payment events are independent external assertions. */
export default function AcceptedFinancialTermsScreen() {
  const { caseId } = useLocalSearchParams<{ caseId: string }>();
  const router = useRouter();
  const [tab, setTab] = useState<FinanceTab>('transactions');
  const claimSubmissions = useMockScenario((state) => state.claimSubmissions);
  const financialSubmissions = useMockScenario((state) => state.financialSubmissions);
  const getSurfaceState = useMockScenario((state) => state.getSurfaceState);
  const scenario = useMockScenario((state) => state.scenario);
  const careCase = getMockCareCaseForScenario(caseId, scenario);
  const readState = getSurfaceState('finance');
  const record = getMockFinancialRecordForScenario(scenario, caseId);
  const terms = record.acceptedTerms;
  const events = getMockFinancialEventsForScenario(scenario, caseId);
  const amended = caseId === 'case-001' && terms.planVersionLabel !== 'الخطة 2';
  const submittedRefund = claimSubmissions.find(
    (claim) => claim.caseId === caseId && claim.kind === 'refund',
  );
  const reportedEvents = financialSubmissions.filter((event) => event.caseId === caseId);
  const confirmedEvents = events.filter((event) => event.state === 'confirmed');
  const reviewPayment = () =>
    router.push({ pathname: '/care/[caseId]/financial/timeline', params: { caseId } });
  const reviewRefund = () => {
    if (submittedRefund) {
      router.push({
        pathname: '/care/[caseId]/claims/[claimId]',
        params: { caseId, claimId: submittedRefund.id },
      });
      return;
    }
    router.push({ pathname: '/care/[caseId]/claims/refund', params: { caseId } });
  };

  if (!careCase || caseId !== record.caseId) {
    return <FinancialCaseUnavailable title="السجل المالي" />;
  }

  return (
    <Screen contentClassName="px-0 py-0">
      <CareFinancialPageHeader page="ledger" />
      <ReadStateBoundary
        emptyDescription="ما في شروط مالية مقبولة مرتبطة بهالحالة حالياً."
        emptyTitle="ما في سجل مالي بعد"
        permissionDescription="التفويض الحالي ما عاد يسمح بعرض السجل المالي لهالمريض."
        permissionTitle="ما عاد في صلاحية لعرض السجل المالي"
        state={readState}
        staleAtLabel="آخر تحديث محفوظ"
      >
        <ScrollView
          contentContainerClassName="mx-auto w-full max-w-[430px] gap-3 px-4 pb-24 pt-3"
          showsVerticalScrollIndicator={false}
        >
          <View className="gap-3 rounded-[16px] border border-border-subtle bg-surface-default p-3.5">
            <View className="flex-row-reverse items-center justify-between gap-2">
              <View className="min-w-0 flex-1 items-end gap-1">
                <AppText align="right" variant="heading-4" className="font-ui-bold">
                  السجل المالي
                </AppText>
                <AppText align="right" variant="caption" className="text-content-secondary">
                  {careCase.title} · {terms.planVersionLabel}
                </AppText>
              </View>
              <CareV5Badge label="دفع خارجي" tone="info" />
            </View>
            <View className="flex-row-reverse items-end justify-between gap-2 rounded-[12px] bg-action-subtle p-3">
              <View className="min-w-0 flex-1 items-end gap-1">
                <AppText align="right" variant="caption" className="text-content-secondary">
                  قيمة الخطة المقبولة
                </AppText>
                <AppText
                  direction="ltr"
                  variant="heading-3"
                  className="font-ui-bold text-content-link"
                >
                  {terms.totalLabel}
                </AppText>
              </View>
              <AppIcon
                name={{ ios: 'doc.text', android: 'receipt_long', web: 'receipt_long' }}
                tone="action"
                size={24}
              />
            </View>
            <AppText align="right" variant="caption" className="text-content-secondary">
              المبلغ الكلي ليس إثباتاً للدفع. تحويل المال يتم مباشرة للعيادة، وليس داخل أوبرطب.
            </AppText>
          </View>

          <SectionTabs items={tabs} value={tab} onValueChange={setTab} solidActive />

          {tab === 'transactions' ? (
            <View className="gap-3">
              <View className="flex-row-reverse gap-2">
                <View className="min-w-0 flex-1 items-end gap-1 rounded-[12px] border border-border-subtle bg-surface-default p-3">
                  <AppText align="right" variant="caption" className="text-content-secondary">
                    دفعات مؤكدة مسجلة
                  </AppText>
                  <AppText align="right" variant="label" className="font-ui-bold">
                    {confirmedEvents.length}
                  </AppText>
                </View>
                <View className="min-w-0 flex-1 items-end gap-1 rounded-[12px] border border-border-subtle bg-surface-default p-3">
                  <AppText align="right" variant="caption" className="text-content-secondary">
                    أحداث بحاجة لمراجعة
                  </AppText>
                  <AppText align="right" variant="label" className="font-ui-bold">
                    {events.length - confirmedEvents.length + reportedEvents.length}
                  </AppText>
                </View>
              </View>

              {amended ? (
                <View className="rounded-[12px] bg-tone-info-fill p-3">
                  <AppText align="right" variant="caption" className="text-tone-info-text">
                    بعض الأحداث تعود لنسخة سابقة. استحقاقات النسخة المقبولة الجديدة تنتظر سجلاً
                    مالياً مؤكداً؛ لا تعتبر المبالغ المعروضة طلب دفع جديد.
                  </AppText>
                </View>
              ) : null}

              <View className="gap-2">
                <AppText align="right" variant="heading-4" className="font-ui-bold">
                  حركات وأحداث الدفعات
                </AppText>
                {events.map((event) => {
                  const isConfirmed = event.state === 'confirmed';
                  const isDisputed = event.state === 'disputed';
                  const hasVerification = event.id === 'financial-event-002';
                  const tone = isConfirmed ? 'success' : isDisputed ? 'danger' : 'warning';
                  return (
                    <CareV5Card key={event.id} className="gap-2 rounded-[13px] p-3">
                      <View className="flex-row-reverse items-start justify-between gap-2">
                        <View className="min-w-0 flex-1 items-end gap-1">
                          <AppText align="right" variant="label" className="font-ui-semibold">
                            {event.title}
                          </AppText>
                          <AppText
                            align="right"
                            variant="caption"
                            className="text-content-secondary"
                          >
                            {event.dateLabel}
                          </AppText>
                        </View>
                        <CareV5Badge
                          label={hasVerification ? 'النتيجة غير معروفة' : event.statusLabel}
                          tone={tone}
                        />
                      </View>
                      <View className="flex-row-reverse items-center justify-between gap-2 rounded-[10px] bg-surface-subtle px-3 py-2.5">
                        <AppText direction="ltr" variant="label" className="font-ui-bold">
                          {event.amountLabel}
                        </AppText>
                        <AppText
                          align="right"
                          variant="caption"
                          className="min-w-0 flex-1 text-content-secondary"
                        >
                          {event.detail}
                        </AppText>
                      </View>
                      {hasVerification ? (
                        <View className="gap-2">
                          <Button
                            label="التحقق من العملية نفسها"
                            size="sm"
                            variant="outline"
                            onPress={reviewPayment}
                          />
                        </View>
                      ) : null}
                    </CareV5Card>
                  );
                })}
                {reportedEvents.map((event) => (
                  <CareV5Card key={event.id} className="gap-1.5 rounded-[13px] p-3">
                    <View className="flex-row-reverse items-center justify-between gap-2">
                      <AppText
                        align="right"
                        variant="label"
                        className="min-w-0 flex-1 font-ui-semibold"
                      >
                        {event.title}
                      </AppText>
                      <CareV5Badge label={event.statusLabel} tone="warning" />
                    </View>
                    <AppText align="right" variant="caption" className="text-content-secondary">
                      {event.dateLabel} · {event.detail}
                    </AppText>
                    <AppText align="right" variant="caption" className="text-tone-warning-text">
                      قيد المراجعة، لا يُحسب كدفعة مؤكدة.
                    </AppText>
                  </CareV5Card>
                ))}
              </View>
              {submittedRefund ? (
                <Button
                  size="sm"
                  variant="secondary"
                  label="متابعة طلب الاسترداد"
                  onPress={reviewRefund}
                />
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  label="عرض تفاصيل مسار الاسترداد"
                  onPress={reviewRefund}
                />
              )}
            </View>
          ) : (
            <View className="gap-3">
              <CareV5Card className="gap-2 rounded-[13px] p-3">
                <View className="flex-row-reverse items-center justify-between gap-2">
                  <AppText align="right" variant="label" className="font-ui-bold">
                    مرجع الموافقة
                  </AppText>
                  <CareV5Badge label="نسخة ثابتة" tone="success" />
                </View>
                <CareDetailRow label="نسخة الخطة" value={terms.planVersionLabel} />
                <CareDetailRow label="مرجع الشروط" value={terms.snapshotReference} />
                <CareDetailRow label="تاريخ القبول" value={terms.acceptedAtLabel} />
                <CareDetailRow label="مقدم الخدمة" value={terms.provider} />
                <CareDetailRow label="جهة الدفع" value={terms.paymentModeLabel} />
                <CareDetailRow label="هيكل الاستحقاق" value={terms.dueStructureLabel} />
              </CareV5Card>

              <View className="gap-2">
                <AppText align="right" variant="heading-4" className="font-ui-bold">
                  البنود المتفق عليها
                </AppText>
                {careCase.treatmentPlan.map((item) => (
                  <CareV5Card key={item.id} className="gap-2 rounded-[12px] p-3">
                    <View className="flex-row-reverse items-center justify-between gap-2">
                      <AppText
                        align="right"
                        variant="label"
                        className="min-w-0 flex-1 font-ui-semibold"
                      >
                        {item.title}
                      </AppText>
                      <AppText
                        direction="ltr"
                        variant="label"
                        className="font-ui-bold text-content-link"
                      >
                        {item.priceLabel}
                      </AppText>
                    </View>
                    <AppText align="right" variant="caption" className="text-content-secondary">
                      {item.quantityLabel} · {item.statusLabel}
                    </AppText>
                  </CareV5Card>
                ))}
              </View>

              <CareV5Card className="gap-2 rounded-[13px] p-3">
                <AppText align="right" variant="heading-4" className="font-ui-bold">
                  الإلغاء والاسترداد
                </AppText>
                <AppText align="right" variant="label" className="text-content-secondary">
                  {terms.cancellationTermsLabel}
                </AppText>
                <AppText align="right" variant="label" className="text-content-secondary">
                  {terms.refundTermsLabel}
                </AppText>
                <AppText align="right" variant="caption" className="text-content-secondary">
                  {terms.policyVersionLabel} · {terms.protectionStateLabel}
                </AppText>
              </CareV5Card>
              <View className="rounded-[12px] bg-tone-info-fill p-3">
                <AppText align="right" variant="caption" className="text-tone-info-text">
                  الشروط المقبولة محفوظة كمرجع للنسخة المعتمدة، ولا تتغير بأثر رجعي عند اقتراح نسخة
                  جديدة.
                </AppText>
              </View>
            </View>
          )}
        </ScrollView>
      </ReadStateBoundary>
    </Screen>
  );
}
