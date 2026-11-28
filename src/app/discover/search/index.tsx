import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Image, View, useWindowDimensions, FlatList, Keyboard, Pressable } from 'react-native';
import Animated, { Easing, ReduceMotion, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { AppText, EmptyState, AppIcon, Screen, SearchField } from '@/shared/components/ui';
import { DiscoverDoctorResultCard } from '@/shared/components/discovery/discover-doctor-result-card';
import { DoctorGradeTabs } from '@/shared/components/discovery/doctor-grade-tabs';
import { matchesDoctorGrade, type DoctorGradeTab } from '@/shared/utils/discovery/doctor-classification';


import { matchingPricedServices, matchesDiscoveryFilters, matchesSelectedCatalogService, type DiscoveryFilterSelection, selectedDiscoveryAreas } from '@/shared/utils/discovery/discover-filters';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DiscoveryHeader } from '@/shared/components/discovery/pen-discovery-ui';
import { useDiscoverySession } from '@/shared/state/discovery-session-store';
import { ProviderComparisonBar } from '@/shared/components/discovery/provider-comparison-bar';
import { AssessmentEntryCard } from '@/shared/components/assessment/assessment-entry-card';
import { AppHeader } from '@/shared/components/navigation';
import { DiscoverFilterSheet } from '@/shared/components/discovery/discover-filter-sheet';
import { DiscoverAppliedFilterChips } from '@/shared/components/discovery/discover-applied-filter-chips';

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
