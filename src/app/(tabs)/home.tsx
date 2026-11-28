import type { Href } from 'expo-router';
import { type MockScenarioDefinition, useMockScenario, type MockBookingRequest } from '@/shared/state/scenario-store';





import { useRouter } from 'expo-router';
import { Button as HeroButton, Card as HeroCard, Button as NavigationHeroButton } from 'heroui-native';
import { CenteredActionIcon } from '@/shared/components/ui/centered-action-icon';




import { Pressable, ScrollView, View, Text, Image } from 'react-native';


import { AppIcon, AppText, ReadStateBoundary, Screen, StatusIndicator, ThemeToggle } from '@/shared/components/ui';

import { useAuthSession } from '@/shared/state/auth-session-store';
import { useAssessmentEntry } from '@/shared/hooks/use-assessment-entry';
import type { LocalCareDraft } from '@/shared/state/care-draft-provider';
import { CompactBadgeLabel } from '@/shared/components/ui/compact-badge-label';
import { useAppTheme } from '@/shared/theme/use-app-theme';
import Svg, { Circle, Path, G, Rect } from 'react-native-svg';
import type { ReactNode } from 'react';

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


type DentalServiceIconId =
  | 'extraction' | 'wisdom-teeth' | 'minor-surgery' | 'periodontics'
  | 'implant' | 'bone-graft' | 'sinus-lift' | 'surgery-complications'
  | 'crowns' | 'bridges' | 'veneers' | 'implant-prosthetics'
  | 'rehab-cosmetic' | 'root-canal' | 'root-retreatment'
  | 'broken-instrument' | 'perforation' | 'root-complications'
  | 'apical-surgery' | 'dental-checkup' | 'dental-filling'
  | 'dental-cleaning' | 'teeth-whitening' | 'pediatric-dentistry'
  | 'dentures' | 'dental-emergency';

const dentalServiceIconIds: readonly DentalServiceIconId[] = [
  'extraction', 'wisdom-teeth', 'minor-surgery', 'periodontics',
  'implant', 'bone-graft', 'sinus-lift', 'surgery-complications',
  'crowns', 'bridges', 'veneers', 'implant-prosthetics',
  'rehab-cosmetic', 'root-canal', 'root-retreatment',
  'broken-instrument', 'perforation', 'root-complications',
  'apical-surgery', 'dental-checkup', 'dental-filling',
  'dental-cleaning', 'teeth-whitening', 'pediatric-dentistry',
  'dentures', 'dental-emergency',
] as const;

interface ServiceIconProps {
  serviceId: string;
  size?: number;
  color?: string;
}

const TOOTH = 'M14 8C19 5 22 9 24 9s5-4 10-1c5 3 4 9 2 15l-3 14c-.6 3-3.8 3-4.7 0l-3.2-9c-.4-1.2-1.8-1.2-2.2 0l-3.2 9c-1 3-4.1 3-4.7 0l-3-14c-2-6-3-12 2-15Z';

function ServiceIcon({ serviceId, size = 28, color }: ServiceIconProps) {
  const { colors } = useAppTheme();
  const stroke = color ?? colors.action.primary;
  const soft = colors.action.subtle;
  const contrast = colors.text.secondary;
  const alert = colors.tone.warning.text;
  // Don't mislabel an unknown backend service with an unrelated dental procedure.
  // New codes need an explicit icon in the registry and a corresponding test case.
  const known = dentalServiceIconIds.includes(serviceId as DentalServiceIconId);
  if (!known) {
    return (
      <Svg width={size} height={size} viewBox="0 0 48 48" fill="none" accessible={false}>
        <Circle cx={24} cy={24} r={18} stroke={contrast} strokeWidth={2} />
        <Path
          d="M18 19c0-8 12-8 12 0 0 4-6 4-6 9"
          stroke={contrast}
          strokeWidth={2.4}
          strokeLinecap="round"
        />
        <Circle cx={24} cy={34} r={1.6} fill={contrast} />
      </Svg>
    );
  }
  const icon = serviceId as DentalServiceIconId;

  const hasStandardTooth = !([
    'wisdom-teeth', 'implant', 'bone-graft', 'sinus-lift',
    'bridges', 'implant-prosthetics', 'rehab-cosmetic', 'dentures',
  ] as string[]).includes(icon);

  const detail = (() => {
    switch (icon) {
      case 'extraction':
        return <G stroke={stroke} strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <Path d="M25 21 41 5m-9 0h9v9" /><Path d="m16 19 6 6" stroke={contrast} />
        </G>;
      case 'wisdom-teeth':
        return <G fill={soft} stroke={stroke} strokeWidth={1.8} strokeLinejoin="round">
          <Path d={TOOTH} transform="translate(-8 0) scale(.88)" />
          <Path d={TOOTH} transform="translate(16 7) scale(.65)" />
          <Circle cx={38} cy={12} r={3} fill="none" stroke={contrast} strokeDasharray="2 2" />
        </G>;
      case 'minor-surgery':
        return <G stroke={stroke} strokeWidth={2.2} strokeLinecap="round" fill="none">
          <Path d="m5 36 30-30 6 6-30 30m16-28 6 6" /><Path d="M6 30 15 40" stroke={contrast} strokeDasharray="2 3" />
        </G>;
      case 'periodontics':
        return <G fill="none" strokeLinecap="round">
          <Path d="M9 20q6-5 15 0t15 0" stroke={alert} strokeWidth={3} />
          <Path d="M12 25c7-3 16-3 24 0" stroke={stroke} strokeWidth={1.6} strokeDasharray="2 2" />
        </G>;
      case 'implant':
        return <G stroke={stroke} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <Path d="M14 11q10-12 20 0l-3 10H17Z" fill={soft} strokeWidth={2} />
          <Path d="M24 21v19m-5-16 10 4m-10 1 10 4m-10 1 10 4m-10-14v13m10-13v13" strokeWidth={2} />
        </G>;
      case 'bone-graft':
        return <G stroke={stroke} strokeWidth={2} fill="none" strokeLinecap="round">
          <Path d="M6 29q16-10 36 0l-2 10q-16-5-32 0Z" fill={soft} />
          <Circle cx={16} cy={30} r={2} /><Circle cx={24} cy={32} r={2} /><Circle cx={32} cy={30} r={2} />
          <Path d="M24 7v13m-6-7h12" />
        </G>;
      case 'sinus-lift':
        return <G stroke={stroke} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <Path d="M5 19q19-24 38 0M9 28q15-12 30 0" /><Path d="M24 39V18m-7 7 7-7 7 7" /><Path d="M11 32q13-5 26 0" stroke={contrast} />
        </G>;
      case 'surgery-complications':
        return <G stroke={alert} strokeWidth={2} strokeLinejoin="round" fill={soft}>
          <Path d="M34 23 45 41H23Z" /><Path d="M34 29v5" strokeLinecap="round" /><Circle cx={34} cy={37} r={1} fill={alert} />
        </G>;
      case 'crowns':
        return <G stroke={stroke} strokeWidth={2} strokeLinejoin="round" fill="none">
          <Path d="M11 18 9 8l9 4 6-8 6 8 9-4-2 10Z" fill={soft} /><Path d="M12 21h24" />
        </G>;
      case 'bridges':
        return <G stroke={stroke} strokeWidth={1.9} strokeLinejoin="round" fill={soft}>
          <Path d="M8 14q5-6 10 0l-2 23q-3 4-5 0Z" /><Path d="M19 14q5-6 10 0l-2 23q-3 4-5 0Z" />
          <Path d="M30 14q5-6 10 0l-2 23q-3 4-5 0Z" /><Path d="M9 13h30" stroke={contrast} strokeWidth={2.3} />
        </G>;
      case 'veneers':
        return <G stroke={stroke} strokeWidth={2} fill="none">
          <Path d="M19 12q10-3 15 1l-2 17-8 8-5-10Z" fill={soft} />
          <Path d="m33 5 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill={soft} strokeWidth={1.5} />
        </G>;
      case 'implant-prosthetics':
        return <G stroke={stroke} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <Path d="M12 14 10 7l8 3 6-7 6 7 8-3-2 7Z" fill={soft} strokeWidth={2} />
          <Path d="M13 17h22m-11 0v23m-7-19 14 5m-14 0 14 5m-14 0 14 5" strokeWidth={2} />
        </G>;
      case 'rehab-cosmetic':
        return <G stroke={stroke} fill={soft} strokeLinejoin="round" strokeWidth={1.8}>
          <Path d={TOOTH} transform="translate(-5 9) scale(.8)" />
          <Path d={TOOTH} transform="translate(14 9) scale(.8)" />
          <Path d="m24 2 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" />
        </G>;
      case 'root-canal':
        return <G stroke={stroke} strokeWidth={2} strokeLinecap="round" fill="none">
          <Path d="M19 17v12l-2 10m12-22v12l2 10" /><Circle cx={19} cy={17} r={1.8} fill={stroke} /><Circle cx={29} cy={17} r={1.8} fill={stroke} />
        </G>;
      case 'root-retreatment':
        return <G stroke={stroke} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <Path d="M21 15v17l-3 7m9-24v17l3 7" /><Path d="M35 15a12 12 0 0 0-21-4m0 0v-7m0 7h7" stroke={contrast} />
        </G>;
      case 'broken-instrument':
        return <G stroke={stroke} strokeWidth={2} strokeLinecap="round" fill="none">
          <Path d="M22 13v11m0 5v11m0-16 3 3-3 2m7-16v13l-3 3" />
          <Path d="M13 28h9" stroke={alert} strokeWidth={2.5} />
        </G>;
      case 'perforation':
        return <G stroke={stroke} strokeWidth={2} fill="none" strokeLinecap="round">
          <Path d="M20 15v21m8-21v21" /><Circle cx={33} cy={30} r={5} stroke={alert} strokeWidth={2.5} />
          <Path d="m36 30 6-3" stroke={alert} />
        </G>;
      case 'root-complications':
        return <G stroke={stroke} strokeLinecap="round" fill="none">
          <Path d="M20 16v21m8-21v21" strokeWidth={2} />
          <Circle cx={20} cy={39} r={3.5} stroke={alert} strokeWidth={2} />
          <Path d="M36 6v7" stroke={alert} strokeWidth={2.5} /><Circle cx={36} cy={17} r={1.3} fill={alert} />
        </G>;
      case 'apical-surgery':
        return <G stroke={stroke} strokeWidth={2} fill="none" strokeLinecap="round">
          <Path d="M20 15v19m8-19v19" /><Path d="M8 36h31" stroke={alert} strokeWidth={2.5} strokeDasharray="3 2" />
          <Path d="M35 31 43 26m-8 5 8 5" />
        </G>;
      case 'dental-checkup':
        return <G stroke={stroke} strokeWidth={2} fill="none">
          <Circle cx={31} cy={26} r={9} fill={soft} /><Path d="m37 33 8 8" strokeWidth={2.8} strokeLinecap="round" />
        </G>;
      case 'dental-filling':
        return <G stroke={stroke} strokeWidth={2} strokeLinejoin="round">
          <Path d="M18 13q6-5 12 0l1 8-7 4-7-4Z" fill={stroke} opacity={0.25} />
          <Path d="M19 17h10" fill="none" />
        </G>;
      case 'dental-cleaning':
        return <G stroke={stroke} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <Path d="M29 8 43 22m-11-1 5 5m-4-12 7 7M22 26l7-7" />
          <Path d="M12 27h8m-5-4h8" stroke={contrast} strokeWidth={1.4} />
          <Circle cx={37} cy={8} r={2} fill={soft} />
        </G>;
      case 'teeth-whitening':
        return <G fill={soft} stroke={stroke} strokeWidth={1.8} strokeLinejoin="round">
          <Path d="m35 3 2 7 7 2-7 2-2 7-2-7-7-2 7-2Z" />
          <Path d="m11 23 2 4 4 2-4 2-2 4-2-4-4-2 4-2Z" />
        </G>;
      case 'pediatric-dentistry':
        return <G stroke={stroke} fill={soft} strokeWidth={1.8} strokeLinejoin="round">
          <Path d={TOOTH} transform="translate(16 21) scale(.48)" />
          <Path d="M35 4v9m-4-4h8" strokeLinecap="round" />
        </G>;
      case 'dentures':
        return <G stroke={stroke} strokeLinejoin="round" strokeWidth={2} fill={soft}>
          <Path d="M6 22q18-26 36 0l-3 6q-15-15-30 0Z" />
          <Path d="M10 31q14 14 28 0l-2 7q-12 7-24 0Z" />
          <Path d="M16 15v9m8-11v11m8-9v9M19 32v7m10-7v7" strokeWidth={1.2} />
        </G>;
      case 'dental-emergency':
        return <G stroke={alert} strokeWidth={2} strokeLinejoin="round" fill={alert}>
          <Path d="M31 4 22 23h8l-8 19 20-24H32Z" />
        </G>;
    }
  })();

  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" fill="none" accessible={false}>
      {hasStandardTooth ? (
        <Path d={TOOTH} stroke={stroke} strokeWidth={2} strokeLinejoin="round" fill={soft} />
      ) : null}
      {detail}
    </Svg>
  );
}


type BookingItem = MockBooking | MockBookingRequest;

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


function AssessmentEntryCard() {
  const startAssessment = useAssessmentEntry();

  return (
    <HeroCard
      variant="default"
      className="gap-3 rounded-[18px] border border-border-subtle bg-action-subtle p-4"
    >
      <View className="flex-row-reverse items-center gap-3">
        <View className="h-11 w-11 shrink-0 items-center justify-center rounded-[13px] bg-surface-default">
          <AppIcon
            name={{
              ios: 'stethoscope',
              android: 'medical_information',
              web: 'medical_information',
            }}
            size={24}
            tone="action"
          />
        </View>
        <View className="min-w-0 flex-1 items-end gap-1">
          <AppText align="right" variant="heading-4" className="w-full">
            مو متأكد من حالتك؟
          </AppText>
          <AppText align="right" variant="caption" numberOfLines={2} className="w-full">
            جاوب على أسئلة بسيطة لنساعدك تختار الخطوة المناسبة.
          </AppText>
        </View>
      </View>
      <HeroButton
        variant="primary"
        className="min-h-[48px] w-full rounded-[12px] bg-action-primary"
        onPress={startAssessment}
      >
        <HeroButton.Label
          className="w-full shrink-0 font-ui-semibold text-content-on-action"
          style={{ textAlign: 'center', writingDirection: 'rtl' }}
        >
          ساعدني أحدد حالتي
        </HeroButton.Label>
      </HeroButton>
    </HeroCard>
  );
}


// Local notification and attention training fixtures.
interface MockAttentionItem {
  id: string;
  title: string;
  detail: string;
  actionLabel: string;
  href: Href;
  tone: 'info' | 'warning';
}

const mockNeedsAttention: MockAttentionItem[] = [
  {
    id: 'attention-booking',
    title: 'موعد فحص مؤكد',
    detail: 'فحص الأسنان · السبت 24 تشرين الأول · 10:30 ص',
    actionLabel: 'عرض الحجز',
    href: '/booking/booking-001' as const,
    tone: 'info' as const,
  },
  {
    id: 'attention-follow-up',
    title: 'متابعة علاج مستحقة',
    detail: 'راجع تعليمات الجلسة القادمة ضمن حالة علاج العصب.',
    actionLabel: 'فتح الحالة',
    href: '/care/case-001/follow-ups' as const,
    tone: 'warning' as const,
  },
  {
    id: 'attention-submission',
    title: 'طلب تمثيل قيد المراجعة',
    detail: 'لا تحتاج لإعادة الإرسال. النتيجة ستظهر عند اكتمال المراجعة.',
    actionLabel: 'عرض الطلب',
    href: '/profile/family' as const,
    tone: 'info' as const,
  },
];

function getMockNeedsAttentionForScenario(scenario: MockScenarioDefinition) {
  const items = [...mockNeedsAttention];

  if (scenario.flags?.emptyNewPatient) return [];

  if (scenario.flags?.bookingAlternative) {
    items.unshift({
      id: 'attention-booking-alternative',
      title: 'موعد بديل بانتظار قرارك',
      detail: 'الحجز غير مؤكد، والاقتراح ينتهي اليوم · 8:00 م.',
      actionLabel: 'مراجعة البديل',
      href: '/booking/booking-001/alternative' as const,
      tone: 'warning' as const,
    });
  }

  if (scenario.flags?.providerEligibilityUnavailable) {
    items.unshift({
      id: 'attention-provider-unavailable',
      title: 'خيار الطبيب لم يعد متاحاً',
      detail: 'تغيرت الأهلية لهذا الطبيب والخدمة والفرع. اختَر خياراً آخر قبل الحجز.',
      actionLabel: 'عرض الخيارات',
      href: '/discover/providers/results' as const,
      tone: 'warning' as const,
    });
  }

  if (scenario.flags?.carePlanAmended) {
    items.unshift({
      id: 'attention-plan-amendment',
      title: 'تعديل على الخطة يحتاج موافقتك',
      detail: 'راجع ما تغير وفرق السعر قبل قبول النسخة الجديدة.',
      actionLabel: 'مراجعة التعديل',
      href: '/care/case-001/plan' as const,
      tone: 'warning' as const,
    });
  }

  if (scenario.flags?.followUpDue || scenario.flags?.followUpOverdue) {
    items.unshift({
      id: 'attention-follow-up-due',
      title: scenario.flags?.followUpOverdue ? 'متابعة علاج متأخرة' : 'متابعة علاج مستحقة اليوم',
      detail: scenario.flags?.followUpOverdue
        ? 'مر موعد المتابعة وما زالت بحاجة لإجراء.'
        : 'المتابعة مستحقة حتى لو ما وصلك إشعار خارجي.',
      actionLabel: 'عرض المتابعة',
      href: '/care/case-001/follow-ups' as const,
      tone: 'warning' as const,
    });
  }

  if (scenario.flags?.financeLifecycle) {
    items.unshift({
      id: 'attention-financial-response',
      title: 'حدث مالي يحتاج ردك',
      detail: 'يوجد حدث مالي مُبلّغ عنه ولم يتحول إلى حقيقة مستقرة قبل تأكيدك أو اعتراضك.',
      actionLabel: 'مراجعة الحدث المالي',
      href: '/care/case-001/financial/timeline' as const,
      tone: 'warning' as const,
    });
  }

  if (scenario.flags?.claimAppealEligible) {
    items.unshift({
      id: 'attention-claim-appeal',
      title: 'مهلة استئناف مطالبة مفتوحة',
      detail: 'الاستئناف متاح حتى 28 سبتمبر.',
      actionLabel: 'مراجعة القرار',
      href: '/care/case-001/claims/claim-001' as const,
      tone: 'warning' as const,
    });
  }

  if (scenario.flags?.reviewAppealEligible) {
    items.unshift({
      id: 'attention-review-appeal',
      title: 'قرار تقييم قابل للاستئناف',
      detail: 'راجع سبب القرار والمهلة قبل إرسال الاستئناف.',
      actionLabel: 'عرض التقييم',
      href: '/care/case-001/reviews/review-001' as const,
      tone: 'warning' as const,
    });
  }

  return items;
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


// Local training fixtures and their helpers.
interface PenServiceFamily {
  id: string;
  groupCode: 'G01' | 'G02' | 'G03' | 'G04';
  title: string;
  description: string;
}

interface PenServiceGroup {
  code: PenServiceFamily['groupCode'];
  title: string;
  description: string;
  countLabel: string;
  families: PenServiceFamily[];
}

const penServiceGroups: PenServiceGroup[] = [
  {
    code: 'G01',
    title: 'جراحة، لثة وزراعة',
    description: 'للقلع، اللثة، الزراعة والإجراءات الجراحية المرتبطة بها.',
    countLabel: '8 عائلات متاحة حالياً',
    families: [
      {
        id: 'extraction',
        groupCode: 'G01',
        title: 'القلع',
        description: 'لإزالة سن عندما يقرر الطبيب أن الحفاظ عليه غير مناسب.',
      },
      {
        id: 'wisdom-teeth',
        groupCode: 'G01',
        title: 'أضراس العقل',
        description: 'لتقييم أضراس العقل عند الألم أو الانطمار أو صعوبة التنظيف.',
      },
      {
        id: 'minor-surgery',
        groupCode: 'G01',
        title: 'الجراحة الصغرى',
        description: 'لإجراءات فموية محدودة تحتاج تقييماً وتجهيزاً مناسبين.',
      },
      {
        id: 'periodontics',
        groupCode: 'G01',
        title: 'اللثة',
        description: 'للعناية باللثة والأنسجة الداعمة حول الأسنان.',
      },
      {
        id: 'implant',
        groupCode: 'G01',
        title: 'الزراعة',
        description: 'لتعويض سن مفقود بزرعة بعد تقييم العظم واللثة.',
      },
      {
        id: 'bone-graft',
        groupCode: 'G01',
        title: 'ترقيع العظم',
        description: 'لدعم كمية العظم في منطقة قد تحتاج زراعة أو ترميماً لاحقاً.',
      },
      {
        id: 'sinus-lift',
        groupCode: 'G01',
        title: 'رفع الجيب',
        description: 'لتهيئة عظم الفك العلوي قرب الجيب قبل الزراعة عند الحاجة.',
      },
      {
        id: 'surgery-complications',
        groupCode: 'G01',
        title: 'المضاعفات',
        description: 'لمراجعة مشكلة بعد جراحة أو زراعة مثل ألم مستمر أو تورم.',
      },
    ],
  },
  {
    code: 'G02',
    title: 'تركيبات وتجميل',
    description: 'للتيجان والجسور والفينير والتركيبات فوق الزرعات.',
    countLabel: '5 عائلات متاحة حالياً',
    families: [
      {
        id: 'crowns',
        groupCode: 'G02',
        title: 'التيجان',
        description: 'لتغطية سن ضعيف أو متضرر واستعادة شكله ووظيفته.',
      },
      {
        id: 'bridges',
        groupCode: 'G02',
        title: 'الجسور',
        description: 'لتعويض فراغ سن مفقود بتركيبة ثابتة بعد التقييم.',
      },
      {
        id: 'veneers',
        groupCode: 'G02',
        title: 'الفينير',
        description: 'قشرة رقيقة لتحسين شكل السطح الظاهر للسن بعد التقييم.',
      },
      {
        id: 'implant-prosthetics',
        groupCode: 'G02',
        title: 'التركيبات فوق الزرعات',
        description: 'لتركيب تاج أو جسر مدعوم بزرعات موجودة أو مخطط لها.',
      },
      {
        id: 'rehab-cosmetic',
        groupCode: 'G02',
        title: 'إعادة التأهيل والتجميل',
        description: 'لتنسيق عدة احتياجات وظيفية وجمالية ضمن خطة متكاملة.',
      },
    ],
  },
  {
    code: 'G03',
    title: 'علاج الجذور',
    description: 'لعلاج قنوات الجذر، إعادة العلاج والمضاعفات المرتبطة.',
    countLabel: '6 عائلات متاحة حالياً',
    families: [
      {
        id: 'root-canal',
        groupCode: 'G03',
        title: 'العلاج الأولي',
        description: 'لعلاج قنوات سن لم يسبق علاجه جذرياً بعد تقييم الطبيب.',
      },
      {
        id: 'root-retreatment',
        groupCode: 'G03',
        title: 'إعادة العلاج',
        description: 'لتقييم سن عولجت قنواته سابقاً وما زال يحتاج متابعة.',
      },
      {
        id: 'broken-instrument',
        groupCode: 'G03',
        title: 'الأدوات المكسورة',
        description: 'لمراجعة أداة عالقة أو مكسورة داخل قناة الجذر.',
      },
      {
        id: 'perforation',
        groupCode: 'G03',
        title: 'الثقوب',
        description: 'لتقييم فتحة غير مقصودة بين قناة الجذر والأنسجة المحيطة.',
      },
      {
        id: 'root-complications',
        groupCode: 'G03',
        title: 'المضاعفات',
        description: 'لمراجعة ألم أو تورم أو مشكلة مستمرة بعد علاج الجذور.',
      },
      {
        id: 'apical-surgery',
        groupCode: 'G03',
        title: 'الجراحة الذروية',
        description: 'لعلاج المنطقة حول نهاية الجذر جراحياً عندما يوصي الطبيب.',
      },
    ],
  },
  {
    code: 'G04',
    title: 'طب الأسنان العام',
    description: 'للفحص والوقاية والحشوات والأطفال والأطقم والإسعافات.',
    countLabel: '7 عائلات متاحة حالياً',
    families: [
      {
        id: 'dental-checkup',
        groupCode: 'G04',
        title: 'الفحص والوقاية',
        description: 'لفحص الأسنان واللثة ووضع خطوات وقائية مناسبة.',
      },
      {
        id: 'dental-filling',
        groupCode: 'G04',
        title: 'الحشوات',
        description: 'لترميم جزء متضرر من السن بعد إزالة الجزء غير السليم.',
      },
      {
        id: 'dental-cleaning',
        groupCode: 'G04',
        title: 'التنظيف',
        description: 'لإزالة الترسبات والعناية بصحة اللثة والأسنان.',
      },
      {
        id: 'teeth-whitening',
        groupCode: 'G04',
        title: 'التبييض',
        description: 'لتحسين لون الأسنان بخيارات يحدد الطبيب ملاءمتها.',
      },
      {
        id: 'pediatric-dentistry',
        groupCode: 'G04',
        title: 'الأطفال',
        description: 'لعناية سنية ملائمة للأطفال تشمل الفحص والوقاية والعلاج العام.',
      },
      {
        id: 'dentures',
        groupCode: 'G04',
        title: 'الأطقم',
        description: 'لتعويض عدة أسنان أو كامل الأسنان بتركيبة متحركة.',
      },
      {
        id: 'dental-emergency',
        groupCode: 'G04',
        title: 'الإسعافات',
        description: 'لألم أو كسر أو تورم يحتاج تقييماً سنياً قريباً.',
      },
    ],
  },
];


// Local display fixture.
const activePatientName = 'أحمد خالد';

const hasAvailableData = (state: string) =>
  !['empty-no-data', 'error-permission', 'error-fetch', 'loading-initial'].includes(state);

/** Patient Home uses the same records and scenario rules as booking/care screens. */
function usePatientHomeData() {
  const scenario = useMockScenario((state) => state.scenario);
  const bookingRequests = useMockScenario((state) => state.bookingRequests);
  const getSurfaceState = useMockScenario((state) => state.getSurfaceState);
  const bookings = hasAvailableData(getSurfaceState('booking'))
    ? [...bookingRequests, ...getMockBookingsForScenario(scenario)]
    : [];
  const upcomingBookings = bookings
    .filter((item): item is MockBooking => 'dateKey' in item && isUpcomingMockBooking(item))
    .sort((a, b) => (a.dateKey ?? '').localeCompare(b.dateKey ?? ''));
  const pendingCount = bookings.filter(
    (item) => item.status === 'pending' || item.status === 'eligibility-review',
  ).length;
  const activeCases =
    hasAvailableData(getSurfaceState('care')) && !scenario.flags?.emptyNewPatient
      ? mockCareCases
          .flatMap((item) => {
            const current = getMockCareCaseForScenario(item.id, scenario);
            return current ? [current] : [];
          })
          .filter((item) => item.progress < 100)
      : [];
  const attention = hasAvailableData(getSurfaceState('attention'))
    ? getMockNeedsAttentionForScenario(scenario)
        .filter(
          (item) =>
            item.id !== 'attention-booking' &&
            (item.id !== 'attention-follow-up' ||
              scenario.flags?.followUpDue ||
              scenario.flags?.followUpOverdue) &&
            (item.id !== 'attention-submission' || scenario.flags?.representationPending),
        )
        .slice(0, 2)
    : [];
  return {
    upcomingBookings,
    pendingCount,
    activeCases,
    attention,
    homeState: getSurfaceState('home'),
  };
}

function SectionTitle({
  title,
  action,
  onAction,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View className="flex-row-reverse items-center justify-between gap-3">
      <AppText align="right" variant="heading-4" className="min-w-0 flex-1">
        {title}
      </AppText>
      {action && onAction ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={action}
          hitSlop={8}
          className="min-w-[84px] shrink-0 items-center justify-center py-1"
          onPress={onAction}
        >
          <AppText align="center" variant="label" className="w-full text-content-link">
            {action}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

type HomeAttentionItem = ReturnType<typeof getMockNeedsAttentionForScenario>[number];

function HomeAttentionSection({ attention }: { attention: HomeAttentionItem[] }) {
  const router = useRouter();
  return (
    <>
      {attention.length > 0 ? (
        <View className="gap-2.5">
          <SectionTitle
            title="يحتاج انتباهك"
            action="عرض الكل"
            onAction={() => router.push('/needs-attention')}
          />
          {attention.map((item) => (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityLabel={item.title}
              onPress={() => router.push(item.href)}
            >
              <HeroCard
                variant="default"
                className="rounded-[16px] border border-tone-warning-border bg-tone-warning-fill px-3 py-3"
              >
                <View className="flex-row-reverse items-center gap-3">
                  <AppIcon
                    name={{
                      ios: 'exclamationmark.circle',
                      android: 'error_outline',
                      web: 'error_outline',
                    }}
                    size={22}
                    tone={item.tone}
                  />
                  <View className="min-w-0 flex-1 items-end gap-1">
                    <AppText
                      align="right"
                      variant="label"
                      className="font-ui-semibold"
                      numberOfLines={1}
                    >
                      {item.title}
                    </AppText>
                    <AppText align="right" variant="caption" numberOfLines={2}>
                      {item.detail}
                    </AppText>
                  </View>
                  <AppIcon
                    name={{
                      ios: 'chevron.left',
                      android: 'chevron_left',
                      web: 'chevron_left',
                    }}
                    size={17}
                    tone="secondary"
                  />
                </View>
              </HeroCard>
            </Pressable>
          ))}
        </View>
      ) : null}
    </>
  );
}

function HomeUpcomingBookings({ upcomingBookings }: { upcomingBookings: MockBooking[] }) {
  const router = useRouter();
  return (
    <>
      {upcomingBookings.length > 0 ? (
        <View className="gap-2.5">
          <SectionTitle
            title="مواعيدك القادمة"
            action="عرض الكل"
            onAction={() => router.push({ pathname: '/(tabs)/care', params: { tab: 'bookings' } })}
          />
          {upcomingBookings.slice(0, 3).map((item) => (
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
      ) : null}
    </>
  );
}

function HomePendingRequests({ pendingCount }: { pendingCount: number }) {
  const router = useRouter();
  return (
    <>
      {pendingCount > 0 ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="متابعة طلبات الحجز قيد التأكيد"
          onPress={() => router.push('/(tabs)/care')}
        >
          <HeroCard
            variant="default"
            className="rounded-[16px] border border-border-subtle bg-surface-default px-3 py-3"
          >
            <View className="flex-row-reverse items-center gap-3">
              <CenteredActionIcon name="clock" frameSize={44} iconSize={22} warning />
              <View className="min-w-0 flex-1 items-end gap-1">
                <AppText align="right" variant="label" className="font-ui-semibold">
                  بانتظار تأكيد العيادة
                </AppText>
                <AppText align="right" variant="caption">
                  {pendingCount} طلب حجز غير مؤكّد
                </AppText>
              </View>
              <AppIcon
                name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }}
                size={18}
                tone="secondary"
              />
            </View>
          </HeroCard>
        </Pressable>
      ) : null}
    </>
  );
}

function HomeCasesSection({ activeCases }: { activeCases: MockCareCase[] }) {
  const router = useRouter();
  return (
    <>
      {activeCases.length > 0 ? (
        <View className="gap-2.5">
          <SectionTitle
            title="الحالات التي تتابعها"
            action="عرض الكل"
            onAction={() => router.push({ pathname: '/(tabs)/care', params: { tab: 'cases' } })}
          />
          {activeCases.slice(0, 3).map((item) => (
            <CaseRow key={item.id} item={item} />
          ))}
        </View>
      ) : null}
    </>
  );
}

function HomeDiscoverDoctorsCard() {
  const router = useRouter();
  return (
    <HeroCard
      variant="default"
      className="gap-3 rounded-[18px] border border-border-subtle bg-surface-default p-4"
    >
      <View className="flex-row-reverse items-center gap-3">
        <View className="h-11 w-11 shrink-0 items-center justify-center rounded-[13px] bg-action-subtle">
          <AppIcon
            name={{ ios: 'person.2', android: 'group', web: 'group' }}
            size={24}
            tone="action"
          />
        </View>
        <View className="min-w-0 flex-1 items-end gap-1">
          <AppText align="right" variant="heading-4" className="w-full">
            استكشف الأطباء
          </AppText>
          <AppText align="right" variant="caption" numberOfLines={2} className="w-full">
            تصفّح ملفات الأطباء وخدماتهم واختار الطبيب اللي بناسبك.
          </AppText>
        </View>
      </View>
      <HeroButton
        variant="outline"
        className="min-h-[48px] w-full rounded-[12px] border-action-primary"
        onPress={() =>
          router.push({ pathname: '/discover/search', params: { browseDoctors: '1' } })
        }
      >
        <HeroButton.Label
          className="w-full shrink-0 font-ui-semibold text-content-link"
          style={{ textAlign: 'center', writingDirection: 'rtl' }}
        >
          استكشف الأطباء
        </HeroButton.Label>
      </HeroButton>
    </HeroCard>
  );
}

const groupIcons = {
  G01: 'implant',
  G02: 'crowns',
  G03: 'root-canal',
  G04: 'dental-checkup',
} as const;

function HomeServicesSection() {
  const router = useRouter();
  return (
    <View className="gap-3">
      <SectionTitle
        title="استكشف خدمات الأسنان"
        action="عرض الكل"
        onAction={() => router.push('/(tabs)/discover')}
      />
      <View className="flex-row-reverse flex-wrap justify-between gap-y-2.5">
        {penServiceGroups.map((group) => (
          <Pressable
            key={group.code}
            accessibilityRole="button"
            accessibilityLabel={'استكشف ' + group.title}
            className="w-[49%]"
            onPress={() =>
              router.push({
                pathname: '/discover/group/[groupCode]',
                params: { groupCode: group.code },
              })
            }
          >
            <HeroCard
              variant="default"
              className="min-h-[110px] items-center justify-center gap-2 rounded-[16px] border border-border-subtle bg-surface-default px-3 py-3"
            >
              <ServiceIcon serviceId={groupIcons[group.code]} size={34} />
              <AppText
                align="center"
                numberOfLines={2}
                variant="label"
                className="w-full font-ui-semibold"
              >
                {group.title}
              </AppText>
            </HeroCard>
          </Pressable>
        ))}
      </View>
      <HeroButton
        variant="outline"
        className="min-h-[48px] w-full rounded-[12px] border-action-primary"
        onPress={() => router.push('/(tabs)/discover')}
      >
        <HeroButton.Label
          className="w-full shrink-0 font-ui-semibold text-content-link"
          style={{ textAlign: 'center', writingDirection: 'rtl' }}
        >
          استكشف جميع الخدمات
        </HeroButton.Label>
      </HeroButton>
    </View>
  );
}

export default function PatientHomeScreen() {
  const { isAuthenticated } = useAuthSession();
  const { attention, upcomingBookings, pendingCount, activeCases, homeState } =
    usePatientHomeData();
  return (
    <Screen contentClassName="px-0 py-0" header={<AppHeader variant="primary" title="الرئيسية" />}>
      <View style={{ flex: 1 }}>
        <ReadStateBoundary
          state={homeState}
          emptyTitle="لا توجد بيانات متاحة حالياً"
          errorTitle="تعذر تحميل الرئيسية"
        >
          <ScrollView
            style={{ flex: 1 }}
            contentContainerClassName="mx-auto w-full max-w-[430px] gap-5 px-4 pt-4"
            contentContainerStyle={{ paddingBottom: PATIENT_TAB_BAR_HEIGHT + 48 }}
            showsVerticalScrollIndicator={false}
          >
            <View className="items-end gap-1">
              <AppText align="right" variant="heading-2">
                {isAuthenticated
                  ? `أهلاً، ${activePatientName}`
                  : 'أهلاً بك في UberTib'}
              </AppText>
              <AppText align="right" variant="label" className="text-content-secondary">
                من هون بتبدأ رحلتك للعناية بأسنانك
              </AppText>
            </View>
            <AssessmentEntryCard />
            <HomeDiscoverDoctorsCard />
            <HomeServicesSection />
            {isAuthenticated ? (
              <>
                <HomeAttentionSection attention={attention} />
                <HomeUpcomingBookings upcomingBookings={upcomingBookings} />
                <HomePendingRequests pendingCount={pendingCount} />
                <HomeCasesSection activeCases={activeCases} />
              </>
            ) : null}
          </ScrollView>
        </ReadStateBoundary>
      </View>
    </Screen>
  );
}
