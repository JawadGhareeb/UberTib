import type { MockScenarioDefinition } from '@/shared/state/scenario-store';
import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { useState, type PropsWithChildren, type ReactNode } from 'react';
import { View, ScrollView, Pressable, Image } from 'react-native';



import { AppText, Button, ReadStateBoundary, StateView, StatusIndicator, TextField, Screen, ThemeToggle } from '@/shared/components/ui';
import { useMockScenario } from '@/shared/state/scenario-store';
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



interface CareScreenShellProps extends PropsWithChildren {
  eyebrow: string;
  title: string;
  description?: string;
  showBack?: boolean;
}

function CareScreenShell({
  eyebrow,
  title,
  description,
  showBack = true,
  children,
}: CareScreenShellProps) {
  return (
    <Screen contentClassName="px-0 py-0">
      {showBack ? (
        <AppHeader backLabel="العودة" showBack title={eyebrow} />
      ) : (
        <AppHeader variant="primary" title={eyebrow} />
      )}

      <ScrollView
        contentContainerClassName="mx-auto w-full max-w-[430px] px-4 pb-32 pt-5"
        showsVerticalScrollIndicator={false}
      >
        <View className="gap-1.5">
          <AppText align="right" variant="heading-3" className="font-ui-bold">
            {title}
          </AppText>
          {description ? (
            <AppText align="right" variant="label" className="text-content-secondary">
              {description}
            </AppText>
          ) : null}
        </View>

        {children}
      </ScrollView>
    </Screen>
  );
}


// Local care and record training fixtures.
const mockReviewRecord = {
  eligibleExperience: {
    id: 'experience-diagnosis-001',
    caseId: 'case-001',
    title: 'جلسة الفحص والتشخيص',
    provider: 'د. ليان يوسف',
    dateLabel: '7 سبتمبر 2026',
    windowLabel: 'متاح للتقييم حتى 7 أكتوبر',
  },
  existingReview: {
    id: 'review-001',
    caseId: 'case-001',
    title: 'جلسة سابقة من علاج العصب',
    provider: 'د. ليان يوسف',
    rating: 5,
    comment: 'التجربة كانت واضحة والمواعيد منظمة، والشرح قبل العلاج كان ممتازاً.',
    submittedAtLabel: '25 أغسطس 2026',
    statusLabel: 'منشور · تجربة موثقة',
    appealEligible: false,
  },
} as const;

function getMockReviewRecordForScenario(scenario: MockScenarioDefinition) {
  if (scenario.flags?.reviewVerificationPending) {
    return {
      ...mockReviewRecord,
      existingReview: {
        ...mockReviewRecord.existingReview,
        statusLabel: 'التحقق من التجربة قيد المعالجة',
        appealEligible: false,
        verificationDetail:
          'تم استلام التقييم، لكنه ما صار منشوراً قبل اكتمال التحقق من ارتباطه بتجربة مكتملة ومؤهلة.',
      },
    };
  }

  if (!scenario.flags?.reviewAppealEligible) {
    return mockReviewRecord;
  }

  return {
    ...mockReviewRecord,
    existingReview: {
      ...mockReviewRecord.existingReview,
      statusLabel: 'تم إيقاف النشر · قرار قابل للاستئناف',
      appealEligible: true,
      retirementReason: 'تم إيقاف النشر بقرار متعلق بأهلية النشر وفق السياسة الحاكمة.',
      appealDeadlineLabel: 'الاستئناف متاح حتى 30 سبتمبر',
    },
  };
}


export default function ReviewAppealScreen() {
  const { caseId, reviewId } = useLocalSearchParams<{ caseId: string; reviewId: string }>();
  const router = useRouter();
  const getSurfaceState = useMockScenario((state) => state.getSurfaceState);
  const reviewAppealIds = useMockScenario((state) => state.reviewAppealIds);
  const reviewSubmissions = useMockScenario((state) => state.reviewSubmissions);
  const scenario = useMockScenario((state) => state.scenario);
  const submitReviewAppeal = useMockScenario((state) => state.submitReviewAppeal);
  const readState = getSurfaceState('reviews');
  const scenarioReview = getMockReviewRecordForScenario(scenario).existingReview;
  const sessionReview = reviewSubmissions.find(
    (item) => item.id === reviewId && item.caseId === caseId,
  );
  const review =
    sessionReview ??
    (scenarioReview.id === reviewId && scenarioReview.caseId === caseId
      ? scenarioReview
      : undefined);
  const [grounds, setGrounds] = useState('');

  if (!review) {
    return (
      <CareScreenShell eyebrow="استئناف التقييم" title="الاستئناف">
        <StateView title="التقييم غير موجود" />
      </CareScreenShell>
    );
  }

  const appealPending = reviewAppealIds.includes(reviewId);

  return (
    <CareScreenShell
      eyebrow="استئناف التقييم"
      title={review.appealEligible || appealPending ? 'استئناف قرار التقييم' : 'الاستئناف غير متاح'}
    >
      <ReadStateBoundary
        emptyTitle="الاستئناف غير متاح"
        permissionDescription="التفويض الحالي ما عاد يسمح بعرض أو إرسال استئناف لهالتقييم."
        permissionTitle="ما عاد في صلاحية للاستئناف"
        state={readState}
        staleAtLabel="آخر تحديث محفوظ"
      >
        {!review.appealEligible && !appealPending ? (
          <View className="mt-5">
            <StatusIndicator label="لا يوجد قرار يحتاج استئنافاً" tone="info" />
            <AppText className="mt-2 text-content-secondary" variant="caption">
              التقييم الحالي ما عنده قرار مؤثر على أهليته أو حالته يحتاج استئناف.
            </AppText>
          </View>
        ) : (
          <>
            <View className="mt-5 rounded-surface border border-border-subtle bg-surface-default p-4">
              <AppText className="text-content-secondary" variant="caption">
                القرار الحالي
              </AppText>
              <AppText className="mt-1" variant="body-strong">
                {review.statusLabel}
              </AppText>
              {'retirementReason' in review ? (
                <AppText className="mt-2 text-content-secondary" variant="caption">
                  {review.retirementReason}
                </AppText>
              ) : null}
              {'appealDeadlineLabel' in review ? (
                <AppText className="mt-2 text-content-secondary" variant="caption">
                  {review.appealDeadlineLabel}
                </AppText>
              ) : null}
            </View>

            <View className="mt-5 rounded-surface border border-tone-info-border bg-tone-info-fill p-4">
              <StatusIndicator label="شو فيك تستأنف؟" tone="info" />
              <AppText className="mt-2 text-content-secondary" variant="caption">
                فيك تعترض على الأهلية أو التحقق أو تطبيق سياسة النشر. التقييم نفسه ونصه مو موضوع
                الاستئناف.
              </AppText>
              <AppText className="mt-2 text-content-secondary" variant="caption">
                الاستئناف بيراجعه شخص مستقل عن القرار الأصلي.
              </AppText>
            </View>

            {appealPending ? (
              <View className="mt-5">
                <StatusIndicator label="تم إرسال الاستئناف · قيد المراجعة" tone="warning" />
                <AppText className="mt-2 text-content-secondary" variant="caption">
                  القرار الأصلي بيضل ظاهر لحد ما يصدر قرار الاستئناف.
                </AppText>
              </View>
            ) : (
              <>
                <View className="mt-5">
                  <TextField
                    label="سبب الاستئناف"
                    multiline
                    numberOfLines={4}
                    onChangeText={setGrounds}
                    placeholder="وضح وين بتعتقد صار خطأ بالأهلية أو التحقق أو تطبيق السياسة"
                    value={grounds}
                  />
                </View>

                {readState === 'success' ? (
                  <Button
                    className="mt-6"
                    disabled={!grounds.trim()}
                    label="إرسال الاستئناف"
                    onPress={() => submitReviewAppeal(reviewId)}
                  />
                ) : (
                  <AppText className="mt-5 text-content-secondary" variant="caption">
                    إرسال الاستئناف متوقف مؤقتاً لحد ما نتحقق من القرار والمهلة.
                  </AppText>
                )}
              </>
            )}

            <Button
              className="mt-4"
              label="العودة لتقييمي"
              onPress={() =>
                router.replace({
                  pathname: '/care/[caseId]/reviews/[reviewId]',
                  params: { caseId, reviewId },
                })
              }
              variant="secondary"
            />
          </>
        )}
      </ReadStateBoundary>
    </CareScreenShell>
  );
}
