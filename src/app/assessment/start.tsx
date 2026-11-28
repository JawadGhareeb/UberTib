import { useRouter, usePathname, useGlobalSearchParams, type Href } from 'expo-router';
import { Pressable, View, KeyboardAvoidingView, Platform, ScrollView, Image } from 'react-native';


import { AppIcon, AppText, Button, Screen, ThemeToggle } from '@/shared/components/ui';

import { useAuthSession } from '@/shared/state/auth-session-store';
import { useCareDrafts, type LocalCareDraft, type AssessmentSavedFields } from '@/shared/state/care-draft-provider';
import { type PropsWithChildren, type ReactNode, useState } from 'react';
import type { AppIconName } from '@/shared/components/ui/app-icon';

import { useAssessmentSession } from '@/shared/state/assessment-session-provider';
import { useHealthNotes } from '@/shared/state/health-notes-store';
import { useAppTheme } from '@/shared/theme/use-app-theme';
import { theme } from '@/shared/theme';
import Svg, { Circle, Path, Line, Rect } from 'react-native-svg';
import { Button as NavigationHeroButton } from 'heroui-native';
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

function IntroArtwork({ step, height = 280 }: { step: 0 | 1; height?: number }) {
  const { colors } = useAppTheme();
  const teal = theme.brand.mark;
  const ink = colors.text.primary;

  return (
    <View
      accessible
      accessibilityLabel={
        step === 0 ? 'رسم توضيحي لسن ورحلة العناية به' : 'رسم توضيحي لطبيب أسنان وموعد حجز مؤكد'
      }
      accessibilityRole="image"
      className="w-full items-center justify-center"
    >
      <Svg width="100%" height={height} viewBox="0 0 320 280" fill="none">
        {step === 0 ? (
          <>
            <Circle cx="160" cy="139" r="116" fill={colors.action.subtle} />
            <Circle
              cx="160"
              cy="139"
              r="100"
              stroke={colors.border.default}
              strokeWidth="1.5"
              strokeDasharray="5 9"
            />
            <Circle
              cx="73"
              cy="66"
              r="24"
              fill={colors.surface.default}
              stroke={colors.border.subtle}
              strokeWidth="2"
            />
            <Path
              d="M65 66l6 6 11-13"
              stroke={teal}
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <Circle
              cx="249"
              cy="207"
              r="24"
              fill={colors.surface.default}
              stroke={colors.border.subtle}
              strokeWidth="2"
            />
            <Path d="M239 207h20M249 197v20" stroke={teal} strokeWidth="3" strokeLinecap="round" />
            <Path
              d="M159 71C138 56 114 61 102 78c-20 28-6 62 5 97l10 31c5 18 16 18 22 1l11-37c4-12 15-12 19 0l11 37c6 17 17 17 22-1l10-31c12-36 25-70 5-97-12-17-36-22-58-7z"
              fill={colors.surface.default}
              stroke={ink}
              strokeWidth="5"
              strokeLinejoin="round"
            />
            <Path
              d="M138 99c12 10 31 12 46 0"
              stroke={teal}
              strokeWidth="5"
              strokeLinecap="round"
            />
            <Circle cx="83" cy="205" r="5" fill={teal} />
            <Circle cx="241" cy="88" r="7" fill={ink} />
            <Line
              x1="238"
              y1="90"
              x2="228"
              y2="100"
              stroke={ink}
              strokeWidth="2"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <Circle cx="160" cy="139" r="116" fill={colors.action.subtle} />
            <Rect
              x="69"
              y="30"
              width="182"
              height="218"
              rx="23"
              fill={colors.surface.default}
              stroke={colors.border.default}
              strokeWidth="2"
            />
            <Rect x="97" y="55" width="126" height="116" rx="19" fill={colors.surface.subtle} />
            <Circle cx="160" cy="94" r="24" fill={teal} />
            <Path d="M117 151c6-28 22-38 43-38s37 10 43 38" fill={ink} />
            <Rect x="100" y="189" width="76" height="9" rx="4.5" fill={colors.border.default} />
            <Rect x="100" y="208" width="117" height="7" rx="3.5" fill={colors.border.subtle} />
            <Circle
              cx="235"
              cy="212"
              r="32"
              fill={teal}
              stroke={colors.surface.default}
              strokeWidth="7"
            />
            <Path
              d="M221 212l10 10 19-21"
              stroke={colors.text.onAction}
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <Circle cx="77" cy="65" r="14" fill={ink} />
            <Circle cx="250" cy="66" r="8" fill={teal} />
          </>
        )}
      </Svg>
    </View>
  );
}


export default function AssessmentStartScreen() {
  const router = useRouter();
  const { isAuthenticated } = useAuthSession();
  const { drafts } = useCareDrafts();
  const previous = drafts.find(
    (draft) =>
      draft.kind === 'assessment' &&
      !!draft.assessment &&
      draft.route.startsWith('/assessment/') &&
      draft.route !== '/assessment/start',
  );

  return (
    <AssessmentScaffold phase="البدء" title="ساعدني أحدد حالتي">
      {previous ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={'متابعة مسودة: ' + previous.detail}
          className="flex-row-reverse items-center gap-3 rounded-[13px] border border-action-primary bg-action-subtle p-3"
          onPress={() =>
            router.push({
              pathname: previous.route,
              params: { ...(previous.params ?? {}), resumeDraftId: previous.id },
            })
          }
        >
          <AppIcon
            name={{ ios: 'bookmark.fill', android: 'bookmark', web: 'bookmark' }}
            size={20}
            tone="action"
          />
          <View className="min-w-0 flex-1 gap-1">
            <AppText align="right" variant="label" className="font-ui-bold text-content-link">
              عندك مسودة سابقة
            </AppText>
            <AppText align="right" variant="caption" className="text-content-secondary">
              {previous.detail} · اضغط لتكمل من وين وقفت
            </AppText>
          </View>
          <AppIcon
            name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }}
            size={17}
            tone="action"
          />
        </Pressable>
      ) : null}
      <View className="items-center gap-3 rounded-[19px] bg-surface-subtle px-4 pb-5 pt-6">
        <View className="w-full max-w-[260px] items-center justify-center">
          <IntroArtwork step={0} height={165} />
        </View>
        <AppText align="center" variant="heading-3" className="font-ui-bold">
          خلّينا نعرف شو عم يزعجك
        </AppText>
        <AppText align="center" variant="body" className="text-content-secondary">
          جاوب على كم سؤال بسيط عن حالتك، ومنساعدك تختار الخدمة المناسبة.
        </AppText>
      </View>

      <View className="gap-3 rounded-[15px] bg-action-subtle p-4">
        {[
          'أسئلة بسيطة وواضحة عن المشكلة',
          'توجيه أولي يساعدك تختار الخدمة',
          'التشخيص النهائي دائماً عند الطبيب',
        ].map((item) => (
          <View key={item} className="flex-row-reverse items-center gap-2">
            <AppIcon
              name={{ ios: 'checkmark.circle', android: 'check_circle', web: 'check_circle' }}
              tone="action"
              size={17}
            />
            <AppText align="right" variant="label" className="min-w-0 flex-1">
              {item}
            </AppText>
          </View>
        ))}
      </View>

      <Button
        className="min-h-[51px] rounded-[12px]"
        label="ابدأ التقييم"
        endIcon={{ ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' }}
        onPress={() =>
          router.push(isAuthenticated ? '/assessment/patient' : '/assessment/complaint')
        }
      />
      <Button
        className="min-h-[49px] rounded-[12px]"
        label="تصفّح الخدمات"
        variant="outline"
        endIcon={{ ios: 'square.grid.2x2', android: 'grid_view', web: 'grid_view' }}
        onPress={() => router.push('/(tabs)/discover')}
      />
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/discover/providers')}
        className="min-h-[43px] flex-row-reverse items-center justify-center gap-2"
      >
        <AppText variant="label" className="text-content-secondary">
          ابحث عن طبيب مباشرة
        </AppText>
        <AppIcon
          name={{ ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' }}
          tone="secondary"
          size={16}
        />
      </Pressable>
    </AssessmentScaffold>
  );
}