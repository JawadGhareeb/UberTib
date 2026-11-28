import { useRouter, usePathname, useGlobalSearchParams, type Href } from 'expo-router';
import { View, KeyboardAvoidingView, Platform, ScrollView, Pressable, Image } from 'react-native';
import { Radio, Button as NavigationHeroButton } from 'heroui-native';


import { useAssessmentSession } from '@/shared/state/assessment-session-provider';
import { useAuthSession } from '@/shared/state/auth-session-store';

import { AppIcon, AppText, Button, Screen, ThemeToggle } from '@/shared/components/ui';
import { type PropsWithChildren, type ReactNode, useState } from 'react';
import type { AppIconName } from '@/shared/components/ui/app-icon';

import { useHealthNotes } from '@/shared/state/health-notes-store';
import { useCareDrafts, type LocalCareDraft, type AssessmentSavedFields } from '@/shared/state/care-draft-provider';
import { useAppTheme } from '@/shared/theme/use-app-theme';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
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



const locations = ['يسار علوي', 'يمين علوي', 'يسار سفلي', 'يمين سفلي'] as const;
const unsureOption = 'ما زلت غير متأكد';
type LocationChoice = (typeof locations)[number] | typeof unsureOption;

function isLocationChoice(value: string): value is (typeof locations)[number] {
  return locations.some((option) => option === value);
}

export default function AssessmentNeedsMoreInfoScreen() {
  const router = useRouter();
  const { rowClassName } = useAppDirection();
  const {
    patient,
    location,
    setRegionLocation,
    setLocation,
    needsMoreInfoChoice,
    setNeedsMoreInfoChoice,
  } = useAssessmentSession();
  const { isAuthenticated } = useAuthSession();
  const selected: LocationChoice | undefined =
    needsMoreInfoChoice === unsureOption || isLocationChoice(needsMoreInfoChoice)
      ? (needsMoreInfoChoice as LocationChoice)
      : isLocationChoice(location)
        ? location
        : undefined;
  const setSelected = (choice: LocationChoice) => setNeedsMoreInfoChoice(choice);

  const continueAssessment = () => {
    if (!selected) return;
    if (selected === unsureOption) {
      setLocation('لا أعرف السن بدقة');
      router.replace({ pathname: '/assessment/processing', params: { outcome: 'manual-review' } });
      return;
    }
    // Keep the answer within the existing assessment; a new clinical result is not assumed.
    setRegionLocation(selected);
    router.replace('/assessment/processing');
  };

  const bookDentalCheckup = () =>
    router.push({
      pathname: '/discover/providers/results',
      params: {
        serviceCode: 'dental-checkup',
        ...(isAuthenticated
          ? { patientId: patient === 'adam' ? 'patient-002' : 'patient-001' }
          : {}),
      },
    });

  return (
    <AssessmentScaffold
      backIcon={{ ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' }}
      phase="معلومات غير كافية"
      title="نحتاج معلومة إضافية"
    >
      <View className="mt-1 min-h-[196px] items-center justify-center rounded-[21px] bg-tone-info-fill px-3 pb-4 pt-2">
        <View
          className={cn(
            'h-[113px] w-[160px] items-center justify-center gap-3 rounded-[30px] bg-surface-default',
            rowClassName,
          )}
        >
          <View className="h-[53px] w-[53px] items-center justify-center rounded-[15px]">
            <AppIcon
              name={{ ios: 'eye.slash.fill', android: 'visibility_off', web: 'visibility_off' }}
              size={42}
              tone="info"
            />
          </View>
          <View className="h-[52px] w-[52px] items-center justify-center rounded-[17px] bg-tone-warning-fill">
            <AppIcon
              name={{ ios: 'questionmark.circle', android: 'help_outline', web: 'help_outline' }}
              size={29}
              tone="warning"
            />
          </View>
        </View>
        <AppText
          align="center"
          className="mt-3 font-ui-bold text-content-primary"
          variant="heading-4"
        >
          معلومة صغيرة تساعدنا نكمل
        </AppText>
        <AppText align="center" className="mt-1 text-content-secondary" variant="caption">
          لن نخمن مكان المشكلة أو الخدمة
        </AppText>
      </View>

      <View className="mt-2 rounded-[16px] border border-border-subtle bg-surface-default px-3 pb-3 pt-2.5">
        <AppText align="right" className="font-ui-semibold text-content-link" variant="caption">
          خطوة واحدة لنكمل
        </AppText>
        <AppText
          align="right"
          className="mt-1 font-ui-bold text-content-primary"
          variant="heading-4"
        >
          أي جهة هي الأقرب للألم؟
        </AppText>
        <View className={cn('mt-3 flex-wrap justify-between gap-y-2', rowClassName)}>
          {locations.map((option) => (
            <Radio
              isSelected={selected === option}
              onSelectedChange={() => setSelected(option)}
              className={cn(
                'min-h-[46px] w-[48.5%] flex-row-reverse items-center justify-center gap-1 rounded-[11px] border px-2',
                selected === option
                  ? 'border-2 border-action-primary bg-action-subtle'
                  : 'border-border-subtle bg-surface-subtle',
              )}
              key={option}
            >
              <Radio.Indicator />
              <AppText
                align="center"
                className={
                  selected === option ? 'font-ui-bold text-content-link' : 'text-content-secondary'
                }
                variant="label"
              >
                {option}
              </AppText>
            </Radio>
          ))}
        </View>
        <Radio
          isSelected={selected === unsureOption}
          onSelectedChange={() => setSelected(unsureOption)}
          className={cn(
            'mt-2 min-h-[42px] flex-row-reverse items-center justify-center gap-2 rounded-[10px] border',
            selected === unsureOption
              ? 'border-action-primary bg-action-subtle'
              : 'border-transparent bg-action-subtle',
          )}
        >
          <Radio.Indicator />
          <AppText align="center" className="font-ui-semibold text-content-link" variant="label">
            {unsureOption}
          </AppText>
        </Radio>
      </View>

      <Button
        className="mt-2 h-[50px] rounded-[12px]"
        disabled={!selected}
        endIcon={{ ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' }}
        label="إرسال وإعادة التقييم"
        onPress={continueAssessment}
      />

      <View
        className={cn(
          'mt-2 min-h-[52px] items-center gap-2 rounded-[11px] bg-surface-subtle px-3 py-2',
          rowClassName,
        )}
      >
        <AppIcon
          name={{ ios: 'calendar.badge.plus', android: 'event_available', web: 'event_available' }}
          size={18}
          tone="action"
        />
        <View className="min-w-0 flex-1 items-end">
          <AppText
            align="right"
            className="font-ui-semibold text-content-primary"
            variant="caption"
          >
            إذا بقي المكان غير واضح
          </AppText>
          <AppText align="right" className="text-content-secondary" variant="caption">
            يمكنك حجز فحص أسنان عام كبديل آمن
          </AppText>
        </View>
      </View>

      <Button
        className="mt-2 h-[46px] rounded-[11px]"
        endIcon={{ ios: 'calendar.badge.plus', android: 'event_available', web: 'event_available' }}
        label="حجز فحص أسنان عام"
        onPress={bookDentalCheckup}
        size="sm"
        variant="outline"
      />
    </AssessmentScaffold>
  );
}