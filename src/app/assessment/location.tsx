import Svg, { Path, Circle, Rect } from 'react-native-svg';
import { useAppTheme } from '@/shared/theme/use-app-theme';
import { useLocalSearchParams, useRouter, usePathname, useGlobalSearchParams, type Href } from 'expo-router';
import { useEffect, useState, type PropsWithChildren, type ReactNode } from 'react';
import { Pressable, View, KeyboardAvoidingView, Platform, ScrollView, Image } from 'react-native';
import { SectionTabs } from '@/shared/components/ui/section-tabs';
import { Radio, Button as NavigationHeroButton } from 'heroui-native';


import { useAuthSession } from '@/shared/state/auth-session-store';
import { useAssessmentSession, readableToothId, type DentitionMode } from '@/shared/state/assessment-session-provider';
import { AppIcon, AppText, Screen, Button, ThemeToggle } from '@/shared/components/ui';
import type { AppIconName } from '@/shared/components/ui/app-icon';

import { useHealthNotes } from '@/shared/state/health-notes-store';
import { useCareDrafts, type LocalCareDraft, type AssessmentSavedFields } from '@/shared/state/care-draft-provider';
import { useMockScenario, type MockScenarioDefinition } from '@/shared/state/scenario-store';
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


type AssessmentDraftRoute = Extract<LocalCareDraft['route'], `/assessment/${string}`>;

const routeDescriptions = {
  '/assessment/start': 'بداية تحديد الحالة',
  '/assessment/patient': 'اختيار المريض',
  '/assessment/complaint': 'تحديد المشكلة',
  '/assessment/location': 'مكان المشكلة',
  '/assessment/questions': 'تفاصيل الأعراض',
  '/assessment/health': 'مراجعة المعلومات الصحية',
  '/assessment/media': 'الصور والملفات',
  '/assessment/review': 'مراجعة الإجابات',
  '/assessment/needs-more-info': 'توضيح مكان المشكلة',
  '/assessment/manual-review': 'المراجعة الأولية',
} as const satisfies Record<AssessmentDraftRoute, string>;

function isAssessmentDraftRoute(path: string): path is AssessmentDraftRoute {
  return Object.prototype.hasOwnProperty.call(routeDescriptions, path);
}

function buildAssessmentDraft(
  route: AssessmentDraftRoute,
  assessment: AssessmentSavedFields,
  returnTo?: string,
): Omit<LocalCareDraft, 'updatedAt'> {
  return {
    id: 'assessment-' + assessment.patient,
    kind: 'assessment',
    title: assessment.complaint || 'ساعدني أحدد حالتي',
    detail: [routeDescriptions[route], assessment.location || undefined]
      .filter(Boolean)
      .join(' · '),
    route,
    params: returnTo === 'review' ? { returnTo: 'review' } : {},
    assessment,
  };
}

const steps = [
  { phase: 'البدء', label: 'بداية التقييم' },
  { phase: 'المريض', label: 'اختيار المريض' },
  { phase: 'المشكلة الرئيسية', label: 'تحديد المشكلة' },
  { phase: 'المكان', label: 'تحديد السن' },
  { phase: 'أسئلة متكيّفة', label: 'الأعراض' },
  { phase: 'السياق الصحي', label: 'المعلومات الصحية' },
  { phase: 'الصور والملفات', label: 'المرفقات' },
  { phase: 'المراجعة والموافقة', label: 'المراجعة النهائية' },
] as const;

function getAssessmentStep(phase: string) {
  const index = steps.findIndex((step) => step.phase === phase || phase.startsWith(step.phase));
  if (index >= 0) return index + 1;
  return steps.length;
}

function AssessmentJourneyProgress({ phase }: { phase: string }) {
  const number = getAssessmentStep(phase);
  const label = steps[number - 1]?.label ?? 'النتيجة';
  return (
    <View className="gap-2 pb-1 pt-1">
      <View className="flex-row-reverse items-center justify-between">
        <AppText variant="label" className="font-ui-semibold">
          {label}
        </AppText>
        <AppText direction="ltr" variant="label" className="font-ui-semibold text-content-link">
          {number}/{steps.length}
        </AppText>
      </View>
      <View
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: steps.length, now: number }}
        className="w-full overflow-hidden rounded-full bg-border-subtle"
        style={{ height: 6, flexShrink: 0 }}
      >
        <View
          className="self-end rounded-full bg-action-primary"
          style={{ width: `${(number / steps.length) * 100}%`, height: 6 }}
        />
      </View>
    </View>
  );
}

function AssessmentSaveLaterAction() {
  const router = useRouter();
  const pathname = usePathname();
  const { returnTo } = useGlobalSearchParams<{ returnTo?: string }>();
  const { snapshot } = useAssessmentSession();
  const { getNotes } = useHealthNotes();
  const { saveDraft, hydrated } = useCareDrafts();
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  const save = async () => {
    if (!hydrated || saving || !isAssessmentDraftRoute(pathname)) return;
    setSaving(true);
    const saved = await saveDraft(
      buildAssessmentDraft(
        pathname,
        { ...snapshot, healthNotes: getNotes(snapshot.patient) },
        returnTo,
      ),
    );
    setSaving(false);
    if (!saved) {
      setFailed(true);
      return;
    }
    setFailed(false);
    router.replace({ pathname: '/(tabs)/care', params: { tab: 'cases' } });
  };

  return (
    <View className="gap-1">
      <Button
        variant="outline"
        label={saving ? 'عم نحفظ المرحلة...' : 'حفظ المسودة والإكمال لاحقاً'}
        endIcon={{ ios: 'bookmark', android: 'bookmark_border', web: 'bookmark_border' }}
        className="min-h-[46px] rounded-[12px]"
        disabled={!hydrated || saving}
        onPress={() => void save()}
      />
      {failed ? (
        <AppText align="center" variant="caption" className="text-tone-danger-text">
          تعذّر حفظ المسودة، حاول مرة ثانية قبل الخروج.
        </AppText>
      ) : (
        <AppText align="center" variant="caption" className="text-content-secondary">
          منحتفظ باختياراتك وخطوتك الحالية تلقائياً، وبتقدر تكمل من «حالاتي العلاجية».
        </AppText>
      )}
    </View>
  );
}

interface AssessmentScaffoldProps extends PropsWithChildren {
  title: string;
  phase: string;
  primaryLabel?: string;
  primaryDisabled?: boolean;
  primaryLoading?: boolean;
  onPrimary?: () => void;
  footerNote?: string;
  hideSaveLater?: boolean;
  topContent?: ReactNode;
  scroll?: boolean;
  hideBack?: boolean;
  backIcon?: AppIconName;
}

function AssessmentScaffold({
  title,
  phase,
  primaryLabel,
  primaryDisabled = false,
  primaryLoading = false,
  onPrimary,
  footerNote,
  hideSaveLater = false,
  topContent,
  scroll = true,
  hideBack = false,
  children,
}: AssessmentScaffoldProps) {
  const body = (
    <View className="mx-auto w-full max-w-[430px] gap-3 px-4 pb-5 pt-3">
      <AssessmentJourneyProgress phase={phase} />
      <View className="gap-1">
        <AppText align="right" variant="heading-3" className="font-ui-bold">
          {title}
        </AppText>
      </View>
      {topContent}
      {children}
    </View>
  );
  return (
    <Screen contentClassName="px-0 py-0" keyboardAvoiding={false}>
      <AppHeader title="تحديد حالتي" showBack={!hideBack} />
      <KeyboardAvoidingView
        behavior="padding"
        enabled={Platform.OS === 'ios'}
        className="min-h-0 flex-1"
      >
        {scroll ? (
          <ScrollView
            className="min-h-0 flex-1"
            contentContainerClassName="pb-3"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {body}
          </ScrollView>
        ) : (
          <View className="min-h-0 flex-1">{body}</View>
        )}
        {(primaryLabel && onPrimary) || !hideSaveLater ? (
          <View className="border-t border-border-subtle bg-surface-default px-4 pb-3 pt-3">
            <View className="mx-auto w-full max-w-[398px]">
              {primaryLabel && onPrimary ? (
                <Button
                  className="min-h-[50px] rounded-[12px]"
                  disabled={primaryDisabled}
                  endIcon={{ ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' }}
                  label={primaryLabel}
                  loading={primaryLoading}
                  loadingLabel="جاري المتابعة"
                  onPress={onPrimary}
                />
              ) : null}
              {!hideSaveLater ? (
                <View className="mt-2">
                  <AssessmentSaveLaterAction />
                </View>
              ) : null}
              {footerNote ? (
                <AppText align="center" className="mt-2 text-content-secondary" variant="caption">
                  {footerNote}
                </AppText>
              ) : null}
            </View>
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </Screen>
  );
}


// Local styling and direction utilities.
function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}



/** Presentation fixtures are consistent throughout this mock assessment; they are not medical records. */
const ASSESSMENT_PATIENT_FIXTURES: Record<'self' | 'adam' | 'nour', { name: string; age: number; note: string }> = {
  self: { name: 'أحمد خالد', age: 34, note: 'أنا شخصياً' },
  adam: { name: 'سارة خالد', age: 8, note: 'ابنتي' },
  nour: { name: 'نور الخطيب', age: 17, note: 'ابنتي' },
};

/** Pure layout math for two curved dental arches, independent of screen pixels. */
const PERMANENT_UPPER = [
  '28',
  '27',
  '26',
  '25',
  '24',
  '23',
  '22',
  '21',
  '11',
  '12',
  '13',
  '14',
  '15',
  '16',
  '17',
  '18',
] as const;
const PERMANENT_LOWER = [
  '38',
  '37',
  '36',
  '35',
  '34',
  '33',
  '32',
  '31',
  '41',
  '42',
  '43',
  '44',
  '45',
  '46',
  '47',
  '48',
] as const;
const PRIMARY_UPPER = ['65', '64', '63', '62', '61', '51', '52', '53', '54', '55'] as const;
const PRIMARY_LOWER = ['75', '74', '73', '72', '71', '81', '82', '83', '84', '85'] as const;

type ToothShape = 'incisor' | 'canine' | 'premolar' | 'molar';

interface DentalArchPoint {
  code: string;
  x: number;
  y: number;
  lower: boolean;
}

/** Coordinates follow the chart labels: left of screen = your left, right = your right. FDI quadrants are mapped accordingly. */
function dentalArchPoints(
  codes: readonly string[],
  width: number,
  lower: boolean,
): DentalArchPoint[] {
  const centerX = width / 2;
  const radiusX = Math.max(50, (width - 62) / 2);
  const radiusY = Math.min(88, radiusX * 0.71);
  const baseline = lower ? 252 : 115;
  // Arc-length sampling prevents molars from bunching at the sides of the U.
  const samples = 180;
  const points = Array.from({ length: samples + 1 }, (_, i) => {
    const angle = Math.PI * (1 - i / samples);
    return {
      x: centerX + radiusX * Math.cos(angle),
      y: baseline + (lower ? 1 : -1) * radiusY * Math.sin(angle),
    };
  });
  const lengths = [0];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!;
    const b = points[i]!;
    lengths.push(lengths[i - 1]! + Math.hypot(b.x - a.x, b.y - a.y));
  }
  const total = lengths[lengths.length - 1]!;
  let segment = 1;
  return codes.map((code, index) => {
    const distance = (index / (codes.length - 1)) * total;
    while (segment < samples && lengths[segment]! < distance) segment++;
    const initial = lengths[segment - 1]!;
    const fraction = Math.max(
      0,
      Math.min(1, (distance - initial) / Math.max(0.00001, lengths[segment]! - initial)),
    );
    const previous = points[segment - 1]!;
    const next = points[segment]!;
    return {
      code,
      x: previous.x + (next.x - previous.x) * fraction,
      y: previous.y + (next.y - previous.y) * fraction,
      lower,
    };
  });
}

function toothShapeForCode(code: string): 'incisor' | 'canine' | 'premolar' | 'molar' {
  const position = Number(code.at(-1));
  if (position <= 2) return 'incisor';
  if (position === 3) return 'canine';
  if (['5', '6', '7', '8'].includes(code[0] ?? '') && position >= 4) return 'molar';
  return position <= 5 ? 'premolar' : 'molar';
}

interface DentalArchSelectorProps {
  mode: DentitionMode;
  selectedTeeth: string[];
  location: string;
  onToggleTooth: (tooth: string) => void;
  onClear: () => void;
}

/** Occlusal/crown view: rounded incisors, cusped canines and grooved molars.
 * This diagram is illustrative, not a clinical odontogram.
 */
const crownPaths: Record<ToothShape, { outline: string; detail: string }> = {
  incisor: {
    outline: 'M9 6C13 3 27 3 31 7C34 13 32 26 29 31C23 35 16 35 10 31C6 26 6 12 9 6Z',
    detail: 'M12 11C17 9 24 9 28 12M13 29C19 31 24 31 27 28',
  },
  canine: {
    outline: 'M20 3C25 5 31 8 32 15C33 22 27 30 20 35C13 30 7 22 8 15C9 8 15 5 20 3Z',
    detail: 'M14 14Q20 9 26 14M15 21L20 26L25 21',
  },
  premolar: {
    outline: 'M9 5C14 2 26 2 31 6C35 12 34 26 29 32C23 36 16 36 10 32C5 26 5 12 9 5Z',
    detail: 'M13 10Q20 16 27 10M20 13L20 28M12 25Q20 19 28 26',
  },
  molar: {
    outline: 'M9 5C15 2 26 2 32 6C36 12 35 28 30 33C24 36 15 36 9 33C5 29 4 12 9 5Z',
    detail: 'M13 10Q19 17 26 10M12 27Q20 20 28 27M19 13Q23 20 19 28',
  },
};

function DentalCrown({
  kind,
  selected,
  rotate,
  size,
}: {
  kind: ToothShape;
  selected: boolean;
  rotate: number;
  size: number;
}) {
  const { colors } = useAppTheme();
  const paths = crownPaths[kind];
  return (
    <View style={{ transform: [{ rotate: `${rotate}deg` }] }}>
      <Svg width={size} height={size * 1.06} viewBox="0 0 40 40">
        <Path
          d={paths.outline}
          fill={selected ? colors.action.subtle : colors.surface.default}
          stroke={selected ? colors.action.primary : colors.border.strong}
          strokeWidth={selected ? 2.4 : 1.55}
          strokeLinejoin="round"
        />
        <Path
          d={paths.detail}
          stroke={selected ? colors.action.primary : colors.border.default}
          strokeWidth={1.3}
          strokeLinecap="round"
          fill="none"
          opacity={selected ? 0.8 : 0.65}
        />
      </Svg>
    </View>
  );
}

function SelectableTooth({
  code,
  index,
  count,
  crownSize,
  lower,
  mixed,
  selected,
  x,
  y,
  onPress,
}: {
  code: string;
  index: number;
  count: number;
  crownSize: number;
  lower: boolean;
  mixed: boolean;
  selected: boolean;
  x: number;
  y: number;
  onPress: () => void;
}) {
  const kind = mixed
    ? index < 2 || index > count - 3
      ? 'molar'
      : index === 3 || index === count - 4
        ? 'canine'
        : 'incisor'
    : toothShapeForCode(code);
  const size = crownSize * (kind === 'molar' ? 1 : kind === 'incisor' ? 0.88 : 0.94);
  const rotate = (index / (count - 1) - 0.5) * (lower ? -58 : 58);
  return (
    <Pressable
      testID={`tooth-${code}`}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={
        mixed ? `موضع ${index + 1} في الفك ${lower ? 'السفلي' : 'العلوي'}` : readableToothId(code)
      }
      accessibilityHint="اضغط للاختيار أو إلغاء الاختيار"
      onPress={onPress}
      className="absolute items-center justify-center"
      style={{
        left: x - (count > 10 ? 14 : 18),
        top: y - (count > 10 ? 20 : 24),
        width: count > 10 ? 28 : 36,
        height: count > 10 ? 40 : 48,
      }}
    >
      <DentalCrown kind={kind} selected={selected} rotate={rotate} size={size} />
      {selected ? (
        <AppText
          align="center"
          direction="ltr"
          variant="caption"
          className="font-ui-bold text-content-link"
          style={{ fontSize: 9, lineHeight: 12 }}
        >
          {mixed ? 'موضع' : ''}
        </AppText>
      ) : null}
    </Pressable>
  );
}

function DentalArchSelector({
  mode,
  selectedTeeth,
  location,
  onToggleTooth,
  onClear,
}: DentalArchSelectorProps) {
  const { colors } = useAppTheme();
  const [width, setWidth] = useState(300);
  const primary = mode === 'primary';
  const mixed = mode === 'mixed' || mode === 'uncertain';
  const upper = mixed
    ? Array.from({ length: 10 }, (_, i) => `mixed-upper-${i + 1}`)
    : primary
      ? [...PRIMARY_UPPER]
      : [...PERMANENT_UPPER];
  const lower = mixed
    ? Array.from({ length: 10 }, (_, i) => `mixed-lower-${i + 1}`)
    : primary
      ? [...PRIMARY_LOWER]
      : [...PERMANENT_LOWER];
  const upperPoints = dentalArchPoints(upper, width, false);
  const lowerPoints = dentalArchPoints(lower, width, true);
  const crownSizeFor = (points: typeof upperPoints) => {
    const distances = points
      .slice(1)
      .map((point, index) => Math.hypot(point.x - points[index]!.x, point.y - points[index]!.y));
    // Adapt crown size to the narrowest gap, with larger crowns for the 10-tooth primary arches.
    return Math.min(points.length > 10 ? 29 : 35, Math.max(16, Math.min(...distances) * 1.02));
  };
  const upperCrownSize = crownSizeFor(upperPoints);
  const lowerCrownSize = crownSizeFor(lowerPoints);
  const radiusX = Math.max(50, (width - 62) / 2);
  const radiusY = Math.min(88, radiusX * 0.71);
  const curve = (lowerArch: boolean) => {
    const baseline = lowerArch ? 252 : 115;
    const dir = lowerArch ? 1 : -1;
    return `M ${width / 2 - radiusX} ${baseline} C ${width / 2 - radiusX} ${baseline + dir * radiusY * 0.8}, ${width / 2 - radiusX * 0.6} ${baseline + dir * radiusY}, ${width / 2} ${baseline + dir * radiusY} C ${width / 2 + radiusX * 0.6} ${baseline + dir * radiusY}, ${width / 2 + radiusX} ${baseline + dir * radiusY * 0.8}, ${width / 2 + radiusX} ${baseline}`;
  };

  return (
    <View className="gap-3 rounded-[16px] border border-border-subtle bg-surface-default p-3">
      <AppText align="right" variant="caption" className="text-content-secondary">
        اضغط على سن أو أكثر من الرسم، أو اختر المنطقة إذا ما بتعرف السن.
      </AppText>
      <View
        className="w-full overflow-hidden rounded-[18px] bg-surface-subtle"
        style={{ height: 397 }}
        onLayout={(event) => {
          const next = Math.floor(event.nativeEvent.layout.width);
          if (next >= 230 && next !== width) setWidth(next);
        }}
      >
        <Svg
          accessible={false}
          pointerEvents="none"
          width={width}
          height={397}
          className="absolute left-0 top-0"
        >
          <Path
            d={curve(false)}
            fill="none"
            stroke={colors.surface.default}
            strokeWidth={38}
            strokeLinecap="round"
            opacity={0.75}
          />
          <Path
            d={curve(true)}
            fill="none"
            stroke={colors.surface.default}
            strokeWidth={38}
            strokeLinecap="round"
            opacity={0.75}
          />
        </Svg>
        {upperPoints.map((point, index) => (
          <SelectableTooth
            key={point.code}
            code={point.code}
            index={index}
            count={upper.length}
            crownSize={upperCrownSize}
            x={point.x}
            y={point.y}
            mixed={mixed}
            lower={false}
            selected={selectedTeeth.includes(point.code)}
            onPress={() => onToggleTooth(point.code)}
          />
        ))}
        {lowerPoints.map((point, index) => (
          <SelectableTooth
            key={point.code}
            code={point.code}
            index={index}
            count={lower.length}
            crownSize={lowerCrownSize}
            x={point.x}
            y={point.y}
            mixed={mixed}
            lower
            selected={selectedTeeth.includes(point.code)}
            onPress={() => onToggleTooth(point.code)}
          />
        ))}
        <View
          pointerEvents="none"
          className="absolute left-0 right-0 top-[159px] items-center gap-8"
        >
          <AppText variant="caption" className="font-ui-semibold text-content-secondary">
            الفك العلوي
          </AppText>
          <AppText variant="caption" className="font-ui-semibold text-content-secondary">
            الفك السفلي
          </AppText>
        </View>
        <View pointerEvents="none" className="absolute bottom-3 left-3">
          <AppText variant="caption" className="text-content-secondary">
            يسارك
          </AppText>
        </View>
        <View pointerEvents="none" className="absolute bottom-3 right-3">
          <AppText variant="caption" className="text-content-secondary">
            يمينك
          </AppText>
        </View>
      </View>

      {location ? (
        <View className="gap-2 rounded-[11px] bg-action-subtle p-3">
          <View className="flex-row-reverse items-center gap-2">
            <AppIcon
              name={{ ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }}
              size={18}
              tone="action"
            />
            <AppText variant="label" className="min-w-0 flex-1 font-ui-semibold text-content-link">
              {selectedTeeth.length > 1 ? `تم تحديد ${selectedTeeth.length} أسنان` : 'مكان المشكلة'}
            </AppText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="مسح التحديد"
              onPress={onClear}
              className="min-h-[36px] justify-center px-2"
            >
              <AppText variant="caption" className="font-ui-semibold text-content-link">
                مسح
              </AppText>
            </Pressable>
          </View>
          {selectedTeeth.length > 0 ? (
            selectedTeeth.map((tooth) => (
              <AppText
                key={tooth}
                align="right"
                variant="label"
                className="font-ui-medium text-content-primary"
              >
                {readableToothId(tooth)}
              </AppText>
            ))
          ) : (
            <AppText align="right" variant="label">
              {location}
            </AppText>
          )}
        </View>
      ) : null}
    </View>
  );
}

const modes: { value: DentitionMode; label: string }[] = [
  { value: 'permanent', label: 'دائمة' },
  { value: 'primary', label: 'لبنية' },
];

function DentitionModeControl({
  value,
  onChange,
}: {
  value: DentitionMode;
  onChange: (next: DentitionMode) => void;
}) {
  return (
    <View className="gap-2">
      <View className="flex-row-reverse items-center justify-between gap-2">
        <AppText variant="label" className="font-ui-semibold">
          نمط الأسنان
        </AppText>
        <AppText variant="caption" className="text-content-secondary">
          يمكنك تغييره
        </AppText>
      </View>
      <SectionTabs
        items={modes}
        value={value === 'primary' ? 'primary' : 'permanent'}
        onValueChange={onChange}
        solidActive
      />
    </View>
  );
}

const regions = ['يمين علوي', 'يسار علوي', 'يمين سفلي', 'يسار سفلي'] as const;

export default function AssessmentLocationScreen() {
  const router = useRouter();
  const { returnTo, initialComplaint } = useLocalSearchParams<{
    returnTo?: string;
    initialComplaint?: string;
  }>();
  const {
    location,
    patient,
    dentitionMode,
    selectedTeeth,
    complaint,
    setComplaint,
    setDentitionMode,
    setRegionLocation,
    toggleTooth,
    clearDentalSelection,
  } = useAssessmentSession();
  const [showRegions, setShowRegions] = useState(false);
  // Restore the guest's chosen complaint after completing OTP; the assessment stack
  // may be remounted while the authentication flow is shown.
  useEffect(() => {
    if (initialComplaint && initialComplaint !== complaint) setComplaint(initialComplaint);
  }, [initialComplaint, complaint, setComplaint]);
  const patientName = ASSESSMENT_PATIENT_FIXTURES[patient].name;
  const { isAuthenticated } = useAuthSession();

  return (
    <AssessmentScaffold
      onPrimary={() => {
        if (returnTo === 'review') {
          if (router.canGoBack()) router.back();
          else router.replace('/assessment/review');
        } else {
          router.push('/assessment/questions');
        }
      }}
      primaryDisabled={!location}
      primaryLabel="متابعة"
      phase="المكان"
      title="حدد مكان المشكلة"
      topContent={
        <View className="flex-row-reverse items-center justify-between">
          <AppText variant="label" className="text-content-secondary">
            حدد السن أو المنطقة اللي بتوجعك.
          </AppText>
          <AppText variant="caption" className="text-content-link">
            {isAuthenticated ? patientName : 'تقييم مبدئي'}
          </AppText>
        </View>
      }
    >
      <DentitionModeControl value={dentitionMode} onChange={setDentitionMode} />
      <SectionTabs
        items={[
          { value: 'chart', label: 'تحديد من الرسم' },
          { value: 'region', label: 'اختيار المنطقة' },
        ]}
        value={showRegions ? 'region' : 'chart'}
        onValueChange={(next) => setShowRegions(next === 'region')}
        solidActive
      />
      {showRegions ? (
        <View className="gap-3 rounded-[17px] border border-border-subtle bg-surface-default p-3">
          <AppText align="right" variant="heading-4" className="font-ui-bold">
            أي جهة هي الأقرب للمشكلة؟
          </AppText>
          <AppText align="right" variant="caption" className="text-content-secondary">
            ما في داعي تعرف رقم السن. اختر المنطقة الأقرب.
          </AppText>
          <View className="flex-row-reverse flex-wrap justify-between gap-y-2">
            {regions.map((region) => (
              <Radio
                key={region}
                isSelected={location === region}
                onSelectedChange={() => setRegionLocation(region)}
                className={cn(
                  'min-h-[65px] w-[48.5%] flex-row-reverse items-center justify-center gap-2 rounded-[12px] border px-2',
                  location === region
                    ? 'border-action-primary bg-action-subtle'
                    : 'border-border-subtle bg-surface-subtle',
                )}
              >
                <Radio.Indicator />
                <AppText
                  variant="label"
                  className={
                    location === region ? 'font-ui-bold text-content-link' : 'text-content-primary'
                  }
                >
                  {region}
                </AppText>
              </Radio>
            ))}
          </View>
        </View>
      ) : (
        <DentalArchSelector
          location={location}
          mode={dentitionMode}
          selectedTeeth={selectedTeeth}
          onClear={clearDentalSelection}
          onToggleTooth={toggleTooth}
        />
      )}
    </AssessmentScaffold>
  );
}