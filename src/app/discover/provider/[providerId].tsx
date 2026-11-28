import { Pressable, View, Image, ScrollView, Share } from 'react-native';
import { AppIcon, AppText, Button, Screen, StateView } from '@/shared/components/ui';
import { useState, useRef, type PropsWithChildren } from 'react';
import { BottomSheet, Card as HeroCard, PressableFeedback, Separator, Accordion, Avatar, Chip, Button as NavigationHeroButton } from 'heroui-native';



import { type AppIconName } from '@/shared/components/ui/app-icon';
import { useLocalSearchParams, useRouter } from 'expo-router';


import { useDoctorFavorites } from '@/shared/state/doctor-favorites-provider';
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

function ScreenCard({ children, className }: PropsWithChildren<{ className?: string }>) {
  // Do not emit two competing radius utilities: NativeWind stylesheet order
  // should never decide whether a screen-specific radius overrides the token.
  const hasRadius = className
    ?.split(/\s+/)
    .some((token) => /^rounded-(?!t-|r-|b-|l-|tl-|tr-|bl-|br-)/.test(token));
  return (
    <View
      className={cn(
        !hasRadius && 'rounded-surface',
        'border border-border-subtle bg-surface-default',
        className,
      )}
    >
      {children}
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




// Local discovery utilities.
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

const protectionMaximums: Record<FinancialGrade, string> = {
  A: '100%',
  B: '70%',
  C: '50%',
  D: '30%',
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

type ProviderEligibility = 'verified' | 'pending' | 'ineligible';

type ProviderEvidenceStatus = 'verified' | 'pending' | 'unavailable';

type ProviderDisplayOrigin = 'demo' | 'backend';

interface ProviderPresentationFacts {
  providerId: string;
  branchId: string | null;
  branchName: string;
  serviceCode: string;
  domainCode: string | null;
  origin: ProviderDisplayOrigin;
  eligibility: ProviderEligibility;
  evidenceStatus: ProviderEvidenceStatus;
  verifiedAt: string | null;
  lastUpdatedLabel: string | null;
  distanceKm: number | null;
  scientific: ScientificGrade | null;
  scientificLabel: string;
  pricing: FinancialGrade | null;
  pricingLabel: string;
  protection: FinancialGrade | null;
  protectionLabel: string;
  rating: number | null;
  verifiedVisitCount: number | null;
}

function getMockProviderPresentation(
  provider: MockProvider,
  serviceCode: string,
): ProviderPresentationFacts | null {
  if (!provider.serviceCodes.includes(serviceCode)) return null;
  const facts = getDoctorClassification(provider, serviceCode);
  return {
    providerId: provider.id,
    branchId: null, // Mock has no stable facility identity.
    branchName: provider.branch,
    serviceCode,
    domainCode: null, // Await authoritative domain/service mapping from backend.
    origin: 'demo',
    eligibility: 'pending',
    evidenceStatus: 'unavailable',
    verifiedAt: null,
    lastUpdatedLabel: provider.assessmentFreshnessLabel,
    distanceKm: getMockProviderDistanceKm(provider),
    scientific: facts.scientific,
    scientificLabel: facts.scientificLabel,
    pricing: facts.pricing,
    pricingLabel: facts.pricing ? facts.pricingLabel : 'غير محددة',
    protection: facts.protection,
    protectionLabel: facts.protection ? facts.protectionLabel : 'غير مفعّلة بالنموذج',
    rating: provider.reviews ? provider.rating : null,
    verifiedVisitCount: null, // Fixture review count is NOT a verified-visit count.
  };
}

function getEligibilityDisplay(facts: ProviderPresentationFacts): string {
  if (facts.origin === 'demo') return 'الخدمة متوفرة لدى الطبيب';
  if (facts.eligibility === 'verified') return 'مؤهل لهذه الخدمة والفرع';
  if (facts.eligibility === 'ineligible') return 'غير مؤهل لهذه الخدمة والفرع';
  return 'الأهلية قيد المراجعة';
}

function getVerificationDisplay(facts: ProviderPresentationFacts): string {
  if (facts.origin === 'demo') return facts.lastUpdatedLabel ?? 'بيانات تجريبية';
  return facts.verifiedAt && facts.evidenceStatus === 'verified'
    ? 'آخر تحقق: ' + facts.verifiedAt
    : 'قيد التحديث';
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

const penReviews = [
  {
    providerId: 'provider-layan',
    serviceCode: 'root-canal',
    dateKey: '2026-09-12',
    rating: 5,
    name: 'سارة م.',
    initials: 'س م',
    meta: '12 أيلول · علاج جذور',
    score: '5.0 ★',
    body: 'شرح الخيارات بوضوح والتزم بالموعد. التقييم مرتبط بخدمة علاج الجذور.',
    explanation: 98,
    punctuality: 96,
    communication: 95,
  },
  {
    providerId: 'provider-layan',
    serviceCode: 'dental-checkup',
    dateKey: '2026-08-20',
    rating: 4,
    name: 'نور ع.',
    initials: 'ن ع',
    meta: '20 آب · فحص جذور',
    score: '4.0 ★',
    body: 'تجربة جيدة، وأوضح لي خطوات المتابعة بعد الإجراء.',
    explanation: 90,
    punctuality: 86,
    communication: 92,
  },
  // Reviews for service-eligible clinicians, with varied ratings and dimensions.
  {
    providerId: 'provider-omar',
    serviceCode: 'dental-filling',
    dateKey: '2026-10-01',
    rating: 5,
    name: 'أحمد س.',
    initials: 'أح',
    meta: '1 تشرين الأول · dental-filling',
    score: '5.0 ★',
    body: 'الحشوة تمت بشكل مريح والشرح قبل الجلسة كان واضحاً.',
    explanation: 89,
    punctuality: 84,
    communication: 90,
  },
  {
    providerId: 'provider-karim',
    serviceCode: 'root-canal',
    dateKey: '2026-09-02',
    rating: 4,
    name: 'ميس ا.',
    initials: 'مي',
    meta: '2 أيلول · root-canal',
    score: '4.0 ★',
    body: 'توضيح جيد للخيارات والخطوات المطلوبة بعد العلاج.',
    explanation: 90,
    punctuality: 85,
    communication: 91,
  },
  {
    providerId: 'provider-rima',
    serviceCode: 'root-canal',
    dateKey: '2026-10-03',
    rating: 5,
    name: 'ليلى ح.',
    initials: 'لي',
    meta: '3 تشرين الأول · root-canal',
    score: '5.0 ★',
    body: 'الجلسة مريحة والمتابعة منظمة.',
    explanation: 91,
    punctuality: 86,
    communication: 92,
  },
  {
    providerId: 'provider-rama',
    serviceCode: 'teeth-whitening',
    dateKey: '2026-09-04',
    rating: 5,
    name: 'هبة ي.',
    initials: 'هب',
    meta: '4 أيلول · teeth-whitening',
    score: '5.0 ★',
    body: 'النتيجة قريبة من المتوقع بعد شرح الخيارات.',
    explanation: 92,
    punctuality: 87,
    communication: 93,
  },
  {
    providerId: 'provider-yazan',
    serviceCode: 'dental-checkup',
    dateKey: '2026-10-05',
    rating: 4,
    name: 'محمد ف.',
    initials: 'مح',
    meta: '5 تشرين الأول · dental-checkup',
    score: '4.0 ★',
    body: 'شرح واضح للفحص والخطوات اللاحقة.',
    explanation: 93,
    punctuality: 88,
    communication: 94,
  },
  {
    providerId: 'provider-nour',
    serviceCode: 'periodontics',
    dateKey: '2026-09-06',
    rating: 5,
    name: 'علي ن.',
    initials: 'عل',
    meta: '6 أيلول · periodontics',
    score: '5.0 ★',
    body: 'خطة تنظيف اللثة مفصلة والتعليمات مفيدة.',
    explanation: 94,
    punctuality: 89,
    communication: 95,
  },
  {
    providerId: 'provider-samer',
    serviceCode: 'wisdom-teeth',
    dateKey: '2026-10-07',
    rating: 4,
    name: 'زينب ر.',
    initials: 'زي',
    meta: '7 تشرين الأول · wisdom-teeth',
    score: '4.0 ★',
    body: 'شرح المخاطر والتعليمات بعد القلع جيد.',
    explanation: 95,
    punctuality: 90,
    communication: 96,
  },
  {
    providerId: 'provider-hala',
    serviceCode: 'crowns',
    dateKey: '2026-09-08',
    rating: 5,
    name: 'شادي ك.',
    initials: 'شا',
    meta: '8 أيلول · crowns',
    score: '5.0 ★',
    body: 'التاج ملائم بعد مراجعة القياسات.',
    explanation: 96,
    punctuality: 91,
    communication: 97,
  },
  {
    providerId: 'provider-majed',
    serviceCode: 'implant',
    dateKey: '2026-10-09',
    rating: 5,
    name: 'وسيم ط.',
    initials: 'وس',
    meta: '9 تشرين الأول · implant',
    score: '5.0 ★',
    body: 'شرح مراحل الزراعة والتكلفة قبل اعتماد الخطة.',
    explanation: 97,
    punctuality: 92,
    communication: 98,
  },
  {
    providerId: 'provider-dima',
    serviceCode: 'pediatric-dentistry',
    dateKey: '2026-09-10',
    rating: 5,
    name: 'أم سارة',
    initials: 'أم',
    meta: '10 أيلول · pediatric-dentistry',
    score: '5.0 ★',
    body: 'تعامل هادئ مع الطفل وتواصل واضح مع الأهل.',
    explanation: 98,
    punctuality: 93,
    communication: 90,
  },
  {
    providerId: 'provider-fadi',
    serviceCode: 'root-retreatment',
    dateKey: '2026-10-11',
    rating: 4,
    name: 'خالد ب.',
    initials: 'خا',
    meta: '11 تشرين الأول · root-retreatment',
    score: '4.0 ★',
    body: 'راجع الطبيب الأشعة وأوضح سبب إعادة المعالجة.',
    explanation: 89,
    punctuality: 94,
    communication: 91,
  },
  {
    providerId: 'provider-rasha',
    serviceCode: 'veneers',
    dateKey: '2026-09-12',
    rating: 4,
    name: 'حنان د.',
    initials: 'حن',
    meta: '12 أيلول · veneers',
    score: '4.0 ★',
    body: 'ناقشنا بدائل المواد قبل اختيار الفينير.',
    explanation: 90,
    punctuality: 95,
    communication: 92,
  },
  {
    providerId: 'provider-tarek',
    serviceCode: 'dentures',
    dateKey: '2026-10-13',
    rating: 5,
    name: 'سمير ج.',
    initials: 'سم',
    meta: '13 تشرين الأول · dentures',
    score: '5.0 ★',
    body: 'التعديلات بعد تجربة الطقم حسّنت الراحة.',
    explanation: 91,
    punctuality: 96,
    communication: 93,
  },
  {
    providerId: 'provider-lina',
    serviceCode: 'dental-filling',
    dateKey: '2026-09-14',
    rating: 5,
    name: 'نور ك.',
    initials: 'نو',
    meta: '14 أيلول · dental-filling',
    score: '5.0 ★',
    body: 'شرح جيد للحشوة وتوقيت الجلسة مناسب.',
    explanation: 92,
    punctuality: 97,
    communication: 94,
  },
  {
    providerId: 'provider-bassam',
    serviceCode: 'extraction',
    dateKey: '2026-10-15',
    rating: 4,
    name: 'فاطمة م.',
    initials: 'فا',
    meta: '15 تشرين الأول · extraction',
    score: '4.0 ★',
    body: 'تعليمات واضحة لما بعد القلع.',
    explanation: 93,
    punctuality: 84,
    communication: 95,
  },
  {
    providerId: 'provider-salwa',
    serviceCode: 'implant-prosthetics',
    dateKey: '2026-09-16',
    rating: 5,
    name: 'مازن ش.',
    initials: 'ما',
    meta: '16 أيلول · implant-prosthetics',
    score: '5.0 ★',
    body: 'متابعة دقيقة لملاءمة التعويض النهائي.',
    explanation: 94,
    punctuality: 85,
    communication: 96,
  },
  {
    providerId: 'provider-anas',
    serviceCode: 'root-canal',
    dateKey: '2026-10-17',
    rating: 5,
    name: 'هدى م.',
    initials: 'هد',
    meta: '17 تشرين الأول · root-canal',
    score: '5.0 ★',
    body: 'شرح الخطوات وتحديد موعد المتابعة بوضوح.',
    explanation: 95,
    punctuality: 86,
    communication: 97,
  },
  {
    providerId: 'provider-rana',
    serviceCode: 'periodontics',
    dateKey: '2026-09-18',
    rating: 5,
    name: 'إيمان ح.',
    initials: 'إي',
    meta: '18 أيلول · periodontics',
    score: '5.0 ★',
    body: 'تقسيم تنظيف اللثة إلى جلسات كان مناسباً.',
    explanation: 96,
    punctuality: 87,
    communication: 98,
  },
  {
    providerId: 'provider-nour-hassan',
    serviceCode: 'crowns',
    dateKey: '2026-10-19',
    rating: 5,
    name: 'باسل ي.',
    initials: 'با',
    meta: '19 تشرين الأول · crowns',
    score: '5.0 ★',
    body: 'التاج النهائي مطابق للتجربة المؤقتة.',
    explanation: 97,
    punctuality: 88,
    communication: 90,
  },
] as const;



/**
 * The UI never fabricates a second branch. The API can replace this mock
 * adapter with actual branch offerings and canonical IDs.
 */
type ProviderBranchOption = {
  uiKey: string;
  branchId: string | null;
  name: string;
  area: string;
  serviceCodes: readonly string[];
};

function getMockProviderBranchOptions(
  provider: MockProvider | undefined,
): ProviderBranchOption[] {
  if (!provider) return [];
  return [
    {
      uiKey: 'mock:' + provider.id,
      branchId: null,
      name: provider.branch,
      area: provider.area,
      serviceCodes: provider.serviceCodes,
    },
  ];
}

/** The selected branch, not other branches' catalogs, controls visible services. */
function isBranchServiceAvailable(
  branch: ProviderBranchOption | null | undefined,
  serviceCode: string | null,
) {
  return Boolean(branch && serviceCode && branch.serviceCodes.includes(serviceCode));
}

/** Renders only when the verified backend supplies multiple branches. */
function ProviderBranchChooser({
  branches,
  selectedKey,
  onSelect,
}: {
  branches: readonly ProviderBranchOption[];
  selectedKey: string | undefined;
  onSelect: (branch: ProviderBranchOption) => void;
}) {
  if (branches.length < 2) return null;
  return (
    <View className="gap-2">
      <AppText align="right" variant="heading-4" className="font-ui-bold">
        اختر الفرع
      </AppText>
      <AppText align="right" variant="caption" className="text-content-secondary">
        توفر الخدمات والتصنيف العلمي والحماية مرتبط بالفرع المختار.
      </AppText>
      <View className="gap-2">
        {branches.map((branch) => {
          const selected = branch.uiKey === selectedKey;
          return (
            <Pressable
              key={branch.uiKey}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={'اختيار فرع ' + branch.name}
              onPress={() => onSelect(branch)}
              className={
                'min-h-[64px] flex-row-reverse items-center gap-3 rounded-[13px] border p-3 ' +
                (selected
                  ? 'border-action-primary bg-action-subtle'
                  : 'border-border-subtle bg-surface-default')
              }
            >
              <AppIcon
                name={
                  selected
                    ? { ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }
                    : { ios: 'building.2', android: 'apartment', web: 'apartment' }
                }
                size={21}
                tone={selected ? 'action' : 'secondary'}
              />
              <View className="min-w-0 flex-1 gap-1">
                <AppText align="right" variant="label" className="font-ui-semibold">
                  {branch.name}
                </AppText>
                <AppText align="right" variant="caption" className="text-content-secondary">
                  {branch.area}
                </AppText>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

type DetailKind = 'science' | 'reviews' | 'prices' | 'protection';

const icons: Record<DetailKind, AppIconName> = {
  science: { ios: 'seal', android: 'workspace_premium', web: 'workspace_premium' },
  reviews: { ios: 'star.fill', android: 'star', web: 'star' },
  prices: { ios: 'creditcard', android: 'payments', web: 'payments' },
  protection: { ios: 'checkmark.shield', android: 'verified_user', web: 'verified_user' },
};

const scientificExplanations: Record<DoctorClassificationView['scientific'], string> = {
  A: 'يشير إلى مستوى علمي مرجعي ضمن هذا المجال عند توفر الأدلة اللازمة ومرور المراجعة.',
  B: 'يشير إلى مستوى أداء علمي متقدم في المجال المحدد.',
  C: 'يشير إلى مستوى أداء معياري في المجال المحدد.',
  D: 'يشير إلى نطاق أداء محافظ يحتاج متابعة وتطويراً.',
  F: 'هذا المستوى يعني عدم استيفاء متطلبات المجال أو الفرع، ولا يُستخدم للدلالة على أهلية عامة للطبيب.',
  pending:
    'لم تكتمل الأدلة والمراجعات اللازمة لإظهار مستوى علمي. قيد التقييم ليس حكماً سلبياً على الطبيب.',
};

function detailContent(kind: DetailKind, facts: DoctorClassificationView, hasService: boolean) {
  switch (kind) {
    case 'science':
      return {
        title: 'المستوى العلمي والسريري',
        value: facts.scientificLabel,
        body: scientificExplanations[facts.scientific],
        note: 'يُعرض التصنيف على مستوى الطبيب في بيانات النموذج، ولا يضمن نجاح العلاج.',
      };
    case 'reviews':
      return {
        title: 'تجارب المرضى',
        value: facts.rating === null ? 'لا توجد تقييمات' : `${facts.rating.toFixed(1)} من 5`,
        body: facts.reviews
          ? `معروض ضمن بيانات التجربة: ${facts.reviews} تقييماً. تقييم التجربة مختلف عن التقييم العلمي.`
          : 'لا توجد مراجعات كافية لعرض متوسط تجربة المرضى.',
        note: 'التقييمات الظاهرة تجريبية، ولا تعني اعتماداً علمياً للطبيب.',
      };
    case 'prices':
      return {
        title: 'الأسعار',
        value: hasService ? facts.priceLabel : facts.pricingLabel,
        body: facts.pricing
          ? `الفئة السعرية: ${facts.pricingLabel}. السعر الفعلي يعتمد على الخدمة والخطة إن لزمت، وتظهر التفاصيل قبل طلب الحجز.`
          : 'الفئة السعرية غير محددة بهذه المعاينة. تُحدد تكلفة الخدمة بعد الفحص أو المراجعة.',
        note: 'الفئة السعرية مستقلة عن المستوى العلمي. الأسعار التجريبية لا تُعد عرضاً نهائياً.',
      };
    case 'protection':
      return {
        title: 'حماية المريض',
        value: facts.protectionLabel,
        body: facts.protection
          ? `الحد النظري الأعلى للحماية في هذا المستوى قد يصل إلى ${protectionMaximums[facts.protection]} من الخسارة المؤهلة، بعد التحقق وتطبيق الشروط.`
          : 'الحماية الممولة غير مفعّلة لهذه الخدمة في بيانات التجربة.',
        note: 'الحماية ليست تأميناً أو ضماناً لنجاح العلاج، ولا تعويضاً تلقائياً. تُراجع الشروط المعتمدة قبل الحجز.',
      };
  }
}

function ClassificationTile({
  kind,
  facts,
  onPress,
}: {
  kind: DetailKind;
  facts: DoctorClassificationView;
  onPress: () => void;
}) {
  const title =
    kind === 'science'
      ? 'الأداء السريري'
      : kind === 'reviews'
        ? 'تجارب المرضى'
        : kind === 'prices'
          ? 'أسعار الخدمات'
          : 'حماية المريض';
  const value =
    kind === 'science'
      ? facts.scientificLabel
      : kind === 'reviews'
        ? facts.rating === null
          ? 'لا توجد تقييمات'
          : `${facts.rating.toFixed(1)} من 5`
        : kind === 'prices'
          ? facts.serviceCode
            ? facts.priceLabel
            : facts.pricingLabel
          : facts.protectionLabel;

  return (
    <PressableFeedback
      accessibilityRole="button"
      accessibilityLabel={`تفاصيل ${title}: ${value}`}
      accessibilityHint="يفتح شرحاً مختصراً من أسفل الشاشة"
      onPress={onPress}
      className="w-[48.5%] rounded-[14px]"
      testID={`doctor-classification-${kind}`}
    >
      <HeroCard
        variant="default"
        className="min-h-[122px] gap-2 rounded-[14px] border border-border-subtle bg-surface-default px-3 py-3"
      >
        <View className="flex-row-reverse items-center justify-between">
          <View className="h-9 w-9 items-center justify-center rounded-[11px] bg-action-subtle">
            <AppIcon name={icons[kind]} size={19} tone="action" />
          </View>
          <AppIcon
            name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }}
            size={15}
            tone="secondary"
          />
        </View>
        <AppText align="right" variant="caption" className="text-content-secondary">
          {title}
        </AppText>
        <AppText
          align="right"
          variant="label"
          className="font-ui-bold text-content-primary"
          numberOfLines={2}
        >
          {value}
        </AppText>
        {kind === 'prices' ? (
          <AppText align="right" variant="caption" className="text-content-secondary">
            {facts.pricingLabel}
          </AppText>
        ) : null}
      </HeroCard>
    </PressableFeedback>
  );
}

function DoctorClassificationDetails({
  provider,
  serviceCode,
}: {
  provider: MockProvider;
  serviceCode: string | null;
}) {
  const [openDetail, setOpenDetail] = useState<DetailKind | null>(null);
  const facts = getDoctorClassification(provider, serviceCode);
  const presentation = serviceCode ? getMockProviderPresentation(provider, serviceCode) : null;
  const info = openDetail ? detailContent(openDetail, facts, Boolean(serviceCode)) : null;

  return (
    <View className="gap-3">
      <View className="gap-1">
        <AppText align="right" variant="heading-4" className="font-ui-bold">
          تصنيفات الطبيب
        </AppText>
        <AppText align="right" variant="caption" className="text-content-secondary">
          {provider.name} · {provider.branch}
        </AppText>
      </View>

      <View className="flex-row-reverse flex-wrap justify-between gap-y-2.5">
        {(['science', 'reviews', 'prices', 'protection'] as const).map((kind) => (
          <ClassificationTile
            key={kind}
            kind={kind}
            facts={facts}
            onPress={() => setOpenDetail(kind)}
          />
        ))}
      </View>
      {presentation ? (
        <View className="gap-1 rounded-[12px] bg-surface-subtle p-3">
          <AppText
            align="right"
            variant="caption"
            className="font-ui-semibold text-content-primary"
          >
            {getEligibilityDisplay(presentation)}
          </AppText>
          <AppText align="right" variant="caption" className="text-content-secondary">
            {getVerificationDisplay(presentation)} · فرع {provider.branch}
          </AppText>
        </View>
      ) : null}
      <View className="flex-row-reverse items-start gap-1.5">
        <AppIcon
          name={{ ios: 'info.circle', android: 'info', web: 'info' }}
          size={14}
          tone="secondary"
        />
        <AppText align="right" variant="caption" className="min-w-0 flex-1 text-content-secondary">
          التصنيفات المعروضة أمثلة تجريبية لشرح التصميم، وليست تقييماً أو حماية معتمدة.
        </AppText>
      </View>

      <BottomSheet
        isOpen={openDetail !== null}
        onOpenChange={(open) => {
          if (!open) setOpenDetail(null);
        }}
      >
        <BottomSheet.Portal>
          <BottomSheet.Overlay />
          <BottomSheet.Content contentContainerClassName="gap-3 bg-surface-default px-4 pb-7 pt-3">
            <View className="flex-row-reverse items-center justify-between gap-2">
              <View className="min-w-0 flex-1 flex-row-reverse items-center gap-2">
                {openDetail ? <AppIcon name={icons[openDetail]} tone="action" size={21} /> : null}
                <BottomSheet.Title className="font-ui-bold text-content-primary">
                  {info?.title ?? 'تفاصيل التصنيف'}
                </BottomSheet.Title>
              </View>
              <BottomSheet.Close />
            </View>
            <View className="gap-2 rounded-[13px] bg-action-subtle p-3.5">
              <AppText align="right" variant="heading-4" className="font-ui-bold text-content-link">
                {info?.value ?? ''}
              </AppText>
              <AppText align="right" variant="caption" className="text-content-secondary">
                {facts.branch}
              </AppText>
            </View>
            <BottomSheet.Description className="text-right text-type-label leading-6 text-content-primary">
              {info?.body ?? ''}
            </BottomSheet.Description>
            <Separator className="bg-border-subtle" />
            <AppText align="right" variant="caption" className="text-content-secondary">
              {info?.note ?? ''}
            </AppText>
            <View className="flex-row-reverse items-center gap-2 rounded-[11px] bg-surface-subtle p-3">
              <AppIcon
                name={{ ios: 'info.circle', android: 'info', web: 'info' }}
                size={16}
                tone="secondary"
              />
              <AppText
                align="right"
                variant="caption"
                className="min-w-0 flex-1 text-content-secondary"
              >
                محتوى تجريبي غير معتمد — لا يُستخدم لاتخاذ قرار طبي أو مالي نهائي.
              </AppText>
            </View>
          </BottomSheet.Content>
        </BottomSheet.Portal>
      </BottomSheet>
    </View>
  );
}

function ProfileFact({ icon, label, value }: { icon: AppIconName; label: string; value: string }) {
  return (
    <View className="min-h-[74px] min-w-0 flex-1 items-center justify-center gap-1 rounded-[12px] border border-border-subtle bg-surface-default px-2 py-2.5">
      <AppIcon name={icon} size={19} tone="action" />
      <AppText align="center" variant="caption" className="font-ui-semibold" numberOfLines={2}>
        {value}
      </AppText>
      <AppText
        align="center"
        variant="caption"
        className="text-content-secondary"
        numberOfLines={1}
      >
        {label}
      </AppText>
    </View>
  );
}

function ProfileSectionTitle({
  title,
  linkLabel,
  onPress,
}: {
  title: string;
  linkLabel?: string;
  onPress?: () => void;
}) {
  return (
    <View className="flex-row-reverse items-center justify-between gap-3">
      <AppText align="right" variant="heading-4" className="min-w-0 flex-1 font-ui-bold">
        {title}
      </AppText>
      {linkLabel && onPress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={linkLabel}
          className="min-h-[36px] flex-row-reverse items-center gap-1 px-1"
          onPress={onPress}
        >
          <AppText variant="caption" className="font-ui-semibold text-content-link">
            {linkLabel}
          </AppText>
          <AppIcon
            name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }}
            tone="action"
            size={14}
          />
        </Pressable>
      ) : null}
    </View>
  );
}

export default function ProviderDecisionScreen() {
  const router = useRouter();
  const {
    providerId,
    serviceCode: requestedServiceCode,
    patientId,
    origin,
    assessmentDraftId,
    branchId: requestedBranchId,
  } = useLocalSearchParams<{
    providerId?: string;
    serviceCode?: string;
    patientId?: string;
    origin?: string;
    assessmentDraftId?: string;
    branchId?: string;
  }>();
  const provider = getMockProvider(providerId);
  const branches = getMockProviderBranchOptions(provider);
  const [branchKey, setBranchKey] = useState<string | undefined>(
    branches.find((branch) => branch.branchId && branch.branchId === requestedBranchId)?.uiKey ??
      branches[0]?.uiKey,
  );
  const selectedBranch = branches.find((branch) => branch.uiKey === branchKey) ?? branches[0];
  const { ready: favoritesReady, isFavorite, toggleFavorite } = useDoctorFavorites();
  // A direct doctor visit has no implicitly selected treatment.
  const [serviceCode, setServiceCode] = useState<string | null>(
    requestedServiceCode &&
      provider?.serviceCodes.includes(requestedServiceCode) &&
      isBranchServiceAvailable(selectedBranch, requestedServiceCode)
      ? requestedServiceCode
      : null,
  );
  const [servicesExpanded, setServicesExpanded] = useState<string | undefined>(
    serviceCode ? undefined : 'services',
  );
  const scrollRef = useRef<ScrollView>(null);
  const servicesOffset = useRef(0);
  // Without a chosen service, only the doctor's general profile facts come from this entry.
  const doctor = getPenDoctorsForService(serviceCode ?? provider?.serviceCodes[0] ?? '').find(
    (item) => item.id === providerId,
  );
  const priceFact =
    provider && serviceCode ? getMockProviderPriceFact(provider, serviceCode) : undefined;
  const service = serviceCode ? findPenFamily(serviceCode) : undefined;
  const relatedReviews = penReviews.filter(
    (review) =>
      review.providerId === providerId && (!serviceCode || review.serviceCode === serviceCode),
  );
  const services =
    selectedBranch?.serviceCodes.flatMap((code) => {
      const family = findPenFamily(code);
      return family ? [{ code, label: family.title }] : [];
    }) ?? [];

  if (!doctor || !provider) {
    return (
      <Screen>
        <StateView
          actionLabel="العودة للأطباء"
          onAction={() =>
            serviceCode
              ? router.replace({ pathname: '/discover/providers/results', params: { serviceCode } })
              : router.replace('/discover/search')
          }
          title="ملف الطبيب غير موجود"
        />
      </Screen>
    );
  }

  const chooseBranch = (branch: ProviderBranchOption) => {
    if (branch.uiKey === branchKey) return;
    setBranchKey(branch.uiKey);
    // A selection in one branch must not silently carry an appointment/service into another.
    setServiceCode(null);
    setServicesExpanded('services');
  };

  const openReviews = () =>
    router.push({
      pathname: '/discover/provider/[providerId]/reviews',
      params: { providerId: doctor.id, ...(serviceCode ? { serviceCode } : {}) },
    });
  const openBranch = () =>
    router.push({
      pathname: '/discover/provider/[providerId]/branch',
      params: {
        providerId: doctor.id,
        ...(serviceCode ? { serviceCode } : {}),
        fromProfile: '1',
        ...(selectedBranch?.branchId ? { branchId: selectedBranch.branchId } : {}),
        ...(patientId ? { patientId } : {}),
        ...(origin === 'assessment' ? { origin, assessmentDraftId } : {}),
      },
    });
  const book = () => {
    if (!isBranchServiceAvailable(selectedBranch, serviceCode)) {
      setServicesExpanded('services');
      scrollRef.current?.scrollTo({ y: Math.max(0, servicesOffset.current - 20), animated: true });
      return;
    }
    router.push({
      pathname: '/booking/slots',
      params: {
        providerId: doctor.id,
        serviceCode,
        ...(selectedBranch?.branchId ? { branchId: selectedBranch.branchId } : {}),
        ...(patientId ? { patientId } : {}),
        ...(origin === 'assessment' ? { origin, assessmentDraftId } : {}),
      },
    });
  };

  return (
    <Screen contentClassName="px-0 py-0">
      <DiscoveryHeader
        title="ملف الطبيب"
        showShareAction
        shareMessage={`ملف الطبيب: ${doctor.name} · ${doctor.specialty} · ${doctor.branch}`}
      />
      <View className="min-h-0 flex-1">
        <ScrollView
          ref={scrollRef}
          className="min-h-0 flex-1"
          contentContainerClassName="mx-auto w-full max-w-[430px] gap-4 px-4 pb-6 pt-3"
          showsVerticalScrollIndicator={false}
        >
          <ScreenCard className="gap-3 rounded-[17px] p-3.5">
            <View className="flex-row-reverse items-center gap-3">
              <ProviderAvatar providerId={doctor.id} size={80} />
              <View className="min-w-0 flex-1 items-end gap-1">
                <AppText
                  align="right"
                  variant="heading-3"
                  className="w-full font-ui-bold"
                  numberOfLines={2}
                >
                  {doctor.name}
                </AppText>
                <AppText
                  align="right"
                  variant="label"
                  className="w-full text-content-link"
                  numberOfLines={2}
                >
                  {doctor.specialty}
                </AppText>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="قراءة تقييمات الطبيب"
                  onPress={openReviews}
                  className="min-h-[31px] flex-row-reverse items-center gap-1"
                >
                  <AppIcon
                    name={{ ios: 'star.fill', android: 'star', web: 'star' }}
                    size={16}
                    tone="action"
                  />
                  <AppText variant="label" className="font-ui-semibold">
                    {provider.rating.toFixed(1)}
                  </AppText>
                  <AppText variant="caption" className="text-content-secondary">
                    ({provider.reviews} تقييم)
                  </AppText>
                </Pressable>
                <AppText
                  align="right"
                  variant="caption"
                  className="w-full text-content-secondary"
                  numberOfLines={2}
                >
                  {doctor.branch} · {doctor.area}
                </AppText>
              </View>
            </View>
            <DoctorClassificationChips provider={provider} />
            <View className="flex-row-reverse items-center gap-1.5 rounded-[10px] bg-surface-subtle px-3 py-2">
              <AppIcon
                name={{ ios: 'info.circle', android: 'info', web: 'info' }}
                tone="secondary"
                size={15}
              />
              <AppText
                align="right"
                variant="caption"
                className="min-w-0 flex-1 text-content-secondary"
              >
                راجع معلومات الطبيب والفرع والخدمة قبل اختيار الموعد.
              </AppText>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{
                selected: isFavorite(doctor.id, serviceCode),
                disabled: !favoritesReady,
              }}
              accessibilityLabel={
                isFavorite(doctor.id, serviceCode)
                  ? 'إزالة الطبيب من المفضلة'
                  : 'حفظ الطبيب في المفضلة'
              }
              disabled={!favoritesReady}
              onPress={() => toggleFavorite(doctor.id, serviceCode)}
              className={
                'min-h-[40px] flex-row-reverse items-center justify-center gap-2 rounded-[11px] border ' +
                (isFavorite(doctor.id, serviceCode)
                  ? 'border-action-primary bg-action-primary'
                  : 'border-border-subtle bg-surface-default')
              }
            >
              <AppIcon
                name={
                  isFavorite(doctor.id, serviceCode)
                    ? { ios: 'heart.fill', android: 'favorite', web: 'favorite' }
                    : { ios: 'heart', android: 'favorite_border', web: 'favorite_border' }
                }
                size={17}
                tone={isFavorite(doctor.id, serviceCode) ? 'onAction' : 'action'}
              />
              <AppText
                variant="label"
                className={
                  isFavorite(doctor.id, serviceCode)
                    ? 'font-ui-semibold text-content-on-action'
                    : 'font-ui-semibold text-content-link'
                }
              >
                {isFavorite(doctor.id, serviceCode) ? 'محفوظ في المفضلة' : 'أضف للمفضلة'}
              </AppText>
            </Pressable>
          </ScreenCard>

          {serviceCode ? (
            <>
              <View className="gap-2 rounded-[16px] border border-action-primary/25 bg-action-subtle p-3">
                <View className="flex-row-reverse items-center gap-2">
                  <View className="h-10 w-10 items-center justify-center rounded-[10px] bg-surface-default">
                    <AppIcon
                      name={{
                        ios: 'cross.case.fill',
                        android: 'medical_services',
                        web: 'medical_services',
                      }}
                      tone="action"
                      size={20}
                    />
                  </View>
                  <View className="min-w-0 flex-1 items-end gap-0.5">
                    <AppText align="right" variant="caption" className="text-content-secondary">
                      الخدمة المختارة
                    </AppText>
                    <AppText align="right" variant="heading-4" className="font-ui-bold">
                      {service?.title ?? 'الخدمة المطلوبة'}
                    </AppText>
                  </View>
                </View>
                {service?.description ? (
                  <AppText align="right" variant="caption" className="text-content-secondary">
                    {service.description}
                  </AppText>
                ) : null}
                <View className="flex-row-reverse gap-2">
                  <View className="min-w-0 flex-1 items-end gap-1 rounded-[11px] bg-surface-default px-3 py-2.5">
                    <AppText variant="caption" className="text-content-secondary">
                      سعر الخدمة
                    </AppText>
                    <AppText variant="label" className="font-ui-bold" numberOfLines={2}>
                      {doctor.price}
                    </AppText>
                    <AppText variant="caption" className="text-content-secondary">
                      {priceFact?.mode === 'range'
                        ? 'نطاق توضيحي'
                        : priceFact?.mode === 'requires-plan'
                          ? 'بعد الفحص'
                          : 'بحاجة للتحقق'}
                    </AppText>
                  </View>
                  <View className="min-w-0 flex-1 items-end gap-1 rounded-[11px] bg-surface-default px-3 py-2.5">
                    <AppText variant="caption" className="text-content-secondary">
                      أقرب موعد
                    </AppText>
                    <AppText
                      align="right"
                      variant="label"
                      className="font-ui-semibold"
                      numberOfLines={2}
                    >
                      {doctor.next}
                    </AppText>
                    <AppText variant="caption" className="text-content-secondary">
                      بانتظار التأكيد
                    </AppText>
                  </View>
                </View>
                {priceFact?.includesSummary ? (
                  <AppText align="right" variant="caption" className="text-content-secondary">
                    {priceFact.includesSummary}
                  </AppText>
                ) : null}
              </View>
            </>
          ) : null}

          <DoctorClassificationDetails provider={provider} serviceCode={serviceCode} />

          <View className="gap-2">
            <ProfileSectionTitle title="عن الطبيب" />
            <View className="flex-row-reverse gap-2">
              <ProfileFact
                icon={{ ios: 'briefcase', android: 'work_outline', web: 'work_outline' }}
                label="الخبرة"
                value={doctor.experience}
              />
              <ProfileFact
                icon={{ ios: 'star', android: 'star_outline', web: 'star_outline' }}
                label="التقييم"
                value={provider.rating.toFixed(1) + ' / 5'}
              />
              <ProfileFact
                icon={{ ios: 'building.2', android: 'apartment', web: 'apartment' }}
                label="الفرع"
                value={doctor.area}
              />
            </View>
            <AppText align="right" variant="label" className="text-content-secondary">
              {doctor.name} · {doctor.specialty}. يقدم خدماته في {doctor.branch} بمنطقة{' '}
              {doctor.area}.
            </AppText>
            <View className="flex-row-reverse items-start gap-2 rounded-[12px] bg-surface-subtle p-3">
              <AppIcon
                name={{ ios: 'doc.text', android: 'description', web: 'description' }}
                size={17}
                tone="secondary"
              />
              <View className="min-w-0 flex-1 gap-1">
                <AppText align="right" variant="label" className="font-ui-semibold">
                  التأهيل والخبرات المهنية الموثقة
                </AppText>
                <AppText align="right" variant="caption" className="text-content-secondary">
                  تفاصيل الشهادات والتراخيص والأدلة المهنية المعتمدة غير متاحة ضمن بيانات التجربة.
                  ستظهر هنا بعد تحقق الجهة المختصة وربط بيانات الاعتماد.
                </AppText>
              </View>
            </View>
          </View>

          <View className="gap-2">
            <ProfileSectionTitle
              title="تقييمات المرضى"
              linkLabel="عرض الكل"
              onPress={openReviews}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="قراءة جميع تقييمات الطبيب"
              onPress={openReviews}
              className="gap-2 rounded-[15px] border border-border-subtle bg-surface-default p-3"
            >
              <View className="flex-row-reverse items-center gap-1.5">
                <AppIcon
                  name={{ ios: 'star.fill', android: 'star', web: 'star' }}
                  tone="action"
                  size={20}
                />
                <AppText variant="heading-4" className="font-ui-bold">
                  {provider.rating.toFixed(1)} / 5
                </AppText>
                <AppText variant="caption" className="text-content-secondary">
                  · {provider.reviews} تقييم
                </AppText>
              </View>
              {relatedReviews.length ? (
                <AppText
                  align="right"
                  variant="label"
                  className="text-content-secondary"
                  numberOfLines={3}
                >
                  {relatedReviews[0]!.body}
                </AppText>
              ) : (
                <AppText align="right" variant="caption" className="text-content-secondary">
                  افتح صفحة التقييمات لعرض المراجعات المتاحة لهذا الطبيب.
                </AppText>
              )}
              <AppText align="right" variant="caption" className="text-content-secondary">
                كتابة تقييم جديد متاحة من «علاجي» بعد اكتمال حالة مؤهلة فقط.
              </AppText>
            </Pressable>
          </View>

          <View
            className="gap-2"
            onLayout={(event) => {
              servicesOffset.current = event.nativeEvent.layout.y;
            }}
          >
            <ProfileSectionTitle title="الخدمات التي يقدمها" />
            <Accordion
              selectionMode="single"
              isCollapsible
              value={servicesExpanded}
              onValueChange={setServicesExpanded}
              variant="default"
              className="overflow-hidden rounded-[15px] border border-border-subtle bg-surface-default"
            >
              <Accordion.Item value="services">
                <Accordion.Trigger className="min-h-[55px] flex-row-reverse items-center gap-2 px-3">
                  <AppIcon
                    name={{
                      ios: 'list.bullet',
                      android: 'format_list_bulleted',
                      web: 'format_list_bulleted',
                    }}
                    size={19}
                    tone="action"
                  />
                  <View className="min-w-0 flex-1 items-end gap-0.5">
                    <AppText align="right" variant="label" className="font-ui-semibold">
                      {service?.title ?? 'عرض الخدمات واختيار خدمة للحجز'}
                    </AppText>
                    <AppText align="right" variant="caption" className="text-content-secondary">
                      {serviceCode ? 'يمكنك تغيير الخدمة' : 'اختيار الخدمة مطلوب فقط قبل الحجز'}
                    </AppText>
                  </View>
                  <Accordion.Indicator />
                </Accordion.Trigger>
                <Accordion.Content className="px-3 pb-3">
                  {services.map(({ code, label }, index) => (
                    <Pressable
                      key={code}
                      accessibilityRole="button"
                      accessibilityState={{ selected: serviceCode === code }}
                      accessibilityLabel={'اختيار خدمة ' + label}
                      onPress={() => {
                        setServiceCode(code);
                        setServicesExpanded(undefined);
                        scrollRef.current?.scrollTo({ y: 0, animated: true });
                      }}
                      className={
                        'min-h-[48px] flex-row-reverse items-center gap-2 py-2 ' +
                        (index > 0 ? 'border-t border-border-subtle' : '')
                      }
                    >
                      <AppIcon
                        name={
                          serviceCode === code
                            ? {
                                ios: 'checkmark.circle.fill',
                                android: 'check_circle',
                                web: 'check_circle',
                              }
                            : {
                                ios: 'circle',
                                android: 'radio_button_unchecked',
                                web: 'radio_button_unchecked',
                              }
                        }
                        tone={serviceCode === code ? 'action' : 'secondary'}
                        size={18}
                      />
                      <AppText align="right" variant="label" className="min-w-0 flex-1">
                        {label}
                      </AppText>
                    </Pressable>
                  ))}
                </Accordion.Content>
              </Accordion.Item>
            </Accordion>
          </View>

          <View className="gap-2">
            <ProviderBranchChooser
              branches={branches}
              selectedKey={selectedBranch?.uiKey}
              onSelect={chooseBranch}
            />
            <ProfileSectionTitle title="العيادة التي يعمل فيها" />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`فتح ملف ${doctor.branch}`}
              onPress={openBranch}
              className="flex-row-reverse items-center gap-3 rounded-[15px] border border-border-subtle bg-surface-default p-3"
            >
              <Image
                source={{ uri: DEMO_CLINIC_PHOTOS[0] }}
                className="h-[78px] w-[87px] rounded-[11px] bg-surface-subtle"
                resizeMode="cover"
                accessibilityLabel="صورة توضيحية لعيادة، ليست صورة الفرع الفعلية"
              />
              <View className="min-w-0 flex-1 items-end gap-1">
                <AppText
                  align="right"
                  variant="label"
                  className="w-full font-ui-bold"
                  numberOfLines={2}
                >
                  {selectedBranch?.name ?? doctor.branch}
                </AppText>
                <AppText align="right" variant="caption" className="text-content-secondary">
                  {selectedBranch?.area ?? doctor.area} · حلب
                </AppText>
                <AppText align="right" variant="caption" className="text-content-secondary">
                  صور توضيحية · الموقع والخدمات
                </AppText>
              </View>
              <AppIcon
                name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }}
                tone="secondary"
                size={17}
              />
            </Pressable>
          </View>
        </ScrollView>
        <View className="border-t border-border-subtle bg-surface-default px-4 pb-3 pt-3">
          <View className="mx-auto w-full max-w-[398px]">
            <Button
              className="min-h-[50px] rounded-[12px]"
              label={serviceCode ? 'اختر موعداً' : 'اختر خدمة للحجز'}
              endIcon={{ ios: 'calendar', android: 'event', web: 'event' }}
              onPress={book}
              variant="primary"
            />
          </View>
        </View>
      </View>
    </Screen>
  );
}
