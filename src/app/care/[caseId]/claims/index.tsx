import type { MockScenarioDefinition } from '@/shared/state/scenario-store';
import { Radio, Button as NavigationHeroButton } from 'heroui-native';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { useState, type PropsWithChildren, type ReactNode } from 'react';
import { Pressable, View, useWindowDimensions, Modal, Image } from 'react-native';
import { KeyboardResponsiveScrollView } from '@/shared/components/ui/keyboard-responsive-scroll-view';





import { AppIcon, AppText, Button, ReadStateBoundary, Screen, StateView, TextField, ThemeToggle } from '@/shared/components/ui';
import { useMockScenario } from '@/shared/state/scenario-store';
import { CompactBadgeLabel } from '@/shared/components/ui/compact-badge-label';
import type { AppIconName } from '@/shared/components/ui/app-icon';
import { useAppTheme } from '@/shared/theme/use-app-theme';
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




interface PreviewImage {
  uri: string;
  fileName: string;
}

function AssessmentImagePreview({
  images,
  activeUri,
  onChange,
  onClose,
}: {
  images: readonly PreviewImage[];
  activeUri: string | null;
  onChange: (uri: string) => void;
  onClose: () => void;
}) {
  const { height } = useWindowDimensions();
  const [failedUri, setFailedUri] = useState<string | null>(null);
  const activeIndex = activeUri ? images.findIndex((item) => item.uri === activeUri) : -1;
  const active = activeIndex >= 0 ? images[activeIndex] : undefined;
  const canNavigate = images.length > 1;
  const closePreview = () => {
    setFailedUri(null);
    onClose();
  };

  const move = (step: -1 | 1) => {
    if (!active || !canNavigate) return;
    const nextIndex = (activeIndex + step + images.length) % images.length;
    const next = images[nextIndex];
    if (next) {
      setFailedUri(null);
      onChange(next.uri);
    }
  };

  return (
    <Modal
      animationType="fade"
      transparent
      statusBarTranslucent
      visible={Boolean(active)}
      onRequestClose={closePreview}
    >
      <View className="flex-1 items-center justify-center bg-surface-scrim/95 px-4">
        <View className="w-full max-w-[430px] gap-3">
          <View className="flex-row-reverse items-center justify-between gap-3">
            <AppText
              align="right"
              variant="label"
              numberOfLines={1}
              className="min-w-0 flex-1 font-ui-semibold text-content-on-action"
            >
              {active?.fileName ?? ''}
            </AppText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="إغلاق معاينة الصورة"
              className="h-11 w-11 items-center justify-center rounded-full bg-surface-default"
              onPress={closePreview}
            >
              <AppIcon name={{ ios: 'xmark', android: 'close', web: 'close' }} tone="secondary" />
            </Pressable>
          </View>

          <View
            className="w-full items-center justify-center overflow-hidden rounded-[16px] bg-surface-default"
            style={{ height: Math.min(560, Math.max(250, height * 0.6)) }}
          >
            {active && failedUri !== active.uri ? (
              <Image
                key={active.uri}
                accessibilityLabel={'صورة المرفق ' + active.fileName}
                source={{ uri: active.uri }}
                resizeMode="contain"
                className="h-full w-full"
                onError={() => setFailedUri(active.uri)}
              />
            ) : (
              <View className="items-center gap-2 px-4">
                <AppIcon
                  name={{ ios: 'photo', android: 'broken_image', web: 'broken_image' }}
                  size={30}
                  tone="secondary"
                />
                <AppText align="center" variant="label" className="text-content-secondary">
                  تعذّر عرض الصورة على هذا الجهاز.
                </AppText>
              </View>
            )}
          </View>

          <View className="flex-row items-center justify-between">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="الصورة السابقة"
              accessibilityState={{ disabled: !canNavigate }}
              disabled={!canNavigate}
              className="h-11 w-11 items-center justify-center rounded-full bg-surface-default"
              onPress={() => move(-1)}
            >
              <AppIcon
                name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }}
                tone={canNavigate ? 'action' : 'secondary'}
              />
            </Pressable>
            <AppText
              align="center"
              variant="label"
              className="font-ui-semibold text-content-on-action"
            >
              {active ? `${activeIndex + 1} / ${images.length}` : ''}
            </AppText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="الصورة التالية"
              accessibilityState={{ disabled: !canNavigate }}
              disabled={!canNavigate}
              className="h-11 w-11 items-center justify-center rounded-full bg-surface-default"
              onPress={() => move(1)}
            >
              <AppIcon
                name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                tone={canNavigate ? 'action' : 'secondary'}
              />
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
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

function getMockCareReferenceLabel(caseId: string): string {
  return (
    (
      {
        'case-001': '2841',
        'case-002': '2705',
        'case-003': '2910',
        'case-004': '2764',
        'case-005': '3025',
        'case-006': '3048',
        'case-007': '3056',
        'case-008': '2894',
        'case-009': '2987',
        'case-010': '3012',
      } as Record<string, string>
    )[caseId] ?? '—'
  );
}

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


const issueTypes = [
  {
    id: 'treatment',
    label: 'مشكلة في العلاج أو المتابعة',
    icon: { ios: 'cross.case.fill', android: 'medical_services', web: 'medical_services' },
  },
  {
    id: 'appointment',
    label: 'مشكلة في الموعد أو التواصل',
    icon: { ios: 'calendar.badge.exclamationmark', android: 'event_busy', web: 'event_busy' },
  },
  {
    id: 'payment',
    label: 'نزاع على دفعة خارجية',
    icon: { ios: 'banknote.fill', android: 'payments', web: 'payments' },
  },
  {
    id: 'refund',
    label: 'طلب استرداد وفق الشروط',
    icon: { ios: 'arrow.uturn.backward.circle.fill', android: 'undo', web: 'undo' },
  },
  {
    id: 'refund-execution',
    label: 'مشكلة في تنفيذ الاسترداد',
    icon: { ios: 'exclamationmark.bubble.fill', android: 'report_problem', web: 'report_problem' },
  },
] as const;

type IssueType = (typeof issueTypes)[number]['id'];
type LocalEvidence = { uri: string; fileName: string };

export default function ClaimsScreen() {
  const { caseId } = useLocalSearchParams<{ caseId: string }>();
  const router = useRouter();
  const params = useLocalSearchParams<{ issue?: string }>();
  const claimSubmissions = useMockScenario((state) => state.claimSubmissions);
  const getSurfaceState = useMockScenario((state) => state.getSurfaceState);
  const submitCaseIssue = useMockScenario((state) => state.submitCaseIssue);
  const submitRefundRequest = useMockScenario((state) => state.submitRefundRequest);
  const scenario = useMockScenario((state) => state.scenario);
  const readState = getSurfaceState('claims');
  const financeAvailable = caseId === 'case-001';
  const availableTypes = issueTypes.filter(
    (item) =>
      (item.id !== 'refund-execution' || params.issue === 'refund-execution') &&
      (financeAvailable ||
        (item.id !== 'payment' && item.id !== 'refund' && item.id !== 'refund-execution')),
  );
  const initialType: IssueType =
    availableTypes.find((item) => item.id === params.issue)?.id ?? 'treatment';
  const [choice, setChoice] = useState<{ issue: string | undefined; type: IssueType }>();
  const type = choice && choice.issue === params.issue ? choice.type : initialType;
  const [description, setDescription] = useState('');
  const [refundAmount, setRefundAmount] = useState('');
  const [evidenceImages, setEvidenceImages] = useState<LocalEvidence[]>([]);
  const evidenceTitles = evidenceImages.map((item) => item.fileName);
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  const [attachmentError, setAttachmentError] = useState('');
  const careCase = getMockCareCaseForScenario(caseId, scenario);
  const existingRefund = claimSubmissions.find(
    (claim) => claim.caseId === caseId && claim.id === `session-refund-${caseId}`,
  );
  const acceptedTotal = Number(careCase?.acceptedTotalLabel.replace(/[^0-9]/g, '') ?? 0);
  const amountValue = Number(refundAmount);
  const validRefundAmount =
    refundAmount.trim().length > 0 &&
    Number.isSafeInteger(amountValue) &&
    amountValue > 0 &&
    amountValue <= acceptedTotal;

  if (!careCase) {
    return (
      <Screen contentClassName="px-0 py-0">
        <CareV5Header title="الإبلاغ عن مشكلة" leftIcon="shield" />
        <View className="px-4 pt-5">
          <StateView title="الحالة غير موجودة" />
        </View>
      </Screen>
    );
  }

  const addEvidence = async () => {
    if (picking || evidenceImages.length >= 3) return;
    setPicking(true);
    setAttachmentError('');
    try {
      const response = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: false,
        quality: 0.8,
      });
      if (response.canceled || !response.assets[0]) return;
      const asset = response.assets[0];
      if (!asset.uri) return;
      if (asset.fileSize && asset.fileSize > 25 * 1024 * 1024) {
        setAttachmentError('حجم الصورة أكبر من 25 ميغابايت.');
        return;
      }
      setEvidenceImages((current) =>
        current.some((image) => image.uri === asset.uri)
          ? current
          : [
              ...current,
              { uri: asset.uri, fileName: asset.fileName || `صورة ${current.length + 1}` },
            ],
      );
    } catch {
      setAttachmentError('تعذّر فتح الصور، حاول مرة ثانية.');
    } finally {
      setPicking(false);
    }
  };

  const submit = () => {
    if (description.trim().length < 8 || readState !== 'success') return;
    if (type === 'refund') {
      if (!financeAvailable || existingRefund || !validRefundAmount) return;
      submitRefundRequest({
        caseId,
        amountLabel: `${amountValue.toLocaleString('en-US')} ل.س`,
        reason: description.trim(),
      });
      router.push({
        pathname: '/care/[caseId]/claims/[claimId]',
        params: { caseId, claimId: `session-refund-${caseId}` },
      });
      return;
    }
    const issueLabel = issueTypes.find((item) => item.id === type)?.label ?? 'مشكلة';
    const issueCategory = {
      treatment: 'clinical',
      appointment: 'appointment',
      payment: 'external-payment-dispute',
      'refund-execution': 'refund-execution',
    } as const;
    submitCaseIssue({
      caseId,
      type: issueCategory[type],
      reason: `${issueLabel}: ${description.trim()}`,
      evidenceTitles,
    });
    router.push({
      pathname: '/care/[caseId]/claims/[claimId]',
      params: { caseId, claimId: `session-issue-${caseId}-${issueCategory[type]}` },
    });
  };

  return (
    <Screen contentClassName="px-0 py-0">
      <CareV5Header leftIcon="shield" title="الإبلاغ عن مشكلة" />
      <ReadStateBoundary
        emptyTitle="إنشاء المشكلة غير متاح"
        permissionDescription="التفويض الحالي ما عاد يسمح بإرسال مشكلة أو شكوى لهالمريض."
        permissionTitle="ما عاد في صلاحية لإرسال المشكلة"
        state={readState}
        staleAtLabel="آخر تحديث محفوظ"
      >
        <KeyboardResponsiveScrollView
          contentContainerClassName="mx-auto w-full max-w-[430px] gap-3 px-4 pb-28 pt-3"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="gap-2 rounded-[14px] bg-action-subtle p-3">
            <View className="flex-row-reverse items-center gap-2">
              <AppIcon
                name={{
                  ios: 'exclamationmark.bubble',
                  android: 'report_problem',
                  web: 'report_problem',
                }}
                tone="action"
                size={22}
              />
              <View className="min-w-0 flex-1 items-end gap-0.5">
                <AppText align="right" variant="heading-4" className="font-ui-bold">
                  خبرنا شو صار معك
                </AppText>
                <AppText align="right" variant="caption" className="text-content-secondary">
                  المشكلة مرتبطة بهذه الحالة تحديداً
                </AppText>
              </View>
            </View>
            <View className="flex-row-reverse justify-between border-t border-action-primary/20 pt-2">
              <AppText align="right" variant="caption" className="text-content-secondary">
                الحالة #{getMockCareReferenceLabel(caseId)}
              </AppText>
              <AppText align="left" variant="caption" className="min-w-0 flex-1 font-ui-semibold">
                {careCase.title}
              </AppText>
            </View>
          </View>

          <View className="gap-2">
            <AppText align="right" variant="heading-4" className="font-ui-bold">
              1. نوع المشكلة
            </AppText>
            {availableTypes.map((item) => {
              const selected = item.id === type;
              return (
                <Radio
                  key={item.id}
                  isSelected={selected}
                  onSelectedChange={() => setChoice({ issue: params.issue, type: item.id })}
                  accessibilityLabel={item.label}
                  className={`min-h-[55px] flex-row-reverse items-center gap-3 rounded-[12px] border px-3 py-2 ${selected ? 'border-action-primary bg-action-subtle' : 'border-border-subtle bg-surface-default'}`}
                >
                  <View className="h-9 w-9 items-center justify-center rounded-[10px] bg-action-subtle">
                    <AppIcon name={item.icon} size={19} tone="action" />
                  </View>
                  <AppText
                    align="right"
                    variant="label"
                    className={
                      selected
                        ? 'min-w-0 flex-1 font-ui-semibold text-content-link'
                        : 'min-w-0 flex-1 text-content-primary'
                    }
                  >
                    {item.label}
                  </AppText>
                  <Radio.Indicator />
                </Radio>
              );
            })}
          </View>

          <CareV5Card className="gap-1 rounded-[13px] p-3">
            <AppText align="right" variant="label" className="font-ui-bold">
              مرجع المشكلة
            </AppText>
            <AppText align="right" variant="caption" className="text-content-secondary">
              {careCase.provider} · {careCase.branch} · {careCase.planVersionLabel}
            </AppText>
            <AppText align="right" variant="caption" className="text-content-secondary">
              إجمالي الخطة: {careCase.acceptedTotalLabel}
            </AppText>
          </CareV5Card>

          {type === 'refund' ? (
            <View className="gap-2">
              <TextField
                label="مبلغ الاسترداد المطلوب (ل.س)"
                placeholder="أدخل المبلغ"
                direction="ltr"
                keyboardType="number-pad"
                maxLength={9}
                value={refundAmount}
                onChangeText={(value) => setRefundAmount(value.replace(/[^0-9]/g, ''))}
                error={
                  refundAmount.length > 0 && !validRefundAmount
                    ? 'أدخل مبلغاً صحيحاً لا يتجاوز إجمالي الخطة المرتبطة بالحالة.'
                    : undefined
                }
                helperText="المبلغ يخضع للتحقق من الدفعات الفعلية والشروط؛ إرسال الطلب لا يعني الموافقة."
              />
              {existingRefund ? (
                <View className="rounded-[12px] bg-tone-warning-fill p-3">
                  <CareV5Badge label="قيد المراجعة" tone="warning" />
                  <AppText align="right" variant="caption" className="mt-2 text-content-secondary">
                    في طلب استرداد مرسل لهذه الحالة، ما في داعي تعيد إرساله.
                  </AppText>
                </View>
              ) : null}
            </View>
          ) : null}

          <View className="gap-1">
            <AppText align="right" variant="heading-4" className="font-ui-bold">
              2. تفاصيل المشكلة
            </AppText>
            <TextField
              label={type === 'refund' ? 'سبب طلب الاسترداد' : 'اشرح ما حدث'}
              multiline
              maxLength={500}
              placeholder={
                type === 'refund'
                  ? 'خبرنا ليش عم تطلب الاسترداد'
                  : 'اشرح المشكلة والأثر عليك، وأي معلومات بتساعد بالمراجعة'
              }
              value={description}
              onChangeText={setDescription}
              helperText={`${description.length}/500 · الحد الأدنى 8 أحرف`}
              error={
                description.trim().length > 0 && description.trim().length < 8
                  ? 'وصف المشكلة لازم يكون 8 أحرف على الأقل.'
                  : undefined
              }
            />
          </View>

          {type !== 'refund' ? (
            <View className="gap-2">
              <View className="flex-row-reverse items-center justify-between gap-2">
                <AppText align="right" variant="heading-4" className="font-ui-bold">
                  3. الصور الداعمة
                </AppText>
                <AppText variant="caption" className="text-content-secondary">
                  اختيارية · حتى 3 صور
                </AppText>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="إضافة صورة داعمة من المعرض"
                disabled={picking || evidenceImages.length >= 3}
                className="min-h-[89px] items-center justify-center gap-2 rounded-[13px] border-2 border-dashed border-action-primary/30 bg-action-subtle p-3"
                onPress={() => void addEvidence()}
              >
                <AppIcon
                  name={{
                    ios: 'photo.badge.plus',
                    android: 'add_photo_alternate',
                    web: 'add_photo_alternate',
                  }}
                  tone="action"
                  size={25}
                />
                <AppText variant="label" className="font-ui-semibold text-content-link">
                  {evidenceImages.length >= 3 ? 'وصلت للحد الأقصى' : 'إضافة صورة من الجهاز'}
                </AppText>
              </Pressable>
              {evidenceImages.map((image) => (
                <CareV5Card
                  key={image.uri}
                  className="min-h-[58px] flex-row-reverse items-center gap-2 rounded-[12px] p-2"
                >
                  <View className="h-10 w-10 items-center justify-center rounded-[9px] bg-action-subtle">
                    <AppIcon
                      name={{ ios: 'photo', android: 'image', web: 'image' }}
                      size={19}
                      tone="action"
                    />
                  </View>
                  <AppText
                    align="right"
                    variant="caption"
                    numberOfLines={1}
                    className="min-w-0 flex-1 font-ui-semibold"
                  >
                    {image.fileName}
                  </AppText>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={'معاينة ' + image.fileName}
                    className="h-10 w-10 items-center justify-center rounded-[10px] bg-action-subtle"
                    onPress={() => setPreviewUri(image.uri)}
                  >
                    <AppIcon
                      name={{ ios: 'eye', android: 'visibility', web: 'visibility' }}
                      tone="action"
                      size={19}
                    />
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={'حذف ' + image.fileName}
                    className="h-10 w-10 items-center justify-center rounded-[10px] bg-surface-subtle"
                    onPress={() =>
                      setEvidenceImages((current) =>
                        current.filter((item) => item.uri !== image.uri),
                      )
                    }
                  >
                    <AppIcon
                      name={{ ios: 'trash', android: 'delete_outline', web: 'delete_outline' }}
                      tone="danger"
                      size={19}
                    />
                  </Pressable>
                </CareV5Card>
              ))}
              <View className="flex-row-reverse items-start gap-2 rounded-[11px] bg-tone-warning-fill p-3">
                <AppIcon
                  name={{ ios: 'lock.shield', android: 'lock', web: 'lock' }}
                  tone="warning"
                  size={18}
                />
                <AppText
                  align="right"
                  variant="caption"
                  className="min-w-0 flex-1 text-tone-warning-text"
                >
                  الصور المختارة قابلة للمعاينة على جهازك، ويُحفظ اسم الملف فقط.
                </AppText>
              </View>
            </View>
          ) : (
            <View className="rounded-[11px] bg-tone-info-fill p-3">
              <AppText align="right" variant="caption" className="text-tone-info-text">
                إثبات الدفع والاسترداد يخضع لمراجعة الجهة المختصة. مرفقات هذا الطلب محفوظة على
                جهازك.
              </AppText>
            </View>
          )}

          {attachmentError ? (
            <AppText align="right" variant="caption" className="text-tone-danger-text">
              {attachmentError}
            </AppText>
          ) : null}
        </KeyboardResponsiveScrollView>
        <CareActionFooter>
          <Button
            className="min-h-[52px] rounded-[12px]"
            disabled={
              readState !== 'success' ||
              description.trim().length < 8 ||
              (type === 'refund' &&
                (!financeAvailable || Boolean(existingRefund) || !validRefundAmount))
            }
            endIcon={{ ios: 'paperplane.fill', android: 'send', web: 'send' }}
            label={
              type === 'refund'
                ? existingRefund
                  ? 'طلب الاسترداد قيد المراجعة'
                  : 'إرسال طلب الاسترداد للمراجعة'
                : 'إرسال المشكلة للمراجعة'
            }
            onPress={submit}
          />
        </CareActionFooter>
        <AssessmentImagePreview
          images={evidenceImages}
          activeUri={previewUri}
          onChange={setPreviewUri}
          onClose={() => setPreviewUri(null)}
        />
      </ReadStateBoundary>
    </Screen>
  );
}