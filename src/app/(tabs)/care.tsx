import { useState, type ReactNode } from 'react';
import { Platform, Pressable, View, ScrollView, useWindowDimensions, Text, Image } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { AppIcon, AppText, ReadStateNotice, Screen, StatusIndicator, ThemeToggle } from '@/shared/components/ui';

import { BottomSheet, Button as HeroButton, Chip, Card as HeroCard, Button as NavigationHeroButton } from 'heroui-native';
import { useRouter, useLocalSearchParams, type Href } from 'expo-router';



import { type LocalCareDraft, useCareDrafts } from '@/shared/state/care-draft-provider';


import { SectionTabs } from '@/shared/components/ui/section-tabs';

import { useMockScenario, type MockScenarioDefinition, type MockBookingRequest } from '@/shared/state/scenario-store';



import { CenteredActionIcon } from '@/shared/components/ui/centered-action-icon';
import { CompactBadgeLabel } from '@/shared/components/ui/compact-badge-label';
import { useAppTheme } from '@/shared/theme/use-app-theme';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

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

const PATIENT_TAB_HEIGHT = 56;

const PATIENT_TAB_TOP_PADDING = 8;

const PATIENT_TAB_BAR_HEIGHT = PATIENT_TAB_HEIGHT + PATIENT_TAB_TOP_PADDING;


type AppliedFilterItem = {
  key: string;
  label: string;
  onRemove: () => void;
};

function AppliedFilterChips({
  items,
  onClearAll,
}: {
  items: readonly AppliedFilterItem[];
  onClearAll?: () => void;
}) {
  if (!items.length) return null;

  return (
    <View
      className="flex-row-reverse flex-wrap items-center gap-2"
      accessibilityLabel="الفلاتر المختارة"
    >
      {items.map((item) => (
        <Chip
          key={item.key}
          variant="soft"
          color="accent"
          size="md"
          accessibilityRole="button"
          accessibilityLabel={'إزالة فلتر ' + item.label}
          onPress={item.onRemove}
          className="min-h-[34px] flex-row-reverse items-center gap-1.5"
        >
          <Chip.Label>{item.label}</Chip.Label>
          <AppIcon
            name={{ ios: 'xmark', android: 'close', web: 'close' }}
            size={13}
            tone="action"
          />
        </Chip>
      ))}
      {onClearAll ? (
        <Chip
          variant="soft"
          color="default"
          size="md"
          accessibilityRole="button"
          accessibilityLabel="مسح جميع الفلاتر"
          onPress={onClearAll}
          className="min-h-[34px] flex-row-reverse items-center gap-1.5"
        >
          <Chip.Label>مسح الكل</Chip.Label>
          <AppIcon
            name={{ ios: 'xmark', android: 'close', web: 'close' }}
            size={13}
            tone="secondary"
          />
        </Chip>
      ) : null}
    </View>
  );
}


function BookingRow({ item, onPress }: { item: BookingItem; onPress: () => void }) {
  const tone =
    item.status === 'confirmed'
      ? 'success'
      : item.status === 'completed'
        ? 'neutral'
        : item.status === 'cancelled'
          ? 'danger'
          : 'warning';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={'تفاصيل الحجز: ' + item.serviceName}
      onPress={onPress}
    >
      <HeroCard
        variant="default"
        className="gap-3 rounded-[15px] border border-border-subtle bg-surface-default p-3.5"
      >
        <View className="flex-row-reverse items-center gap-2.5">
          <CenteredActionIcon name="calendar" frameSize={44} iconSize={20} />
          <View className="min-w-0 flex-1 items-end gap-1">
            <View className="w-full flex-row-reverse items-center justify-between gap-2">
              <View className="min-w-0 flex-1">
                <CareRecordTitle title={item.serviceName} provider={item.providerName} />
              </View>
              <StatusIndicator label={item.statusLabel} tone={tone} />
            </View>
            <AppText
              variant="caption"
              align="right"
              className="w-full text-content-secondary"
              numberOfLines={1}
            >
              {item.branch}
            </AppText>
          </View>
          <AppIcon
            name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }}
            size={27}
            tone="action"
          />
        </View>
        <View className="flex-row-reverse items-center justify-between gap-2">
          <View className="min-w-0 flex-1 flex-row-reverse items-center gap-1.5">
            <AppIcon
              name={{ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }}
              size={15}
              tone="secondary"
            />
            <AppText
              align="right"
              variant="caption"
              className="min-w-0 flex-1 text-content-secondary"
              numberOfLines={2}
            >
              {item.dateLabel} · {item.timeLabel}
            </AppText>
          </View>
        </View>
      </HeroCard>
    </Pressable>
  );
}

function CareRecordTitle({
  title,
  provider,
  prominent = false,
}: {
  title: string;
  provider: string;
  prominent?: boolean;
}) {
  return (
    <AppText
      align="right"
      direction="rtl"
      variant={prominent ? 'heading-4' : 'body-strong'}
      className="w-full font-ui-semibold"
      numberOfLines={2}
    >
      {title}
      <Text className="font-ui-regular text-content-secondary">{' · ' + provider}</Text>
    </AppText>
  );
}

function getCurrentCareStage(careCase: MockCareCase): MockCareStage | undefined {
  return careCase.stages.find((stage) => stage.status === 'current');
}

function getCareStageSummary(careCase: MockCareCase) {
  const total = careCase.stages.length;
  const finished = careCase.stages.filter((stage) => stage.status === 'completed').length;
  return { finished, total, current: getCurrentCareStage(careCase) };
}

function CareCaseStatusBadge({
  careCase,
  draft = false,
}: {
  careCase?: MockCareCase;
  draft?: boolean;
}) {
  const completed = !draft && (careCase?.progress ?? 0) >= 100;
  const label = draft ? 'مسودة' : completed ? 'مكتملة' : 'قيد العلاج';
  return (
    <View
      accessible
      accessibilityLabel={draft ? 'مسودة' : completed ? 'العلاج مكتمل' : 'قيد العلاج'}
      className={
        'min-h-[29px] max-w-full flex-row-reverse items-center self-start gap-1 rounded-full px-2 py-1 ' +
        (draft ? 'bg-surface-subtle' : completed ? 'bg-tone-success-fill' : 'bg-action-subtle')
      }
      style={{ direction: 'ltr', flexShrink: 1 }}
    >
      <View
        className={
          'h-[7px] w-[7px] shrink-0 rounded-full ' +
          (draft
            ? 'bg-content-secondary'
            : completed
              ? 'bg-tone-success-text'
              : 'bg-action-primary')
        }
      />
      <CompactBadgeLabel
        label={label}
        className={
          'font-ui-semibold ' +
          (draft
            ? 'text-content-secondary'
            : completed
              ? 'text-tone-success-text'
              : 'text-content-link')
        }
      />
    </View>
  );
}

function CareProgressTrack({ progress }: { progress: number }) {
  // Explicit native heights: relying on arbitrary class h-[6px] let this view
  // grow to a screen-sized pill on iOS when its child used percentage width.
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={'تقدم العلاج ' + progress + ' بالمئة'}
      accessibilityValue={{ min: 0, max: 100, now: progress }}
      className="bg-surface-subtle"
      style={{
        width: '100%',
        height: 6,
        borderRadius: 99,
        overflow: 'hidden',
        flexShrink: 0,
        alignItems: 'flex-end',
      }}
    >
      <View
        className="bg-action-primary"
        style={{ width: `${progress}%`, height: 6, borderRadius: 99 }}
      />
    </View>
  );
}

function CaseRow({
  item,
  onContinueDraft,
  onRemoveDraft,
}: {
  item: MockCareCase | LocalCareDraft;
  onContinueDraft?: (draft: LocalCareDraft) => void;
  onRemoveDraft?: (draft: LocalCareDraft) => void;
}) {
  const router = useRouter();
  const careCase = 'progress' in item ? item : null;
  const draft = careCase ? null : (item as LocalCareDraft);
  const summary = careCase ? getCareStageSummary(careCase) : null;
  const progress = careCase ? Math.min(100, Math.max(0, careCase.progress)) : 0;
  const display = draft
    ? getDraftCaseDisplay(draft)
    : {
        title: careCase!.title,
        provider: careCase!.provider,
        branch: careCase!.branch,
        detail: '',
      };

  const openDetails = () => {
    if (draft) onContinueDraft?.(draft);
    else if (careCase)
      router.push({ pathname: '/care/[caseId]/timeline', params: { caseId: careCase.id } });
  };
  const openPlanOrDelete = () => {
    if (draft) onRemoveDraft?.(draft);
    else if (careCase)
      router.push({ pathname: '/care/[caseId]/plan', params: { caseId: careCase.id } });
  };

  return (
    <HeroCard
      variant="default"
      className="gap-3 rounded-[16px] border border-border-subtle bg-surface-default p-3.5"
    >
      <View className="flex-row-reverse items-center gap-3">
        <CenteredActionIcon name="care" frameSize={44} iconSize={20} />
        <View className="min-w-0 flex-1 items-end gap-1">
          <View className="w-full flex-row-reverse items-center justify-between gap-2">
            <View className="min-w-0 flex-1">
              <CareRecordTitle title={display.title} provider={display.provider} />
            </View>
            <CareCaseStatusBadge careCase={careCase ?? undefined} draft={!!draft} />
          </View>
          <AppText
            align="right"
            variant="caption"
            className="text-content-secondary"
            numberOfLines={1}
          >
            {display.branch}
          </AppText>
        </View>
      </View>

      {draft ? (
        <View className="gap-1 rounded-[11px] bg-surface-subtle px-3 py-2.5">
          <AppText align="right" variant="caption" className="text-content-secondary">
            آخر خطوة محفوظة
          </AppText>
          <AppText align="right" variant="label" className="font-ui-medium text-content-primary">
            {display.detail}
          </AppText>
        </View>
      ) : summary && summary.total > 0 ? (
        <View className="gap-2" style={{ flexShrink: 0 }}>
          <View className="flex-row-reverse items-center justify-between gap-2">
            <AppText align="right" variant="caption" className="text-content-secondary">
              {summary.finished} من {summary.total} مراحل مكتملة
            </AppText>
            <AppText
              direction="ltr"
              align="center"
              variant="caption"
              className="shrink-0 font-ui-medium text-content-link"
              numberOfLines={1}
              style={{ minWidth: 48 }}
            >
              {progress}%
            </AppText>
          </View>
          <CareProgressTrack progress={progress} />
        </View>
      ) : null}

      <View className="flex-row-reverse gap-2">
        <HeroButton
          variant="primary"
          className="min-h-[46px] min-w-0 flex-1 rounded-[12px] bg-action-primary"
          onPress={openDetails}
        >
          <HeroButton.Label
            className="w-full font-ui-semibold text-content-on-action"
            style={{ textAlign: 'center', writingDirection: 'rtl', fontSize: 12, flexShrink: 1 }}
          >
            {draft ? 'متابعة المسودة' : 'تفاصيل الحالة'}
          </HeroButton.Label>
        </HeroButton>
        <HeroButton
          variant="outline"
          className="min-h-[46px] min-w-0 flex-1 rounded-[12px] border-action-primary"
          onPress={openPlanOrDelete}
        >
          <HeroButton.Label
            className="w-full font-ui-semibold text-content-link"
            style={{ textAlign: 'center', writingDirection: 'rtl', fontSize: 12, flexShrink: 1 }}
          >
            {draft ? 'حذف المسودة' : 'خطة العلاج'}
          </HeroButton.Label>
        </HeroButton>
      </View>
    </HeroCard>
  );
}


// Local care utilities.
interface MockProviderAvailability {
  dateKey: string;
  dateLabel: string;
  slots: string[];
}

type MockProviderPriceMode = 'fixed' | 'range' | 'free' | 'requires-plan';

interface MockProviderPriceFact {
  mode: MockProviderPriceMode;
  amount?: number;
  amount_min?: number;
  amount_max?: number;
  currency: 'SYP';
  displayLabel: string;
  includesSummary?: string;
  extraCostSummary?: string;
}

interface MockProvider {
  id: string;
  name: string;
  initials: string;
  imageUrl: string;
  specialty: string;
  branch: string;
  area: string;
  rating: number;
  reviews: number;
  experienceYears: number;
  nextAvailable: string;
  assessmentFreshnessLabel: string;
  protectionLabel: string;
  protectionActive: boolean;
  serviceCodes: string[];
  prices: Record<string, MockProviderPriceFact>;
  availability: MockProviderAvailability[];
}

const fixedPrice = (
  amount: number,
  displayLabel: string,
  includesSummary?: string,
  extraCostSummary?: string,
): MockProviderPriceFact => ({
  mode: 'fixed',
  amount,
  currency: 'SYP',
  displayLabel,
  includesSummary,
  extraCostSummary,
});

const rangePrice = (
  amountMin: number,
  amountMax: number,
  displayLabel: string,
  includesSummary?: string,
  extraCostSummary?: string,
): MockProviderPriceFact => ({
  mode: 'range',
  amount_min: amountMin,
  amount_max: amountMax,
  currency: 'SYP',
  displayLabel,
  includesSummary,
  extraCostSummary,
});

const freePrice = (includesSummary?: string): MockProviderPriceFact => ({
  mode: 'free',
  amount: 0,
  currency: 'SYP',
  displayLabel: 'مجاني',
  includesSummary,
});

const mockProviders: MockProvider[] = [
  {
    id: 'provider-layan',
    name: 'د. ليان يوسف',
    initials: 'لي',
    imageUrl: 'https://i.pravatar.cc/240?img=47',
    specialty: 'اختصاص علاج الجذور والترميم',
    branch: 'مركز نور الأسنان',
    area: 'الجميلية',
    rating: 4.8,
    reviews: 124,
    experienceYears: 9,
    nextAvailable: 'السبت 24 تشرين الأول · 10:00 ص',
    assessmentFreshnessLabel: 'تم التحقق من الأهلية في 18 تشرين الأول 2026',
    protectionLabel: 'مستوى حماية تجريبي مشروط بالخدمة',
    protectionActive: true,
    serviceCodes: ['dental-checkup', 'dental-cleaning', 'dental-filling', 'root-canal'],
    prices: {
      'dental-checkup': fixedPrice(
        1250,
        '1,250 ل.س',
        'يشمل الفحص السريري الأولي لهذه الزيارة.',
        'أي تصوير أو إجراء علاجي لاحق يسعّر كبند منفصل إذا لزم.',
      ),
      'dental-cleaning': fixedPrice(1900, '1,900 ل.س', 'يشمل جلسة تنظيف الأسنان القياسية.'),
      'dental-filling': rangePrice(
        2250,
        2600,
        '2,250–2,600 ل.س',
        'النطاق يعتمد على نوع وموقع الحشوة.',
        'أي علاج إضافي بعد الفحص غير داخل هذا النطاق.',
      ),
      'root-canal': rangePrice(
        600,
        900,
        '600–900 ل.س',
        'النطاق التقريبي المعروض لعلاج الجذور في النموذج.',
        'السعر النهائي والتصوير والترميم يحددها الطبيب بعد التقييم.',
      ),
    },
    availability: [
      {
        dateKey: '2026-10-24',
        dateLabel: 'السبت 24 تشرين الأول',
        slots: ['10:00 ص', '10:30 ص', '11:30 ص', '5:30 م'],
      },
      {
        dateKey: '2026-10-25',
        dateLabel: 'الأحد 25 تشرين الأول',
        slots: ['9:30 ص', '12:00 م', '4:00 م'],
      },
      {
        dateKey: '2026-10-26',
        dateLabel: 'الاثنين 26 تشرين الأول',
        slots: ['10:30 ص', '2:00 م', '6:00 م'],
      },
    ],
  },
  {
    id: 'provider-omar',
    name: 'د. عمر الأحمد',
    initials: 'عا',
    imageUrl: 'https://i.pravatar.cc/240?img=12',
    specialty: 'علاج جذور الأسنان',
    branch: 'مركز الفرقان التخصصي',
    area: 'الفرقان',
    rating: 4.8,
    reviews: 94,
    experienceYears: 11,
    nextAvailable: 'السبت 24 تشرين الأول · 11:00 ص',
    assessmentFreshnessLabel: 'تم التحقق من الأهلية في 18 تشرين الأول 2026',
    protectionLabel: 'الحماية الممولة غير مفعلة لهذه الخدمة',
    protectionActive: false,
    serviceCodes: ['dental-checkup', 'dental-filling'],
    prices: {
      'dental-checkup': fixedPrice(1400, '1,400 ل.س', 'يشمل الفحص والتقييم الأولي.'),
      'dental-filling': fixedPrice(2500, '2,500 ل.س', 'يشمل حشوة قياسية واحدة.'),
    },
    availability: [
      {
        dateKey: '2026-10-24',
        dateLabel: 'السبت 24 تشرين الأول',
        slots: ['11:00 ص', '1:30 م', '6:30 م'],
      },
      {
        dateKey: '2026-10-26',
        dateLabel: 'الاثنين 26 تشرين الأول',
        slots: ['9:00 ص', '11:00 ص', '3:30 م'],
      },
    ],
  },
  {
    id: 'provider-karim',
    name: 'د. كريم حمدان',
    initials: 'كح',
    imageUrl: 'https://i.pravatar.cc/240?img=20',
    specialty: 'علاج الجذور',
    branch: 'عيادات الشفاء',
    area: 'الجميلية',
    rating: 4.7,
    reviews: 89,
    experienceYears: 10,
    nextAvailable: 'الخميس 10:30',
    assessmentFreshnessLabel: 'معلومات مهنية للتجربة · تتطلب تأكيداً',
    protectionLabel: 'مستوى حماية تجريبي مشروط بالخدمة',
    protectionActive: true,
    serviceCodes: ['root-canal'],
    prices: {
      'root-canal': fixedPrice(
        750,
        '750 ل.س',
        'السعر التوضيحي لعلاج الجذور في النموذج.',
        'قد تتغير البنود والتكلفة بعد الفحص.',
      ),
    },
    availability: [
      {
        dateKey: '2026-10-22',
        dateLabel: 'الخميس 22 تشرين الأول',
        slots: ['10:30 ص', '12:00 م'],
      },
    ],
  },
  {
    id: 'provider-rama',
    name: 'د. راما بركات',
    initials: 'رب',
    imageUrl: 'https://i.pravatar.cc/240?img=45',
    specialty: 'عناية وقائية وتجميلية',
    branch: 'عيادات الجميلية',
    area: 'الجميلية',
    rating: 4.7,
    reviews: 76,
    experienceYears: 6,
    nextAvailable: 'السبت 24 تشرين الأول · 9:00 ص',
    assessmentFreshnessLabel: 'تم التحقق من الأهلية في 17 تشرين الأول 2026',
    protectionLabel: 'مستوى حماية تجريبي مشروط بالخدمة',
    protectionActive: true,
    serviceCodes: ['dental-checkup', 'dental-cleaning', 'teeth-whitening'],
    prices: {
      'dental-checkup': freePrice('يشمل استشارة فحص أولية فقط.'),
      'dental-cleaning': fixedPrice(1750, '1,750 ل.س', 'يشمل جلسة تنظيف قياسية.'),
      'teeth-whitening': fixedPrice(
        4750,
        '4,750 ل.س',
        'يشمل جلسة التبييض المسجلة.',
        'أي علاج تمهيدي مطلوب قبل التبييض يسعّر منفصلاً.',
      ),
    },
    availability: [
      {
        dateKey: '2026-10-24',
        dateLabel: 'السبت 24 تشرين الأول',
        slots: ['9:00 ص', '12:30 م', '4:30 م'],
      },
      {
        dateKey: '2026-10-25',
        dateLabel: 'الأحد 25 تشرين الأول',
        slots: ['10:00 ص', '1:00 م', '5:00 م'],
      },
    ],
  },
  {
    id: 'provider-rana',
    name: 'د. رنا الخطيب',
    initials: 'رخ',
    imageUrl: 'https://i.pravatar.cc/240?img=45',
    specialty: 'علاج أمراض اللثة',
    branch: 'مركز الحمدانية لطب الأسنان',
    area: 'الحمدانية',
    rating: 4.8,
    reviews: 109,
    experienceYears: 12,
    nextAvailable: 'الخميس 29 تشرين الأول · 5:00 م',
    assessmentFreshnessLabel: 'تم تحديث المعلومات في 19 تشرين الأول 2026',
    protectionLabel: 'الحماية الممولة غير مفعلة لهذه الخدمة',
    protectionActive: false,
    serviceCodes: ['periodontics', 'dental-cleaning', 'dental-checkup'],
    prices: {
      periodontics: rangePrice(3000, 3500, '3,000–3,500 ل.س', 'يتحدد عدد الجلسات بعد تقييم اللثة.'),
      'dental-cleaning': fixedPrice(1900, '1,900 ل.س'),
      'dental-checkup': fixedPrice(1250, '1,250 ل.س'),
    },
    availability: [
      { dateKey: '2026-10-29', dateLabel: 'الخميس 29 تشرين الأول', slots: ['5:00 م', '6:00 م'] },
      { dateKey: '2026-10-31', dateLabel: 'السبت 31 تشرين الأول', slots: ['10:30 ص', '1:00 م'] },
    ],
  },
  {
    id: 'provider-nour-hassan',
    name: 'د. نور الحسن',
    initials: 'نح',
    imageUrl: 'https://i.pravatar.cc/240?img=42',
    specialty: 'التيجان والتركيبات السنية',
    branch: 'مركز نور الأسنان',
    area: 'الجميلية',
    rating: 4.8,
    reviews: 95,
    experienceYears: 10,
    nextAvailable: 'السبت 24 تشرين الأول · 12:00 م',
    assessmentFreshnessLabel: 'تم تحديث المعلومات في 19 تشرين الأول 2026',
    protectionLabel: 'مستوى حماية تجريبي مشروط بالخدمة',
    protectionActive: true,
    serviceCodes: ['crowns', 'bridges', 'dentures'],
    prices: {
      crowns: fixedPrice(9000, '9,000 ل.س', 'يشمل تاجاً واحداً بعد اعتماد قياسات السن.'),
      bridges: rangePrice(14000, 18000, '14,000–18,000 ل.س'),
      dentures: rangePrice(7000, 10000, '7,000–10,000 ل.س'),
    },
    availability: [
      { dateKey: '2026-10-24', dateLabel: 'السبت 24 تشرين الأول', slots: ['12:00 م', '3:00 م'] },
      { dateKey: '2026-10-27', dateLabel: 'الثلاثاء 27 تشرين الأول', slots: ['11:00 ص', '4:00 م'] },
    ],
  },
];

function futureDemoDay(daysAhead: number, slots: string[]): MockProviderAvailability {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  const dateKey = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
  const dateLabel = date.toLocaleDateString('ar-SY-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' });
  return { dateKey, dateLabel, slots };
}

for (const [index, provider] of mockProviders.entries()) {
  // These times are fixtures, not clinic-confirmed availability.
  provider.availability = [
    futureDemoDay(1 + (index % 2), ['9:30 ص', '11:00 ص', '2:30 م']),
    futureDemoDay(3 + (index % 3), ['10:00 ص', '12:30 م', '5:00 م']),
    futureDemoDay(7, ['9:00 ص', '4:00 م']),
  ];
  provider.nextAvailable = `${provider.availability[0]!.dateLabel} · ${provider.availability[0]!.slots[0]}`;
}

function getMockProvider(providerId?: string): MockProvider | undefined {
  return mockProviders.find((provider) => provider.id === providerId);
}

const stageLabels: Record<LocalCareDraft['route'], string> = {
  '/assessment/start': 'بداية تحديد الحالة',
  '/assessment/patient': 'اختيار المريض',
  '/assessment/complaint': 'تحديد المشكلة',
  '/assessment/location': 'تحديد مكان المشكلة',
  '/assessment/questions': 'تفاصيل الأعراض',
  '/assessment/health': 'مراجعة المعلومات الصحية',
  '/assessment/media': 'إضافة الملفات والصور',
  '/assessment/review': 'مراجعة المعلومات',
  '/assessment/needs-more-info': 'استكمال المعلومات',
  '/assessment/manual-review': 'المراجعة الأولية',
  '/discover/providers/results': 'اختيار الطبيب المناسب',
  '/booking/slots': 'اختيار الموعد',
  '/booking/patient': 'تحديد المريض',
  '/booking/review': 'مراجعة الحجز',
};

function getDraftCaseDisplay(draft: LocalCareDraft) {
  const providerId = draft.booking?.providerId ?? draft.params?.providerId;
  const doctor = providerId ? getMockProvider(providerId) : undefined;
  const provider = doctor?.name ?? 'لم يتم اختيار الطبيب بعد';
  const branch = doctor?.branch ?? 'العيادة غير محددة بعد';
  const stage = stageLabels[draft.route];
  const date = draft.booking?.dateLabel ?? draft.params?.dateLabel;
  const time = draft.booking?.timeLabel ?? draft.params?.timeLabel;
  const details = [stage, date, time].filter(Boolean).join(' · ');
  return {
    title: draft.title,
    provider,
    branch,
    detail: details || draft.detail,
  };
}

function partitionCareRecords(records: readonly CareItem[], today = new Date()) {
  const cases = records
    .filter((item): item is Extract<CareItem, { kind: 'case' }> => item.kind === 'case')
    .map((item) => item.record)
    .sort((a, b) => {
      const activeDiff = Number(a.progress >= 100) - Number(b.progress >= 100);
      return activeDiff || a.id.localeCompare(b.id);
    });

  const bookings = records
    .filter((item): item is Extract<CareItem, { kind: 'booking' }> => item.kind === 'booking')
    .map((item) => item.record)
    .sort((a, b) => {
      const priority = (booking: typeof a) =>
        booking.status === 'pending' || booking.status === 'eligibility-review'
          ? 0
          : isUpcomingMockBooking(booking, today)
            ? 1
            : booking.status === 'confirmed'
              ? 2
              : booking.status === 'completed'
                ? 3
                : 4;
      const result = priority(a) - priority(b);
      if (result) return result;
      const firstDate = 'dateKey' in a ? a.dateKey : undefined;
      const secondDate = 'dateKey' in b ? b.dateKey : undefined;
      if (firstDate && secondDate) {
        return priority(a) <= 2
          ? firstDate.localeCompare(secondDate)
          : secondDate.localeCompare(firstDate);
      }
      return a.id.localeCompare(b.id);
    });

  return { cases, bookings };
}



// Local types.
type BookingItem = MockBooking | MockBookingRequest;

type CareItem =
  | { kind: 'booking'; record: BookingItem }
  | { kind: 'case'; record: MockCareCase };

type StructuralReadState =
  | 'loading-initial'
  | 'loading-refresh'
  | 'empty-no-data'
  | 'empty-filtered'
  | 'partial'
  | 'stale'
  | 'error-fetch'
  | 'error-permission'
  | 'success';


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


// Local booking training fixtures and helpers.
type MockBookingStatus =
  'confirmed' | 'pending' | 'eligibility-review' | 'cancelled' | 'completed';

interface MockBooking {
  id: string;
  serviceCode: string;
  serviceName: string;
  providerId: string;
  providerName: string;
  branch: string;
  patientName: string;
  dateLabel: string;
  timeLabel: string;
  priceLabel: string;
  status: MockBookingStatus;
  /** ISO local date; display labels alone are not sortable. */
  dateKey?: string;
  statusLabel: string;
  note?: string;
  cancellationConsequence?: string;
  closureReasonCode?: 'ALTERNATIVE_EXPIRED' | 'PROVIDER_ELIGIBILITY_SUSPENDED';
  eligibilityReviewDueLabel?: string;
  actionDeadlineLabel?: string;
}

const mockBookings: MockBooking[] = [
  {
    id: 'booking-001',
    serviceCode: 'dental-checkup',
    serviceName: 'فحص الأسنان',
    providerId: 'provider-layan',
    providerName: 'د. ليان يوسف',
    branch: 'مركز نور الأسنان',
    patientName: 'أحمد خالد',
    dateKey: '2026-10-24',
    dateLabel: 'السبت 24 تشرين الأول 2026',
    timeLabel: '10:30 ص',
    priceLabel: '1,250 ل.س',
    status: 'confirmed',
    statusLabel: 'مؤكد',
    note: 'يفضل الوصول قبل الموعد بـ10 دقائق.',
    cancellationConsequence:
      'إلغاء هذا الحجز يلغي الموعد الحالي فقط. لا يوجد أثر مالي مسجل على هذا الحجز، وأي موعد جديد يحتاج طلباً جديداً.',
  },
  {
    id: 'booking-002',
    serviceCode: 'dental-cleaning',
    serviceName: 'تنظيف الأسنان',
    providerId: 'provider-rama',
    providerName: 'د. راما بركات',
    branch: 'عيادات الجميلية',
    patientName: 'أحمد خالد',
    dateKey: '2026-08-28',
    dateLabel: '28 آب 2026',
    timeLabel: '12:30 م',
    priceLabel: '1,750 ل.س',
    status: 'completed',
    statusLabel: 'مكتمل',
  },
  {
    id: 'booking-009',
    serviceCode: 'crowns',
    serviceName: 'تثبيت التاج النهائي',
    providerId: 'provider-nour-hassan',
    providerName: 'د. نور الحسن',
    branch: 'مركز نور الأسنان',
    patientName: 'أحمد خالد',
    dateKey: '2026-09-20',
    dateLabel: 'الأحد 20 أيلول 2026',
    timeLabel: '10:00 ص',
    priceLabel: '9,000 ل.س',
    status: 'completed',
    statusLabel: 'مكتمل',
    note: 'تم تثبيت التاج النهائي وإغلاق الحالة 2764.',
  },
  {
    id: 'booking-006',
    serviceCode: 'root-canal',
    serviceName: 'علاج الجذور',
    providerId: 'provider-karim',
    providerName: 'د. كريم حمدان',
    branch: 'عيادات الشفاء',
    patientName: 'أحمد خالد',
    dateKey: '2026-10-22',
    dateLabel: 'الخميس 22 تشرين الأول 2026',
    timeLabel: '10:30 ص',
    priceLabel: '750 ل.س',
    status: 'confirmed',
    statusLabel: 'مؤكد',
    note: 'موعد منفصل، لا يرتبط تلقائياً بأي حالة علاجية.',
  },
  {
    id: 'booking-007',
    serviceCode: 'teeth-whitening',
    serviceName: 'تبييض الأسنان',
    providerId: 'provider-rama',
    providerName: 'د. راما بركات',
    branch: 'عيادات الجميلية',
    patientName: 'أحمد خالد',
    dateKey: '2026-10-24',
    dateLabel: 'السبت 24 تشرين الأول 2026',
    timeLabel: '9:00 ص',
    priceLabel: '4,750 ل.س',
    status: 'cancelled',
    statusLabel: 'ملغى',
    note: 'تم إلغاء هذا الموعد؛ لا يُعد قابلاً للحضور.',
    cancellationConsequence: 'لا توجد دفعة مثبتة عليه في بيانات التجربة.',
  },
  {
    id: 'booking-008',
    serviceCode: 'periodontics',
    serviceName: 'تنظيف عميق للثة',
    providerId: 'provider-rana',
    providerName: 'د. رنا الخطيب',
    branch: 'مركز الحمدانية لطب الأسنان',
    patientName: 'أحمد خالد',
    dateKey: '2026-10-29',
    dateLabel: 'الخميس 29 تشرين الأول 2026',
    timeLabel: '5:00 م',
    priceLabel: '3,500 ل.س',
    status: 'confirmed',
    statusLabel: 'مؤكد',
    note: 'متابعة علاج اللثة، مرتبط بالحالة 2910.',
  },
  {
    id: 'booking-016',
    serviceCode: 'root-canal',
    serviceName: 'استكمال علاج الجذور',
    providerId: 'provider-layan',
    providerName: 'د. ليان يوسف',
    branch: 'مركز نور الأسنان',
    patientName: 'أحمد خالد',
    dateKey: '2026-10-28',
    dateLabel: 'الأربعاء 28 تشرين الأول 2026',
    timeLabel: '4:00 م',
    priceLabel: '600–900 ل.س',
    status: 'confirmed',
    statusLabel: 'مؤكد',
    note: 'موعد متابعة مرتبط بالحالة 2841.',
  },
];

const mockAlternativeAppointment = {
  bookingId: 'booking-001',
  providerId: 'provider-layan',
  serviceCode: 'dental-checkup',
  requestedDateLabel: 'السبت 24 تشرين الأول',
  requestedTimeLabel: '10:30 ص',
  proposedDateLabel: 'الأحد 25 تشرين الأول',
  proposedTimeLabel: '12:00 م',
  decisionDeadlineLabel: '23 تشرين الأول · 8:00 م',
  reason: 'تعديل على جدول العيادة.',
} as const;

function getMockBookingsForScenario(scenario: MockScenarioDefinition): MockBooking[] {
  if (scenario.flags?.bookingEligibilityCancelled) {
    return mockBookings.map((booking, index) =>
      index === 0
        ? {
            ...booking,
            status: 'cancelled',
            statusLabel: 'أُلغي بدون عقوبة',
            closureReasonCode: 'PROVIDER_ELIGIBILITY_SUSPENDED',
            note: 'لم تُستعد أهلية مقدم الخدمة قبل مهلة المراجعة، لذلك أُلغي الموعد تلقائياً. لا توجد عقوبة على المريض.',
            cancellationConsequence:
              'يمكنك اختيار مقدم خدمة أو موعد جديد. الحجز الملغى يبقى محفوظاً كسجل ولا يعود للحالة المؤكدة.',
          }
        : booking,
    );
  }

  if (scenario.flags?.bookingEligibilityRestored) {
    return mockBookings.map((booking, index) =>
      index === 0
        ? {
            ...booking,
            status: 'confirmed',
            statusLabel: 'مؤكد بعد المراجعة',
            note: 'اكتملت مراجعة الأهلية بقرار جديد صالح، وعاد الموعد للحالة المؤكدة ويمكن حضوره.',
          }
        : booking,
    );
  }

  if (scenario.flags?.bookingAlternativeExpired) {
    return mockBookings.map((booking, index) =>
      index === 0
        ? {
            ...booking,
            status: 'cancelled',
            statusLabel: 'الموعد لم يتأكد',
            closureReasonCode: 'ALTERNATIVE_EXPIRED',
            note: 'انتهت مهلة قبول الموعد البديل، لذلك أغلق طلب الحجز بدون تأكيد. ما في أي عقوبة على المريض.',
            cancellationConsequence:
              'يمكنك إرسال طلب حجز جديد لوقت أو مقدم خدمة آخر. الاقتراح السابق ما عاد قابل للقبول.',
          }
        : booking,
    );
  }

  if (scenario.flags?.bookingEligibilityReview) {
    return mockBookings.map((booking, index) =>
      index === 0
        ? {
            ...booking,
            status: 'eligibility-review',
            statusLabel: 'تحت مراجعة الأهلية',
            eligibilityReviewDueLabel: 'يجب حسم المراجعة قبل ساعتين من الموعد',
            actionDeadlineLabel: 'القرار المتوقع قبل الموعد بساعتين',
            note: 'تم تعليق قابلية حضور الموعد مؤقتاً بعد تغيّر أهلية مقدم الخدمة. لا تتوجه للموعد قبل تحديث الحالة.',
          }
        : booking,
    );
  }

  if (scenario.flags?.bookingAlternative) {
    return mockBookings.map((booking, index) =>
      index === 0
        ? {
            ...booking,
            status: 'pending',
            statusLabel: 'بانتظار قرارك على البديل',
            actionDeadlineLabel: `مهلة القرار: ${mockAlternativeAppointment.decisionDeadlineLabel}`,
            note: 'الموعد المطلوب أصلاً لم يتم تأكيده. العيادة اقترحت وقتاً بديلاً ضمن مهلة محددة.',
          }
        : booking,
    );
  }

  if (scenario.flags?.bookingPending) {
    return mockBookings.map((booking, index) =>
      index === 0
        ? {
            ...booking,
            status: 'pending',
            statusLabel: 'قيد التأكيد',
            actionDeadlineLabel: 'الرد المتوقع خلال 30 دقيقة',
            note: 'تم إرسال طلب الحجز، والعيادة عم تراجع توفر الموعد قبل التأكيد النهائي.',
          }
        : booking,
    );
  }

  return mockBookings;
}

function isUpcomingMockBooking(
  booking: Pick<MockBooking, 'status' | 'dateKey'>,
  today: Date = new Date(),
): boolean {
  if (booking.status !== 'confirmed' || !booking.dateKey) return false;
  const [year, month, day] = booking.dateKey.split('-').map(Number);
  if (!year || !month || !day) return false;
  return new Date(year, month - 1, day, 23, 59, 59).getTime() >= today.getTime();
}


type CareMainTab = 'cases' | 'bookings';
type CareCaseQuickFilter = 'الكل' | 'قيد العلاج' | 'مكتملة' | 'مسودة';
type CareBookingQuickFilter = 'الكل' | 'القادمة' | 'بانتظار التأكيد';
const caseQuickFilters: readonly CareCaseQuickFilter[] = [
  'الكل',
  'قيد العلاج',
  'مكتملة',
  'مسودة',
];
const bookingQuickFilters: readonly CareBookingQuickFilter[] = [
  'الكل',
  'القادمة',
  'بانتظار التأكيد',
];

type CaseAdvancedFilters = {
  actionRequired: boolean;
  provider: string;
  clinic: string;
};
type BookingAdvancedFilters = {
  status: 'all' | 'confirmed' | 'pending' | 'completed' | 'cancelled';
  period: 'all' | 'future' | 'past';
  dateFrom: string | null;
  dateTo: string | null;
  provider: string;
  clinic: string;
  patient: string;
};
const defaultCaseAdvanced: CaseAdvancedFilters = {
  actionRequired: false,
  provider: '',
  clinic: '',
};
const defaultBookingAdvanced: BookingAdvancedFilters = {
  status: 'all',
  period: 'all',
  dateFrom: null,
  dateTo: null,
  provider: '',
  clinic: '',
  patient: '',
};

function bookingDateKey(record: BookingItem) {
  return 'dateKey' in record && typeof record.dateKey === 'string' ? record.dateKey : undefined;
}
function todayDateKey(date: Date) {
  const y = date.getFullYear();
  return [
    y,
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

function isCaseActionRequired(careCase: MockCareCase): boolean {
  return (
    careCase.progress < 100 &&
    Boolean(careCase.nextAction.trim() && careCase.nextAction !== 'لا يوجد إجراء مطلوب')
  );
}
function filterCaseRecords(
  records: readonly MockCareCase[],
  quick: CareCaseQuickFilter,
  advanced: CaseAdvancedFilters,
): MockCareCase[] {
  return records
    .filter(
      (careCase) =>
        (quick === 'الكل' ||
          (quick === 'مكتملة'
            ? careCase.progress >= 100
            : quick === 'مسودة'
              ? false
              : careCase.progress < 100)) &&
        (!advanced.actionRequired || isCaseActionRequired(careCase)) &&
        (!advanced.provider || careCase.provider === advanced.provider) &&
        (!advanced.clinic || careCase.branch === advanced.clinic),
    )
    .sort(
      (a, b) =>
        Number(isCaseActionRequired(b)) - Number(isCaseActionRequired(a)) ||
        Number(a.progress >= 100) - Number(b.progress >= 100) ||
        a.id.localeCompare(b.id),
    );
}

/** A draft is a case-list status, not a separate treatment section. */
function filterDraftCaseRecords(
  drafts: readonly LocalCareDraft[],
  quick: CareCaseQuickFilter,
  advanced: CaseAdvancedFilters,
): LocalCareDraft[] {
  if (quick !== 'الكل' && quick !== 'مسودة') return [];
  return drafts
    .filter((draft) => {
      const { provider, branch } = getDraftCaseDisplay(draft);
      return (
        (!advanced.provider || provider === advanced.provider) &&
        (!advanced.clinic || branch === advanced.clinic)
      );
      // Every unfinished draft has a user action: resume the interrupted flow.
    })
    .sort((a, b) => b.updatedAt - a.updatedAt);
}

function filterBookingRecords(
  records: readonly BookingItem[],
  quick: CareBookingQuickFilter,
  advanced: BookingAdvancedFilters,
  now = new Date(),
): BookingItem[] {
  const today = todayDateKey(now);
  return records.filter((booking) => {
    const pending = booking.status === 'pending' || booking.status === 'eligibility-review';
    const upcoming = isUpcomingMockBooking(booking, now);
    const dateKey = bookingDateKey(booking);
    const quickMatches =
      quick === 'الكل' ||
      (quick === 'القادمة' && upcoming) ||
      (quick === 'بانتظار التأكيد' && pending);
    const statusMatches =
      advanced.status === 'all' ||
      (advanced.status === 'pending' ? pending : booking.status === advanced.status);
    const periodMatches =
      (advanced.period === 'all' ||
        (advanced.period === 'future' ? upcoming : Boolean(dateKey && dateKey < today))) &&
      (!advanced.dateFrom || Boolean(dateKey && dateKey >= advanced.dateFrom)) &&
      (!advanced.dateTo || Boolean(dateKey && dateKey <= advanced.dateTo));
    return (
      quickMatches &&
      statusMatches &&
      periodMatches &&
      (!advanced.provider || booking.providerName === advanced.provider) &&
      (!advanced.clinic || booking.branch === advanced.clinic) &&
      (!advanced.patient || booking.patientName === advanced.patient)
    );
  });
}

function caseAdvancedLabels(filters: CaseAdvancedFilters): string[] {
  return [filters.actionRequired ? 'مطلوب مني إجراء' : '', filters.provider, filters.clinic].filter(
    Boolean,
  );
}
function bookingAdvancedLabels(filters: BookingAdvancedFilters): string[] {
  const statusLabels = {
    all: '',
    confirmed: 'مؤكد',
    pending: 'بانتظار التأكيد',
    completed: 'مكتمل',
    cancelled: 'ملغى',
  };
  const periodLabels = { all: '', future: 'القادمة', past: 'السابقة' };
  return [
    statusLabels[filters.status],
    periodLabels[filters.period],
    filters.dateFrom ? 'من ' + filters.dateFrom : '',
    filters.dateTo ? 'حتى ' + filters.dateTo : '',
    filters.provider,
    filters.clinic,
    filters.patient,
  ].filter(Boolean);
}


function toISO(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}
function fromISO(key: string | null): Date {
  if (!key) return new Date();
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year || 2026, (month || 1) - 1, day || 1, 12);
}
function display(key: string | null) {
  return key
    ? fromISO(key).toLocaleDateString('ar', { year: 'numeric', month: 'short', day: 'numeric' })
    : 'اختار التاريخ';
}

function CareBookingDateFilter({
  value,
  onChange,
}: {
  value: BookingAdvancedFilters;
  onChange: (next: BookingAdvancedFilters) => void;
}) {
  const [active, setActive] = useState<'dateFrom' | 'dateTo' | null>(null);
  const choose = (field: 'dateFrom' | 'dateTo', selected: Date) => {
    const iso = toISO(selected);
    // Keep the two bounds valid even when the user changes the first one.
    onChange({
      ...value,
      [field]: iso,
      ...(field === 'dateFrom' && value.dateTo && iso > value.dateTo ? { dateTo: iso } : {}),
      ...(field === 'dateTo' && value.dateFrom && iso < value.dateFrom ? { dateFrom: iso } : {}),
    });
  };
  return (
    <View className="gap-2">
      <View className="flex-row-reverse items-center justify-between gap-2">
        <AppText align="right" variant="label" className="font-ui-semibold">
          نطاق تاريخ محدد
        </AppText>
        {value.dateFrom || value.dateTo ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="مسح نطاق التاريخ"
            className="min-h-[38px] justify-center"
            onPress={() => onChange({ ...value, dateFrom: null, dateTo: null })}
          >
            <AppText variant="caption" className="text-content-link">
              مسح التاريخ
            </AppText>
          </Pressable>
        ) : null}
      </View>
      <View className="flex-row-reverse gap-2">
        {(['dateFrom', 'dateTo'] as const).map((field) => (
          <Pressable
            key={field}
            accessibilityRole="button"
            accessibilityLabel={
              field === 'dateFrom' ? 'اختيار تاريخ البداية' : 'اختيار تاريخ النهاية'
            }
            className="min-h-[60px] min-w-0 flex-1 items-end justify-center gap-1 rounded-[12px] bg-surface-subtle px-3"
            onPress={() => setActive(field)}
          >
            <AppText align="right" variant="caption" className="text-content-secondary">
              {field === 'dateFrom' ? 'من' : 'إلى'}
            </AppText>
            <View className="flex-row-reverse items-center gap-2">
              <AppIcon
                name={{ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }}
                tone="action"
                size={16}
              />
              <AppText align="right" variant="label" className="min-w-0 flex-1" numberOfLines={1}>
                {display(value[field])}
              </AppText>
            </View>
          </Pressable>
        ))}
      </View>
      {active ? (
        <DateTimePicker
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          value={fromISO(value[active])}
          onChange={(event, date) => {
            if (event.type === 'set' && date) choose(active, date);
            if (Platform.OS !== 'ios') setActive(null);
          }}
        />
      ) : null}
      {active && Platform.OS === 'ios' ? (
        <Pressable
          className="min-h-[40px] self-end justify-center px-3"
          accessibilityRole="button"
          accessibilityLabel="تأكيد اختيار التاريخ"
          onPress={() => setActive(null)}
        >
          <AppText variant="label" className="text-content-link">
            تم
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

const bookingStatusLabels: Record<BookingAdvancedFilters['status'], string> = {
  all: '',
  confirmed: 'مؤكد',
  pending: 'بانتظار التأكيد',
  completed: 'مكتمل',
  cancelled: 'ملغى',
};
const bookingPeriodLabels: Record<BookingAdvancedFilters['period'], string> = {
  all: '',
  future: 'القادمة',
  past: 'السابقة',
};

/** All dismiss actions update only their own tab and their own filter field. */
function CareAppliedFilterChips({
  tab,
  caseQuick,
  bookingQuick,
  caseFilters,
  bookingFilters,
  onCaseQuickChange,
  onBookingQuickChange,
  onCaseChange,
  onBookingChange,
  onClearAll,
  inset = false,
}: {
  tab: CareMainTab;
  caseQuick: CareCaseQuickFilter;
  bookingQuick: CareBookingQuickFilter;
  caseFilters: CaseAdvancedFilters;
  bookingFilters: BookingAdvancedFilters;
  onCaseQuickChange: (value: CareCaseQuickFilter) => void;
  onBookingQuickChange: (value: CareBookingQuickFilter) => void;
  onCaseChange: (value: CaseAdvancedFilters) => void;
  onBookingChange: (value: BookingAdvancedFilters) => void;
  onClearAll?: () => void;
  inset?: boolean;
}) {
  const items: AppliedFilterItem[] = [];

  if (tab === 'cases') {
    if (caseQuick !== 'الكل') {
      items.push({
        key: 'case-status',
        label: caseQuick,
        onRemove: () => onCaseQuickChange('الكل'),
      });
    }
    if (caseFilters.actionRequired) {
      items.push({
        key: 'case-action',
        label: 'مطلوب مني إجراء',
        onRemove: () => onCaseChange({ ...caseFilters, actionRequired: false }),
      });
    }
    if (caseFilters.provider) {
      items.push({
        key: 'case-provider',
        label: caseFilters.provider,
        onRemove: () => onCaseChange({ ...caseFilters, provider: '' }),
      });
    }
    if (caseFilters.clinic) {
      items.push({
        key: 'case-clinic',
        label: caseFilters.clinic,
        onRemove: () => onCaseChange({ ...caseFilters, clinic: '' }),
      });
    }
  } else {
    if (bookingQuick !== 'الكل') {
      items.push({
        key: 'booking-quick',
        label: bookingQuick,
        onRemove: () => onBookingQuickChange('الكل'),
      });
    }
    if (bookingFilters.status !== 'all') {
      items.push({
        key: 'booking-status',
        label: bookingStatusLabels[bookingFilters.status],
        onRemove: () => onBookingChange({ ...bookingFilters, status: 'all' }),
      });
    }
    if (bookingFilters.period !== 'all') {
      items.push({
        key: 'booking-period',
        label: bookingPeriodLabels[bookingFilters.period],
        onRemove: () => onBookingChange({ ...bookingFilters, period: 'all' }),
      });
    }
    if (bookingFilters.dateFrom) {
      items.push({
        key: 'booking-from',
        label: 'من ' + bookingFilters.dateFrom,
        onRemove: () => onBookingChange({ ...bookingFilters, dateFrom: null }),
      });
    }
    if (bookingFilters.dateTo) {
      items.push({
        key: 'booking-to',
        label: 'حتى ' + bookingFilters.dateTo,
        onRemove: () => onBookingChange({ ...bookingFilters, dateTo: null }),
      });
    }
    if (bookingFilters.provider) {
      items.push({
        key: 'booking-provider',
        label: bookingFilters.provider,
        onRemove: () => onBookingChange({ ...bookingFilters, provider: '' }),
      });
    }
    if (bookingFilters.clinic) {
      items.push({
        key: 'booking-clinic',
        label: bookingFilters.clinic,
        onRemove: () => onBookingChange({ ...bookingFilters, clinic: '' }),
      });
    }
    if (bookingFilters.patient) {
      items.push({
        key: 'booking-patient',
        label: bookingFilters.patient,
        onRemove: () => onBookingChange({ ...bookingFilters, patient: '' }),
      });
    }
  }

  if (!items.length) return null;

  return (
    <View className={inset ? 'px-4' : undefined}>
      <AppliedFilterChips items={items} onClearAll={onClearAll} />
    </View>
  );
}

type FilterOptions = { providers: string[]; clinics: string[]; patients: string[] };
const bookingStatus = [
  { key: 'all', label: 'كل الحالات' },
  { key: 'confirmed', label: 'مؤكد' },
  { key: 'pending', label: 'بانتظار التأكيد' },
  { key: 'completed', label: 'مكتمل' },
  { key: 'cancelled', label: 'ملغى' },
] as const;
const bookingPeriods = [
  { key: 'all', label: 'كل الفترات' },
  { key: 'future', label: 'القادمة' },
  { key: 'past', label: 'السابقة' },
] as const;

function FilterOptionsRow<T extends string>({
  title,
  choices,
  selected,
  onChange,
}: {
  title: string;
  choices: readonly { key: T; label: string }[];
  selected: T;
  onChange: (value: T) => void;
}) {
  return (
    <View className="gap-2">
      <AppText align="right" variant="label" className="font-ui-semibold">
        {title}
      </AppText>
      <View className="flex-row-reverse flex-wrap gap-2">
        {choices.map((choice) => (
          <Chip
            key={choice.key}
            color={choice.key === selected ? 'accent' : 'default'}
            variant={choice.key === selected ? 'primary' : 'soft'}
            size="lg"
            accessibilityRole="button"
            accessibilityState={{ selected: choice.key === selected }}
            onPress={() => onChange(choice.key)}
          >
            <Chip.Label>{choice.label}</Chip.Label>
          </Chip>
        ))}
      </View>
    </View>
  );
}
const optionalChoices = (items: readonly string[]) => [
  { key: '', label: 'الكل' },
  ...items.map((item) => ({ key: item, label: item })),
];

function CareAdvancedFilterSheet({
  open,
  tab,
  options,
  caseDraft,
  bookingDraft,
  caseQuickDraft,
  bookingQuickDraft,
  onCaseQuickDraft,
  onBookingQuickDraft,
  onCaseDraft,
  onBookingDraft,
  onOpenChange,
  onApply,
}: {
  open: boolean;
  tab: CareMainTab;
  options: FilterOptions;
  caseDraft: CaseAdvancedFilters;
  bookingDraft: BookingAdvancedFilters;
  caseQuickDraft: CareCaseQuickFilter;
  bookingQuickDraft: CareBookingQuickFilter;
  onCaseQuickDraft: (value: CareCaseQuickFilter) => void;
  onBookingQuickDraft: (value: CareBookingQuickFilter) => void;
  onCaseDraft: (filters: CaseAdvancedFilters) => void;
  onBookingDraft: (filters: BookingAdvancedFilters) => void;
  onOpenChange: (open: boolean) => void;
  onApply: () => void;
}) {
  const { height } = useWindowDimensions();
  return (
    <BottomSheet isOpen={open} onOpenChange={onOpenChange}>
      <BottomSheet.Portal>
        <BottomSheet.Overlay />
        <BottomSheet.Content contentContainerClassName="gap-3 bg-surface-default px-4 pb-7 pt-3">
          <View className="min-h-[44px] flex-row-reverse items-center justify-between gap-2">
            <BottomSheet.Title className="font-ui-semibold text-content-primary">
              {tab === 'cases' ? 'تصفية الحالات العلاجية' : 'تصفية الحجوزات'}
            </BottomSheet.Title>
            <BottomSheet.Close />
          </View>
          <CareAppliedFilterChips
            tab={tab}
            caseQuick={caseQuickDraft}
            bookingQuick={bookingQuickDraft}
            caseFilters={caseDraft}
            bookingFilters={bookingDraft}
            onCaseQuickChange={onCaseQuickDraft}
            onBookingQuickChange={onBookingQuickDraft}
            onCaseChange={onCaseDraft}
            onBookingChange={onBookingDraft}
          />
          <ScrollView
            nestedScrollEnabled
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            style={{ maxHeight: Math.max(240, height * 0.54) }}
            contentContainerStyle={{ gap: 18, paddingBottom: 8 }}
          >
            {tab === 'cases' ? (
              <>
                <FilterOptionsRow
                  title="حالة العلاج"
                  choices={caseQuickFilters.map((key) => ({ key, label: key }))}
                  selected={caseQuickDraft}
                  onChange={onCaseQuickDraft}
                />
                <FilterOptionsRow
                  title="الطبيب"
                  choices={optionalChoices(options.providers)}
                  selected={caseDraft.provider}
                  onChange={(provider) => onCaseDraft({ ...caseDraft, provider })}
                />
                <FilterOptionsRow
                  title="العيادة أو المركز"
                  choices={optionalChoices(options.clinics)}
                  selected={caseDraft.clinic}
                  onChange={(clinic) => onCaseDraft({ ...caseDraft, clinic })}
                />
              </>
            ) : (
              <>
                <FilterOptionsRow
                  title="عرض الحجوزات"
                  choices={bookingQuickFilters.map((key) => ({ key, label: key }))}
                  selected={bookingQuickDraft}
                  onChange={(next) => {
                    onBookingQuickDraft(next);
                    if (next !== 'الكل') {
                      onBookingDraft({ ...bookingDraft, status: 'all', period: 'all' });
                    }
                  }}
                />
                <FilterOptionsRow
                  title="حالة الحجز"
                  choices={bookingStatus}
                  selected={bookingDraft.status}
                  onChange={(status) => {
                    onBookingQuickDraft('الكل');
                    onBookingDraft({ ...bookingDraft, status });
                  }}
                />
                <FilterOptionsRow
                  title="الفترة"
                  choices={bookingPeriods}
                  selected={bookingDraft.period}
                  onChange={(period) => {
                    onBookingQuickDraft('الكل');
                    onBookingDraft({ ...bookingDraft, period });
                  }}
                />
                <CareBookingDateFilter value={bookingDraft} onChange={onBookingDraft} />
                <FilterOptionsRow
                  title="الطبيب"
                  choices={optionalChoices(options.providers)}
                  selected={bookingDraft.provider}
                  onChange={(provider) => onBookingDraft({ ...bookingDraft, provider })}
                />
                <FilterOptionsRow
                  title="العيادة أو المركز"
                  choices={optionalChoices(options.clinics)}
                  selected={bookingDraft.clinic}
                  onChange={(clinic) => onBookingDraft({ ...bookingDraft, clinic })}
                />
                {options.patients.length > 1 ? (
                  <FilterOptionsRow
                    title="صاحب الحجز"
                    choices={optionalChoices(options.patients)}
                    selected={bookingDraft.patient}
                    onChange={(patient) => onBookingDraft({ ...bookingDraft, patient })}
                  />
                ) : null}
              </>
            )}
          </ScrollView>
          <View className="flex-row-reverse gap-2 pt-2">
            <HeroButton
              variant="primary"
              className="min-h-[48px] flex-1 rounded-[12px] bg-action-primary"
              onPress={onApply}
            >
              <HeroButton.Label
                className="w-full font-ui-semibold text-content-on-action"
                style={{ textAlign: 'center', writingDirection: 'rtl' }}
              >
                عرض النتائج
              </HeroButton.Label>
            </HeroButton>
            <HeroButton
              variant="outline"
              className="min-h-[48px] flex-1 rounded-[12px]"
              onPress={() => {
                if (tab === 'cases') {
                  onCaseQuickDraft('الكل');
                  onCaseDraft(defaultCaseAdvanced);
                } else {
                  onBookingQuickDraft('الكل');
                  onBookingDraft(defaultBookingAdvanced);
                }
              }}
            >
              <HeroButton.Label
                className="w-full"
                style={{ textAlign: 'center', writingDirection: 'rtl' }}
              >
                إعادة تعيين
              </HeroButton.Label>
            </HeroButton>
          </View>
        </BottomSheet.Content>
      </BottomSheet.Portal>
    </BottomSheet>
  );
}

function CareTabEmpty({
  tab,
  filterActive,
  state,
}: {
  tab: CareMainTab;
  filterActive: boolean;
  state: StructuralReadState;
}) {
  const router = useRouter();
  if (state !== 'success' && state !== 'empty-filtered' && state !== 'empty-no-data') {
    return <ReadStateNotice state={state} />;
  }
  return (
    <View className="items-center gap-3 rounded-[16px] bg-surface-default px-4 py-10">
      <View className="h-14 w-14 items-center justify-center rounded-full bg-action-subtle">
        <AppIcon
          name={
            tab === 'cases'
              ? { ios: 'heart.text.square', android: 'medical_services', web: 'medical_services' }
              : { ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }
          }
          size={27}
          tone="action"
        />
      </View>
      <AppText variant="body-strong" align="center">
        {filterActive
          ? 'ما لقينا نتائج ضمن الفلاتر'
          : tab === 'cases'
            ? 'ما عندك حالات علاجية حالياً'
            : 'ما عندك حجوزات حالياً'}
      </AppText>
      <AppText variant="caption" align="center" className="text-content-secondary">
        {filterActive
          ? 'جرّب تغيّر الفلاتر لحتى تظهر سجلات أكتر.'
          : tab === 'cases'
            ? 'الحالات الموثّقة من العيادة رح تظهر هون.'
            : 'لما تطلب موعد عند طبيب بتقدر تتابعه من هون.'}
      </AppText>
      {!filterActive ? (
        <HeroButton
          variant="outline"
          className="min-h-[44px] w-full rounded-[12px]"
          onPress={() => router.push('/(tabs)/discover')}
        >
          <HeroButton.Label
            className="w-full"
            style={{ textAlign: 'center', writingDirection: 'rtl' }}
          >
            استكشف الخدمات
          </HeroButton.Label>
        </HeroButton>
      ) : null}
    </View>
  );
}

const canShowRecords = (state: StructuralReadState) =>
  state === 'success' || state === 'partial' || state === 'stale';

function StateNotice({ state }: { state: StructuralReadState }) {
  return state !== 'success' ? <ReadStateNotice state={state} /> : null;
}

function CareCasesContent({
  cases,
  drafts = [],
  state,
  filterActive,
  onDraftContinue,
  onDraftRemove,
}: {
  cases: MockCareCase[];
  drafts?: LocalCareDraft[];
  state: StructuralReadState;
  filterActive: boolean;
  onDraftContinue?: (draft: LocalCareDraft) => void;
  onDraftRemove?: (draft: LocalCareDraft) => void;
}) {
  if (
    (!canShowRecords(state) && drafts.length === 0) ||
    (cases.length === 0 && drafts.length === 0)
  ) {
    return (
      <View className="gap-3 px-4">
        <CareTabEmpty tab="cases" state={state} filterActive={filterActive} />
      </View>
    );
  }

  return (
    <View className="gap-3 px-4">
      <StateNotice state={state} />
      {drafts.map((draft) => (
        <CaseRow
          key={draft.id}
          item={draft}
          onContinueDraft={onDraftContinue}
          onRemoveDraft={onDraftRemove}
        />
      ))}
      {canShowRecords(state) ? cases.map((item) => <CaseRow key={item.id} item={item} />) : null}
    </View>
  );
}

function CareBookingsContent({
  bookings,
  state,
  filterActive,
}: {
  bookings: BookingItem[];
  state: StructuralReadState;
  filterActive: boolean;
}) {
  const router = useRouter();
  if (!canShowRecords(state) || bookings.length === 0) {
    return (
      <View className="gap-3 px-4">
        <CareTabEmpty tab="bookings" state={state} filterActive={filterActive} />
      </View>
    );
  }
  return (
    <View className="gap-3 px-4">
      <StateNotice state={state} />
      {bookings.map((item) => (
        <BookingRow
          key={item.id}
          item={item}
          onPress={() =>
            router.push({
              pathname: '/booking/[bookingId]',
              params: { bookingId: item.id },
            })
          }
        />
      ))}
    </View>
  );
}

const items = [
  {
    key: 'cases',
    label: 'حالاتي العلاجية',
    icon: { ios: 'heart.text.square', android: 'medical_services', web: 'medical_services' },
  },
  {
    key: 'bookings',
    label: 'حجوزاتي',
    icon: { ios: 'calendar', android: 'calendar_month', web: 'calendar_month' },
  },
] as const;

/** Tabs and the single filter affordance share one balanced horizontal row. */
function CareMainTabs({
  selected,
  onChange,
  onOpenFilters,
  filtersActive,
}: {
  selected: CareMainTab;
  onChange: (tab: CareMainTab) => void;
  onOpenFilters: () => void;
  filtersActive: boolean;
}) {
  return (
    <View className="mx-4 flex-row-reverse items-center gap-2">
      <View className="min-w-0 flex-1">
        <SectionTabs
          items={items.map((item) => ({ value: item.key, label: item.label, icon: item.icon }))}
          value={selected}
          onValueChange={onChange}
          solidActive
        />
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="تصفية السجلات"
        accessibilityHint="عرض فلاتر الحالة أو الحجز داخل النافذة"
        onPress={onOpenFilters}
        className={
          'h-[56px] w-[53px] shrink-0 items-center justify-center rounded-[13px] border ' +
          (filtersActive
            ? 'border-action-primary bg-action-subtle'
            : 'border-border-subtle bg-surface-default')
        }
      >
        <AppIcon
          name={{ ios: 'slider.horizontal.3', android: 'tune', web: 'tune' }}
          size={22}
          tone="action"
        />
        {filtersActive ? (
          <View className="absolute right-2 top-2 h-[6px] w-[6px] rounded-full bg-action-primary" />
        ) : null}
      </Pressable>
    </View>
  );
}

function CareOverviewIntro() {
  return (
    <View className="gap-1 px-4">
      <AppText align="right" variant="heading-2">علاجك ومواعيدك</AppText>
      <AppText align="right" variant="label" className="text-content-secondary">
        تابع تقدم العلاج وحالة حجوزاتك بمكان واحد.
      </AppText>
    </View>
  );
}

const isVisibleRead = (state: string) =>
  !['empty-no-data', 'loading-initial', 'error-fetch', 'error-permission'].includes(state);

function useCareOverviewRecords() {
  const scenario = useMockScenario((state) => state.scenario);
  const bookingRequests = useMockScenario((state) => state.bookingRequests);
  const getSurfaceState = useMockScenario((state) => state.getSurfaceState);
  const bookingState = getSurfaceState('booking');
  const careState = getSurfaceState('care');
  const bookings = isVisibleRead(bookingState)
    ? [...bookingRequests, ...getMockBookingsForScenario(scenario)]
    : [];
  const cases =
    isVisibleRead(careState) && !scenario.flags?.emptyNewPatient
      ? mockCareCases.flatMap((item) => {
          const current = getMockCareCaseForScenario(item.id, scenario);
          return current ? [current] : [];
        })
      : [];
  const records: CareItem[] = [
    ...bookings.map((record): CareItem => ({ kind: 'booking', record })),
    ...cases.map((record): CareItem => ({ kind: 'case', record })),
  ];
  return { records, bookingState, careState };
}

const unique = (items: string[]) => [...new Set(items)].sort((a, b) => a.localeCompare(b, 'ar'));

export default function MyCasesOverviewScreen() {
  const { tab: requestedTab } = useLocalSearchParams<{ tab?: string }>();
  const router = useRouter();
  const { drafts, removeDraft, hydrated, persistError } = useCareDrafts();
  const { records, bookingState, careState } = useCareOverviewRecords();
  const { cases, bookings } = partitionCareRecords(records);

  const [manualTab, setManualTab] = useState<CareMainTab>(() =>
    cases.some((item) => item.progress < 100) ? 'cases' : 'bookings',
  );
  // Explicit navigation params win over previous local selections. Manual
  // switches clear that one-shot intent so both tabs remain interactive.
  const tab: CareMainTab =
    requestedTab === 'cases' || requestedTab === 'bookings' ? requestedTab : manualTab;
  const changeTab = (next: CareMainTab) => {
    setManualTab(next);
    if (requestedTab) router.setParams({ tab: undefined });
  };

  const [caseQuick, setCaseQuick] = useState<CareCaseQuickFilter>('الكل');
  const [bookingQuick, setBookingQuick] = useState<CareBookingQuickFilter>('الكل');
  const [caseAdvanced, setCaseAdvanced] = useState<CaseAdvancedFilters>(defaultCaseAdvanced);
  const [bookingAdvanced, setBookingAdvanced] =
    useState<BookingAdvancedFilters>(defaultBookingAdvanced);
  const [caseDraft, setCaseDraft] = useState<CaseAdvancedFilters>(defaultCaseAdvanced);
  const [bookingDraft, setBookingDraft] = useState<BookingAdvancedFilters>(defaultBookingAdvanced);
  const [caseQuickDraft, setCaseQuickDraft] = useState<CareCaseQuickFilter>('الكل');
  const [bookingQuickDraft, setBookingQuickDraft] = useState<CareBookingQuickFilter>('الكل');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filteredCases = filterCaseRecords(cases, caseQuick, caseAdvanced);
  const filteredDrafts = hydrated ? filterDraftCaseRecords(drafts, caseQuick, caseAdvanced) : [];
  const filteredBookings = filterBookingRecords(bookings, bookingQuick, bookingAdvanced);
  const casesActive = caseQuick !== 'الكل' || caseAdvancedLabels(caseAdvanced).length > 0;
  const bookingsActive =
    bookingQuick !== 'الكل' || bookingAdvancedLabels(bookingAdvanced).length > 0;
  const showCases = tab === 'cases';
  const draftDoctors = drafts
    .map(getDraftCaseDisplay)
    .filter((item) => item.provider !== 'لم يتم اختيار الطبيب بعد');
  const options = showCases
    ? {
        providers: unique([
          ...cases.map((item) => item.provider),
          ...draftDoctors.map((item) => item.provider),
        ]),
        clinics: unique([
          ...cases.map((item) => item.branch),
          ...draftDoctors.map((item) => item.branch),
        ]),
        patients: [] as string[],
      }
    : {
        providers: unique(bookings.map((item) => item.providerName)),
        clinics: unique(bookings.map((item) => item.branch)),
        patients: unique(bookings.map((item) => item.patientName)),
      };

  const resumeDraft = (draft: LocalCareDraft) => {
    router.push({
      pathname:
        draft.kind === 'assessment' && !draft.assessment ? '/assessment/start' : draft.route,
      params: {
        ...(draft.params ?? {}),
        ...(draft.kind === 'assessment' && draft.assessment ? { resumeDraftId: draft.id } : {}),
      },
    });
  };
  const deleteDraft = (draft: LocalCareDraft) => {
    void removeDraft(draft.id);
  };

  const openFilters = () => {
    setCaseQuickDraft(caseQuick);
    setBookingQuickDraft(bookingQuick);
    setCaseDraft({ ...caseAdvanced });
    setBookingDraft({ ...bookingAdvanced });
    setFiltersOpen(true);
  };
  const applyFilters = () => {
    if (showCases) {
      setCaseQuick(caseQuickDraft);
      setCaseAdvanced(caseDraft);
    } else {
      setBookingQuick(bookingQuickDraft);
      setBookingAdvanced(bookingDraft);
    }
    setFiltersOpen(false);
  };

  return (
    <Screen contentClassName="px-0 py-0" header={<AppHeader variant="primary" title="علاجي" />}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerClassName="mx-auto w-full max-w-[430px] gap-4 pt-4"
        contentContainerStyle={{ paddingBottom: PATIENT_TAB_BAR_HEIGHT + 44 }}
        showsVerticalScrollIndicator={false}
      >
        <CareOverviewIntro />
        <CareMainTabs
          selected={tab}
          onChange={changeTab}
          onOpenFilters={openFilters}
          filtersActive={showCases ? casesActive : bookingsActive}
        />
        <CareAppliedFilterChips
          inset
          tab={tab}
          caseQuick={caseQuick}
          bookingQuick={bookingQuick}
          caseFilters={caseAdvanced}
          bookingFilters={bookingAdvanced}
          onCaseQuickChange={setCaseQuick}
          onBookingQuickChange={setBookingQuick}
          onCaseChange={setCaseAdvanced}
          onBookingChange={setBookingAdvanced}
          onClearAll={() => {
            if (showCases) {
              setCaseQuick('الكل');
              setCaseAdvanced(defaultCaseAdvanced);
            } else {
              setBookingQuick('الكل');
              setBookingAdvanced(defaultBookingAdvanced);
            }
          }}
        />
        {showCases && !hydrated ? (
          <AppText align="right" variant="caption" className="px-4 text-content-secondary">
            عم نسترجع مسوداتك المحفوظة...
          </AppText>
        ) : null}
        {showCases && persistError ? (
          <AppText align="right" variant="caption" className="px-4 text-tone-danger-text">
            تعذّر مزامنة المسودات مع تخزين الجهاز. تأكد من مساحة التخزين وحاول مرة ثانية.
          </AppText>
        ) : null}
        {showCases ? (
          <CareCasesContent
            cases={filteredCases}
            drafts={filteredDrafts}
            state={careState}
            filterActive={casesActive}
            onDraftContinue={resumeDraft}
            onDraftRemove={deleteDraft}
          />
        ) : (
          <CareBookingsContent
            bookings={filteredBookings}
            state={bookingState}
            filterActive={bookingsActive}
          />
        )}
      </ScrollView>
      <CareAdvancedFilterSheet
        open={filtersOpen}
        tab={tab}
        options={options}
        caseDraft={caseDraft}
        bookingDraft={bookingDraft}
        caseQuickDraft={caseQuickDraft}
        bookingQuickDraft={bookingQuickDraft}
        onCaseQuickDraft={setCaseQuickDraft}
        onBookingQuickDraft={setBookingQuickDraft}
        onCaseDraft={setCaseDraft}
        onBookingDraft={setBookingDraft}
        onOpenChange={setFiltersOpen}
        onApply={applyFilters}
      />
    </Screen>
  );
}
