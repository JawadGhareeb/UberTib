
import { useRouter, useLocalSearchParams, type Href } from 'expo-router';
import { useMockScenario, type MockScenarioDefinition } from '@/shared/state/scenario-store';
import { useState, type PropsWithChildren, type ReactNode } from 'react';
import { Screen, StateView, AppText, AppIcon, Button, ConfirmationDialog, ThemeToggle } from '@/shared/components/ui';
import { Platform, Alert, View, ScrollView, Pressable, Image } from 'react-native';
import * as LegacyCalendar from 'expo-calendar/legacy';
import { requestCalendarPermissions } from 'expo-calendar';

import { Avatar, Button as NavigationHeroButton } from 'heroui-native';
import { useAppTheme } from '@/shared/theme/use-app-theme';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { CenteredActionIcon } from '@/shared/components/ui/centered-action-icon';

interface BrandLogoProps {
  size?: number;
  layout?: 'horizontal' | 'stacked';
  appearance?: 'auto' | 'light' | 'dark';
}

const lightLogo = require('../../../shared/assets/black-logo-header.png');

const darkLogo = require('../../../shared/assets/white-logo-header.png');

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


function ProviderAvatar({
  providerId,
  imageUrl,
  initials,
  size = 52,
}: {
  providerId?: string;
  imageUrl?: string;
  initials?: string;
  size?: number;
}) {
  const provider = getMockProvider(providerId);
  const uri = imageUrl ?? provider?.imageUrl;
  const fallback = initials ?? provider?.initials ?? 'د';

  return (
    <Avatar
      color="accent"
      variant="soft"
      size="lg"
      style={{ width: size, height: size }}
      accessibilityLabel="صورة توضيحية للطبيب"
    >
      {uri ? <Avatar.Image source={{ uri }} /> : null}
      <Avatar.Fallback>{fallback}</Avatar.Fallback>
    </Avatar>
  );
}

const DEMO_PROVIDER_PORTRAIT = 'https://i.pravatar.cc/240?img=47';

function ProviderPortrait({
  size = 68,
  uri = DEMO_PROVIDER_PORTRAIT,
}: {
  size?: number;
  uri?: string;
}) {
  return <ProviderAvatar imageUrl={uri} size={size} />;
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

function getMockBookingForScenario(
  bookingId: string | undefined,
  scenario: MockScenarioDefinition,
): MockBooking | undefined {
  return getMockBookingsForScenario(scenario).find((booking) => booking.id === bookingId);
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

type CalendarBooking = {
  status: string;
  dateKey?: string;
  timeLabel: string;
  serviceName: string;
  providerName: string;
  branch: string;
};

function getBookingCalendarStart(booking: CalendarBooking): Date | undefined {
  if (booking.status !== 'confirmed' || !booking.dateKey) return undefined;

  const matchDate = /^(\d{4})-(\d{2})-(\d{2})$/.exec(booking.dateKey);
  const matchTime = /^(\d{1,2}):(\d{2})\s*([صم])$/.exec(booking.timeLabel.trim());
  if (!matchDate || !matchTime) return undefined;

  const year = Number(matchDate[1]);
  const month = Number(matchDate[2]);
  const day = Number(matchDate[3]);
  const twelveHour = Number(matchTime[1]);
  const minute = Number(matchTime[2]);
  if (twelveHour < 1 || twelveHour > 12 || minute > 59) return undefined;

  const hour = (twelveHour % 12) + (matchTime[3] === 'م' ? 12 : 0);
  const date = new Date(year, month - 1, day, hour, minute);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day ||
    date.getHours() !== hour ||
    date.getMinutes() !== minute ||
    date.getTime() <= Date.now()
  )
    return undefined;
  return date;
}

async function openBookingCalendarEditor(booking: CalendarBooking): Promise<void> {
  const startDate = getBookingCalendarStart(booking);
  if (!startDate) throw new Error('calendar_date_unverified');
  if (Platform.OS === 'web') throw new Error('calendar_device_only');
  if (!(await LegacyCalendar.isAvailableAsync())) throw new Error('calendar_unavailable');

  if (Platform.OS === 'ios') {
    const permission = await requestCalendarPermissions(true);
    if (!permission.granted) throw new Error('calendar_permission_denied');
  }

  await LegacyCalendar.createEventInCalendarAsync({
    title: `${booking.serviceName} · ${booking.providerName}`,
    startDate,
    location: booking.branch,
    notes: 'موعد طبي مؤكد في أوبرطب. راجع مدة الحدث والتفاصيل قبل حفظه.',
    // No endDate: let the native editor/user choose duration.
  });
}

type ConfirmedBookingInfo = Pick<
  MockBooking,
  'serviceName' | 'providerName' | 'branch' | 'patientName' | 'dateLabel' | 'timeLabel' | 'note'
>;

function ConfirmedBookingSummary({
  booking,
  portraitUri,
  completed,
}: {
  booking: ConfirmedBookingInfo;
  portraitUri?: string;
  completed: boolean;
}) {
  return (
    <View className="gap-3">
      <View className="items-center gap-2 px-3 pb-2 pt-5">
        <View className="h-[76px] w-[76px] items-center justify-center rounded-full bg-tone-success-fill">
          <AppIcon
            name={{ ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }}
            size={43}
            tone="success"
          />
        </View>
        <AppText align="center" variant="heading-3" className="font-ui-bold">
          {completed ? 'اكتملت زيارتك' : 'تم تأكيد موعدك!'}
        </AppText>
        <AppText align="center" variant="label" className="max-w-[320px] text-content-secondary">
          {completed
            ? 'تفاصيل الزيارة محفوظة ضمن سجل حجوزاتك.'
            : 'العيادة أكدت موعد زيارتك. احتفظ بالتفاصيل وراجع تعليمات الحضور.'}
        </AppText>
      </View>

      <BookingCard className="gap-3 rounded-[16px] p-3.5">
        <View className="flex-row-reverse items-center justify-between gap-2">
          <AppText align="right" variant="label" className="font-ui-bold">
            تفاصيل الموعد
          </AppText>
          <View className="rounded-full bg-tone-success-fill px-3 py-1">
            <AppText variant="caption" className="font-ui-semibold text-tone-success-text">
              {completed ? 'مكتمل' : 'مؤكد'}
            </AppText>
          </View>
        </View>

        <View className="flex-row-reverse items-center gap-3">
          <ProviderPortrait size={46} uri={portraitUri} />
          <View className="min-w-0 flex-1 items-end gap-1">
            <AppText align="right" variant="label" className="font-ui-bold">
              {booking.providerName}
            </AppText>
            <AppText align="right" variant="caption" className="text-content-secondary">
              {booking.serviceName}
            </AppText>
          </View>
        </View>

        <View className="flex-row-reverse gap-2 border-t border-border-subtle pt-3">
          <View className="min-w-0 flex-1 items-end gap-1 rounded-[11px] bg-surface-subtle p-3">
            <AppIcon
              name={{ ios: 'calendar', android: 'event', web: 'event' }}
              tone="action"
              size={17}
            />
            <AppText align="right" variant="caption" className="text-content-secondary">
              تاريخ الزيارة
            </AppText>
            <AppText align="right" variant="label" className="font-ui-semibold">
              {booking.dateLabel}
            </AppText>
          </View>
          <View className="min-w-0 flex-1 items-end gap-1 rounded-[11px] bg-surface-subtle p-3">
            <AppIcon
              name={{ ios: 'clock', android: 'schedule', web: 'schedule' }}
              tone="action"
              size={17}
            />
            <AppText align="right" variant="caption" className="text-content-secondary">
              الساعة
            </AppText>
            <AppText direction="ltr" align="right" variant="label" className="font-ui-semibold">
              {booking.timeLabel}
            </AppText>
          </View>
        </View>

        <View className="gap-2 border-t border-border-subtle pt-3">
          <View className="flex-row-reverse items-center gap-2">
            <AppIcon
              name={{ ios: 'person', android: 'person_outline', web: 'person_outline' }}
              tone="secondary"
              size={17}
            />
            <View className="min-w-0 flex-1 items-end gap-0.5">
              <AppText align="right" variant="caption" className="text-content-secondary">
                المريض
              </AppText>
              <AppText align="right" variant="label" className="font-ui-semibold">
                {booking.patientName}
              </AppText>
            </View>
          </View>
          <View className="flex-row-reverse items-center gap-2">
            <AppIcon
              name={{ ios: 'mappin', android: 'place', web: 'place' }}
              tone="secondary"
              size={17}
            />
            <View className="min-w-0 flex-1 items-end gap-0.5">
              <AppText align="right" variant="caption" className="text-content-secondary">
                الفرع
              </AppText>
              <AppText align="right" variant="label" className="font-ui-semibold">
                {booking.branch}
              </AppText>
            </View>
          </View>
        </View>
      </BookingCard>

      {booking.note && !completed ? (
        <View className="flex-row-reverse items-start gap-2 rounded-[12px] bg-tone-info-fill p-3">
          <AppIcon
            name={{ ios: 'info.circle', android: 'info_outline', web: 'info_outline' }}
            size={18}
            tone="info"
          />
          <View className="min-w-0 flex-1 items-end gap-1">
            <AppText align="right" variant="label" className="font-ui-semibold text-tone-info-text">
              تعليمات العيادة
            </AppText>
            <AppText align="right" variant="caption" className="text-tone-info-text">
              {booking.note}
            </AppText>
          </View>
        </View>
      ) : null}
    </View>
  );
}

function BookingStatusScreen() {
  const router = useRouter();
  const { rowClassName } = useAppDirection();
  const { bookingId } = useLocalSearchParams<{ bookingId?: string }>();
  const scenario = useMockScenario((state) => state.scenario);
  const bookingRequests = useMockScenario((state) => state.bookingRequests);
  const getBookingMutation = useMockScenario((state) => state.getBookingMutation);
  const submitBookingAlternativeDecision = useMockScenario(
    (state) => state.submitBookingAlternativeDecision,
  );
  useMockScenario((state) => state.bookingMutations);
  const [calendarBusy, setCalendarBusy] = useState(false);
  const [calendarError, setCalendarError] = useState('');
  const [alternativeDecision, setAlternativeDecision] = useState<'accept' | 'decline' | null>(null);
  const booking =
    bookingRequests.find((request) => request.id === bookingId) ??
    getMockBookingForScenario(bookingId, scenario);

  if (!booking) {
    return (
      <Screen>
        <StateView
          title="الحجز غير موجود"
          actionLabel="العودة للحجوزات"
          onAction={() => router.replace({ pathname: '/(tabs)/care', params: { tab: 'bookings' } })}
        />
      </Screen>
    );
  }

  const confirmed = booking.status === 'confirmed';
  const completed = booking.status === 'completed';
  const cancelled = booking.status === 'cancelled';
  const eligibilityUnderReview = booking.status === 'eligibility-review';
  const provider = getMockProvider(booking.providerId);
  const pendingDecision = getBookingMutation(booking.id)?.alternative;
  const hasAlternative =
    booking.status === 'pending' &&
    booking.id === mockAlternativeAppointment.bookingId &&
    Boolean(scenario.flags?.bookingAlternative) &&
    !scenario.flags?.bookingAlternativeExpired;
  const calendarBooking = {
    status: booking.status,
    dateKey:
      'dateKey' in booking && typeof booking.dateKey === 'string' ? booking.dateKey : undefined,
    timeLabel: booking.timeLabel,
    serviceName: booking.serviceName,
    providerName: booking.providerName,
    branch: booking.branch,
  };
  const calendarAvailable = confirmed && Boolean(getBookingCalendarStart(calendarBooking));
  const addToCalendar = async () => {
    if (!calendarAvailable || calendarBusy) return;
    setCalendarBusy(true);
    setCalendarError('');
    try {
      await openBookingCalendarEditor(calendarBooking);
    } catch (error) {
      const cause = error instanceof Error ? error.message : '';
      const message =
        cause === 'calendar_permission_denied'
          ? 'الوصول إلى التقويم غير مسموح. اسمح بإضافة الأحداث من إعدادات الجهاز.'
          : cause === 'calendar_date_unverified'
            ? 'تعذّر التحقق من تاريخ الموعد. راجع تفاصيل الحجز.'
            : 'تعذّر فتح تقويم الجهاز. يتطلب التقويم نسخة تطبيق مثبتة تدعم هذه الميزة.';
      setCalendarError(message);
      Alert.alert('تعذّر فتح التقويم', message);
    } finally {
      setCalendarBusy(false);
    }
  };
  const navigateToBooking = () =>
    router.replace({
      pathname: '/booking/[bookingId]',
      params: { bookingId: booking.id },
    });
  const startNewRequest = () =>
    router.push({
      pathname: '/booking/slots',
      params: { providerId: booking.providerId, serviceCode: booking.serviceCode },
    });

  return (
    <Screen contentClassName="px-0 py-0">
      <BookingHeader
        onBackPress={() => {
          router.replace({ pathname: '/(tabs)/care', params: { tab: 'bookings' } });
        }}
        leadingIcon={confirmed || completed ? 'confirmed' : 'pending'}
        leadingTone={confirmed || completed ? 'success' : 'warning'}
        title={confirmed ? 'تم تأكيد الحجز' : completed ? 'اكتملت الزيارة' : 'حالة الطلب'}
      />
      <ScrollView
        contentContainerClassName="mx-auto w-full max-w-[430px] px-5 pb-[164px] pt-1"
        showsVerticalScrollIndicator={false}
      >
        {confirmed || completed ? (
          <ConfirmedBookingSummary
            booking={booking}
            portraitUri={provider?.imageUrl}
            completed={completed}
          />
        ) : (
          <>
            <View
              className={cn(
                'items-center gap-2 rounded-[15px] border border-tone-warning-border bg-tone-warning-fill p-3',
                rowClassName,
              )}
            >
              <View className="h-[46px] w-[46px] items-center justify-center rounded-full bg-surface-default">
                <AppIcon
                  name={{ ios: 'clock', android: 'schedule', web: 'schedule' }}
                  tone="warning"
                  size={23}
                />
              </View>
              <View className="min-w-0 flex-1 items-end">
                <AppText
                  align="right"
                  className="font-ui-bold text-tone-warning-text"
                  variant="label"
                >
                  {cancelled
                    ? 'الطلب مغلق'
                    : pendingDecision
                      ? 'قرارك قيد التحقق'
                      : eligibilityUnderReview
                        ? 'تحت مراجعة أهلية الطبيب'
                        : 'بانتظار رد العيادة'}
                </AppText>
                <AppText
                  align="right"
                  className="mt-1 text-content-secondary"
                  numberOfLines={2}
                  variant="caption"
                >
                  {booking.serviceName} · {booking.providerName} · {booking.branch}
                </AppText>
              </View>
              {'actionDeadlineLabel' in booking &&
              typeof booking.actionDeadlineLabel === 'string' &&
              booking.actionDeadlineLabel &&
              !cancelled ? (
                <View className="max-w-[112px] rounded-full bg-surface-default px-2 py-1">
                  <AppText align="center" className="text-tone-warning-text" variant="badge">
                    {booking.actionDeadlineLabel}
                  </AppText>
                </View>
              ) : null}
            </View>

            <View
              className={cn(
                'mt-2 rounded-[12px] p-3',
                cancelled
                  ? 'bg-tone-danger-fill'
                  : eligibilityUnderReview
                    ? 'bg-tone-warning-fill'
                    : 'bg-tone-success-fill',
              )}
            >
              <AppText
                align="right"
                className={cn(
                  'font-ui-semibold',
                  cancelled
                    ? 'text-tone-danger-text'
                    : eligibilityUnderReview
                      ? 'text-tone-warning-text'
                      : 'text-tone-success-text',
                )}
                variant="label"
              >
                {cancelled
                  ? 'الطلب محفوظ في السجل'
                  : eligibilityUnderReview
                    ? 'أهلية مقدم الخدمة قيد المراجعة'
                    : 'الطلب مسجّل وقيد مراجعة العيادة'}
              </AppText>
              <AppText align="right" className="mt-1 text-content-secondary" variant="caption">
                {cancelled
                  ? (booking.note ?? 'يمكنك العودة إلى حجوزاتك أو إنشاء طلب جديد.')
                  : eligibilityUnderReview
                    ? (booking.note ?? 'لا تتوجه إلى الموعد قبل تأكيد الأهلية من العيادة.')
                    : 'العيادة لم ترسل تأكيداً نهائياً للموعد بعد. لا تتوجّه قبل وصول الرد المعتمد.'}
              </AppText>
            </View>

            <BookingCard className="mt-2 gap-2 p-3">
              {(
                [
                  {
                    title: 'تم إرسال الطلب',
                    detail: 'محفوظ في حجوزاتي',
                    icon: { ios: 'checkmark', android: 'check', web: 'check' },
                    tone: 'success',
                  },
                  {
                    title: hasAlternative
                      ? 'قدّمت العيادة موعداً بديلاً'
                      : 'بانتظار مراجعة العيادة',
                    detail: hasAlternative ? 'اقتراح موجود' : 'قيد المراجعة',
                    icon: { ios: 'eye', android: 'visibility', web: 'visibility' },
                    tone: hasAlternative ? 'success' : 'warning',
                  },
                  {
                    title: cancelled ? 'الطلب مغلق' : 'الرد قيد الانتظار',
                    detail: cancelled
                      ? 'مغلق'
                      : pendingDecision
                        ? 'القرار قيد التحقق'
                        : 'لم يصل تأكيد',
                    icon: { ios: 'clock', android: 'schedule', web: 'schedule' },
                    tone: 'warning',
                  },
                ] as const
              ).map((event) => (
                <View
                  className={cn('min-h-[27px] items-center gap-2', rowClassName)}
                  key={event.title}
                >
                  <AppText
                    align="right"
                    className="min-w-0 flex-1 text-content-primary"
                    variant="caption"
                  >
                    {event.title}
                  </AppText>
                  <AppText className="text-content-secondary" variant="badge">
                    {event.detail}
                  </AppText>
                  <AppIcon name={event.icon} tone={event.tone} size={16} />
                </View>
              ))}
            </BookingCard>

            {hasAlternative ? (
              <View
                className={cn(
                  'mt-2 items-start gap-2 rounded-[13px] border border-border-subtle bg-surface-subtle p-3',
                  rowClassName,
                )}
              >
                <View className="min-w-0 flex-1 items-end">
                  <AppText
                    align="right"
                    className="font-ui-bold text-content-primary"
                    variant="label"
                  >
                    موعد بديل مؤهل لنفس الخدمة
                  </AppText>
                  <AppText align="right" className="mt-1 text-content-secondary" variant="caption">
                    {mockAlternativeAppointment.proposedDateLabel} ·{' '}
                    {mockAlternativeAppointment.proposedTimeLabel}
                  </AppText>
                  <AppText align="right" className="mt-1 text-content-secondary" variant="caption">
                    {mockAlternativeAppointment.reason}
                  </AppText>
                </View>
                <View className="rounded-full bg-tone-warning-fill px-2 py-1">
                  <AppText className="text-tone-warning-text" variant="badge">
                    {mockAlternativeAppointment.decisionDeadlineLabel}
                  </AppText>
                </View>
              </View>
            ) : null}

            {hasAlternative && !pendingDecision ? (
              <Pressable
                accessibilityLabel="رفض الموعد البديل"
                accessibilityRole="button"
                className="mt-2 min-h-[40px] items-center justify-center rounded-[10px]"
                onPress={() => setAlternativeDecision('decline')}
              >
                <AppText
                  align="center"
                  className="font-ui-semibold text-tone-danger-text"
                  variant="caption"
                >
                  رفض الموعد البديل
                </AppText>
              </Pressable>
            ) : null}

            <AppText align="right" className="mt-2 text-content-secondary" variant="caption">
              {hasAlternative
                ? 'القبول يرسل قرارك للمراجعة فقط، ولا يؤكّد الموعد تلقائياً. اختيار موعد آخر يبدأ طلباً منفصلاً ولا يلغي الحالي.'
                : 'تابع حالة الحجز، ولا تعتبر وقت الزيارة مؤكداً قبل رد العيادة.'}
            </AppText>
          </>
        )}

        <View
          className={cn(
            'mt-2 items-center gap-2 rounded-[10px] bg-tone-info-fill px-3 py-2',
            rowClassName,
          )}
        >
          <AppIcon
            name={{ ios: 'checkmark.shield', android: 'verified_user', web: 'verified_user' }}
            tone="info"
            size={16}
          />
          <AppText align="right" className="min-w-0 flex-1 text-tone-info-text" variant="caption">
            {confirmed || completed
              ? 'السعر والخطة وفق سجل الحجز؛ أي تغيير أو خدمة إضافية يحتاج موافقتك.'
              : 'لا يُعتمد الموعد البديل أو تغيير حالة الحجز قبل رد العيادة المعتمد.'}
          </AppText>
        </View>

        {confirmed && !calendarAvailable ? (
          <AppText align="right" variant="caption" className="mt-2 text-content-secondary">
            إضافة التقويم غير متاحة: تاريخ الموعد ليس مستقبلياً أو لا يحتوي على ساعة وتاريخ موثوقين.
          </AppText>
        ) : null}
        {calendarError ? (
          <View className="mt-2 rounded-[11px] bg-tone-warning-fill p-3">
            <AppText align="right" variant="caption" className="text-tone-warning-text">
              {calendarError}
            </AppText>
          </View>
        ) : null}
        {confirmed && calendarAvailable ? (
          <AppText align="right" variant="caption" className="mt-2 text-content-secondary">
            سيتم فتح نموذج تقويم الجهاز. راجع مدة الموعد واضغط حفظ بنفسك؛ فتح النموذج لا يعني
            الإضافة.
          </AppText>
        ) : null}
      </ScrollView>

      <View className="absolute bottom-0 left-0 right-0 border-t border-border-subtle bg-surface-canvas px-5 pb-3 pt-2">
        <View className="mx-auto w-full max-w-[430px] gap-2">
          {hasAlternative && !pendingDecision ? (
            <>
              <Button
                className="h-[52px] rounded-[12px]"
                endIcon={{ ios: 'checkmark', android: 'check', web: 'check' }}
                label="قبول الموعد البديل"
                onPress={() => setAlternativeDecision('accept')}
              />
              <Button
                className="h-[46px] rounded-[12px]"
                endIcon={{
                  ios: 'calendar.badge.clock',
                  android: 'event_repeat',
                  web: 'event_repeat',
                }}
                label="اختيار موعد آخر"
                onPress={startNewRequest}
                variant="outline"
              />
            </>
          ) : (
            <>
              {confirmed || completed ? (
                <Button
                  className="h-[52px] rounded-[12px]"
                  endIcon={{ ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' }}
                  label="عرض تفاصيل الحجز"
                  onPress={navigateToBooking}
                />
              ) : (
                <Button
                  className="h-[52px] rounded-[12px]"
                  label="العودة إلى حجوزاتي"
                  onPress={() =>
                    router.replace({ pathname: '/(tabs)/care', params: { tab: 'bookings' } })
                  }
                />
              )}
              {confirmed ? (
                <Button
                  className="h-[46px] rounded-[12px]"
                  disabled={!calendarAvailable}
                  loading={calendarBusy}
                  endIcon={{ ios: 'calendar.badge.plus', android: 'event', web: 'event' }}
                  label="إضافة إلى التقويم"
                  onPress={() => void addToCalendar()}
                  variant="outline"
                />
              ) : completed ? (
                <Button
                  className="h-[46px] rounded-[12px]"
                  label="العودة إلى حجوزاتي"
                  onPress={() =>
                    router.replace({ pathname: '/(tabs)/care', params: { tab: 'bookings' } })
                  }
                  variant="outline"
                />
              ) : cancelled ? (
                <Button
                  className="h-[46px] rounded-[12px]"
                  label="طلب حجز جديد"
                  onPress={() => router.replace('/discover')}
                  variant="outline"
                />
              ) : null}
              {confirmed ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="العودة إلى حجوزاتي"
                  className="min-h-9 items-center justify-center"
                  onPress={() =>
                    router.replace({ pathname: '/(tabs)/care', params: { tab: 'bookings' } })
                  }
                >
                  <AppText variant="label" className="font-ui-semibold text-content-link">
                    العودة إلى حجوزاتي
                  </AppText>
                </Pressable>
              ) : null}
            </>
          )}
        </View>
      </View>

      <ConfirmationDialog
        visible={hasAlternative && alternativeDecision !== null && !pendingDecision}
        title={alternativeDecision === 'accept' ? 'قبول الموعد البديل؟' : 'رفض الموعد البديل؟'}
        description={
          alternativeDecision === 'accept'
            ? 'سيُحفظ قبولك بانتظار نتيجة العيادة. الموعد لن يتحوّل إلى مؤكد بمجرد الضغط.'
            : 'سيُحفظ رفضك كقرار قيد المعالجة. حالة الطلب لا تتغير حتى يصدر رد العيادة.'
        }
        confirmLabel={alternativeDecision === 'accept' ? 'إرسال القبول' : 'إرسال الرفض'}
        destructive={alternativeDecision === 'decline'}
        onCancel={() => setAlternativeDecision(null)}
        onConfirm={() => {
          if (!hasAlternative || pendingDecision || !alternativeDecision) return;
          submitBookingAlternativeDecision(booking.id, alternativeDecision);
          setAlternativeDecision(null);
        }}
      />
    </Screen>
  );
}

function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}

function BookingHeader({
  title,
  subtitle,
  showBack = true,
  onBackPress,
}: {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  onBackPress?: () => void;
  leadingIcon?: 'review' | 'pending' | 'confirmed' | 'reason' | 'patient' | 'calendar';
  leadingTone?: 'action' | 'warning' | 'success';
}) {
  const router = useRouter();
  const goBack = () => {
    if (onBackPress) return onBackPress();
    if (router.canGoBack()) router.back();
    else router.replace({ pathname: '/(tabs)/care', params: { tab: 'bookings' } });
  };
  return (
    <View className="w-full">
      <AppHeader title={title} showBack={showBack} onBackPress={goBack} />
      {subtitle ? (
        <View className="w-full bg-surface-default px-4 pb-2">
          <AppText align="center" variant="caption" className="text-content-secondary">
            {subtitle}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

function BookingCard({ children, className }: PropsWithChildren<{ className?: string }>) {
  const hasRadius = className?.split(/\s+/).some((item) => /^rounded-(?!t-|r-|b-|l-)/.test(item));
  return (
    <View
      className={cn(
        !hasRadius && 'rounded-[14px]',
        'border border-border-subtle bg-surface-default',
        className,
      )}
    >
      {children}
    </View>
  );
}


// Both routes intentionally share the same booking state and guards.
export default BookingStatusScreen;
