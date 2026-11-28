import { EmptyState, AppIcon, AppText, Button, Screen } from '@/shared/components/ui';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DiscoveryHeader } from '@/shared/components/discovery/pen-discovery-ui';
import { DiscoverAppliedFilterChips } from '@/shared/components/discovery/discover-applied-filter-chips';
import { DiscoverDoctorResultCard } from '@/shared/components/discovery/discover-doctor-result-card';
import { DoctorGradeTabs } from '@/shared/components/discovery/doctor-grade-tabs';
import { matchesDoctorGrade, type DoctorGradeTab } from '@/shared/utils/discovery/doctor-classification';
import { DiscoverFilterSheet } from '@/shared/components/discovery/discover-filter-sheet';
import { ProviderComparisonBar } from '@/shared/components/discovery/provider-comparison-bar';
import { ProviderSelectedServiceSummary } from '@/shared/components/discovery/provider-selected-service-summary';
import { providerAdvancedOptions } from '@/shared/components/discovery/provider-advanced-filter-options';
import { useCareDrafts } from '@/shared/state/care-draft-provider';


import { matchesDiscoveryFilters, priceLimitsForService, selectedDiscoveryAreas, type DiscoveryFilterSelection, type PriceRange } from '@/shared/utils/discovery/discover-filters';
import { useDiscoverySession } from '@/shared/state/discovery-session-store';
import { filterMockProviders, defaultProviderFilters, type ProviderFilterFlags } from '@/shared/utils/discovery/provider-filters';
import { type AppliedFilterItem } from '@/shared/components/filters/applied-filter-chips';
import { providerSortChoices, sortServiceDoctors, type ProviderResultSort } from '@/shared/utils/discovery/provider-sort';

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


function ProviderResultsEmptyState({
  hasServiceDoctors,
  hasFilters,
  onClearFilters,
  onExploreCheckup,
  onExploreServices,
  isCheckup,
}: {
  hasServiceDoctors: boolean;
  hasFilters: boolean;
  onClearFilters: () => void;
  onExploreCheckup: () => void;
  onExploreServices: () => void;
  isCheckup: boolean;
}) {
  const title = !hasServiceDoctors
    ? 'ما في أطباء مسجلين لهالخدمة حالياً'
    : hasFilters
      ? 'ما لقينا أطباء حسب الفلاتر المختارة'
      : 'ما في أطباء لعرضهم حالياً';
  const description = !hasServiceDoctors
    ? 'ما لقينا أطباء للخدمة المختارة حالياً. جرّب خدمة أخرى أو غيّر التصفية.'
    : hasFilters
      ? 'جرّب تخفف الشروط أو تمسح الفلاتر لتشوف جميع أطباء الخدمة.'
      : 'جرّب خدمة ثانية أو ارجع لاكتشاف الخدمات.';

  return (
    <EmptyState
      title={title}
      description={description}
      icon={{ ios: 'magnifyingglass', android: 'search', web: 'search' }}
      actionLabel={
        hasServiceDoctors && hasFilters
          ? 'مسح الفلاتر وعرض الأطباء'
          : isCheckup
            ? 'استكشف الخدمات'
            : 'عرض أطباء الفحص العام'
      }
      onAction={
        hasServiceDoctors && hasFilters
          ? onClearFilters
          : isCheckup
            ? onExploreServices
            : onExploreCheckup
      }
    />
  );
}

type AppliedProviderFilters = {
  discovery: DiscoveryFilterSelection;
  advanced: ProviderFilterFlags;
  sort: ProviderResultSort;
};

const emptySelection: DiscoveryFilterSelection = {
  area: 'كل المناطق',
  areas: [],
  priceRange: null,
};

type ProviderResultParams = {
  serviceCode?: string;
  patientId?: string;
  origin?: string;
  assessmentDraftId?: string;
  area?: string;
  areas?: string;
  minPrice?: string;
  maxPrice?: string;
};

function initialAppliedFilters(params: ProviderResultParams): AppliedProviderFilters {
  const min = params.minPrice === undefined ? NaN : Number(params.minPrice);
  const max = params.maxPrice === undefined ? NaN : Number(params.maxPrice);
  const priceRange: PriceRange | null =
    Number.isFinite(min) && Number.isFinite(max) && min >= 0 && max >= min ? [min, max] : null;
  return {
    discovery: {
      area: params.area ?? 'كل المناطق',
      ...(params.areas !== undefined ? { areas: params.areas.split('|').filter(Boolean) } : {}),
      priceRange,
    },
    advanced: { ...defaultProviderFilters },
    sort: 'default',
  };
}

/** The list is always unfiltered on first entry unless explicit route filters were supplied. */
export default function ProviderResultsScreen() {
  const params = useLocalSearchParams<ProviderResultParams>();
  const serviceCode = params.serviceCode?.trim() || 'dental-checkup';
  return <ProviderResultsContent key={serviceCode} serviceCode={serviceCode} params={params} />;
}

function ProviderResultsContent({
  serviceCode,
  params,
}: {
  serviceCode: string;
  params: ProviderResultParams;
}) {
  const router = useRouter();
  const { saveDraft, hydrated } = useCareDrafts();
  const insets = useSafeAreaInsets();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [showAllDoctors, setShowAllDoctors] = useState(false);
  const [gradeTab, setGradeTab] = useState<DoctorGradeTab>('all');
  const [applied, setApplied] = useState<AppliedProviderFilters>(() =>
    initialAppliedFilters(params),
  );
  const getServiceState = useDiscoverySession((state) => state.getServiceState);
  const toggleComparisonProvider = useDiscoverySession((state) => state.toggleComparisonProvider);
  useDiscoverySession((state) => state.serviceStates);
  const serviceState = getServiceState(serviceCode);

  const allDoctors = getPenDoctorsForService(serviceCode);
  const doctorById = new Map(allDoctors.map((doctor) => [doctor.id, doctor]));
  const eligibleProviders = filterMockProviders(
    getMockProviders(serviceCode),
    serviceCode,
    'كل المناطق',
    applied.advanced,
  ).filter((provider) => matchesDiscoveryFilters(provider, applied.discovery, serviceCode));
  const matchingDoctors = eligibleProviders.flatMap((provider) => {
    const doctor = doctorById.get(provider.id);
    return doctor ? [doctor] : [];
  });
  const doctors = sortServiceDoctors(matchingDoctors, applied.sort, serviceCode);
  const activeTab = gradeTab;
  const visibleDoctors =
    activeTab === 'all'
      ? doctors
      : doctors.filter((doctor) => {
          const provider = getMockProvider(doctor.id);
          return Boolean(provider && matchesDoctorGrade(provider, activeTab));
        });
  const noServiceDoctors = allDoctors.length === 0;
  const areas = selectedDiscoveryAreas(applied.discovery);
  const activeAdvancedOptions = providerAdvancedOptions.filter(
    (option) => applied.advanced[option.key],
  );
  const filtersActive = Boolean(
    areas.length || applied.discovery.priceRange || activeAdvancedOptions.length,
  );
  const hasSort = applied.sort !== 'default';
  const selectionActive = filtersActive || hasSort;
  // Keep previously chosen doctors in the comparison even when filters hide their cards.
  const selection = serviceState.comparisonProviderIds;
  const maxReached = selection.length >= 3;
  const serviceTitle = findPenFamily(serviceCode)?.title ?? 'الخدمة المطلوبة';
  useEffect(() => {
    if (hydrated && params.origin === 'assessment' && params.assessmentDraftId) {
      void saveDraft({
        id: params.assessmentDraftId,
        kind: 'assessment',
        title: 'اختيار طبيب للفحص الأولي',
        detail: 'باقي تختار الطبيب والموعد المناسب',
        route: '/discover/providers/results',
        params: {
          serviceCode,
          origin: 'assessment',
          assessmentDraftId: params.assessmentDraftId,
          ...(params.patientId ? { patientId: params.patientId } : {}),
        },
      });
    }
  }, [hydrated, params.origin, params.assessmentDraftId, params.patientId, serviceCode, saveDraft]);

  const resetFilters = () => {
    setApplied({
      discovery: { ...emptySelection },
      advanced: { ...defaultProviderFilters },
      sort: 'default',
    });
  };
  const advancedChips: AppliedFilterItem[] = activeAdvancedOptions.map((option) => ({
    key: option.key,
    label: option.label,
    onRemove: () =>
      setApplied((previous) => ({
        ...previous,
        advanced: { ...previous.advanced, [option.key]: false },
      })),
  }));
  const sortChips: AppliedFilterItem[] = hasSort
    ? [
        {
          key: 'sort',
          label:
            providerSortChoices.find((choice) => choice.value === applied.sort)?.label ?? 'الترتيب',
          onRemove: () => setApplied((previous) => ({ ...previous, sort: 'default' })),
        },
      ]
    : [];

  return (
    <Screen contentClassName="px-0 py-0">
      <DiscoveryHeader title="الأطباء المناسبون" />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerClassName="mx-auto w-full max-w-[430px] gap-4 px-4 pt-3"
        contentContainerStyle={{ paddingBottom: selection.length ? 112 : 36 }}
        showsVerticalScrollIndicator={false}
      >
        <ProviderSelectedServiceSummary serviceCode={serviceCode} title={serviceTitle} />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="تصفية الأطباء وترتيب النتائج"
          className={
            'min-h-[48px] flex-row-reverse items-center justify-center gap-2 rounded-[13px] border px-3 ' +
            (selectionActive
              ? 'border-action-primary bg-action-subtle'
              : 'border-border-subtle bg-surface-default')
          }
          onPress={() => setFiltersOpen(true)}
        >
          <AppIcon
            name={{ ios: 'slider.horizontal.3', android: 'tune', web: 'tune' }}
            size={20}
            tone="action"
          />
          <AppText variant="label" className="font-ui-semibold">
            تصفية وترتيب النتائج
          </AppText>
          {selectionActive ? <View className="h-2 w-2 rounded-full bg-action-primary" /> : null}
        </Pressable>

        <DiscoverAppliedFilterChips
          selection={applied.discovery}
          onChange={(discovery) => setApplied((previous) => ({ ...previous, discovery }))}
          extraItems={[...advancedChips, ...sortChips]}
          onClearAll={resetFilters}
        />

        {params.origin === 'assessment' && params.assessmentDraftId ? (
          <View className="px-1">
            <Button
              label="إكمال اختيار الطبيب لاحقاً"
              variant="outline"
              onPress={async () => {
                const saved = await saveDraft({
                  id: params.assessmentDraftId!,
                  kind: 'assessment',
                  title: 'اختيار طبيب للفحص الأولي',
                  detail: 'بانتظار اختيار الطبيب والموعد',
                  route: '/discover/providers/results',
                  params: {
                    serviceCode,
                    origin: 'assessment',
                    assessmentDraftId: params.assessmentDraftId!,
                    ...(params.patientId ? { patientId: params.patientId } : {}),
                  },
                });
                if (saved) router.replace({ pathname: '/(tabs)/care', params: { tab: 'cases' } });
              }}
            />
          </View>
        ) : null}
        <DoctorGradeTabs value={activeTab} onChange={setGradeTab} />
        <View className="flex-row-reverse items-center justify-between gap-2">
          <AppText align="right" variant="heading-4" className="font-ui-bold">
            النتائج ({visibleDoctors.length})
          </AppText>
        </View>
        {visibleDoctors.length ? (
          <View className="gap-3">
            {(showAllDoctors || selectionActive ? visibleDoctors : visibleDoctors.slice(0, 4)).map(
              (doctor) => (
                <DiscoverDoctorResultCard
                  key={doctor.id}
                  doctor={doctor}
                  serviceCode={serviceCode}
                  patientId={params.patientId}
                  origin={params.origin}
                  assessmentDraftId={params.assessmentDraftId}
                  selected={selection.includes(doctor.id)}
                  disabled={maxReached && !selection.includes(doctor.id)}
                  onToggle={() => toggleComparisonProvider(serviceCode, doctor.id)}
                />
              ),
            )}
            {visibleDoctors.length > 4 && !showAllDoctors && !selectionActive ? (
              <Pressable
                accessibilityRole="button"
                className="min-h-[52px] items-center justify-center rounded-[13px] border border-action-primary bg-action-subtle px-3"
                onPress={() => setShowAllDoctors(true)}
              >
                <AppText variant="label" className="font-ui-bold text-content-link">
                  إظهار المزيد من الأطباء
                </AppText>
                <AppText variant="caption" className="text-content-secondary">
                  لنتائج أنسب إلك، فيك تستخدم التصفية حسب المنطقة والسعر.
                </AppText>
              </Pressable>
            ) : null}
          </View>
        ) : activeTab !== 'all' ? (
          <EmptyState
            title="لا يوجد أطباء ضمن هذا التصنيف"
            description="جرّب تصنيفاً آخر أو اعرض جميع أطباء الخدمة."
            actionLabel="عرض جميع التصنيفات"
            onAction={() => setGradeTab('all')}
            icon={{ ios: 'magnifyingglass', android: 'search', web: 'search' }}
          />
        ) : (
          <ProviderResultsEmptyState
            hasServiceDoctors={!noServiceDoctors}
            hasFilters={filtersActive}
            onClearFilters={resetFilters}
            isCheckup={serviceCode === 'dental-checkup'}
            onExploreCheckup={() =>
              router.push({
                pathname: '/discover/providers/results',
                params: { serviceCode: 'dental-checkup' },
              })
            }
            onExploreServices={() => router.push('/discover')}
          />
        )}
      </ScrollView>

      <ProviderComparisonBar
        count={selection.length}
        bottom={Math.max(insets.bottom, 12)}
        onCompare={() => {
          if (selection.length < 2) return;
          router.push({
            pathname: '/discover/providers/compare',
            params: {
              providerIds: selection.join(','),
              serviceCode,
              ...(params.patientId ? { patientId: params.patientId } : {}),
              ...(params.origin === 'assessment'
                ? { origin: params.origin, assessmentDraftId: params.assessmentDraftId }
                : {}),
            },
          });
        }}
      />

      <DiscoverFilterSheet
        open={filtersOpen}
        onOpenChange={setFiltersOpen}
        selection={applied.discovery}
        providerFilters={applied.advanced}
        providerSort={applied.sort}
        onApply={(discovery, advanced, sort) => {
          setApplied({
            discovery,
            advanced: advanced ?? { ...defaultProviderFilters },
            sort: sort ?? 'default',
          });
        }}
        limits={priceLimitsForService(serviceCode)}
      />
    </Screen>
  );
}
