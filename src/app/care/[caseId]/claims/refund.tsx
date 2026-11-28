import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { useState, type PropsWithChildren, type ReactNode } from 'react';
import { ScrollView, View, Pressable, Image } from 'react-native';




import { AppIcon, AppText, Button, ConfirmationDialog, ReadStateBoundary, Screen, StateView, ThemeToggle } from '@/shared/components/ui';
import { useMockScenario, type MockScenarioDefinition } from '@/shared/state/scenario-store';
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

type FinancialTone = 'primary' | 'info' | 'success' | 'warning' | 'danger';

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

function CareFinancialCardHeading({
  title,
  status,
  tone = 'primary',
  icon,
  iconOnWhite = false,
}: {
  title: string;
  status?: string;
  tone?: FinancialTone;
  icon?: AppIconName;
  iconOnWhite?: boolean;
}) {
  const heading = (
    <AppText
      align="right"
      className="min-w-0 flex-1 font-ui-bold"
      numberOfLines={2}
      style={{ fontSize: 12, lineHeight: 20 }}
      variant="label"
    >
      {title}
    </AppText>
  );
  return (
    <View className="flex-row items-center gap-[7px]">
      {status ? <CareV5Badge label={status} tone={tone} /> : null}
      {heading}
      {icon ? (
        <View
          className={cn(
            'h-9 w-9 items-center justify-center rounded-[10px]',
            iconOnWhite ? 'bg-surface-default' : tone === 'warning'
              ? 'bg-tone-warning-fill'
              : tone === 'success'
                ? 'bg-tone-success-fill'
                : tone === 'info'
                  ? 'bg-tone-info-fill'
                  : tone === 'danger'
                    ? 'bg-tone-danger-fill'
                    : 'bg-action-subtle',
          )}
        >
          <AppIcon name={icon} size={18} tone={tone === 'primary' ? 'action' : tone} />
        </View>
      ) : null}
    </View>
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


export default function RefundRequestScreen() {
  const { caseId } = useLocalSearchParams<{ caseId: string }>();
  const router = useRouter();
  const [confirmingReceipt, setConfirmingReceipt] = useState(false);
  const financialEventResponses = useMockScenario((state) => state.financialEventResponses);
  const getSurfaceState = useMockScenario((state) => state.getSurfaceState);
  const submitFinancialEventResponse = useMockScenario(
    (state) => state.submitFinancialEventResponse,
  );
  useMockScenario((state) => state.scenarioId);
  const readState = getSurfaceState('claims');
  const receiptResponse = financialEventResponses['refund-execution-case-001'];

  if (caseId !== 'case-001') {
    return <FinancialCaseUnavailable title="طلب الاسترداد" />;
  }

  return (
    <Screen contentClassName="px-0 py-0">
      <CareFinancialPageHeader page="refund" />

      <ReadStateBoundary
        emptyTitle="طلب الاسترداد غير متاح"
        permissionDescription="التفويض الحالي ما عاد يسمح بعرض حالة الاسترداد لهالمريض."
        permissionTitle="ما عاد في صلاحية لعرض الاسترداد"
        state={readState}
        staleAtLabel="آخر تحديث محفوظ"
      >
        <ScrollView
          contentContainerClassName="mx-auto w-full max-w-[430px] px-4 pb-[122px] pt-2"
          showsVerticalScrollIndicator={false}
        >
          <View className="rounded-[15px] border border-tone-success-border bg-tone-success-fill p-[11px]">
            <CareFinancialCardHeading
              title="استرداد لسطر خدمة غير منفّذ"
              status="مؤهل ضمن النافذة"
              tone="success"
              iconOnWhite
              icon={{ ios: 'arrow.uturn.backward.circle.fill', android: 'undo', web: 'undo' }}
            />
            <AppText
              align="right"
              className="mt-1 text-content-secondary"
              style={{ fontSize: 9.5, lineHeight: 15 }}
              variant="caption"
            >
              الطلب RF-208 · الحالة #2841 · الخطة المالية المقبولة 2
            </AppText>
            <View className="mt-[6px] flex-row items-end justify-between gap-2">
              <AppText
                direction="ltr"
                className="font-ui-bold text-tone-success-text"
                style={{ fontSize: 19, lineHeight: 27 }}
              >
                375 ل.س
              </AppText>
              <AppText align="right" className="text-content-secondary" variant="caption">
                قيمة الاستحقاق الموافق عليها
              </AppText>
            </View>
          </View>

          <CareV5Card className="mt-2 gap-[5px] p-[10px]">
            <AppText align="right" className="font-ui-bold" variant="label">
              الاستحقاق والنافذة
            </AppText>
            <CareDetailRow label="السطر المتأثر" value="بناء قلب للضرس 46 · لم يُنفّذ" />
            <CareDetailRow label="الأساس" value="شروط الإلغاء في اللقطة 2" />
            <CareDetailRow label="نافذة الطلب" value="حتى 28 حزيران 2026" />
            <CareDetailRow label="القرار" value="استرداد كامل لهذا السطر فقط" />
          </CareV5Card>

          <CareV5Card className="mt-2 p-[10px]">
            <AppText align="right" className="font-ui-bold" variant="label">
              مسار الاسترداد
            </AppText>
            <View className="mt-[6px] gap-[5px]">
              {[
                { num: '1', title: 'قُدّم الطلب', state: '22 حزيران', tone: 'success' as const },
                {
                  num: '2',
                  title: 'قرار بشري موثّق',
                  state: '23 حزيران',
                  tone: 'success' as const,
                },
                {
                  num: '3',
                  title: 'أبلغت العيادة التنفيذ الخارجي',
                  state: '24 حزيران',
                  tone: 'info' as const,
                },
                {
                  num: '4',
                  title: 'تأكيد الاستلام من المريض',
                  state: receiptResponse ? 'قيد التحقق' : 'بانتظارك',
                  tone: 'warning' as const,
                },
              ].map(({ num, title, state, tone }) => (
                <View className="min-h-[34px] flex-row items-center gap-2" key={num}>
                  <CareV5Badge label={state} tone={tone} />
                  <AppText
                    align="right"
                    className="min-w-0 flex-1 font-ui-semibold"
                    numberOfLines={2}
                    style={{ fontSize: 10.5, lineHeight: 17 }}
                    variant="caption"
                  >
                    {title}
                  </AppText>
                  <View
                    className={`h-7 w-7 items-center justify-center rounded-full ${
                      tone === 'success'
                        ? 'bg-tone-success-fill'
                        : tone === 'info'
                          ? 'bg-tone-info-fill'
                          : 'bg-tone-warning-fill'
                    }`}
                  >
                    <AppText
                      direction="ltr"
                      className={`text-type-caption font-ui-bold ${
                        tone === 'success'
                          ? 'text-tone-success-text'
                          : tone === 'info'
                            ? 'text-tone-info-text'
                            : 'text-tone-warning-text'
                      }`}
                    >
                      {num}
                    </AppText>
                  </View>
                </View>
              ))}
            </View>
          </CareV5Card>

          <View className="mt-2 rounded-[12px] bg-tone-info-fill p-[10px]">
            <CareFinancialCardHeading
              title="إعادة عبر شام كاش من العيادة"
              status="تنفيذ خارجي"
              tone="info"
            />
            <AppText className="mt-1 text-type-caption  text-content-primary" variant="caption">
              مرجع العيادة SC-RF-208 • 24 حزيران، 3:10 م. أوبرطب يتابع الحالة ولا يمول الاسترداد ولا
              يحتفظ بالأموال.
            </AppText>
          </View>

          <View className="mt-2 flex-row items-center gap-2 rounded-[10px] bg-tone-warning-fill px-[10px] py-[9px]">
            <AppText
              className="min-w-0 flex-1 text-type-caption font-ui-semibold  text-tone-warning-text"
              variant="caption"
            >
              لم يصل المبلغ؟ افتح مشكلة تنفيذ استرداد مرتبطة بنفس الطلب، دون إنشاء طلب استرداد جديد.
            </AppText>
            <AppIcon
              name={{ ios: 'exclamationmark.triangle.fill', android: 'warning', web: 'warning' }}
              size={15}
              tone="warning"
            />
          </View>
        </ScrollView>

        <CareActionFooter>
          <Button
            className="h-12 rounded-[12px]"
            disabled={readState !== 'success' || !!receiptResponse}
            endIcon={{
              ios: 'checkmark.circle.fill',
              android: 'check_circle',
              web: 'check_circle',
            }}
            label={receiptResponse ? 'تأكيد الاستلام قيد التحقق' : 'تأكيد استلام الاسترداد'}
            onPress={() => setConfirmingReceipt(true)}
          />
          <Button
            className="h-11 rounded-[11px]"
            endIcon={{
              ios: 'exclamationmark.bubble.fill',
              android: 'report_problem',
              web: 'report_problem',
            }}
            label="الإبلاغ عن عدم الاستلام"
            size="sm"
            onPress={() =>
              router.push({
                pathname: '/care/[caseId]/claims',
                params: { caseId, issue: 'refund-execution' },
              })
            }
            variant="secondary"
          />
        </CareActionFooter>
        <ConfirmationDialog
          visible={confirmingReceipt && !receiptResponse}
          title="هل استلمت مبلغ الاسترداد؟"
          description="أكد فقط إذا وصل المبلغ إليك فعلياً من العيادة. لا يتم تحويل أي أموال داخل التطبيق، ويبقى تسجيل الاستلام بانتظار التحقق."
          confirmLabel="نعم، استلمت المبلغ"
          onCancel={() => setConfirmingReceipt(false)}
          onConfirm={() => {
            if (receiptResponse || readState !== 'success') return;
            submitFinancialEventResponse(
              'refund-execution-case-001',
              'confirmed',
              'أكد المريض استلام الاسترداد الخارجي',
            );
            setConfirmingReceipt(false);
          }}
        />
      </ReadStateBoundary>
    </Screen>
  );
}
