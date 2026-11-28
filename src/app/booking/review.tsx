import * as DocumentPicker from 'expo-document-picker';
import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { Accordion, Radio, RadioGroup, Avatar, Button as NavigationHeroButton } from 'heroui-native';
import { useEffect, useMemo, useState, type PropsWithChildren, type ReactNode } from 'react';
import { Pressable, Switch, View, Image, useWindowDimensions, Modal } from 'react-native';
import { KeyboardResponsiveScrollView } from '@/shared/components/ui/keyboard-responsive-scroll-view';




import {
  useBookingDraft,
  type BookingVisitReason,
} from '@/shared/state/booking-draft-provider';



import { useFamilyMembers } from '@/shared/state/family-members-store';
import { bookingCareDraftId, useCareDrafts, type LocalCareDraft, type BookingSavedFields } from '@/shared/state/care-draft-provider';


import { AppIcon, AppText, Button, Screen, StateView, TextField, ThemeToggle } from '@/shared/components/ui';
import { useMockScenario, type MockScenarioDefinition } from '@/shared/state/scenario-store';
import { useAppTheme } from '@/shared/theme/use-app-theme';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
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

const CLINIC_TOUR = [
  {
    label: 'التجهيزات',
    uri: 'https://images.unsplash.com/photo-1704455306251-b4634215d98f?auto=format&fit=crop&w=720&q=78',
  },
  {
    label: 'غرفة العلاج',
    uri: 'https://images.unsplash.com/photo-1642844771937-23accb161a3d?auto=format&fit=crop&w=720&q=78',
  },
  {
    label: 'الاستقبال',
    uri: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=720&q=78',
  },
] as const;

const DEMO_CLINIC_PHOTOS = CLINIC_TOUR.map((photo) => photo.uri);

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



const steps = ['اختيار الموعد', 'تحديد المريض', 'مراجعة الحجز'] as const;

function BookingJourneyProgress({ step }: { step: 1 | 2 | 3 }) {
  return (
    <View className="gap-2 pb-1">
      <View className="flex-row-reverse items-center justify-between">
        <AppText align="right" variant="label" className="font-ui-semibold">
          {steps[step - 1]}
        </AppText>
        <AppText direction="ltr" variant="label" className="font-ui-semibold text-content-link">
          {step}/{steps.length}
        </AppText>
      </View>
      <View
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: steps.length, now: step }}
        className="w-full overflow-hidden rounded-full bg-border-subtle"
        style={{ height: 6 }}
      >
        <View
          className="h-full self-end rounded-full bg-action-primary"
          style={{ width: `${(step / steps.length) * 100}%` }}
        />
      </View>
    </View>
  );
}

function BookingSaveLaterAction({
  data,
  step,
}: {
  data: BookingSavedFields;
  step: BookingDraftStep;
}) {
  const router = useRouter();
  const { saveDraft, hydrated, persistError } = useCareDrafts();
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const save = async () => {
    if (saving) return;
    setSaving(true);
    const saved = await saveDraft(createBookingCareDraft(data, step));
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
        className="min-h-[46px] rounded-[12px]"
        label={saving ? 'عم نحفظ المسودة...' : 'إكمال الحجز لاحقاً'}
        disabled={!hydrated || saving}
        endIcon={{ ios: 'bookmark', android: 'bookmark_border', web: 'bookmark_border' }}
        onPress={() => void save()}
      />
      {failed || persistError ? (
        <AppText variant="caption" align="center" className="text-tone-danger-text">
          تعذّر حفظ المسودة على الجهاز، حاول مرة ثانية.
        </AppText>
      ) : (
        <AppText variant="caption" align="center" className="text-content-secondary">
          منحتفظ بخطوات حجزك تلقائياً، وفيك تكمّل من «حالاتي العلاجية».
        </AppText>
      )}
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

function BookingProviderMiniCard({
  providerName,
  serviceName,
  branch,
  portraitUri,
}: {
  providerName: string;
  serviceName: string;
  branch: string;
  portraitUri?: string;
}) {
  const { rowClassName } = useAppDirection();
  return (
    <BookingCard className="p-2.5">
      <View className={cn('items-center gap-2', rowClassName)}>
        <Image
          accessibilityLabel="صورة توضيحية للعيادة"
          className="h-[46px] w-[52px] rounded-[9px] bg-action-subtle"
          source={{ uri: DEMO_CLINIC_PHOTOS[2] }}
        />
        <ProviderPortrait size={42} uri={portraitUri} />
        <View className="min-w-0 flex-1 items-end">
          <AppText
            align="right"
            className="font-ui-semibold text-content-primary"
            numberOfLines={1}
            variant="label"
          >
            {providerName} · {serviceName}
          </AppText>
          <AppText
            align="right"
            className="mt-0.5 text-content-secondary"
            numberOfLines={2}
            variant="caption"
          >
            {branch} · صور توضيحية
          </AppText>
        </View>
      </View>
    </BookingCard>
  );
}

function BookingStatusBanner({
  title,
  body,
  tone = 'info',
}: {
  title: string;
  body: string;
  tone?: 'info' | 'success' | 'warning' | 'danger' | 'neutral';
}) {
  const classes = {
    info: 'bg-tone-info-fill',
    success: 'bg-tone-success-fill',
    warning: 'bg-tone-warning-fill',
    danger: 'bg-tone-danger-fill',
    neutral: 'bg-surface-subtle',
  }[tone];

  const iconTone =
    tone === 'success'
      ? 'success'
      : tone === 'warning'
        ? 'warning'
        : tone === 'danger'
          ? 'danger'
          : 'info';

  return (
    <View className={cn('flex-row items-start gap-2 rounded-[13px] p-3', classes)}>
      <View className="min-w-0 flex-1 items-end">
        <AppText className="font-ui-bold text-type-label" variant="label">
          {title}
        </AppText>
        <AppText className="mt-1 text-type-caption  text-content-secondary" variant="caption">
          {body}
        </AppText>
      </View>
      <AppIcon
        name={{
          ios:
            tone === 'success'
              ? 'checkmark.circle.fill'
              : tone === 'danger'
                ? 'exclamationmark.triangle.fill'
                : tone === 'warning'
                  ? 'clock.fill'
                  : 'info.circle.fill',
          android:
            tone === 'success'
              ? 'check_circle'
              : tone === 'danger'
                ? 'warning'
                : tone === 'warning'
                  ? 'schedule'
                  : 'info',
          web:
            tone === 'success'
              ? 'check_circle'
              : tone === 'danger'
                ? 'warning'
                : tone === 'warning'
                  ? 'schedule'
                  : 'info',
        }}
        size={17}
        tone={iconTone}
      />
    </View>
  );
}





// Local assessment and booking utilities.
function findPenFamily(id?: string): PenServiceFamily | undefined {
  return penServiceGroups.flatMap((group) => group.families).find((family) => family.id === id);
}

type BookingDraftStep = 'slots' | 'patient' | 'review';

function createBookingCareDraft(
  data: BookingSavedFields,
  step: BookingDraftStep,
): Omit<LocalCareDraft, 'updatedAt'> {
  const provider = getMockProvider(data.providerId);
  const stage =
    step === 'slots' ? 'اختيار الموعد' : step === 'patient' ? 'تحديد المريض' : 'مراجعة الحجز';
  return {
    id: bookingCareDraftId(data.providerId, data.serviceCode),
    kind: 'booking',
    title: findPenFamily(data.serviceCode)?.title ?? 'حجز موعد',
    detail: [provider?.name ?? 'الطبيب المختار', data.dateLabel, data.timeLabel, stage]
      .filter(Boolean)
      .join(' · '),
    route:
      step === 'slots'
        ? '/booking/slots'
        : step === 'patient'
          ? '/booking/patient'
          : '/booking/review',
    params: {
      providerId: data.providerId,
      serviceCode: data.serviceCode,
      ...(data.branchId ? { branchId: data.branchId } : {}),
      ...(data.priceAtSelection ? { priceAtSelection: data.priceAtSelection } : {}),
      ...(data.dateKey ? { dateKey: data.dateKey } : {}),
      ...(data.dateLabel ? { dateLabel: data.dateLabel } : {}),
      ...(data.timeLabel ? { timeLabel: data.timeLabel } : {}),
      ...(data.patientId ? { patientId: data.patientId } : {}),
      ...(data.origin
        ? {
            origin: data.origin,
            ...(data.assessmentDraftId ? { assessmentDraftId: data.assessmentDraftId } : {}),
          }
        : {}),
    },
    booking: data,
  };
}

const mockGrants = [
  {
    id: 'grant-001',
    subjectPatientId: 'patient-002',
    subjectName: 'سارة خالد',
    granteeName: 'أحمد خالد',
    statusLabel: 'فعال',
    purpose: 'إدارة المواعيد ومتابعة الرعاية',
    actions: ['عرض المواعيد', 'إدارة الحجوزات', 'عرض ملخص الرعاية'],
    dataScope: 'بيانات المواعيد وملخص الرعاية',
    effectiveLabel: 'من 1 سبتمبر 2026 حتى 1 مارس 2027',
    basisLabel: 'تفويض موثّق بعد التحقق',
    directionLabel: 'أدير نيابة عنها',
  },
  {
    id: 'grant-002',
    subjectPatientId: 'patient-001',
    subjectName: 'أحمد خالد',
    granteeName: 'ليلى خالد',
    statusLabel: 'منتهي',
    purpose: 'متابعة موعد سابق',
    actions: ['عرض الموعد'],
    dataScope: 'الموعد المحدد فقط',
    effectiveLabel: 'من 1 أغسطس حتى 31 أغسطس 2026',
    basisLabel: 'تفويض مؤقت',
    directionLabel: 'منحتها تفويضاً',
  },
  {
    id: 'grant-003',
    subjectPatientId: 'patient-001',
    subjectName: 'أحمد خالد',
    granteeName: 'مها خالد',
    statusLabel: 'فعال',
    purpose: 'إدارة الحجوزات خلال فترة العلاج',
    actions: ['عرض المواعيد', 'إدارة الحجوزات'],
    dataScope: 'المواعيد والحجوزات فقط',
    effectiveLabel: 'من 20 سبتمبر 2026 حتى 20 ديسمبر 2026',
    basisLabel: 'تفويض مباشر من صاحب الحساب',
    directionLabel: 'منحتها تفويضاً',
  },
  {
    id: 'grant-004',
    subjectPatientId: 'patient-004',
    subjectName: 'خالد خالد',
    granteeName: 'أحمد خالد',
    statusLabel: 'فعال',
    purpose: 'تنسيق زيارات متابعة والدي',
    actions: ['عرض المواعيد', 'إدارة الحجوزات'],
    dataScope: 'المواعيد فقط',
    effectiveLabel: 'من 10 أكتوبر 2026 حتى 10 أبريل 2027',
    basisLabel: 'تفويض بعد التحقق من العلاقة',
    directionLabel: 'أدير نيابة عنه',
  },
  {
    id: 'grant-005',
    subjectPatientId: 'patient-003',
    subjectName: 'ليلى خالد',
    granteeName: 'أحمد خالد',
    statusLabel: 'قيد التحقق',
    purpose: 'متابعة حجوزات الأسرة',
    actions: ['عرض المواعيد', 'إدارة الحجوزات'],
    dataScope: 'تفاصيل المواعيد دون الملف الصحي',
    effectiveLabel: 'يبدأ بعد اكتمال التحقق',
    basisLabel: 'طلب تفويض غير معتمد',
    directionLabel: 'أدير نيابة عنها',
  },
] as const;

function getMockGrantsForScenario(scenario: MockScenarioDefinition) {
  if (!scenario.flags?.representationPending) {
    return mockGrants;
  }

  return mockGrants.map((grant, index) =>
    index === 0
      ? {
          ...grant,
          statusLabel: 'قيد التحقق',
          effectiveLabel: 'يبدأ بعد اكتمال التحقق',
          basisLabel: 'طلب تفويض قيد المراجعة',
        }
      : grant,
  );
}

const demoBookingSubjects = [
    {
      id: 'patient-001',
      name: 'أحمد خالد',
      relation: 'حسابي',
      initials: 'أخ',
      active: true,
    },
    {
      id: 'patient-002',
      name: 'سارة خالد',
      relation: 'ابنتي',
      initials: 'سخ',
      active: false,
    },
    { id: 'patient-003', name: 'ليلى خالد', relation: 'زوجتي', initials: 'لخ', active: false },
    { id: 'patient-004', name: 'خالد خالد', relation: 'والدي', initials: 'خخ', active: false },
  ];

function canBookForPatient(patientId: string | undefined, scenario: MockScenarioDefinition) {
  const patient = demoBookingSubjects.find((item) => item.id === patientId);
  if (!patient) return false;
  if (patient.active) return true;

  return getMockGrantsForScenario(scenario).some(
    (grant) =>
      grant.subjectPatientId === patient.id &&
      grant.directionLabel.startsWith('أدير نيابة') &&
      grant.statusLabel === 'فعال' &&
      grant.actions.some((action) => action === 'إدارة الحجوزات'),
  );
}


// Local training fixtures and their helpers.
interface MockProviderAvailability {
  dateKey: string;
  dateLabel: string;
  slots: string[];
}

function getNonPastMockAvailability(
  availability: readonly MockProviderAvailability[],
  now: Date = new Date(),
): MockProviderAvailability[] {
  const dayKey = [
    String(now.getFullYear()),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-');
  return availability
    .filter(
      (day) =>
        /^\d{4}-\d{2}-\d{2}$/.test(day.dateKey) && day.dateKey >= dayKey && day.slots.length > 0,
    )
    .sort((a, b) => a.dateKey.localeCompare(b.dateKey));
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

function getMockProviderPriceFact(
  provider: MockProvider,
  serviceCode?: string,
): MockProviderPriceFact | undefined {
  return serviceCode ? provider.prices[serviceCode] : undefined;
}

function getMockProviderPriceLabel(provider: MockProvider, serviceCode?: string): string {
  return getMockProviderPriceFact(provider, serviceCode)?.displayLabel ?? 'السعر غير متاح';
}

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


const visitReasons: { value: BookingVisitReason; label: string }[] = [
  { value: 'new', label: 'زيارة أولى' },
  { value: 'followup', label: 'متابعة علاج' },
  { value: 'other', label: 'استشارة أخرى' },
];

function canPreviewImage(file: { mimeType?: string; fileName: string }) {
  return (
    file.mimeType?.startsWith('image/') === true ||
    /\.(jpe?g|png|webp|heic|heif)$/i.test(file.fileName)
  );
}

export default function BookingReviewScreen() {
  const router = useRouter();
  const { removeDraft, saveDraft, getDraft, hydrated } = useCareDrafts();
  const scenario = useMockScenario((state) => state.scenario);
  const submitBookingRequest = useMockScenario((state) => state.submitBookingRequest);
  const { members } = useFamilyMembers();
  const {
    reason,
    setReason,
    note,
    setNote,
    attachment,
    setAttachment,
    prepareForService,
    clearDraft,
  } = useBookingDraft();
  const {
    providerId,
    serviceCode,
    dateKey,
    dateLabel,
    timeLabel,
    patientId,
    reason: legacyReason,
    origin,
    assessmentDraftId,
    branchId,
    priceAtSelection,
  } = useLocalSearchParams<{
    providerId?: string;
    serviceCode?: string;
    dateKey?: string;
    dateLabel?: string;
    timeLabel?: string;
    patientId?: string;
    reason?: string;
    origin?: string;
    assessmentDraftId?: string;
    branchId?: string;
    priceAtSelection?: string;
  }>();
  const [submitted, setSubmitted] = useState(false);
  const [restored, setRestored] = useState(false);
  const [shareVisitSummary, setShareVisitSummary] = useState(true);
  const [approvedPriceLabel, setApprovedPriceLabel] = useState<string | null>(null);
  const [reasonSelection, setReasonSelection] = useState<BookingVisitReason | null>(null);
  const [selectingFile, setSelectingFile] = useState(false);
  const [attachmentError, setAttachmentError] = useState('');
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const { colors } = useAppTheme();
  const [revalidationFailure, setRevalidationFailure] = useState<
    'slot' | 'eligibility' | 'branch' | 'service'
  >();

  useEffect(() => {
    if (providerId && serviceCode) prepareForService(providerId + ':' + serviceCode);
  }, [providerId, serviceCode, prepareForService]);

  const provider = getMockProvider(providerId);
  const chosenPatient = members.find((person) => person.id === patientId);
  const patientCanBook = canBookForPatient(patientId, scenario);
  const slotStillInSnapshot = Boolean(
    getNonPastMockAvailability(provider?.availability ?? []).some(
      (day) =>
        day.dateKey === dateKey &&
        day.dateLabel === dateLabel &&
        day.slots.includes(timeLabel ?? ''),
    ),
  );
  const currentPriceLabel = provider ? getMockProviderPriceLabel(provider, serviceCode) : '';
  const quotedPriceChanged = Boolean(priceAtSelection && priceAtSelection !== currentPriceLabel);
  const priceChangeApproved = approvedPriceLabel === currentPriceLabel;
  const activeReason: BookingVisitReason =
    reasonSelection ??
    (legacyReason === 'followup' || legacyReason === 'other' || legacyReason === 'new'
      ? legacyReason
      : reason);
  const visitReasonLabel =
    visitReasons.find((item) => item.value === activeReason)?.label ?? 'زيارة أولى';
  const serviceName =
    penServiceGroups.flatMap((group) => group.families).find((family) => family.id === serviceCode)
      ?.title ?? 'الخدمة المختارة';
  // Restore the persisted text and preferences after async hydration.
  useEffect(() => {
    if (!hydrated || restored || !providerId || !serviceCode) return;
    const saved = getDraft(bookingCareDraftId(providerId, serviceCode))?.booking;
    let canceled = false;
    void Promise.resolve().then(() => {
      if (canceled) return;
      if (saved) {
        setReasonSelection(saved.visitReason ?? 'new');
        setNote(saved.note ?? '');
        setShareVisitSummary(saved.shareVisitSummary ?? true);
        if (saved.attachmentName) {
          setAttachmentError(
            'المرفق السابق يحتاج إعادة اختيار قبل إرسال الطلب: ' + saved.attachmentName,
          );
        }
      }
      setRestored(true);
    });
    return () => {
      canceled = true;
    };
  }, [hydrated, restored, providerId, serviceCode, getDraft, setNote]);
  const bookingFields = useMemo(
    () => ({
      providerId: providerId ?? '',
      serviceCode: serviceCode ?? '',
      ...(branchId ? { branchId } : {}),
      ...(priceAtSelection ? { priceAtSelection } : {}),
      dateKey,
      dateLabel,
      timeLabel,
      patientId,
      visitReason: activeReason,
      note,
      shareVisitSummary,
      ...(attachment ? { attachmentName: attachment.fileName } : {}),
      ...(origin === 'assessment' ? { origin: 'assessment' as const, assessmentDraftId } : {}),
    }),
    [
      providerId,
      serviceCode,
      branchId,
      priceAtSelection,
      dateKey,
      dateLabel,
      timeLabel,
      patientId,
      activeReason,
      note,
      shareVisitSummary,
      attachment,
      origin,
      assessmentDraftId,
    ],
  );
  useEffect(() => {
    if (
      !hydrated ||
      !restored ||
      submitted ||
      !provider ||
      !serviceCode ||
      !slotStillInSnapshot ||
      !chosenPatient
    )
      return;
    void saveDraft(createBookingCareDraft(bookingFields, 'review'));
  }, [
    hydrated,
    restored,
    submitted,
    provider,
    serviceCode,
    slotStillInSnapshot,
    chosenPatient,
    bookingFields,
    saveDraft,
  ]);

  const pickAttachment = async () => {
    if (selectingFile) return;
    setSelectingFile(true);
    setAttachmentError('');
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['image/*', 'application/pdf'],
        multiple: false,
        copyToCacheDirectory: true,
      });
      if (result.canceled || !result.assets[0]) return;
      const file = result.assets[0];
      if (!file.uri) return;
      if (file.size && file.size > 25 * 1024 * 1024) {
        setAttachmentError('حجم الملف أكبر من 25 ميغابايت.');
        return;
      }
      setAttachment({
        uri: file.uri,
        fileName: file.name || 'مرفق محلي',
        mimeType: file.mimeType,
      });
    } catch {
      setAttachmentError('تعذّر اختيار الملف من الجهاز. حاول مرة ثانية.');
    } finally {
      setSelectingFile(false);
    }
  };

  if (
    !provider ||
    !dateLabel ||
    !timeLabel ||
    !slotStillInSnapshot ||
    !chosenPatient ||
    !patientCanBook ||
    !provider.serviceCodes.includes(serviceCode ?? '')
  ) {
    return (
      <Screen>
        <StateView
          actionLabel={provider && serviceCode && patientCanBook ? 'اختيار موعد جديد' : 'العودة'}
          onAction={() => {
            if (provider && serviceCode && patientCanBook) {
              router.replace({
                pathname: '/booking/slots',
                params: {
                  providerId: provider.id,
                  serviceCode,
                  ...(branchId ? { branchId } : {}),
                  ...(patientId ? { patientId } : {}),
                  ...(origin === 'assessment' ? { origin, assessmentDraftId } : {}),
                },
              });
            } else {
              router.back();
            }
          }}
          title={
            !patientCanBook
              ? 'التفويض لا يسمح بالحجز لهذا المريض'
              : 'الوقت المحفوظ لم يعد متاحاً أو بيانات الحجز غير مكتملة'
          }
          description="المسودة محفوظة، لكن لازم نتأكد من توفر الموعد وصلاحية الحجز قبل الإرسال."
        />
      </Screen>
    );
  }

  const submitBooking = () => {
    if (!patientCanBook || !slotStillInSnapshot || submitted) return;
    if (quotedPriceChanged && !priceChangeApproved) return;

    if (scenario.flags?.bookingRevalidationSlotUnavailable) {
      setRevalidationFailure('slot');
      return;
    }
    if (scenario.flags?.bookingRevalidationEligibilityLost) {
      setRevalidationFailure('eligibility');
      return;
    }
    if (scenario.flags?.bookingRevalidationBranchUnavailable) {
      setRevalidationFailure('branch');
      return;
    }
    if (
      scenario.flags?.bookingRevalidationServiceUnpublished ||
      !provider.serviceCodes.includes(serviceCode ?? '')
    ) {
      setRevalidationFailure('service');
      return;
    }

    // Only text selected for visit-summary sharing is sent by the mock.
    // Local files are NEVER uploaded; the request must explicitly say photos: false.
    const summaryText = shareVisitSummary
      ? [visitReasonLabel, note.trim()].filter(Boolean).join(' · ')
      : undefined;
    submitBookingRequest({
      providerId: provider.id,
      providerName: provider.name,
      serviceCode: serviceCode ?? '',
      serviceName,
      branch: provider.branch,
      patientName: chosenPatient.name,
      patientNote: summaryText || undefined,
      dateLabel,
      timeLabel,
      priceLabel: getMockProviderPriceLabel(provider, serviceCode),
      sharingConsent: {
        visitSummary: shareVisitSummary,
        photos: false,
        medicalHistory: false,
      },
    });
    clearDraft();
    void removeDraft(bookingCareDraftId(provider.id, serviceCode ?? ''));
    if (assessmentDraftId) void removeDraft(assessmentDraftId);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <Screen contentClassName="px-0 py-0">
        <BookingHeader showBack={false} subtitle="تم الإرسال" title="طلب الحجز" />
        <View className="mx-auto w-full max-w-[430px] flex-1 justify-center px-4">
          <View className="items-center">
            <View className="h-24 w-24 items-center justify-center rounded-full bg-tone-warning-fill">
              <AppIcon
                name={{ ios: 'clock.fill', android: 'schedule', web: 'schedule' }}
                size={36}
                tone="warning"
              />
            </View>
            <AppText align="center" variant="heading-3" className="mt-4 font-ui-bold">
              طلبك قيد التأكيد
            </AppText>
            <AppText
              align="center"
              variant="caption"
              className="mt-2 max-w-[300px] text-content-secondary"
            >
              تم حفظ طلبك ضمن حجوزاتي. الموعد ما بيصير مؤكداً قبل موافقة العيادة.
            </AppText>
          </View>
          <BookingCard className="mt-5 gap-1 p-3">
            <AppText align="right" variant="label" className="font-ui-bold">
              {provider.name}
            </AppText>
            <AppText align="right" variant="caption" className="text-content-secondary">
              {provider.branch} · {serviceName}
            </AppText>
            <AppText align="right" variant="label" className="text-content-link">
              {dateLabel} · {timeLabel}
            </AppText>
          </BookingCard>
          <BookingStatusBanner
            body="لا تعيد إرسال نفس الطلب. حالة الطلب رح تتحدث بعد وصول قرار العيادة."
            title="شو بصير هلق؟"
            tone="warning"
          />
          <Button
            className="mt-5"
            label="عرض مواعيدي"
            onPress={() =>
              router.replace({ pathname: '/(tabs)/care', params: { tab: 'bookings' } })
            }
          />
        </View>
      </Screen>
    );
  }

  const failureCopy = revalidationFailure
    ? {
        slot: {
          title: 'الموعد لم يعد متاحاً',
          body: 'تغيّر توفر الوقت قبل لحظة الإرسال. اختَر موعداً آخر.',
          action: 'اختيار موعد آخر',
        },
        eligibility: {
          title: 'تغيّرت أهلية الطبيب',
          body: 'الخيار لم يعد متاحاً لهذا السياق. ارجع لخيارات الأطباء.',
          action: 'خيارات الأطباء',
        },
        branch: {
          title: 'الفرع غير جاهز حالياً',
          body: 'تغيّرت جاهزية الفرع قبل الإرسال. اختَر فرعاً أو طبيباً آخر.',
          action: 'اختيار بديل',
        },
        service: {
          title: 'الخدمة لم تعد متاحة',
          body: 'توقفت الخدمة عن النشر قبل لحظة الإرسال. ما تم إنشاء أي طلب.',
          action: 'العودة للخدمات',
        },
      }[revalidationFailure]
    : undefined;

  const imagePreview =
    attachment && canPreviewImage(attachment)
      ? [{ uri: attachment.uri, fileName: attachment.fileName }]
      : [];

  return (
    <Screen contentClassName="px-0 py-0">
      <BookingHeader title="مراجعة الحجز" />
      <KeyboardResponsiveScrollView
        contentContainerClassName="mx-auto w-full max-w-[430px] gap-3 px-4 pb-28 pt-3"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <BookingJourneyProgress step={3} />
        <View className="gap-1">
          <AppText align="right" variant="heading-4" className="font-ui-bold">
            راجع تفاصيل حجزك
          </AppText>
          <AppText align="right" variant="caption" className="text-content-secondary">
            شيّك الموعد والمريض، وأضف معلومات للطبيب فقط إذا بتحب.
          </AppText>
        </View>
        <BookingCard className="gap-3 rounded-[14px] p-3">
          <BookingProviderMiniCard
            branch={provider.branch + ' · ' + provider.area}
            portraitUri={provider.imageUrl}
            providerName={provider.name}
            serviceName={serviceName}
          />
          <View className="gap-2 border-t border-border-subtle pt-3">
            <View className="flex-row-reverse items-center justify-between gap-2">
              <AppText align="right" variant="caption" className="text-content-secondary">
                المريض
              </AppText>
              <AppText align="left" variant="label" className="min-w-0 flex-1 font-ui-semibold">
                {chosenPatient.name}
              </AppText>
            </View>
            <View className="flex-row-reverse items-center justify-between gap-2">
              <AppText align="right" variant="caption" className="text-content-secondary">
                الموعد المطلوب
              </AppText>
              <AppText align="left" variant="label" className="min-w-0 flex-1 font-ui-semibold">
                {dateLabel} · {timeLabel}
              </AppText>
            </View>
            <View className="flex-row-reverse items-center justify-between gap-2">
              <AppText align="right" variant="caption" className="text-content-secondary">
                السعر المعروض
              </AppText>
              <AppText direction="ltr" variant="label" className="font-ui-bold text-content-link">
                {getMockProviderPriceLabel(provider, serviceCode)}
              </AppText>
            </View>
          </View>
        </BookingCard>

        <Accordion
          selectionMode="single"
          isCollapsible
          variant="surface"
          defaultValue={legacyReason || note.trim() || attachment ? 'visit-info' : undefined}
          className="rounded-[14px] border border-border-subtle bg-surface-default"
        >
          <Accordion.Item value="visit-info">
            <Accordion.Trigger>
              <View className="flex-row-reverse flex-1 items-center gap-3 py-1">
                <View className="h-10 w-10 items-center justify-center rounded-[11px] bg-action-subtle">
                  <AppIcon
                    name={{ ios: 'text.bubble', android: 'edit_note', web: 'edit_note' }}
                    tone="action"
                    size={21}
                  />
                </View>
                <View className="min-w-0 flex-1 items-end gap-1">
                  <AppText align="right" variant="label" className="font-ui-bold">
                    معلومات أولية للطبيب (اختياري)
                  </AppText>
                  <AppText align="right" variant="caption" className="text-content-secondary">
                    سبب الزيارة، ملاحظة أو مرفق محفوظ على جهازك
                  </AppText>
                </View>
                <Accordion.Indicator />
              </View>
            </Accordion.Trigger>
            <Accordion.Content>
              <View className="gap-4 border-t border-border-subtle px-3 pb-3 pt-3">
                <View className="gap-2">
                  <AppText align="right" variant="label" className="font-ui-semibold">
                    سبب الزيارة
                  </AppText>
                  <RadioGroup
                    value={activeReason}
                    onValueChange={(next) => {
                      setReason(next as BookingVisitReason);
                      setReasonSelection(next as BookingVisitReason);
                    }}
                    className="gap-2"
                  >
                    {visitReasons.map((item) => (
                      <RadioGroup.Item
                        key={item.value}
                        value={item.value}
                        className={
                          'min-h-[44px] flex-row-reverse items-center justify-between rounded-[11px] border px-3 py-2 ' +
                          (activeReason === item.value
                            ? 'border-action-primary bg-action-subtle'
                            : 'border-border-subtle bg-surface-default')
                        }
                      >
                        <AppText
                          align="right"
                          variant="label"
                          className="min-w-0 flex-1 font-ui-semibold"
                        >
                          {item.label}
                        </AppText>
                        <Radio />
                      </RadioGroup.Item>
                    ))}
                  </RadioGroup>
                </View>

                <TextField
                  label="ملاحظة للطبيب (اختيارية)"
                  value={note}
                  onChangeText={setNote}
                  placeholder="مثلاً: سبب الموعد أو سؤال بدك تسأله للطبيب"
                  multiline
                  maxLength={500}
                  helperText={`${note.length}/500`}
                />

                <View className="gap-2">
                  <AppText align="right" variant="label" className="font-ui-semibold">
                    مرفق محلي (اختياري)
                  </AppText>
                  <Button
                    label={attachment ? 'تغيير الملف' : 'اختيار صورة أو PDF'}
                    size="sm"
                    variant="outline"
                    loading={selectingFile}
                    onPress={() => void pickAttachment()}
                  />
                  {attachment ? (
                    <View className="flex-row-reverse items-center gap-2 rounded-[11px] bg-surface-subtle p-2.5">
                      <AppIcon
                        name={{
                          ios: 'doc.text',
                          android: 'insert_drive_file',
                          web: 'insert_drive_file',
                        }}
                        tone="action"
                        size={19}
                      />
                      <View className="min-w-0 flex-1 items-end gap-0.5">
                        <AppText
                          align="right"
                          variant="label"
                          numberOfLines={1}
                          className="w-full font-ui-semibold"
                        >
                          {attachment.fileName}
                        </AppText>
                        <AppText align="right" variant="caption" className="text-content-secondary">
                          على جهازك فقط
                        </AppText>
                      </View>
                      {canPreviewImage(attachment) ? (
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={'عرض ' + attachment.fileName}
                          className="h-10 w-10 items-center justify-center rounded-[10px] bg-action-subtle"
                          onPress={() => setPreviewUri(attachment.uri)}
                        >
                          <AppIcon
                            name={{ ios: 'eye', android: 'visibility', web: 'visibility' }}
                            size={19}
                            tone="action"
                          />
                        </Pressable>
                      ) : null}
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={'حذف ' + attachment.fileName}
                        className="h-10 w-10 items-center justify-center rounded-[10px] bg-surface-default"
                        onPress={() => {
                          setPreviewUri(null);
                          setAttachment(null);
                        }}
                      >
                        <AppIcon
                          name={{ ios: 'trash', android: 'delete_outline', web: 'delete_outline' }}
                          size={19}
                          tone="danger"
                        />
                      </Pressable>
                    </View>
                  ) : null}
                  {attachmentError ? (
                    <AppText align="right" variant="caption" className="text-tone-danger-text">
                      {attachmentError}
                    </AppText>
                  ) : null}
                  <View className="flex-row-reverse items-start gap-2 rounded-[10px] bg-tone-info-fill p-2.5">
                    <AppIcon
                      name={{ ios: 'info.circle', android: 'info_outline', web: 'info_outline' }}
                      tone="info"
                      size={17}
                    />
                    <AppText
                      align="right"
                      variant="caption"
                      className="min-w-0 flex-1 text-tone-info-text"
                    >
                      المرفق متاح للمعاينة على جهازك، ولا يُشارك مع الطبيب حتى يتم إرسال المرفقات.
                    </AppText>
                  </View>
                </View>
              </View>
            </Accordion.Content>
          </Accordion.Item>
        </Accordion>

        <View className="flex-row-reverse items-center gap-3 rounded-[12px] bg-surface-subtle p-3">
          <View className="min-w-0 flex-1 items-end gap-1">
            <AppText align="right" variant="label" className="font-ui-semibold">
              مشاركة سبب الزيارة والملاحظة
            </AppText>
            <AppText align="right" variant="caption" className="text-content-secondary">
              عند التفعيل، تُدرج المعلومات النصية ضمن طلب الحجز. لا يشمل الصور أو السجل الصحي.
            </AppText>
          </View>
          <Switch
            accessibilityLabel="مشاركة سبب الزيارة والملاحظة"
            accessibilityRole="switch"
            value={shareVisitSummary}
            onValueChange={setShareVisitSummary}
            thumbColor={colors.surface.default}
            trackColor={{ false: colors.border.strong, true: colors.action.primary }}
          />
        </View>
        <View className="flex-row-reverse items-start gap-2 rounded-[11px] bg-tone-info-fill p-3">
          <AppIcon
            name={{ ios: 'shield.lefthalf.filled', android: 'verified_user', web: 'verified_user' }}
            size={18}
            tone="info"
          />
          <AppText align="right" variant="caption" className="min-w-0 flex-1 text-tone-info-text">
            إرسال الطلب لا يؤكد الموعد. اسم المريض والخدمة والوقت يذهبون ضمن طلب الحجز، وما في رفع
            للملفات الطبية بهالنسخة.
          </AppText>
        </View>

        {quotedPriceChanged ? (
          <View className="gap-3 rounded-[13px] border border-border-subtle bg-surface-subtle p-3">
            <AppText align="right" variant="label" className="font-ui-bold">
              تغيّر السعر منذ اختيار الموعد
            </AppText>
            <AppText align="right" variant="caption" className="text-content-secondary">
              السعر عند الاختيار: {priceAtSelection}
            </AppText>
            <AppText align="right" variant="label">
              السعر الحالي: {currentPriceLabel}
            </AppText>
            <View className="flex-row-reverse items-center gap-3">
              <AppText
                align="right"
                variant="caption"
                className="min-w-0 flex-1 text-content-secondary"
              >
                أوافق على تقديم طلب الحجز بالسعر المعروض حالياً. العيادة تؤكد الموعد والتكلفة
                النهائية وفق شروط الخدمة.
              </AppText>
              <Switch
                accessibilityLabel="الموافقة على السعر المحدث"
                accessibilityRole="switch"
                value={priceChangeApproved}
                onValueChange={(approved) =>
                  setApprovedPriceLabel(approved ? currentPriceLabel : null)
                }
                thumbColor={colors.surface.default}
                trackColor={{ false: colors.border.strong, true: colors.action.primary }}
              />
            </View>
          </View>
        ) : null}

        {failureCopy ? (
          <View className="gap-2">
            <BookingStatusBanner body={failureCopy.body} title={failureCopy.title} tone="warning" />
            <Button
              label={failureCopy.action}
              variant="outline"
              onPress={() => {
                if (revalidationFailure === 'slot') {
                  router.replace({
                    pathname: '/booking/slots',
                    params: {
                      providerId: providerId ?? '',
                      serviceCode: serviceCode ?? '',
                      ...(branchId ? { branchId } : {}),
                      ...(patientId ? { patientId } : {}),
                      ...(origin === 'assessment' ? { origin, assessmentDraftId } : {}),
                    },
                  });
                } else if (revalidationFailure === 'service') {
                  router.replace('/discover');
                } else {
                  router.replace({
                    pathname: '/discover/providers/results',
                    params: { serviceCode: serviceCode ?? 'dental-checkup' },
                  });
                }
              }}
            />
          </View>
        ) : null}
      </KeyboardResponsiveScrollView>
      <View className="border-t border-border-subtle bg-surface-canvas px-4 pb-3 pt-3">
        <View className="mx-auto w-full max-w-[430px] gap-2">
          <Button
            className="min-h-[52px] rounded-[12px]"
            disabled={Boolean(revalidationFailure) || (quotedPriceChanged && !priceChangeApproved)}
            endIcon={{ ios: 'paperplane.fill', android: 'send', web: 'send' }}
            label="إرسال طلب الحجز"
            onPress={submitBooking}
          />
          <BookingSaveLaterAction data={bookingFields} step="review" />
        </View>
      </View>
      <AssessmentImagePreview
        images={imagePreview}
        activeUri={previewUri}
        onChange={setPreviewUri}
        onClose={() => setPreviewUri(null)}
      />
    </Screen>
  );
}