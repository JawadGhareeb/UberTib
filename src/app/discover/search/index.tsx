import { useEffect, useMemo, useState, type ReactNode, useRef } from 'react';
import { Image, View, useWindowDimensions, FlatList, Keyboard, Pressable, ScrollView, Share, Switch } from 'react-native';
import Animated, { Easing, ReduceMotion, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { AppText, EmptyState, AppIcon, Screen, SearchField, type AppIconName, ThemeToggle } from '@/shared/components/ui';






import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useDiscoverySession } from '@/shared/state/discovery-session-store';





import { useAssessmentEntry } from '@/shared/hooks/use-assessment-entry';
import { Card as HeroCard, Button as HeroButton, Avatar, Chip, Tabs, BottomSheet, LayoutDirectionScope, Slider, Accordion, Button as NavigationHeroButton } from 'heroui-native';
import { useDoctorFavorites } from '@/shared/state/doctor-favorites-provider';

import { theme } from '@/shared/theme';

import { useAppTheme } from '@/shared/theme/use-app-theme';
import Svg, { Circle, Path, G, Rect } from 'react-native-svg';
import { useMockScenario, type MockScenarioDefinition } from '@/shared/state/scenario-store';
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


function withSelectedDiscoveryAreas(
  filters: DiscoveryFilterSelection,
  areas: string[],
): DiscoveryFilterSelection {
  const chosen = [...new Set(areas)].filter(
    (area) => area !== 'كل المناطق' && mockAreas.includes(area as (typeof mockAreas)[number]),
  );
  return {
    ...filters,
    areas: chosen,
    area: chosen.length === 1 ? (chosen[0] ?? 'كل المناطق') : 'كل المناطق',
  };
}

function DiscoverAppliedFilterChips({
  selection,
  onChange,
  extraItems = [],
  onClearAll,
}: {
  selection: DiscoveryFilterSelection;
  onChange: (selection: DiscoveryFilterSelection) => void;
  extraItems?: readonly AppliedFilterItem[];
  onClearAll?: () => void;
}) {
  const chips: AppliedFilterItem[] = [];

  const areas = selectedDiscoveryAreas(selection);
  areas.forEach((area) =>
    chips.push({
      key: 'area-' + area,
      label: area,
      onRemove: () =>
        onChange(
          withSelectedDiscoveryAreas(
            selection,
            areas.filter((item) => item !== area),
          ),
        ),
    }),
  );

  if (selection.groupCode) {
    chips.push({
      key: 'group',
      label: findPenGroup(selection.groupCode)?.title ?? 'المجال',
      onRemove: () =>
        onChange({
          ...selection,
          groupCode: null,
          serviceCode: null,
          priceRange: null,
        }),
    });
  }

  if (selection.serviceCode) {
    chips.push({
      key: 'service',
      label: findPenFamily(selection.serviceCode)?.title ?? 'الخدمة',
      onRemove: () => onChange({ ...selection, serviceCode: null, priceRange: null }),
    });
  }

  if (selection.priceRange) {
    chips.push({
      key: 'price',
      label:
        selection.priceRange[0].toLocaleString('en-US') +
        ' – ' +
        selection.priceRange[1].toLocaleString('en-US') +
        ' ل.س',
      onRemove: () => onChange({ ...selection, priceRange: null }),
    });
  }

  return <AppliedFilterChips items={[...chips, ...extraItems]} onClearAll={onClearAll} />;
}

interface Doctor { id: string; name: string; specialty: string; branch: string; area: string; price: string; next: string; }

function DiscoverDoctorResultCard({
  doctor,
  serviceCode,
  patientId,
  origin,
  assessmentDraftId,
  selected,
  disabled,
  disabledReason,
  showServicePrice = true,
  showComparison = true,
  onToggle,
}: {
  doctor: Doctor;
  serviceCode: string | null;
  patientId?: string;
  origin?: string;
  assessmentDraftId?: string;
  selected: boolean;
  disabled: boolean;
  disabledReason?: string;
  showServicePrice?: boolean;
  showComparison?: boolean;
  onToggle: () => void;
}) {
  const router = useRouter();
  const provider = getMockProvider(doctor.id);
  const { ready, isFavorite, toggleFavorite } = useDoctorFavorites();
  const favorite = isFavorite(doctor.id, serviceCode);

  return (
    <HeroCard
      variant="default"
      className="gap-3 rounded-[16px] border border-border-subtle bg-surface-default p-3.5"
    >
      <View className="flex-row-reverse items-start gap-3">
        <ProviderAvatar providerId={doctor.id} size={52} />
        <View className="min-w-0 flex-1 items-end gap-1">
          <View className="w-full flex-row-reverse flex-wrap items-center gap-x-2 gap-y-1">
            <AppText align="right" variant="body-strong" className="font-ui-bold" numberOfLines={2}>
              {doctor.name}
            </AppText>
            <AppText
              align="right"
              variant="caption"
              className="text-content-secondary"
              numberOfLines={2}
            >
              {doctor.specialty}
            </AppText>
            {provider && provider.reviews > 0 ? (
              <View className="flex-row-reverse items-center gap-1 rounded-full bg-action-subtle px-2 py-0.5">
                <AppIcon
                  name={{ ios: 'star.fill', android: 'star', web: 'star' }}
                  size={14}
                  tone="action"
                />
                <AppText variant="caption" className="font-ui-semibold">
                  {provider.rating.toFixed(1)}
                </AppText>
                <AppText variant="caption" className="text-content-secondary">
                  ({provider.reviews})
                </AppText>
              </View>
            ) : null}
          </View>

          <View className="flex-row-reverse items-center gap-1 self-stretch">
            <AppIcon
              name={{ ios: 'mappin', android: 'place', web: 'place' }}
              size={14}
              tone="secondary"
            />
            <AppText
              align="right"
              variant="caption"
              className="min-w-0 flex-1 text-content-secondary"
              numberOfLines={1}
            >
              {doctor.branch} · {doctor.area}
              {provider ? ' · ' + getMockProviderDistanceKm(provider).toFixed(1) + ' كم' : ''}
            </AppText>
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={favorite ? 'إزالة الطبيب من المفضلة' : 'إضافة الطبيب للمفضلة'}
          accessibilityState={{ selected: favorite, disabled: !ready }}
          disabled={!ready}
          className={
            'h-10 w-10 items-center justify-center rounded-full ' +
            (favorite ? 'bg-action-primary' : 'bg-action-subtle')
          }
          onPress={() => toggleFavorite(doctor.id, serviceCode)}
        >
          <AppIcon
            name={
              favorite
                ? { ios: 'heart.fill', android: 'favorite', web: 'favorite' }
                : { ios: 'heart', android: 'favorite_border', web: 'favorite_border' }
            }
            size={20}
            tone={favorite ? 'onAction' : 'action'}
          />
        </Pressable>
      </View>

      {provider ? <DoctorClassificationChips provider={provider} compact /> : null}

      <View className="flex-row-reverse gap-2">
        <View className="min-w-0 flex-1 items-end gap-1 rounded-[12px] bg-surface-subtle px-3 py-2.5">
          <AppText variant="caption" className="text-content-secondary">
            {serviceCode ? 'سعر الخدمة' : 'الخدمات المتاحة'}
          </AppText>
          <AppText
            align="right"
            variant="label"
            className="w-full font-ui-semibold"
            numberOfLines={2}
          >
            {serviceCode
              ? showServicePrice
                ? doctor.price
                : 'السعر حسب الخدمة'
              : provider
                ? provider.serviceCodes.length + ' خدمات'
                : '—'}
          </AppText>
        </View>
        <View className="min-w-0 flex-1 items-end gap-1 rounded-[12px] bg-surface-subtle px-3 py-2.5">
          <AppText variant="caption" className="text-content-secondary">
            {serviceCode ? 'أقرب موعد' : 'المواعيد'}
          </AppText>
          <AppText
            align="right"
            variant="label"
            className="w-full font-ui-medium"
            numberOfLines={2}
          >
            {serviceCode ? doctor.next : 'حسب الخدمة المختارة'}
          </AppText>
        </View>
      </View>

      <View className="flex-row-reverse gap-2">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={'عرض ملف ' + doctor.name}
          className="min-h-[46px] min-w-0 flex-1 items-center justify-center rounded-[12px] bg-action-primary px-3"
          onPress={() =>
            router.push({
              pathname: '/discover/provider/[providerId]',
              params: {
                providerId: doctor.id,
                ...(serviceCode ? { serviceCode } : {}),
                ...(patientId ? { patientId } : {}),
                ...(origin === 'assessment' ? { origin, assessmentDraftId } : {}),
              },
            })
          }
        >
          <AppText
            align="center"
            variant="label"
            className="font-ui-semibold text-content-on-action"
          >
            عرض الطبيب
          </AppText>
        </Pressable>
        {showComparison ? (
          <HeroButton
            variant="outline"
            size="md"
            isDisabled={disabled}
            accessibilityLabel={
              selected
                ? 'إزالة ' + doctor.name + ' من المقارنة'
                : 'اختيار ' + doctor.name + ' للمقارنة'
            }
            accessibilityHint={
              selected ? 'اضغط لإلغاء اختيار الطبيب' : 'اضغط لإضافة الطبيب إلى قائمة المقارنة'
            }
            accessibilityState={{ selected }}
            onPress={onToggle}
            className={
              'min-h-[46px] min-w-0 flex-1 flex-row-reverse items-center justify-center gap-1.5 rounded-[12px] border px-2 ' +
              (selected
                ? 'border-state-selected-border bg-action-subtle'
                : 'border-border-subtle bg-surface-default')
            }
          >
            <AppIcon
              name={
                selected
                  ? { ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }
                  : { ios: 'plus.circle', android: 'add_circle_outline', web: 'add_circle_outline' }
              }
              size={18}
              tone={selected ? 'action' : 'secondary'}
            />
            <HeroButton.Label
              style={{ flexShrink: 1, textAlign: 'center', writingDirection: 'rtl' }}
              className={
                selected
                  ? 'font-ui-semibold text-content-link'
                  : 'font-ui-medium text-content-primary'
              }
              numberOfLines={1}
            >
              {selected
                ? 'تم الاختيار'
                : disabled
                  ? (disabledReason ?? 'اكتمل العدد')
                  : 'أضف للمقارنة'}
            </HeroButton.Label>
          </HeroButton>
        ) : null}
      </View>
    </HeroCard>
  );
}



function priceLimitsForSelection(filters: DiscoveryFilterSelection): PriceRange | null {
  const values = mockProviders.flatMap((provider) =>
    allowedDiscoveryServices(provider, filters).flatMap((code) => {
      const interval = pricedInterval(provider.prices[code]);
      return interval ? [interval[0], interval[1]] : [];
    }),
  );
  if (!values.length) return null;
  const min = Math.max(0, Math.floor(Math.min(...values) / 50) * 50);
  const max = Math.ceil(Math.max(...values) / 50) * 50;
  return [min, Math.max(min + 50, max)];
}

type ProviderFilterKey =
  | 'area'
  | 'soonest'
  | 'price'
  | 'rating'
  | 'branch'
  | 'payment';

type ProviderFilterFlags = Record<ProviderFilterKey, boolean>;

const defaultProviderFilters: ProviderFilterFlags = {
  area: false,
  soonest: false,
  price: false,
  rating: false,
  branch: false,
  payment: false,
};

type ProviderResultSort =
  'default' | 'rating-desc' | 'rating-asc' | 'price-asc' | 'price-desc';

const providerSortChoices: readonly { value: ProviderResultSort; label: string }[] = [
  { value: 'default', label: 'الترتيب الافتراضي' },
  { value: 'rating-desc', label: 'الأعلى تقييماً' },
  { value: 'rating-asc', label: 'الأقل تقييماً' },
  { value: 'price-asc', label: 'السعر: من الأقل للأعلى' },
  { value: 'price-desc', label: 'السعر: من الأعلى للأقل' },
];

function findPenGroup(code?: string): PenServiceGroup | undefined {
  return penServiceGroups.find((group) => group.code === code);
}

function findPenFamily(id?: string): PenServiceFamily | undefined {
  return penServiceGroups.flatMap((group) => group.families).find((family) => family.id === id);
}

const groupIcons = {
  G01: 'implant',
  G02: 'crowns',
  G03: 'root-canal',
  G04: 'dental-checkup',
} as const;

function FilterNavigationRow({
  title,
  detail,
  icon,
  onPress,
}: {
  title: string;
  detail: string;
  icon: AppIconName;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title + '، ' + detail}
      className="min-h-[62px] flex-row-reverse items-center gap-3 rounded-[14px] bg-surface-subtle px-3 py-2.5"
      onPress={onPress}
    >
      <View className="h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-action-subtle">
        <AppIcon name={icon} size={20} tone="action" />
      </View>
      <View className="min-w-0 flex-1 items-end gap-1">
        <AppText align="right" variant="label" className="font-ui-semibold">
          {title}
        </AppText>
        <AppText
          align="right"
          variant="caption"
          className="text-content-secondary"
          numberOfLines={2}
        >
          {detail}
        </AppText>
      </View>
      <AppIcon
        name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }}
        size={17}
        tone="secondary"
      />
    </Pressable>
  );
}

function FilterAreaChoices({
  values,
  onChange,
}: {
  values: string[];
  onChange: (areas: string[]) => void;
}) {
  return (
    <View className="gap-3">
      <AppText align="right" variant="caption" className="text-content-secondary">
        فيك تختار أكتر من منطقة
      </AppText>
      <View className="flex-row-reverse flex-wrap gap-2">
        {discoverAreas.map((area) => {
          const isAll = area === 'كل المناطق';
          const selected = isAll ? values.length === 0 : values.includes(area);
          return (
            <Chip
              key={area}
              variant={selected ? 'primary' : 'soft'}
              color={selected ? 'accent' : 'default'}
              size="lg"
              accessibilityRole="checkbox"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={isAll ? 'كل مناطق حلب' : area}
              className="min-h-[44px]"
              onPress={() =>
                onChange(
                  isAll
                    ? []
                    : selected
                      ? values.filter((item) => item !== area)
                      : [...values, area],
                )
              }
            >
              <Chip.Label>{isAll ? 'كل مناطق حلب' : area}</Chip.Label>
            </Chip>
          );
        })}
      </View>
    </View>
  );
}

function FilterGroupChoices({
  groups,
  selected,
  selectedFamily,
  onSelect,
  onAll,
}: {
  groups: readonly PenServiceGroup[];
  selected: string | null;
  selectedFamily: string | null;
  onSelect: (groupCode: string, serviceCode: string | null) => void;
  onAll: () => void;
}) {
  return (
    <View className="gap-3">
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: selected === null }}
        onPress={onAll}
        className={
          'min-h-[48px] flex-row-reverse items-center justify-between rounded-[12px] border px-3 ' +
          (selected === null
            ? 'border-state-selected-border bg-action-subtle'
            : 'border-border-subtle bg-surface-subtle')
        }
      >
        <AppText variant="label" className="font-ui-medium">
          جميع الخدمات
        </AppText>
        {selected === null ? (
          <AppIcon
            name={{ ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }}
            size={19}
            tone="action"
          />
        ) : null}
      </Pressable>
      <Accordion
        selectionMode="single"
        isCollapsible
        defaultValue={selected ?? undefined}
        variant="default"
        className="overflow-hidden rounded-[14px] border border-border-subtle bg-surface-default"
      >
        {groups.map((group) => (
          <Accordion.Item key={group.code} value={group.code}>
            <Accordion.Trigger className="min-h-[67px] flex-row-reverse items-center gap-2.5 px-3 py-2.5">
              <View className="h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-action-subtle">
                <ServiceIcon serviceId={groupIcons[group.code]} size={27} />
              </View>
              <View className="min-w-0 flex-1 items-end gap-0.5">
                <AppText
                  align="right"
                  variant="label"
                  className="w-full font-ui-semibold"
                  numberOfLines={2}
                >
                  {group.title}
                </AppText>
                <AppText align="right" variant="caption" className="text-content-secondary">
                  {group.families.length} خدمات
                </AppText>
              </View>
              {selected === group.code ? (
                <AppIcon
                  name={{
                    ios: 'checkmark.circle.fill',
                    android: 'check_circle',
                    web: 'check_circle',
                  }}
                  size={18}
                  tone="action"
                />
              ) : null}
              <Accordion.Indicator />
            </Accordion.Trigger>
            <Accordion.Content className="px-2 pb-3">
              <FilterFamilyChoices
                groupTitle={group.title}
                families={group.families}
                selected={selected === group.code ? selectedFamily : null}
                onSelect={(serviceCode) => onSelect(group.code, serviceCode)}
              />
            </Accordion.Content>
          </Accordion.Item>
        ))}
      </Accordion>
    </View>
  );
}

function FilterFamilyChoices({
  families,
  selected,
  groupTitle,
  onSelect,
}: {
  families: readonly PenServiceFamily[];
  selected: string | null;
  groupTitle: string;
  onSelect: (code: string | null) => void;
}) {
  return (
    <View className="gap-0.5">
      <FamilyLine
        title={'جميع أقسام ' + groupTitle}
        selected={selected === null}
        onPress={() => onSelect(null)}
      />
      {families.map((family) => (
        <FamilyLine
          key={family.id}
          title={family.title}
          selected={family.id === selected}
          onPress={() => onSelect(family.id)}
        />
      ))}
    </View>
  );
}

function FamilyLine({
  title,
  selected,
  onPress,
}: {
  title: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      className={
        'min-h-[52px] flex-row-reverse items-center justify-between gap-3 rounded-[10px] px-3 py-2 ' +
        (selected ? 'bg-action-subtle' : '')
      }
    >
      <AppText align="right" variant="label" className="min-w-0 flex-1 font-ui-medium">
        {title}
      </AppText>
      <AppIcon
        name={
          selected
            ? {
                ios: 'largecircle.fill.circle',
                android: 'radio_button_checked',
                web: 'radio_button_checked',
              }
            : { ios: 'circle', android: 'radio_button_unchecked', web: 'radio_button_unchecked' }
        }
        tone={selected ? 'action' : 'secondary'}
        size={20}
      />
    </Pressable>
  );
}

function DiscoverInlinePriceRange({
  limits,
  value,
  onChange,
  usingCatalogLimits = false,
}: {
  limits: PriceRange | null;
  value: PriceRange | null;
  onChange: (range: PriceRange | null) => void;
  usingCatalogLimits?: boolean;
}) {
  if (!limits) return null;

  return (
    <View className="gap-3 pt-1">
      <View className="flex-row-reverse items-center justify-between gap-2">
        <AppText align="right" variant="body-strong">
          نطاق السعر
        </AppText>
        {value ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="إلغاء فلتر السعر"
            onPress={() => onChange(null)}
            className="min-h-[36px] justify-center px-2"
          >
            <AppText variant="caption" className="text-content-link">
              إلغاء التحديد
            </AppText>
          </Pressable>
        ) : null}
      </View>
      <View className="flex-row-reverse items-center justify-between gap-2">
        <AppText variant="label" className="font-ui-medium">
          {(value?.[1] ?? limits[1]).toLocaleString('en-US')} ل.س
        </AppText>
        <AppText variant="label" className="font-ui-medium">
          {(value?.[0] ?? limits[0]).toLocaleString('en-US')} ل.س
        </AppText>
      </View>

      {/*
        App's native Yoga direction is physically LTR although HeroUI config
        is RTL for Arabic. Slider reads HeroUI's RTL JS context for gesture
        inversion, so its tap/pan direction disagrees with the actual track.
        Scope only the slider to LTR (both Yoga and JS), leaving Arabic text
        and the rest of the bottom sheet RTL.
      */}
      <LayoutDirectionScope isRTL={false}>
        <View style={{ direction: 'ltr', width: '100%' }}>
          <Slider
            aria-label="تحديد الحد الأدنى والأعلى للسعر"
            value={value ?? limits}
            minValue={limits[0]}
            maxValue={limits[1]}
            step={50}
            style={{ direction: 'ltr', minHeight: 44, justifyContent: 'center' }}
            onChange={(next) => {
              if (Array.isArray(next) && next.length === 2) {
                onChange([next[0] ?? limits[0], next[1] ?? limits[1]]);
              }
            }}
          >
            <Slider.Track className="h-5" style={{ direction: 'ltr' }} hitSlop={16}>
              {({ state }) => (
                <>
                  <Slider.Fill />
                  {state.values.map((_, index) => (
                    <Slider.Thumb key={index} index={index} hitSlop={20} />
                  ))}
                </>
              )}
            </Slider.Track>
          </Slider>
        </View>
      </LayoutDirectionScope>

      <AppText align="right" variant="caption" className="text-content-secondary">
        اسحب الطرف اليساري للحد الأدنى، واليميني للحد الأعلى.
      </AppText>
      <AppText align="right" variant="caption" className="text-content-secondary">
        {usingCatalogLimits
          ? 'هالنطاق عام من أسعار المنصة، لأن الخدمة المختارة ما إلها سعر رقمي معلن.'
          : 'الأسعار تقريبية حسب الخدمات؛ السعر اللي بيتحدد بعد الفحص ما إله رقم للمقارنة.'}
      </AppText>
    </View>
  );
}

function ProviderSortOptions({
  value,
  onChange,
}: {
  value: ProviderResultSort;
  onChange: (value: ProviderResultSort) => void;
}) {
  return (
    <View className="gap-2">
      <AppText align="right" variant="heading-4" className="font-ui-semibold">
        الترتيب حسب
      </AppText>
      <View className="flex-row-reverse flex-wrap gap-2">
        {providerSortChoices.map((choice) => {
          const selected = value === choice.value;
          return (
            <Chip
              key={choice.value}
              color={selected ? 'accent' : 'default'}
              variant={selected ? 'primary' : 'soft'}
              size="lg"
              accessibilityRole="radio"
              accessibilityLabel={choice.label}
              accessibilityState={{ checked: selected }}
              className="min-h-[44px]"
              onPress={() => onChange(choice.value)}
            >
              <Chip.Label>{choice.label}</Chip.Label>
            </Chip>
          );
        })}
      </View>
      <AppText align="right" variant="caption" className="text-content-secondary">
        ترتيب السعر يعتمد على الأسعار المعروضة للخدمة، والخدمات التي تحتاج تسعيراً بعد الفحص تظهر
        أخيراً.
      </AppText>
    </View>
  );
}

type FilterStep = 'main' | 'area' | 'groups';

function DiscoverFilterSheet({
  open,
  onOpenChange,
  selection,
  onApply,
  limits: resultPriceLimits,
  serviceSelectionEnabled = false,
  providerFilters,
  providerSort,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selection: DiscoveryFilterSelection;
  onApply: (
    selection: DiscoveryFilterSelection,
    providerFilters?: ProviderFilterFlags,
    sort?: ProviderResultSort,
  ) => void;
  limits?: PriceRange | null;
  serviceSelectionEnabled?: boolean;
  /** Provider results only; ordinary Discover search keeps its existing sheet. */
  providerFilters?: ProviderFilterFlags;
  providerSort?: ProviderResultSort;
}) {
  const { height } = useWindowDimensions();
  const [step, setStep] = useState<FilterStep>('main');
  const [draft, setDraft] = useState<DiscoveryFilterSelection>(selection);
  const [draftProviderFilters, setDraftProviderFilters] = useState<ProviderFilterFlags>(
    providerFilters ?? defaultProviderFilters,
  );
  const [draftSort, setDraftSort] = useState<ProviderResultSort>(providerSort ?? 'default');

  // The sheet stays mounted even when closed so HeroUI's closed -> open animation
  // works. Synchronize draft with changes made to the applied chips while closed.
  useEffect(() => {
    if (!open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDraft(selection);
      setDraftProviderFilters(providerFilters ?? defaultProviderFilters);
      setDraftSort(providerSort ?? 'default');
    }
  }, [open, selection, providerFilters, providerSort]);

  const group = findPenGroup(draft.groupCode ?? undefined);
  const family = findPenFamily(draft.serviceCode ?? undefined);
  const scopedLimits = serviceSelectionEnabled ? priceLimitsForSelection(draft) : resultPriceLimits;
  // Keep the control visible even when a chosen service is only priced after
  // examination; use the catalog range as an explicitly labeled fallback.
  const limits =
    providerFilters && !serviceSelectionEnabled
      ? (resultPriceLimits ?? null)
      : (scopedLimits ??
        priceLimitsForSelection({
          area: 'كل المناطق',
          priceRange: null,
        }));
  const selectedAreas = selectedDiscoveryAreas(draft);
  const range = limits ? draft.priceRange : null;

  const changeDraft = (next: DiscoveryFilterSelection) => setDraft(next);
  const chooseService = (groupCode: string, serviceCode: string | null) => {
    setDraft((current) => ({ ...current, groupCode, serviceCode, priceRange: null }));
  };
  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) setStep('main');
    onOpenChange(nextOpen);
  };
  const apply = () => {
    onApply(
      {
        ...draft,
        priceRange: range,
        ...(serviceSelectionEnabled
          ? {}
          : { groupCode: selection.groupCode, serviceCode: selection.serviceCode }),
      },
      providerFilters ? draftProviderFilters : undefined,
      providerFilters ? draftSort : undefined,
    );
    handleOpenChange(false);
  };
  const reset = () => {
    setDraft({
      area: 'كل المناطق',
      areas: [],
      priceRange: null,
      ...(serviceSelectionEnabled ? { groupCode: null, serviceCode: null } : {}),
    });
    setDraftProviderFilters({ ...defaultProviderFilters });
    setDraftSort('default');
    setStep('main');
  };

  return (
    <BottomSheet isOpen={open} onOpenChange={handleOpenChange}>
      <BottomSheet.Portal>
        <BottomSheet.Overlay />
        <BottomSheet.Content contentContainerClassName="gap-3 bg-surface-default px-4 pb-7 pt-3">
          <View className="gap-2.5">
            <View className="min-h-[44px] flex-row-reverse items-center justify-between gap-2">
              <View className="min-w-0 flex-1 flex-row-reverse items-center gap-2">
                {step !== 'main' ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="رجوع داخل الفلاتر"
                    className="h-10 w-10 items-center justify-center rounded-full bg-action-subtle"
                    onPress={() => setStep('main')}
                  >
                    <AppIcon
                      name={{
                        ios: 'chevron.right',
                        android: 'chevron_right',
                        web: 'chevron_right',
                      }}
                      size={20}
                      tone="action"
                    />
                  </Pressable>
                ) : null}
                <BottomSheet.Title className="font-ui-semibold text-content-primary">
                  {providerFilters ? 'تصفية الأطباء' : 'تصفية البحث'}
                </BottomSheet.Title>
              </View>
              <BottomSheet.Close />
            </View>
            <DiscoverAppliedFilterChips selection={draft} onChange={changeDraft} />
          </View>

          <ScrollView
            nestedScrollEnabled
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            style={{ maxHeight: Math.max(220, height * 0.55) }}
            contentContainerStyle={{ gap: 12, paddingBottom: 6 }}
          >
            {step === 'main' ? (
              <View className="gap-3">
                {providerFilters ? (
                  <ProviderSortOptions value={draftSort} onChange={setDraftSort} />
                ) : null}
                <FilterNavigationRow
                  icon={{ ios: 'mappin.and.ellipse', android: 'place', web: 'place' }}
                  title="الموقع"
                  detail={
                    selectedAreas.length === 0
                      ? 'كل مناطق حلب'
                      : selectedAreas.length === 1
                        ? (selectedAreas[0] ?? 'كل مناطق حلب')
                        : selectedAreas.length + ' مناطق مختارة'
                  }
                  onPress={() => setStep('area')}
                />
                {serviceSelectionEnabled ? (
                  <FilterNavigationRow
                    icon={{
                      ios: 'stethoscope',
                      android: 'medical_services',
                      web: 'medical_services',
                    }}
                    title="الخدمات"
                    detail={family?.title ?? group?.title ?? 'كل الخدمات'}
                    onPress={() => setStep('groups')}
                  />
                ) : null}
                <View className="mt-1 border-t border-border-subtle pt-3">
                  {limits ? (
                    <DiscoverInlinePriceRange
                      limits={limits}
                      value={range}
                      usingCatalogLimits={scopedLimits === null || scopedLimits === undefined}
                      onChange={(priceRange) => setDraft((current) => ({ ...current, priceRange }))}
                    />
                  ) : (
                    <AppText align="right" variant="caption" className="text-content-secondary">
                      ما في نطاق سعر رقمي معلن لهالخدمة حالياً.
                    </AppText>
                  )}
                </View>
                {providerFilters ? (
                  <ProviderAdvancedFilterOptions
                    value={draftProviderFilters}
                    onChange={setDraftProviderFilters}
                  />
                ) : null}
              </View>
            ) : null}

            {step === 'area' ? (
              <View className="gap-3">
                <AppText align="right" variant="body-strong">
                  اختار المنطقة
                </AppText>
                <FilterAreaChoices
                  values={selectedAreas}
                  onChange={(areas) => {
                    setDraft((current) => withSelectedDiscoveryAreas(current, areas));
                  }}
                />
              </View>
            ) : null}

            {step === 'groups' ? (
              <View className="gap-3">
                <AppText align="right" variant="body-strong">
                  استكشف مجالات الأسنان
                </AppText>
                <FilterGroupChoices
                  groups={penServiceGroups}
                  selected={draft.groupCode ?? null}
                  selectedFamily={draft.serviceCode ?? null}
                  onSelect={chooseService}
                  onAll={() => {
                    setDraft((current) => ({
                      ...current,
                      groupCode: null,
                      serviceCode: null,
                      priceRange: null,
                    }));
                    setStep('main');
                  }}
                />
              </View>
            ) : null}
          </ScrollView>

          <View className="flex-row-reverse gap-2 pt-2">
            <HeroButton
              variant="primary"
              className="min-h-[48px] flex-1 rounded-[12px] bg-action-primary"
              onPress={apply}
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
              onPress={reset}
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

const categoryColors: Record<DoctorBadgeCategory, 'accent' | 'default' | 'success'> = {
  scientific: 'accent',
  pricing: 'default',
  protection: 'success',
};

function DoctorClassificationChips({
  provider,
  compact = false,
}: {
  provider: MockProvider;
  compact?: boolean;
}) {
  return (
    <View className="flex-row-reverse flex-wrap items-center gap-1.5">
      {getDoctorCategoryBadges(provider).map((badge) => (
        <Chip
          key={badge.key}
          size="sm"
          variant="soft"
          color={categoryColors[badge.key]}
          className={
            compact ? 'min-h-[25px] rounded-full px-2' : 'min-h-[29px] rounded-full px-2.5'
          }
          accessible
          accessibilityRole="text"
          accessibilityLabel={badge.label}
        >
          <Chip.Label className="font-ui-semibold text-type-caption">{badge.label}</Chip.Label>
        </Chip>
      ))}
    </View>
  );
}



function DoctorGradeTabs({
  value,
  onChange,
}: {
  value: DoctorGradeTab;
  onChange: (value: DoctorGradeTab) => void;
}) {
  const tabScrollRef = useRef<ScrollView>(null);
  const initialTabScrollDone = useRef(false);

  return (
    <View className="gap-2">
      <Tabs
        value={value}
        onValueChange={(next) => onChange(next as DoctorGradeTab)}
        variant="primary"
        animation="disable-all"
      >
        <Tabs.ScrollView
          ref={tabScrollRef}
          onContentSizeChange={() => {
            if (initialTabScrollDone.current) return;
            tabScrollRef.current?.scrollToEnd({ animated: false });
            initialTabScrollDone.current = true;
          }}
          horizontal
          showsHorizontalScrollIndicator={false}
          scrollAlign="none"
          contentContainerStyle={{ flexDirection: 'row-reverse', paddingVertical: 3 }}
        >
          <Tabs.List className="flex-row-reverse gap-1 rounded-[12px] bg-surface-subtle p-1">
            <Tabs.Indicator className="rounded-[10px] bg-action-primary" />
            {doctorGradeTabs.map((tab) => (
              <Tabs.Trigger
                key={tab.value}
                value={tab.value}
                accessibilityLabel={tab.label}
                accessibilityState={{ selected: value === tab.value }}
                className={
                  'min-h-[42px] items-center justify-center rounded-[10px] px-3 ' +
                  (value === tab.value
                    ? 'bg-action-primary'
                    : 'border border-border-subtle bg-surface-default')
                }
              >
                <Tabs.Label
                  className={
                    'font-ui-semibold text-type-caption ' +
                    (value === tab.value ? 'text-content-on-action' : 'text-content-primary')
                  }
                >
                  {tab.label}
                </Tabs.Label>
              </Tabs.Trigger>
            ))}
          </Tabs.List>
        </Tabs.ScrollView>
      </Tabs>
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

function DiscoveryHeader({
  title,
  subtitle,
  showBack = true,
  showSearchAction = false,
  showShareAction = false,
  showFavoriteAction = false,
  showFilterAction = false,
  onFilterPress,
  onBackPress,
  shareMessage,
}: {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  showSearchAction?: boolean;
  showShareAction?: boolean;
  showFavoriteAction?: boolean;
  showFilterAction?: boolean;
  onFilterPress?: () => void;
  onBackPress?: () => void;
  shareMessage?: string;
}) {
  const router = useRouter();
  const { rowClassName } = useAppDirection();
  // A presentation-only toggle while there is no favorites persistence contract.
  const [favorite, setFavorite] = useState(false);

  return (
    <View
      className={cn(
        'mx-auto h-16 w-full max-w-[430px] items-center justify-between px-4',
        (showShareAction || showFavoriteAction || showFilterAction) &&
          'border-b border-border-subtle bg-surface-default',
        rowClassName,
      )}
    >
      <AuthBackButton
        onPress={() => {
          if (!showBack) return router.replace('/(tabs)/home');
          if (onBackPress) return onBackPress();
          if (router.canGoBack()) return router.back();
          return router.replace('/discover');
        }}
      />

      <View className="min-w-0 flex-1 items-center px-2">
        <AppText
          align="center"
          className="w-full font-ui-bold"
          numberOfLines={1}
          variant="heading-3"
        >
          {title}
        </AppText>
        {subtitle ? (
          <AppText align="center" className="text-content-secondary" variant="caption">
            {subtitle}
          </AppText>
        ) : null}
      </View>

      {showShareAction ? (
        <Pressable
          accessibilityLabel="مشاركة ملف الطبيب"
          accessibilityRole="button"
          className="h-11 w-11 items-center justify-center rounded-full bg-action-subtle"
          onPress={() => {
            void Share.share({ message: shareMessage ?? title });
          }}
        >
          <AppIcon
            name={{ ios: 'square.and.arrow.up', android: 'share', web: 'share' }}
            size={19}
            tone="action"
          />
        </Pressable>
      ) : showFavoriteAction ? (
        <Pressable
          accessibilityLabel={
            favorite ? 'إلغاء تحديد الخدمة كمفضلة مؤقتاً' : 'تحديد الخدمة كمفضلة مؤقتاً'
          }
          accessibilityRole="button"
          accessibilityState={{ selected: favorite }}
          className="h-11 w-11 items-center justify-center rounded-full bg-action-subtle"
          onPress={() => setFavorite((current) => !current)}
        >
          <AppIcon
            name={
              favorite
                ? { ios: 'heart.fill', android: 'favorite', web: 'favorite' }
                : { ios: 'heart', android: 'favorite_border', web: 'favorite_border' }
            }
            size={21}
            tone="action"
          />
        </Pressable>
      ) : showFilterAction ? (
        <Pressable
          accessibilityLabel="تصفية النتائج"
          accessibilityRole="button"
          className="h-11 w-11 items-center justify-center rounded-full bg-action-subtle"
          onPress={onFilterPress}
        >
          <AppIcon
            name={{ ios: 'slider.horizontal.3', android: 'tune', web: 'tune' }}
            size={21}
            tone="action"
          />
        </Pressable>
      ) : showSearchAction ? (
        <Pressable
          accessibilityLabel="البحث في الخدمات"
          accessibilityRole="button"
          className="h-11 w-11 items-center justify-center rounded-full bg-action-subtle"
          onPress={() => router.push('/discover/search')}
        >
          <AppIcon
            name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }}
            size={21}
            tone="action"
          />
        </Pressable>
      ) : (
        <View className="h-11 w-11" />
      )}
    </View>
  );
}

type AdvancedKey = Exclude<ProviderFilterKey, 'area'>;

const providerAdvancedOptions: readonly {
  key: AdvancedKey;
  label: string;
  detail: string;
  icon: AppIconName;
}[] = [
  {
    key: 'price',
    label: 'سعر معلن قبل الحجز',
    detail: 'إخفاء الخدمات التي يتحدد سعرها بعد الفحص',
    icon: { ios: 'creditcard', android: 'payments', web: 'payments' },
  },
  {
    key: 'rating',
    label: 'التقييم 4.5 فأعلى',
    detail: 'فقط الأطباء الذين لديهم تقييمات',
    icon: { ios: 'star', android: 'star', web: 'star' },
  },
  {
    key: 'soonest',
    label: 'موعد خلال 7 أيام',
    detail: 'حسب المواعيد المدرجة، والحجز يحتاج تأكيداً',
    icon: { ios: 'calendar', android: 'event_available', web: 'event_available' },
  },
  {
    key: 'branch',
    label: 'جاهزية الفرع للخدمة',
    detail: 'حسب معلومات الخدمات المتاحة بالفرع',
    icon: { ios: 'building.2', android: 'business', web: 'business' },
  },
  {
    key: 'payment',
    label: 'الدفع عبر Sham Cash',
    detail: 'حسب طرق الدفع المدرجة لدى مقدم الخدمة',
    icon: { ios: 'receipt', android: 'receipt_long', web: 'receipt_long' },
  },
];

function ProviderAdvancedFilterOptions({
  value,
  onChange,
}: {
  value: ProviderFilterFlags;
  onChange: (next: ProviderFilterFlags) => void;
}) {
  const { colors } = useAppTheme();

  return (
    <View className="gap-2">
      <AppText align="right" variant="heading-4" className="font-ui-semibold">
        فلاتر إضافية
      </AppText>
      <View className="overflow-hidden rounded-[14px] border border-border-subtle bg-surface-default px-3">
        {providerAdvancedOptions.map((option, index) => (
          <View key={option.key}>
            {index ? <View className="h-px bg-border-subtle" /> : null}
            <View className="min-h-[64px] flex-row-reverse items-center gap-3 py-2.5">
              <View className="h-9 w-9 items-center justify-center rounded-[11px] bg-action-subtle">
                <AppIcon name={option.icon} size={19} tone="action" />
              </View>
              <View className="min-w-0 flex-1 items-end gap-0.5">
                <AppText align="right" variant="label" className="w-full font-ui-semibold">
                  {option.label}
                </AppText>
                <AppText align="right" variant="caption" className="w-full text-content-secondary">
                  {option.detail}
                </AppText>
              </View>
              <Switch
                accessibilityLabel={option.label}
                accessibilityRole="switch"
                value={value[option.key]}
                onValueChange={(enabled) => onChange({ ...value, [option.key]: enabled })}
                thumbColor={colors.surface.default}
                trackColor={{ false: colors.border.strong, true: colors.action.primary }}
              />
            </View>
          </View>
        ))}
      </View>
      <AppText align="right" variant="caption" className="text-content-secondary">
        تفاصيل المواعيد وجاهزية الفروع وطرق الدفع تُراجع عند تأكيد الحجز.
      </AppText>
    </View>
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

function ProviderComparisonBar({
  count,
  bottom,
  onCompare,
}: {
  count: number;
  bottom: number;
  onCompare: () => void;
}) {
  const visible = count > 0;
  const [lastCount, setLastCount] = useState(count || 1);
  const reveal = useSharedValue(0);

  // Retain the previous label while the tray fades out.
  if (count > 0 && count !== lastCount) setLastCount(count);

  useEffect(() => {
    reveal.value = withTiming(visible ? 1 : 0, {
      duration: theme.motion.duration.overlay,
      easing: Easing.out(Easing.cubic),
      reduceMotion: ReduceMotion.System,
    });
  }, [count, reveal, visible]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: reveal.value,
    transform: [{ translateY: (1 - reveal.value) * 22 }],
  }));

  const displayedCount = visible ? count : lastCount;

  return (
    <View
      pointerEvents={visible ? 'box-none' : 'none'}
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom,
        height: 72,
        paddingHorizontal: 16,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10,
      }}
    >
      <Animated.View
        style={[
          { width: '100%', maxWidth: 398, height: 68, flexGrow: 0, flexShrink: 0 },
          animatedStyle,
        ]}
      >
        <View
          className="rounded-[14px] border border-border-subtle bg-surface-default"
          style={{
            width: '100%',
            height: 68,
            flexDirection: 'row-reverse',
            alignItems: 'center',
            paddingHorizontal: 12,
            gap: 12,
          }}
        >
          <View style={{ flex: 1, minWidth: 0, alignItems: 'flex-end', justifyContent: 'center' }}>
            <AppText
              align="right"
              variant="label"
              className="font-ui-bold"
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.85}
            >
              أطباء للمقارنة: {displayedCount} من 3
            </AppText>
            <AppText
              align="right"
              variant="caption"
              className="text-content-secondary"
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.85}
            >
              {displayedCount === 3 ? 'الحد الأقصى ثلاثة أطباء' : 'اختر طبيبين على الأقل'}
            </AppText>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="مقارنة الأطباء المحددين"
            accessibilityState={{ disabled: count < 2 }}
            disabled={count < 2}
            onPress={onCompare}
            className={
              'items-center justify-center rounded-[10px] ' +
              (count < 2 ? 'bg-surface-subtle' : 'bg-action-primary')
            }
            style={{ width: 108, height: 42, flexGrow: 0, flexShrink: 0 }}
          >
            <AppText
              align="center"
              numberOfLines={1}
              variant="label"
              className={
                'font-ui-bold ' + (count < 2 ? 'text-content-disabled' : 'text-content-on-action')
              }
            >
              مقارنة
            </AppText>
          </Pressable>
        </View>
      </Animated.View>
    </View>
  );
}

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


// Local discovery utilities.
const mockAreas = [
  'كل المناطق',
  'الجميلية',
  'الفرقان',
  'الشهباء',
  'الأعظمية',
  'الحمدانية',
] as const;

const discoverAreas: readonly string[] = mockAreas;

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

type PriceRange = [number, number];

type DiscoveryFilterSelection = {
  /** Legacy single-area value is retained for existing result routes. */
  area: string;
  /** Empty or absent means all areas; otherwise matches any chosen area. */
  areas?: string[];
  priceRange: PriceRange | null;
  groupCode?: string | null;
  serviceCode?: string | null;
};

const allCatalogServiceCodes = new Set(
  penServiceGroups.flatMap((group) => group.families.map((family) => family.id)),
);

function selectedDiscoveryAreas(filters: DiscoveryFilterSelection): string[] {
  if (filters.areas)
    return filters.areas.filter(
      (area) => area !== 'كل المناطق' && mockAreas.includes(area as (typeof mockAreas)[number]),
    );
  return filters.area === 'كل المناطق' ? [] : [filters.area];
}

function pricedInterval(fact?: MockProviderPriceFact): PriceRange | null {
  if (!fact || fact.mode === 'requires-plan') return null;
  if (fact.mode === 'free') return [0, 0];
  if (fact.mode === 'fixed' && fact.amount !== undefined) return [fact.amount, fact.amount];
  if (fact.mode === 'range' && fact.amount_min !== undefined && fact.amount_max !== undefined) {
    return [fact.amount_min, fact.amount_max];
  }
  return null;
}

function allowedDiscoveryServices(
  provider: MockProvider,
  filters: DiscoveryFilterSelection,
  explicitServiceCode?: string,
): string[] {
  const serviceCode = explicitServiceCode ?? filters.serviceCode;
  if (serviceCode) return provider.serviceCodes.includes(serviceCode) ? [serviceCode] : [];
  let candidates = provider.serviceCodes.filter((code) => allCatalogServiceCodes.has(code));
  if (filters.groupCode) {
    const group = penServiceGroups.find((item) => item.code === filters.groupCode);
    if (!group) return [];
    const familyCodes = new Set(group.families.map((family) => family.id));
    candidates = candidates.filter((code) => familyCodes.has(code));
  }
  return candidates;
}

function matchingPricedServices(
  provider: MockProvider,
  filters: DiscoveryFilterSelection,
  explicitServiceCode?: string,
): string[] {
  const eligible = allowedDiscoveryServices(provider, filters, explicitServiceCode);
  if (!filters.priceRange) return eligible;
  return eligible.filter((code) => {
    const actual = pricedInterval(provider.prices[code]);
    return (
      actual !== null && actual[0] <= filters.priceRange![1] && actual[1] >= filters.priceRange![0]
    );
  });
}

function matchesDiscoveryFilters(
  provider: MockProvider,
  filters: DiscoveryFilterSelection,
  serviceCode?: string,
): boolean {
  const areas = selectedDiscoveryAreas(filters);
  if (areas.length && !areas.includes(provider.area)) return false;
  return matchingPricedServices(provider, filters, serviceCode).length > 0;
}

function matchesSelectedCatalogService(
  offeredServiceCodes: readonly string[],
  filters: DiscoveryFilterSelection,
): boolean {
  if (filters.serviceCode) return offeredServiceCodes.includes(filters.serviceCode);
  if (!filters.groupCode) return true;
  const group = penServiceGroups.find((item) => item.code === filters.groupCode);
  return group ? group.families.some((family) => offeredServiceCodes.includes(family.id)) : false;
}

type ScientificGrade = 'A' | 'B' | 'C' | 'D' | 'F' | 'pending';

type FinancialGrade = 'A' | 'B' | 'C' | 'D';

type ProtectionGrade = FinancialGrade | null;

interface MockProviderClassificationFixture {
  scientific: ScientificGrade;
  pricing: FinancialGrade | null;
  protection: ProtectionGrade;
}

const fixtures: Record<string, MockProviderClassificationFixture> = {
  'provider-layan': {
    scientific: 'A',
    pricing: 'B',
    protection: 'A',
  },
  'provider-omar': { scientific: 'B', pricing: 'B', protection: null },
  'provider-karim': { scientific: 'C', pricing: 'D', protection: 'D' },
  'provider-rima': { scientific: 'A', pricing: 'C', protection: 'A' },
  'provider-rama': { scientific: 'B', pricing: 'C', protection: 'C' },
  'provider-yazan': { scientific: 'D', pricing: 'D', protection: null },
  'provider-rana': { scientific: 'pending', pricing: null, protection: null },
  'provider-nour-hassan': { scientific: 'B', pricing: 'B', protection: 'B' },
  'provider-nour': { scientific: 'B', pricing: 'B', protection: null },
  'provider-samer': { scientific: 'B', pricing: 'C', protection: 'C' },
  'provider-hala': { scientific: 'A', pricing: 'B', protection: 'B' },
  'provider-majed': {
    scientific: 'A',
    pricing: 'C',
    protection: 'A',
  },
  'provider-dima': { scientific: 'B', pricing: 'C', protection: 'B' },
  'provider-fadi': {
    scientific: 'A',
    pricing: 'B',
    protection: 'A',
  },
  'provider-rasha': { scientific: 'C', pricing: 'C', protection: null },
  'provider-tarek': { scientific: 'C', pricing: 'D', protection: 'D' },
  'provider-lina': { scientific: 'B', pricing: 'B', protection: 'B' },
  'provider-bassam': { scientific: 'D', pricing: 'D', protection: null },
  'provider-salwa': { scientific: 'B', pricing: 'C', protection: 'C' },
  'provider-anas': { scientific: 'C', pricing: 'C', protection: null },
};

const scientificLabels: Record<ScientificGrade, string> = {
  A: 'أداء سريري مرجعي',
  B: 'أداء سريري متقدم',
  C: 'أداء سريري معياري',
  D: 'أداء ضمن نطاق محافظ',
  F: 'لا يستوفي شروط المجال أو الفرع',
  pending: 'الأداء قيد التقييم',
};

const pricingLabels: Record<FinancialGrade, string> = {
  A: 'فئة سعرية عليا',
  B: 'فئة سعرية متقدمة',
  C: 'فئة سعرية متوسطة',
  D: 'فئة سعرية اقتصادية',
};

const protectionLabels: Record<FinancialGrade, string> = {
  A: 'حماية موسّعة',
  B: 'حماية مرتفعة',
  C: 'حماية أساسية',
  D: 'حماية محدودة',
};

const doctorGradeTabs: readonly { value: DoctorGradeTab; label: string }[] = [
  { value: 'all', label: 'الكل' },
  ...(['A', 'B', 'C', 'D', 'F', 'pending'] as const).map((grade) => ({
    value: `scientific:${grade}` as const,
    label: scientificLabels[grade],
  })),
  ...(['A', 'B', 'C', 'D'] as const).map((grade) => ({
    value: `pricing:${grade}` as const,
    label: pricingLabels[grade],
  })),
  ...(['A', 'B', 'C', 'D'] as const).map((grade) => ({
    value: `protection:${grade}` as const,
    label: protectionLabels[grade],
  })),
];

type DoctorClassificationView = {
  providerId: string;
  serviceCode: string | null;
  branch: string;
  scientific: ScientificGrade;
  scientificLabel: string;
  pricing: FinancialGrade | null;
  pricingLabel: string;
  protection: ProtectionGrade;
  protectionLabel: string;
  rating: number | null;
  reviews: number;
  priceLabel: string;
  verified: false;
};

const order: Record<FinancialGrade, number> = { A: 0, B: 1, C: 2, D: 3 };

function getDoctorClassification(
  provider: MockProvider,
  serviceCode: string | null = null,
): DoctorClassificationView {
  // A doctor being in the catalog does not verify a classification or protection.
  const source = fixtures[provider.id];
  // UI mock categories are attached to the doctor and remain identical
  // in search, service results, comparison, and profile views.
  const scientific: ScientificGrade = source?.scientific ?? 'pending';
  const scientificAllowsPricing = scientific !== 'pending' && scientific !== 'F';
  const pricing: FinancialGrade | null =
    scientificAllowsPricing && source?.pricing && order[source.pricing] >= order[scientific]
      ? source.pricing
      : null;
  const protection: ProtectionGrade =
    pricing &&
    provider.protectionActive &&
    source?.protection &&
    order[source.protection] <= order[pricing]
      ? source.protection
      : null;

  return {
    providerId: provider.id,
    serviceCode,
    branch: provider.branch,
    scientific,
    scientificLabel: scientificLabels[scientific],
    pricing,
    pricingLabel: pricing ? pricingLabels[pricing] : 'الفئة السعرية غير محددة',
    protection,
    protectionLabel: protection ? protectionLabels[protection] : 'الحماية غير مفعّلة',
    rating: provider.reviews > 0 ? provider.rating : null,
    reviews: provider.reviews,
    priceLabel: serviceCode
      ? (provider.prices[serviceCode]?.displayLabel ?? 'السعر بعد الفحص')
      : 'حدد الخدمة لعرض سعرها',
    verified: false,
  };
}

type DoctorBadgeCategory = 'scientific' | 'pricing' | 'protection';

type DoctorBadgeGrade = ScientificGrade | FinancialGrade;

type DoctorCategoryBadge = {
  key: DoctorBadgeCategory;
  grade: DoctorBadgeGrade;
  label: string;
};

type DoctorGradeTab =
  | 'all'
  | `scientific:${ScientificGrade}`
  | `pricing:${FinancialGrade}`
  | `protection:${FinancialGrade}`;

function getDoctorCategoryBadges(provider: MockProvider): DoctorCategoryBadge[] {
  const facts = getDoctorClassification(provider);
  const badges: DoctorCategoryBadge[] = [
    {
      key: 'scientific',
      grade: facts.scientific,
      label: facts.scientificLabel,
    },
  ];
  if (facts.pricing) {
    badges.push({ key: 'pricing', grade: facts.pricing, label: facts.pricingLabel });
  }
  if (facts.protection) {
    badges.push({ key: 'protection', grade: facts.protection, label: facts.protectionLabel });
  }
  return badges;
}

function matchesDoctorGrade(provider: MockProvider, tab: DoctorGradeTab): boolean {
  if (tab === 'all') return true;
  const [category, grade] = tab.split(':') as [DoctorBadgeCategory, DoctorBadgeGrade];
  return getDoctorCategoryBadges(provider).some(
    (badge) => badge.key === category && badge.grade === grade,
  );
}


// Local training fixtures and their helpers.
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

const demoDistanceKmByArea: Record<string, number> = {
  الجميلية: 2.4,
  الفرقان: 3.8,
  الأعظمية: 5.1,
  الحمدانية: 6.2,
  الشهباء: 4.6,
  السليمانية: 3.1,
  الموكامبو: 2.8,
  'صلاح الدين': 4.9,
  الزهراء: 5.5,
};

function getMockProviderDistanceKm(provider: MockProvider): number {
  return demoDistanceKmByArea[provider.area] ?? 3.6;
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

function getMockProviders(serviceCode?: string, area?: string): MockProvider[] {
  return mockProviders.filter((provider) => {
    const matchesService = !serviceCode || provider.serviceCodes.includes(serviceCode);
    const matchesArea = !area || area === 'كل المناطق' || provider.area === area;

    return matchesService && matchesArea;
  });
}

function nextIllustrativeSlot(provider: ReturnType<typeof getMockProviders>[number]): string {
  // A fixture's old "today" label must not be shown after its calendar date has passed.
  // This remains sample availability, never a live booking confirmation.
  const now = new Date();
  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-');
  const firstFutureDay = provider.availability
    .filter((day) => day.dateKey >= today && day.slots.length > 0)
    .sort((a, b) => a.dateKey.localeCompare(b.dateKey))[0];
  return firstFutureDay
    ? firstFutureDay.dateLabel + ' · ' + firstFutureDay.slots[0]
    : 'يلزم تحديث المواعيد';
}

function getPenDoctorsForService(serviceCode = 'root-canal', area?: string) {
  return getMockProviders(serviceCode, area).map((provider) => {
    const price = getMockProviderPriceFact(provider, serviceCode);
    const displayPrice = getMockProviderPriceLabel(provider, serviceCode);
    return {
      id: provider.id,
      name: provider.name,
      imageUrl: provider.imageUrl,
      specialty: provider.specialty,
      branch: provider.branch,
      area: provider.area,
      eligibility: provider.assessmentFreshnessLabel,
      price: displayPrice,
      priceShort: displayPrice.replace(/\s*ل\.س$/, ''),
      priceLong: displayPrice,
      priceMeaning: price?.includesSummary ?? 'تفاصيل السعر تُراجع عند الحجز',
      next: nextIllustrativeSlot(provider),
      // Mock reference screen displays an example branch distance (not a live ETA).
      distance: getMockProviderDistanceKm(provider).toFixed(1) + ' كم',
      accessibility: 'راجع تفاصيل الفرع',
      terms: 'راجع شروط الحجز',
      availability: 'الموعد يحتاج تأكيد العيادة',
      rating: `${provider.rating} · ${provider.reviews}`,
      reviews: String(provider.reviews),
      reason: 'يدعم الطبيب الخدمة المطلوبة ضمن بيانات التوفر الحالية.',
      experience: `${provider.experienceYears} سنوات`,
    };
  });
}


/** Normalize common Arabic spelling variations without altering displayed names. */
function normalizeDiscoverQuery(input: string): string {
  return input
    .normalize('NFKC')
    .toLocaleLowerCase('ar')
    .replace(/[\u064b-\u065f\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/[،.\/\\\-_/]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function matchesDiscoverQuery(query: string, ...values: (string | undefined)[]): boolean {
  const terms = normalizeDiscoverQuery(query)
    .split(' ')
    .filter((term) => term.length > 0 && term !== 'في' && term !== 'عن');
  if (terms.length === 0) return true;
  const haystack = normalizeDiscoverQuery(values.filter(Boolean).join(' '));
  return terms.every((term) => haystack.includes(term));
}

/**
 * Text search matches a doctor's name only.
 * Services, specialties, areas and prices are controlled by DiscoverFilterSheet,
 * never by the free-text query.
 */
function selectDiscoverMatches(query: string, filters: DiscoveryFilterSelection) {
  const term = query.trim();
  const matchingProviders = mockProviders.filter(
    (provider) =>
      matchesDiscoveryFilters(provider, filters, filters.serviceCode ?? undefined) &&
      matchesSelectedCatalogService(provider.serviceCodes, filters) &&
      (!term || matchesDiscoverQuery(term, provider.name)),
  );

  return {
    families: [],
    providers: matchingProviders,
    areas: [],
    hasCriteria: Boolean(
      term ||
      filters.groupCode ||
      filters.serviceCode ||
      selectedDiscoveryAreas(filters).length > 0 ||
      filters.priceRange,
    ),
  };
}

function DiscoverSearchIllustration({ empty = false }: { empty?: boolean }) {
  const { width } = useWindowDimensions();
  const floating = useSharedValue(0);

  useEffect(() => {
    floating.value = withRepeat(
      withTiming(-5, {
        duration: 2300,
        easing: Easing.inOut(Easing.ease),
        reduceMotion: ReduceMotion.System,
      }),
      -1,
      true,
    );
    return () => cancelAnimation(floating);
  }, [floating]);

  const floatingStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floating.value }],
  }));
  const imageWidth = Math.min(width - 80, 280);

  return (
    <View
      className="items-center gap-1 pb-5 pt-2"
      accessible
      accessibilityLabel={empty ? 'ما لقينا نتائج' : 'ابدأ البحث عن طبيب أو خدمة'}
    >
      <Animated.View style={floatingStyle}>
        <Image
          accessibilityIgnoresInvertColors
          resizeMode="contain"
          source={require('../../../shared/assets/ubertip-empty-transparent.png')}
          style={{ width: imageWidth, height: imageWidth * (1155 / 1709) }}
        />
      </Animated.View>
      <AppText align="center" variant="heading-4">
        {empty ? 'ما لقينا نتائج' : 'دور على اللي بناسبك'}
      </AppText>
      <AppText align="center" variant="label" className="text-content-secondary">
        {empty ? 'جرّب كلمة تانية أو غيّر الفلاتر.' : 'ابحث عن طبيب أو خدمة بكل سهولة.'}
      </AppText>
    </View>
  );
}

function matchingService(provider: MockProvider, filters: DiscoveryFilterSelection) {
  return matchingPricedServices(provider, filters)[0] ?? provider.serviceCodes[0];
}

/** Same doctor card as service results, with windowed rendering for large browse lists. */
function DiscoverSearchResults({
  query,
  filters,
  comparison,
  onToggleComparison,
  showAllByDefault = false,
  allowGeneralComparison = true,
  header,
  bottomPadding = 100,
}: {
  query: string;
  filters: DiscoveryFilterSelection;
  comparison: { serviceCode: string | null; providerIds: string[] } | null;
  onToggleComparison: (providerId: string, serviceCode: string | null) => void;
  showAllByDefault?: boolean;
  allowGeneralComparison?: boolean;
  header?: ReactNode;
  bottomPadding?: number;
}) {
  const [gradeTab, setGradeTab] = useState<DoctorGradeTab>('all');
  const matches = useMemo(() => selectDiscoverMatches(query, filters), [query, filters]);
  const hasResultsScope = matches.hasCriteria || showAllByDefault;
  const doctors = useMemo(() => {
    if (!hasResultsScope) return [];
    const byService = new Map<string, ReturnType<typeof getPenDoctorsForService>>();
    return matches.providers.flatMap((provider) => {
      const lookupService = matchingService(provider, filters);
      if (!lookupService) return [];
      let candidates = byService.get(lookupService);
      if (!candidates) {
        candidates = getPenDoctorsForService(lookupService);
        byService.set(lookupService, candidates);
      }
      const doctor = candidates.find((item) => item.id === provider.id);
      return doctor ? [{ doctor, serviceCode: filters.serviceCode ?? null }] : [];
    });
  }, [matches.providers, filters, hasResultsScope]);

  const activeTab = gradeTab;
  const visibleDoctors = useMemo(
    () =>
      activeTab === 'all'
        ? doctors
        : doctors.filter(({ doctor }) => {
            const provider = getMockProvider(doctor.id);
            return Boolean(provider && matchesDoctorGrade(provider, activeTab));
          }),
    [doctors, activeTab],
  );
  const selection = comparison?.providerIds ?? [];
  return (
    <FlatList
      className="min-h-0 flex-1"
      data={visibleDoctors}
      keyExtractor={(item) => item.doctor.id}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      showsVerticalScrollIndicator={false}
      initialNumToRender={5}
      maxToRenderPerBatch={5}
      windowSize={5}
      contentContainerClassName="mx-auto w-full max-w-[430px] gap-3 px-4 pt-4"
      contentContainerStyle={{ paddingBottom: bottomPadding }}
      ListHeaderComponent={
        <View className="gap-4 pb-1">
          {header}
          {hasResultsScope ? (
            <>
              <DoctorGradeTabs value={activeTab} onChange={setGradeTab} />
              <AppText align="right" variant="heading-4" className="font-ui-bold">
                النتائج ({visibleDoctors.length})
              </AppText>
              {selection.length ? (
                <AppText align="right" variant="caption" className="text-content-secondary">
                  {comparison?.serviceCode
                    ? 'المقارنة بحسب الخدمة المختارة من الفلاتر، وبحد أقصى 3 أطباء.'
                    : 'المقارنة بين معلومات الأطباء، وبحد أقصى 3 أطباء.'}
                </AppText>
              ) : null}
            </>
          ) : null}
        </View>
      }
      ListEmptyComponent={
        hasResultsScope && activeTab !== 'all' ? (
          <EmptyState
            title="لا يوجد أطباء ضمن هذا التصنيف"
            description="جرّب تصنيفاً آخر أو اعرض جميع الأطباء المتاحين."
            actionLabel="عرض جميع التصنيفات"
            onAction={() => setGradeTab('all')}
            icon={{ ios: 'magnifyingglass', android: 'search', web: 'search' }}
          />
        ) : hasResultsScope ? (
          <EmptyState
            title="ما لقينا أطباء مطابقين"
            description="جرّب كلمة بحث مختلفة أو خفف الفلاتر المختارة."
            icon={{ ios: 'magnifyingglass', android: 'search', web: 'search' }}
          />
        ) : (
          <DiscoverSearchIllustration />
        )
      }
      renderItem={({ item: { doctor, serviceCode } }) => {
        const selected = selection.includes(doctor.id);
        return (
          <DiscoverDoctorResultCard
            doctor={doctor}
            serviceCode={serviceCode}
            selected={selected}
            disabled={!selected && selection.length >= 3}
            showServicePrice={Boolean(filters.serviceCode)}
            showComparison={allowGeneralComparison || Boolean(filters.serviceCode)}
            onToggle={() => onToggleComparison(doctor.id, filters.serviceCode ?? null)}
          />
        );
      }}
    />
  );
}

const initialDiscoverFilters: DiscoveryFilterSelection = {
  area: 'كل المناطق',
  areas: [],
  groupCode: null,
  serviceCode: null,
  priceRange: null,
};

/** One smart search entry and one progressive filter modal; no external category/back stack. */
export default function UniversalDentalSearchScreen({ asTab = false }: { asTab?: boolean } = {}) {
  const router = useRouter();
  const { browseDoctors } = useLocalSearchParams<{ browseDoctors?: string }>();
  const isDoctorBrowse = !asTab && browseDoctors === '1';
  const [browseQuery, setBrowseQuery] = useState('');
  const insets = useSafeAreaInsets();
  const catalogQuery = useDiscoverySession((state) => state.catalogQuery);
  const setCatalogQuery = useDiscoverySession((state) => state.setCatalogQuery);
  const catalogComparison = useDiscoverySession((state) => state.catalogComparison);
  const doctorBrowseComparison = useDiscoverySession((state) => state.doctorBrowseComparison);
  const toggleCatalogComparisonProvider = useDiscoverySession(
    (state) => state.toggleCatalogComparisonProvider,
  );
  const toggleDoctorBrowseComparisonProvider = useDiscoverySession(
    (state) => state.toggleDoctorBrowseComparisonProvider,
  );
  const setCatalogComparison = useDiscoverySession((state) => state.setCatalogComparison);
  const setDoctorBrowseComparison = useDiscoverySession((state) => state.setDoctorBrowseComparison);

  const comparison = isDoctorBrowse ? doctorBrowseComparison : catalogComparison;
  const toggleSearchComparison = (providerId: string, serviceCode: string | null) => {
    const toggle = isDoctorBrowse
      ? toggleDoctorBrowseComparisonProvider
      : toggleCatalogComparisonProvider;
    toggle(providerId, serviceCode, getMockProvider(providerId)?.serviceCodes ?? []);
  };

  const [filters, setFilters] = useState<DiscoveryFilterSelection>(initialDiscoverFilters);
  const [filterOpen, setFilterOpen] = useState(false);
  const applySearchFilters = (next: DiscoveryFilterSelection) => {
    if ((next.serviceCode ?? null) !== (filters.serviceCode ?? null)) {
      if (isDoctorBrowse) setDoctorBrowseComparison(null);
      else setCatalogComparison(null);
    }
    setFilters(next);
  };
  const activeFilters = Boolean(
    selectedDiscoveryAreas(filters).length > 0 ||
    filters.groupCode ||
    filters.serviceCode ||
    filters.priceRange,
  );

  return (
    <Screen
      contentClassName="px-0 py-0"
      header={
        asTab ? <AppHeader variant="primary" title="اكتشف" /> : <DiscoveryHeader title="البحث" />
      }
    >
      <DiscoverSearchResults
        query={isDoctorBrowse ? browseQuery : catalogQuery}
        showAllByDefault={isDoctorBrowse}
        allowGeneralComparison
        filters={filters}
        comparison={comparison}
        onToggleComparison={toggleSearchComparison}
        bottomPadding={comparison?.providerIds.length ? 128 : 52}
        header={
          <>
            <View className="items-end gap-1">
              <AppText align="right" variant="heading-2">
                {isDoctorBrowse ? 'استكشف الأطباء' : 'كيف فينا نساعدك؟'}
              </AppText>
              <AppText align="right" variant="label" className="text-content-secondary">
                {isDoctorBrowse
                  ? 'تصفّح الأطباء مباشرة أو ابحث بالاسم، واستخدم الفلاتر الموجودة عند الحاجة.'
                  : 'ابحث باسم الطبيب، أو استخدم الفلاتر لتحديد الخدمة والمنطقة.'}
              </AppText>
            </View>

            <View className="flex-row-reverse items-center gap-2">
              <View className="min-w-0 flex-1">
                <SearchField
                  value={isDoctorBrowse ? browseQuery : catalogQuery}
                  onChangeText={isDoctorBrowse ? setBrowseQuery : setCatalogQuery}
                  onSubmitEditing={() => Keyboard.dismiss()}
                  accessibilityLabel="البحث باسم الطبيب"
                  placeholder="ابحث باسم الطبيب..."
                />
              </View>
              {(isDoctorBrowse ? browseQuery : catalogQuery).length ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="مسح البحث"
                  className="h-[46px] w-[40px] items-center justify-center rounded-[12px] bg-surface-default"
                  onPress={() => {
                    if (isDoctorBrowse) setBrowseQuery('');
                    else setCatalogQuery('');
                    Keyboard.dismiss();
                  }}
                >
                  <AppIcon
                    name={{ ios: 'xmark', android: 'close', web: 'close' }}
                    size={18}
                    tone="secondary"
                  />
                </Pressable>
              ) : null}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="فلترة البحث حسب الموقع والخدمات"
                accessibilityHint="يفتح نافذة الفلاتر المتدرجة"
                className={
                  'h-[46px] w-[46px] shrink-0 items-center justify-center rounded-[13px] border ' +
                  (activeFilters
                    ? 'border-action-primary bg-action-subtle'
                    : 'border-border-subtle bg-surface-default')
                }
                onPress={() => {
                  Keyboard.dismiss();
                  setFilterOpen(true);
                }}
              >
                <AppIcon
                  name={{ ios: 'slider.horizontal.3', android: 'tune', web: 'tune' }}
                  size={22}
                  tone="action"
                />
              </Pressable>
            </View>

            <DiscoverAppliedFilterChips selection={filters} onChange={applySearchFilters} />

            {isDoctorBrowse ? null : <AssessmentEntryCard />}
          </>
        }
      />

      <ProviderComparisonBar
        count={comparison?.providerIds.length ?? 0}
        bottom={Math.max(insets.bottom, 12)}
        onCompare={() => {
          if (!comparison || comparison.providerIds.length < 2) return;
          Keyboard.dismiss();
          router.push({
            pathname: '/discover/providers/compare',
            params: {
              ...(comparison.serviceCode ? { serviceCode: comparison.serviceCode } : {}),
              providerIds: comparison.providerIds.join(','),
              fromSearch: isDoctorBrowse ? 'doctors' : asTab ? 'tab' : 'search',
            },
          });
        }}
      />

      <DiscoverFilterSheet
        open={filterOpen}
        onOpenChange={setFilterOpen}
        selection={filters}
        onApply={applySearchFilters}
        serviceSelectionEnabled
      />
    </Screen>
  );
}
