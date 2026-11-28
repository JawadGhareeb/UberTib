import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { Pressable, ScrollView, View, Share } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';







import { useDoctorFavorites } from '@/shared/state/doctor-favorites-provider';
import { AppIcon, AppText, Button, EmptyState, Screen } from '@/shared/components/ui';
import { Avatar, Chip, Button as NavigationHeroButton } from 'heroui-native';

import Animated, { useSharedValue, withTiming, Easing, ReduceMotion, useAnimatedStyle } from 'react-native-reanimated';
import { theme } from '@/shared/theme';
import { useAppTheme } from '@/shared/theme/use-app-theme';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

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

function getMockProvider(providerId?: string): MockProvider | undefined {
  return mockProviders.find((provider) => provider.id === providerId);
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

function findPenFamily(id?: string): PenServiceFamily | undefined {
  return penServiceGroups.flatMap((group) => group.families).find((family) => family.id === id);
}


export default function DoctorFavoritesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { favorites, ready, toggleFavorite } = useDoctorFavorites();
  const [chosen, setChosen] = useState<{ serviceCode: string; ids: string[] } | null>(null);

  const rows = favorites.flatMap((item) => {
    const doctor = getMockProvider(item.providerId);
    return doctor ? [{ ...item, doctor }] : [];
  });
  const selectedIds =
    chosen?.ids.filter((id) =>
      rows.some((row) => row.providerId === id && row.serviceCode === chosen.serviceCode),
    ) ?? [];
  const toggleCompare = (id: string, serviceCode: string) => {
    setChosen((current) => {
      if (current?.serviceCode !== serviceCode) return { serviceCode, ids: [id] };
      return {
        serviceCode,
        ids: current.ids.includes(id)
          ? current.ids.filter((item) => item !== id)
          : current.ids.length < 3
            ? [...current.ids, id]
            : current.ids,
      };
    });
  };

  return (
    <Screen contentClassName="px-0 py-0">
      <DiscoveryHeader title="المفضلة" />
      <ScrollView
        className="min-h-0 flex-1"
        contentContainerClassName="mx-auto w-full max-w-[430px] gap-3 px-4 pb-28 pt-3"
        showsVerticalScrollIndicator={false}
      >
        {!ready ? (
          <AppText align="center" variant="label">
            جاري تحميل المفضلة...
          </AppText>
        ) : !rows.length ? (
          <EmptyState
            title="لا يوجد أطباء بالمفضلة حالياً"
            description="تقدر تحفظ الطبيب من بطاقة النتائج أو من ملفه."
            actionLabel="استكشف الأطباء"
            onAction={() =>
              router.push({ pathname: '/discover/search', params: { browseDoctors: '1' } })
            }
            icon={{ ios: 'heart', android: 'favorite_border', web: 'favorite_border' }}
          />
        ) : (
          rows.map(({ doctor, providerId, serviceCode }, index) => {
            const name = findPenFamily(serviceCode ?? '')?.title;
            const selected = Boolean(
              serviceCode &&
              chosen?.serviceCode === serviceCode &&
              selectedIds.includes(providerId),
            );
            return (
              <View
                key={providerId + ':' + (serviceCode ?? 'general') + ':' + index}
                className="gap-2 rounded-[16px] border border-border-subtle bg-surface-default p-3"
              >
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={'عرض ملف ' + doctor.name}
                  onPress={() =>
                    router.push({
                      pathname: '/discover/provider/[providerId]',
                      params: { providerId, ...(serviceCode ? { serviceCode } : {}) },
                    })
                  }
                  className="min-h-[57px] flex-row-reverse items-center gap-3"
                >
                  <ProviderAvatar providerId={providerId} size={52} />
                  <View className="min-w-0 flex-1 items-end gap-1">
                    <AppText align="right" variant="label" className="font-ui-semibold">
                      {doctor.name}
                    </AppText>
                    <AppText align="right" variant="caption" className="text-content-secondary">
                      {doctor.specialty} · {doctor.branch}
                    </AppText>
                    <AppText align="right" variant="caption" className="text-content-link">
                      {name ? 'الخدمة المحفوظة: ' + name : 'تصفح عام بدون خدمة محددة'}
                    </AppText>
                  </View>
                  <AppIcon
                    name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }}
                    size={17}
                    tone="secondary"
                  />
                </Pressable>
                <DoctorClassificationChips provider={doctor} compact />
                <View className="flex-row-reverse gap-2">
                  <View className="min-w-0 flex-1">
                    {serviceCode ? (
                      <Button
                        label={selected ? 'إزالة من المقارنة' : 'أضف للمقارنة'}
                        variant="outline"
                        size="sm"
                        disabled={
                          !selected &&
                          chosen?.serviceCode === serviceCode &&
                          selectedIds.length >= 3
                        }
                        onPress={() => toggleCompare(providerId, serviceCode)}
                      />
                    ) : (
                      <AppText align="right" variant="caption" className="text-content-secondary">
                        المقارنة حسب الخدمة بعد اختيارها من ملف الطبيب
                      </AppText>
                    )}
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={'إزالة ' + doctor.name + ' من المفضلة'}
                    className="h-10 w-10 items-center justify-center rounded-[11px] bg-action-subtle"
                    onPress={() => toggleFavorite(providerId, serviceCode)}
                  >
                    <AppIcon
                      name={{ ios: 'trash', android: 'delete_outline', web: 'delete_outline' }}
                      size={19}
                      tone="action"
                    />
                  </Pressable>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
      <ProviderComparisonBar
        count={selectedIds.length >= 2 ? selectedIds.length : 0}
        bottom={Math.max(insets.bottom, 12)}
        onCompare={() => {
          if (!chosen || selectedIds.length < 2) return;
          router.push({
            pathname: '/discover/providers/compare',
            params: {
              serviceCode: chosen.serviceCode,
              providerIds: selectedIds.join(','),
              fromSearch: 'favorites',
            },
          });
        }}
      />
    </Screen>
  );
}
