import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter, usePathname, useGlobalSearchParams, type Href } from 'expo-router';
import { useEffect, useRef, useState, type PropsWithChildren, type ReactNode } from 'react';
import { Image, Pressable, View, KeyboardAvoidingView, Platform, ScrollView, useWindowDimensions, Modal } from 'react-native';





import {
  useAssessmentSession,
  type AssessmentMediaAttachment,
} from '@/shared/state/assessment-session-provider';
import { AppIcon, AppText, Button, Screen, ThemeToggle } from '@/shared/components/ui';
import type { AppIconName } from '@/shared/components/ui/app-icon';
import { useAppTheme } from '@/shared/theme/use-app-theme';
import { theme } from '@/shared/theme';
import Svg, { Circle, Path, Line, Rect } from 'react-native-svg';

import { useHealthNotes } from '@/shared/state/health-notes-store';
import { useCareDrafts, type LocalCareDraft, type AssessmentSavedFields } from '@/shared/state/care-draft-provider';
import { Dialog, Button as MediaHeroButton, Typography, Button as NavigationHeroButton } from 'heroui-native';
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

type MediaSource = 'camera' | 'gallery' | 'files';

type MediaSourceDialogProps = {
  visible: boolean;
  onClose: () => void;
  onSelect: (source: MediaSource) => void;
  allowFiles?: boolean;
  allowedSources?: readonly MediaSource[];
  videoMode?: boolean;
  title?: string;
  description?: string;
  busy?: boolean;
};

const mediaSourceOptions: { key: MediaSource; label: string; details: string; icon: OutlineIconName }[] = [
  {
    key: 'camera',
    label: 'التقاط صورة',
    details: 'التقط صورة جديدة باستخدام الكاميرا',
    icon: 'camera',
  },
  { key: 'gallery', label: 'اختيار من المعرض', details: 'اختر صورة من صور الجهاز', icon: 'images' },
  {
    key: 'files',
    label: 'اختيار ملف',
    details: 'صور الأشعة، PDF أو ملف محفوظ على الجهاز',
    icon: 'file',
  },
];

function MediaSourceDialog({
  visible,
  onClose,
  onSelect,
  allowFiles = true,
  allowedSources,
  videoMode = false,
  title = 'إضافة صورة أو ملف',
  description = 'اختر المصدر الذي يناسبك',
  busy = false,
}: MediaSourceDialogProps) {
  const { colors } = useAppTheme();

  return (
    <Dialog
      isOpen={visible}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay />
        <Dialog.Content className="mx-5 rounded-form-field bg-surface-default p-5">
          <View
            className="w-full flex-row items-start justify-between gap-3"
            style={{ direction: 'ltr' }}
          >
            <Dialog.Close variant="ghost" />
            <View className="min-w-0 flex-1 items-end gap-1">
              <Dialog.Title
                className="w-full font-ui-bold text-text-primary"
                style={{
                  textAlign: 'right',
                  writingDirection: 'rtl',
                  lineHeight: 30,
                  paddingTop: 3,
                }}
              >
                {title}
              </Dialog.Title>
              <Dialog.Description
                className="w-full font-ui-regular text-text-secondary"
                style={{ textAlign: 'right', writingDirection: 'rtl', lineHeight: 24 }}
              >
                {description}
              </Dialog.Description>
            </View>
          </View>
          <View className="mt-5 gap-2">
            {mediaSourceOptions
              .filter(
                (option) =>
                  (allowFiles || option.key !== 'files') &&
                  (!allowedSources || allowedSources.includes(option.key)),
              )
              .map((option) => (
                <MediaHeroButton
                  key={option.key}
                  variant="outline"
                  size="lg"
                  isDisabled={busy}
                  className="min-h-[72px] rounded-form-field border-border-subtle bg-surface-default"
                  onPress={() => onSelect(option.key)}
                  accessibilityLabel={
                    videoMode && option.key === 'camera' ? 'تسجيل فيديو' : option.label
                  }
                >
                  <View className="w-full flex-row items-center gap-3 px-1">
                    <View className="h-11 w-11 items-center justify-center rounded-form-field bg-action-subtle">
                      <OutlineIcon name={option.icon} size={23} color={colors.text.primary} />
                    </View>
                    <View className="min-w-0 flex-1 items-end gap-0.5">
                      <Typography.Paragraph
                        className="font-ui-semibold text-text-primary"
                        style={{ textAlign: 'right' }}
                      >
                        {option.label}
                      </Typography.Paragraph>
                      <Typography.Paragraph
                        type="body-sm"
                        className="font-ui-regular text-text-secondary"
                        style={{ textAlign: 'right' }}
                      >
                        {option.details}
                      </Typography.Paragraph>
                    </View>
                  </View>
                </MediaHeroButton>
              ))}
          </View>
          <MediaHeroButton
            variant="ghost"
            size="lg"
            className="mt-3 rounded-form-field"
            onPress={onClose}
            isDisabled={busy}
          >
            <MediaHeroButton.Label className="font-ui-semibold">إلغاء</MediaHeroButton.Label>
          </MediaHeroButton>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog>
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


const imageExtensions = [
  'jpg',
  'jpeg',
  'png',
  'webp',
  'heic',
  'heif',
  'bmp',
  'tif',
  'tiff',
] as const;
const radiographExtensions = [...imageExtensions, 'pdf', 'dcm', 'dicom'] as const;
const documentExtensions = [...imageExtensions, 'pdf', 'doc', 'docx'] as const;
const videoExtensions = ['mp4', 'mov', 'm4v', 'webm', '3gp'] as const;
const modelExtensions = ['stl', 'ply', 'obj', 'zip'] as const;

const attachmentCategoryRules = {
  'صورة خارج الفم': { extensions: imageExtensions, pickerMimes: ['image/*'], source: 'photo' },
  'صورة داخل الفم': { extensions: imageExtensions, pickerMimes: ['image/*'], source: 'photo' },
  'أشعة بانورامية': {
    extensions: radiographExtensions,
    pickerMimes: ['image/*', 'application/pdf', '*/*'],
    source: 'photo',
  },
  'أشعة حول الذروة': {
    extensions: radiographExtensions,
    pickerMimes: ['image/*', 'application/pdf', '*/*'],
    source: 'photo',
  },
  'أشعة عضّية': {
    extensions: radiographExtensions,
    pickerMimes: ['image/*', 'application/pdf', '*/*'],
    source: 'photo',
  },
  'تصوير ثلاثي الأبعاد CBCT': {
    extensions: ['dcm', 'dicom', 'zip'],
    pickerMimes: ['*/*'],
    source: 'document',
  },
  'مسح أسنان ثلاثي الأبعاد': {
    extensions: modelExtensions,
    pickerMimes: ['*/*'],
    source: 'document',
  },
  'تقرير طبي': {
    extensions: documentExtensions,
    pickerMimes: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/*',
    ],
    source: 'document',
  },
  'إحالة طبية': {
    extensions: documentExtensions,
    pickerMimes: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/*',
    ],
    source: 'document',
  },
  'فيديو للحالة': { extensions: videoExtensions, pickerMimes: ['video/*'], source: 'video' },
  'ملف طبي آخر': {
    extensions: [
      ...new Set([
        ...imageExtensions,
        ...radiographExtensions,
        ...documentExtensions,
        ...videoExtensions,
        ...modelExtensions,
      ]),
    ],
    pickerMimes: ['*/*'],
    source: 'document',
  },
} as const;

type AttachmentCategory = keyof typeof attachmentCategoryRules;

function isAttachmentCategory(value: string): value is AttachmentCategory {
  return Object.prototype.hasOwnProperty.call(attachmentCategoryRules, value);
}

function attachmentExtension(name: string): string {
  const last = name.split(/[?#]/)[0]?.split('/').pop() ?? '';
  const dot = last.lastIndexOf('.');
  return dot >= 0 ? last.slice(dot + 1).toLowerCase() : '';
}

const mimeExtensions: Record<string, readonly string[]> = {
  'image/jpeg': ['jpg', 'jpeg'],
  'image/png': ['png'],
  'image/webp': ['webp'],
  'image/heic': ['heic'],
  'image/heif': ['heif'],
  'image/bmp': ['bmp'],
  'image/tiff': ['tif', 'tiff'],
  'application/pdf': ['pdf'],
  'application/msword': ['doc'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['docx'],
  'application/dicom': ['dcm', 'dicom'],
  'application/zip': ['zip'],
  'application/x-zip-compressed': ['zip'],
  'video/mp4': ['mp4', 'm4v'],
  'video/quicktime': ['mov'],
  'video/webm': ['webm'],
  'video/3gpp': ['3gp'],
  'model/stl': ['stl'],
  'model/obj': ['obj'],
  'application/sla': ['stl'],
  'application/vnd.ms-pki.stl': ['stl'],
  'application/x-ply': ['ply'],
};

/** Check the selected clinical category AND actual format; a mismatched file is rejected. */
function validateAttachmentCategory(
  file: Pick<AssessmentMediaAttachment, 'fileName' | 'mimeType'>,
  category: string,
): boolean {
  if (!isAttachmentCategory(category)) return false;
  const extension = attachmentExtension(file.fileName);
  const mime = file.mimeType?.trim().toLowerCase().split(';')[0] ?? '';
  const allowed = new Set<string>(attachmentCategoryRules[category].extensions);
  if (extension) {
    if (!allowed.has(extension)) return false;
    const known = mimeExtensions[mime];
    // Some providers label dental models and DICOM as generic binary. Accept by
    // recognized extension, but reject a contradictory known MIME (e.g. PNG named .mp4).
    if (known && !known.includes(extension)) return false;
    // A declared photo/video MIME must be one of our recognized formats. An
    // unknown MIME such as image/gif must not be accepted under a .jpg filename.
    if ((mime.startsWith('image/') || mime.startsWith('video/')) && !known) return false;
    // Vendor-specific dental DICOM/mesh MIME types may be unknown; the recognized
    // file extension remains the fallback for these specialist binary formats.
    return true;
  }
  // Picker assets on some devices have no filename: accept only known MIME
  // associated with an allowed extension, never an arbitrary unknown file.
  return Boolean(mimeExtensions[mime]?.some((ext) => allowed.has(ext)));
}

function getCategoryExtensions(category: AttachmentCategory): string {
  return attachmentCategoryRules[category].extensions.map((ext) => ext.toUpperCase()).join('، ');
}

function documentPickerMimes(category: AttachmentCategory): string[] {
  return [...attachmentCategoryRules[category].pickerMimes];
}

function categoryMediaSource(category: AttachmentCategory): 'photo' | 'video' | 'document' {
  return attachmentCategoryRules[category].source;
}

function isPreviewableImage(
  file: Pick<AssessmentMediaAttachment, 'fileName' | 'mimeType'>,
): boolean {
  const ext = attachmentExtension(file.fileName);
  return (
    imageExtensions.includes(ext as (typeof imageExtensions)[number]) &&
    !file.mimeType?.startsWith('video/')
  );
}

const MAX_FILE_BYTES = 25 * 1024 * 1024;
const MAX_ATTACHMENTS = 6;
/** Clinical attachment categories, independent of file extension. */
const mediaTypes: { label: string; icon: AppIconName }[] = [
  { label: 'صورة خارج الفم', icon: { ios: 'person.crop.square', android: 'face', web: 'face' } },
  {
    label: 'صورة داخل الفم',
    icon: { ios: 'camera', android: 'photo_camera', web: 'photo_camera' },
  },
  {
    label: 'أشعة بانورامية',
    icon: { ios: 'photo.on.rectangle', android: 'panorama', web: 'panorama' },
  },
  {
    label: 'أشعة حول الذروة',
    icon: { ios: 'cross.case', android: 'medical_services', web: 'medical_services' },
  },
  {
    label: 'أشعة عضّية',
    icon: { ios: 'rectangle.split.3x1', android: 'view_week', web: 'view_week' },
  },
  {
    label: 'تصوير ثلاثي الأبعاد CBCT',
    icon: { ios: 'cube', android: 'view_in_ar', web: 'view_in_ar' },
  },
  {
    label: 'مسح أسنان ثلاثي الأبعاد',
    icon: { ios: 'viewfinder', android: 'scanner', web: 'scanner' },
  },
  {
    label: 'تقرير طبي',
    icon: { ios: 'doc.text.fill', android: 'description', web: 'description' },
  },
  { label: 'إحالة طبية', icon: { ios: 'doc.text', android: 'assignment', web: 'assignment' } },
  { label: 'فيديو للحالة', icon: { ios: 'video.fill', android: 'videocam', web: 'videocam' } },
  { label: 'ملف طبي آخر', icon: { ios: 'doc', android: 'attach_file', web: 'attach_file' } },
];

function isImage(file: AssessmentMediaAttachment): boolean {
  return isPreviewableImage(file);
}

function pickerAssetName(
  fileName: string | null | undefined,
  mimeType: string | null | undefined,
  video: boolean,
) {
  if (fileName) return fileName;
  const ext = video
    ? mimeType === 'video/quicktime'
      ? 'mov'
      : 'mp4'
    : mimeType === 'image/png'
      ? 'png'
      : mimeType === 'image/heic'
        ? 'heic'
        : 'jpg';
  return video ? 'فيديو للحالة.' + ext : 'صورة الأسنان.' + ext;
}

function readableSize(size?: number): string {
  if (!size) return '';
  return size < 1048576
    ? Math.max(1, Math.round(size / 1024)) + ' KB'
    : (size / 1048576).toFixed(1) + ' MB';
}

export default function AssessmentMediaScreen() {
  const router = useRouter();
  const { returnTo } = useLocalSearchParams<{ returnTo?: string }>();
  const {
    mediaAttachments,
    addMediaAttachments,
    removeMediaAttachment,
    unavailableAttachmentNames,
    selectedMediaType,
    setSelectedMediaType,
  } = useAssessmentSession();
  const [picking, setPicking] = useState(false);
  const [pickerError, setPickerError] = useState('');
  const [sourceDialogOpen, setSourceDialogOpen] = useState(false);
  const [sourceLaunching, setSourceLaunching] = useState(false);
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const pickerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (pickerTimerRef.current !== null) clearTimeout(pickerTimerRef.current);
    },
    [],
  );

  const validateAndAdd = (files: AssessmentMediaAttachment[], category: AttachmentCategory) => {
    const accepted: AssessmentMediaAttachment[] = [];
    let rejectedFormat = 0;
    let rejectedSize = 0;
    for (const file of files) {
      if (!validateAttachmentCategory(file, category)) {
        rejectedFormat++;
        continue;
      }
      if (file.size && file.size > MAX_FILE_BYTES) {
        rejectedSize++;
        continue;
      }
      accepted.push({ ...file, category });
    }
    const slotsLeft = MAX_ATTACHMENTS - mediaAttachments.length;
    if (rejectedFormat > 0) {
      setPickerError(
        `لم تتم إضافة ${rejectedFormat} من الملفات: الصيغة لا تطابق «${category}». الصيغ المسموحة: ${getCategoryExtensions(category)}.`,
      );
    } else if (rejectedSize > 0) {
      setPickerError(`لم تتم إضافة ${rejectedSize} من الملفات: الحد الأقصى 25 ميغابايت للملف.`);
    } else if (accepted.length > slotsLeft) {
      setPickerError('يمكنك إضافة حتى 6 ملفات فقط في هذا التقييم.');
    } else {
      setPickerError('');
    }
    if (slotsLeft > 0 && accepted.length > 0) addMediaAttachments(accepted.slice(0, slotsLeft));
  };

  const pickImageOrVideo = async (category: AttachmentCategory, camera = false) => {
    if (picking) return;
    const video = categoryMediaSource(category) === 'video';
    setPickerError('');
    if (mediaAttachments.length >= MAX_ATTACHMENTS) {
      setPickerError('وصلت إلى الحد الأقصى للمرفقات (6).');
      return;
    }
    setPicking(true);
    try {
      if (camera) {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          setPickerError(
            video
              ? 'اسمح للتطبيق باستخدام الكاميرا لتسجيل فيديو.'
              : 'اسمح للتطبيق باستخدام الكاميرا لالتقاط صورة.',
          );
          return;
        }
      }
      const result = camera
        ? await ImagePicker.launchCameraAsync({
            mediaTypes: video ? ['videos'] : ['images'],
            quality: 0.85,
            ...(video ? { videoMaxDuration: 45 } : {}),
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: video ? ['videos'] : ['images'],
            allowsMultipleSelection: true,
            quality: 0.85,
          });
      if (result.canceled) return;
      validateAndAdd(
        result.assets.map((asset) => ({
          uri: asset.uri,
          fileName: pickerAssetName(asset.fileName, asset.mimeType, video),
          mimeType: asset.mimeType ?? undefined,
          size: asset.fileSize,
          width: asset.width,
          height: asset.height,
        })),
        category,
      );
    } catch {
      setPickerError(
        camera
          ? 'تعذر فتح الكاميرا. يمكنك الاختيار من المعرض.'
          : video
            ? 'تعذر فتح الفيديوهات. حاول مجدداً.'
            : 'تعذر فتح الصور. حاول مجدداً.',
      );
    } finally {
      setPicking(false);
    }
  };

  const pickDocument = async (category: AttachmentCategory) => {
    if (picking) return;
    setPickerError('');
    if (mediaAttachments.length >= MAX_ATTACHMENTS) {
      setPickerError('وصلت إلى الحد الأقصى للمرفقات (6).');
      return;
    }
    setPicking(true);
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: documentPickerMimes(category),
        copyToCacheDirectory: true,
        multiple: true,
      });
      if (result.canceled) return;
      validateAndAdd(
        result.assets.map((asset) => ({
          uri: asset.uri,
          fileName: asset.name,
          mimeType: asset.mimeType,
          size: asset.size,
        })),
        category,
      );
    } catch {
      setPickerError('تعذر فتح ملفات الجهاز. حاول مجدداً.');
    } finally {
      setPicking(false);
    }
  };

  const openMediaSource = () => {
    if (picking || sourceLaunching) return;
    if (!selectedMediaType || !isAttachmentCategory(selectedMediaType)) {
      setPickerError('اختَر نوع الملف من البطاقات بالأسفل قبل الإضافة.');
      return;
    }
    if (mediaAttachments.length >= MAX_ATTACHMENTS) {
      setPickerError('وصلت إلى الحد الأقصى للمرفقات (6).');
      return;
    }
    setPickerError('');
    setSourceDialogOpen(true);
  };

  const selectMediaSource = (source: MediaSource) => {
    if (
      sourceLaunching ||
      picking ||
      !selectedMediaType ||
      !isAttachmentCategory(selectedMediaType)
    )
      return;
    const category = selectedMediaType;
    if (categoryMediaSource(category) === 'document' && source !== 'files') return;
    setSourceDialogOpen(false);
    setSourceLaunching(true);

    // The custom modal must fully dismiss before opening the native camera,
    // photo library or document picker, especially on Android.
    pickerTimerRef.current = setTimeout(() => {
      pickerTimerRef.current = null;
      setSourceLaunching(false);
      if (source === 'files') void pickDocument(category);
      else void pickImageOrVideo(category, source === 'camera');
    }, 280);
  };

  const imageAttachments = mediaAttachments.filter(isImage);
  const firstImage = imageAttachments[0];

  return (
    <AssessmentScaffold
      title="أضف صوراً أو ملفات (اختياري)"
      phase="الصور والملفات"
      primaryLabel={mediaAttachments.length ? 'متابعة' : 'متابعة بدون مرفقات'}
      primaryDisabled={picking || sourceLaunching || sourceDialogOpen}
      onPrimary={() => {
        if (returnTo === 'review') {
          if (router.canGoBack()) router.back();
          else router.replace('/assessment/review');
        } else {
          router.push('/assessment/review');
        }
      }}
      topContent={
        <AppText
          align="right"
          className="pt-1 text-content-secondary"
          style={{ fontSize: 11, lineHeight: 18 }}
          variant="caption"
        >
          الصور والملفات تساعد في توجيه البحث، ولا تغني عن فحص الطبيب.
        </AppText>
      }
    >
      <View className="gap-3 rounded-[17px] border border-border-subtle bg-surface-default p-3">
        <View className="flex-row-reverse items-center gap-2">
          <Pressable
            accessibilityLabel="إضافة صورة أو ملف"
            accessibilityRole="button"
            className="h-9 w-9 items-center justify-center"
            disabled={picking || sourceLaunching}
            onPress={openMediaSource}
          >
            <AppIcon
              name={{ ios: 'camera', android: 'photo_camera', web: 'photo_camera' }}
              size={21}
              tone="action"
            />
          </Pressable>
          <AppText className="min-w-0 flex-1 font-ui-bold" variant="label">
            أرفق الملف المناسب لنوعه
          </AppText>
          <View className="rounded-full bg-surface-default px-2.5 py-1">
            <AppText style={{ fontSize: 10 }} variant="caption">
              اختياري
            </AppText>
          </View>
        </View>

        <Pressable
          accessibilityLabel="اختيار مصدر الصورة أو الملف"
          accessibilityRole="button"
          className="min-h-[166px] items-center justify-center overflow-hidden rounded-[14px] border-2 border-dashed border-action-primary/40 bg-action-subtle px-3 py-3"
          disabled={picking || sourceLaunching}
          onPress={openMediaSource}
        >
          {firstImage ? (
            <Image
              accessibilityLabel="معاينة الصورة المضافة"
              className="h-[115px] w-full"
              resizeMode="contain"
              source={{ uri: firstImage.uri }}
            />
          ) : (
            <View className="w-full items-center gap-1">
              <IntroArtwork step={0} height={115} />
              <AppText variant="label" className="font-ui-semibold text-content-link">
                اختَر النوع ثم اضغط لإضافة الملف
              </AppText>
              <AppText align="center" variant="caption" className="text-content-secondary">
                من الكاميرا أو المعرض أو ملفات الجهاز
              </AppText>
            </View>
          )}
        </Pressable>
        <AppText
          align="right"
          className="text-content-secondary"
          style={{ fontSize: 10.5, lineHeight: 17 }}
          variant="caption"
        >
          قرّب الكاميرا · استخدم ضوءاً واضحاً · أظهر المنطقة كاملة
        </AppText>
        <Button
          className="min-h-[48px] rounded-[12px]"
          endIcon={{ ios: 'plus', android: 'add', web: 'add' }}
          label="إضافة صورة أو ملف"
          loading={picking || sourceLaunching}
          onPress={openMediaSource}
          variant="outline"
        />
      </View>

      <View className="flex-row-reverse items-start gap-2 rounded-[11px] bg-tone-info-fill px-3 py-3">
        <AppIcon
          name={{ ios: 'info.circle', android: 'info_outline', web: 'info_outline' }}
          tone="info"
          size={17}
        />
        <AppText align="right" variant="caption" className="min-w-0 flex-1 text-tone-info-text">
          إضافة الملفات اختيارية. تأكد إن الصورة واضحة، وتستطيع حذفها قبل متابعة التقييم.
        </AppText>
      </View>

      {mediaAttachments.length ? (
        <View className="mt-3 rounded-[13px] border border-border-subtle bg-surface-default p-2.5">
          <AppText align="right" className="mb-1.5 font-ui-bold" variant="label">
            المرفقات المختارة ({mediaAttachments.length}/{MAX_ATTACHMENTS})
          </AppText>
          {mediaAttachments.map((file) => (
            <View className="min-h-[49px] flex-row-reverse items-center gap-2 py-1" key={file.uri}>
              {isImage(file) ? (
                <Image
                  className="h-10 w-10 rounded-[8px] bg-surface-subtle"
                  source={{ uri: file.uri }}
                />
              ) : (
                <View className="h-10 w-10 items-center justify-center rounded-[8px] bg-action-subtle">
                  <AppIcon
                    name={{ ios: 'doc', android: 'description', web: 'description' }}
                    size={18}
                    tone="action"
                  />
                </View>
              )}
              <View className="min-w-0 flex-1 items-end">
                <AppText
                  align="right"
                  className="font-ui-semibold"
                  numberOfLines={1}
                  style={{ fontSize: 11 }}
                  variant="label"
                >
                  {file.fileName}
                </AppText>
                <AppText style={{ fontSize: 10 }} variant="caption">
                  {file.category ? file.category + ' · ' : ''}على هذا الجهاز فقط
                  {file.size ? ' · ' + readableSize(file.size) : ''}
                </AppText>
              </View>
              {isImage(file) ? (
                <Pressable
                  accessibilityLabel={'عرض صورة ' + file.fileName}
                  accessibilityRole="button"
                  className="h-10 w-10 items-center justify-center rounded-[9px] bg-action-subtle"
                  onPress={() => setPreviewUri(file.uri)}
                >
                  <AppIcon
                    name={{ ios: 'eye', android: 'visibility', web: 'visibility' }}
                    size={18}
                    tone="action"
                  />
                </Pressable>
              ) : null}
              <Pressable
                accessibilityLabel={'إزالة ' + file.fileName}
                accessibilityRole="button"
                className="h-10 w-10 items-center justify-center rounded-[9px] bg-surface-subtle"
                onPress={() => removeMediaAttachment(file.uri)}
              >
                <AppIcon
                  name={{ ios: 'trash', android: 'delete_outline', web: 'delete_outline' }}
                  size={16}
                  tone="danger"
                />
              </Pressable>
            </View>
          ))}
          <AppText
            align="right"
            className="mt-1 text-content-secondary"
            style={{ fontSize: 10, lineHeight: 16 }}
            variant="caption"
          >
            المرفقات ضمن جلسة التقييم فقط ولم تُرفع إلى الخادم.
          </AppText>
        </View>
      ) : null}

      {pickerError ? (
        <View className="mt-2 flex-row-reverse items-center gap-2 rounded-[10px] border border-tone-danger-border bg-tone-danger-fill px-3 py-2.5">
          <AppIcon
            name={{ ios: 'exclamationmark.circle', android: 'error', web: 'error' }}
            size={16}
            tone="danger"
          />
          <AppText
            accessibilityLiveRegion="polite"
            className="min-w-0 flex-1 text-tone-danger-text"
            variant="caption"
          >
            {pickerError}
          </AppText>
        </View>
      ) : null}

      <View className="gap-2">
        <View className="flex-row-reverse items-center justify-between gap-2">
          <AppText className="font-ui-bold" variant="label">
            أنواع ملفات نتعرّف عليها
          </AppText>
          <AppText className="text-content-secondary" variant="caption">
            صورة، تقرير، أشعة أو مسح
          </AppText>
        </View>
        <View className="flex-row-reverse flex-wrap justify-between gap-y-2">
          {mediaTypes.map((type) => (
            <Pressable
              accessibilityRole="radio"
              accessibilityState={{ selected: selectedMediaType === type.label }}
              disabled={picking || sourceLaunching || sourceDialogOpen}
              onPress={() => {
                setSelectedMediaType(type.label);
                setPickerError('');
              }}
              className={`relative min-h-[84px] w-[31.8%] items-center justify-center gap-1.5 rounded-[12px] border px-2 py-3 ${selectedMediaType === type.label ? 'border-action-primary bg-action-subtle' : 'border-border-subtle bg-surface-default'}`}
              key={type.label}
            >
              {selectedMediaType === type.label ? (
                <View pointerEvents="none" className="absolute right-1.5 top-1.5">
                  <AppIcon
                    name={{
                      ios: 'checkmark.circle.fill',
                      android: 'check_circle',
                      web: 'check_circle',
                    }}
                    size={16}
                    tone="action"
                  />
                </View>
              ) : null}
              <AppIcon name={type.icon} size={22} tone="action" />
              <AppText
                align="center"
                className="font-ui-semibold"
                numberOfLines={2}
                style={{ fontSize: 10.5, lineHeight: 16 }}
                variant="caption"
              >
                {type.label}
              </AppText>
            </Pressable>
          ))}
        </View>
      </View>
      <View className="mt-2 flex-row-reverse items-center gap-2 rounded-[11px] bg-tone-warning-fill px-3 py-2.5">
        <AppIcon
          name={{ ios: 'checkmark.shield', android: 'verified_user', web: 'verified_user' }}
          size={16}
          tone="warning"
        />
        <AppText
          className="min-w-0 flex-1 text-tone-warning-text"
          style={{ fontSize: 10.5, lineHeight: 17 }}
          variant="caption"
        >
          لا نطلب منك إجراء أشعة جديدة بنفسك.
        </AppText>
      </View>
      {unavailableAttachmentNames.length > 0 ? (
        <View className="gap-1.5 rounded-[12px] bg-tone-warning-fill p-3">
          <AppText
            variant="label"
            align="right"
            className="font-ui-semibold text-tone-warning-text"
          >
            ملفات المسودة تحتاج إعادة اختيار
          </AppText>
          <AppText variant="caption" align="right" className="text-tone-warning-text">
            حفظنا أسماء الملفات لكن النسخ المؤقتة قد لا تبقى بعد إغلاق التطبيق. أضفها من جهازك من
            جديد:
            {unavailableAttachmentNames.join('، ')}
          </AppText>
        </View>
      ) : null}
      <AssessmentImagePreview
        images={imageAttachments}
        activeUri={previewUri}
        onChange={setPreviewUri}
        onClose={() => setPreviewUri(null)}
      />
      <MediaSourceDialog
        title={selectedMediaType ? `إضافة: ${selectedMediaType}` : 'إضافة مرفق'}
        description={
          selectedMediaType && isAttachmentCategory(selectedMediaType)
            ? `الصيغ المسموحة: ${getCategoryExtensions(selectedMediaType)}`
            : 'اختَر نوع الملف قبل الإضافة'
        }
        allowedSources={
          selectedMediaType &&
          isAttachmentCategory(selectedMediaType) &&
          categoryMediaSource(selectedMediaType) === 'document'
            ? ['files']
            : ['camera', 'gallery', 'files']
        }
        videoMode={selectedMediaType === 'فيديو للحالة'}
        visible={sourceDialogOpen}
        onClose={() => setSourceDialogOpen(false)}
        onSelect={selectMediaSource}
      />
    </AssessmentScaffold>
  );
}