import { Accordion, Chip } from 'heroui-native';
import { View, Linking, Pressable, ScrollView } from 'react-native';
import { ServiceIcon } from '@/shared/components/discovery/service-icon';
import { AppIcon, AppText, Button, Screen, StateView } from '@/shared/components/ui';
import { type AppIconName } from '@/shared/components/ui/app-icon';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ProviderAvatar } from '@/shared/components/discovery/provider-avatar';
import { ProviderPhotoGallery } from '@/shared/components/discovery/provider-photo-gallery';
import { DiscoveryHeader, ScreenCard } from '@/shared/components/discovery/pen-discovery-ui';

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




/** The mock has no canonical branch IDs yet. Group by both displayed name and area. */
function getBranchView(providerId: string) {
  const current = mockProviders.find((provider) => provider.id === providerId);
  if (!current) return undefined;

  const doctors = mockProviders.filter(
    (provider) => provider.branch === current.branch && provider.area === current.area,
  );
  const serviceCodes = [...new Set(doctors.flatMap((provider) => provider.serviceCodes))];

  return {
    name: current.branch,
    area: current.area,
    doctors,
    services: serviceCodes
      .map((code) => ({ code, family: findPenFamily(code) }))
      .filter((item): item is { code: string; family: NonNullable<typeof item.family> } =>
        Boolean(item.family),
      ),
    /** A one-doctor listing is not proof of legal ownership or facility type. */
    singleListedDoctor: doctors.length === 1,
  };
}

type Branch = NonNullable<ReturnType<typeof getBranchView>>;

const rootCanalEquipment: { label: string; icon: AppIconName }[] = [
  { label: 'تصوير موضعي', icon: { ios: 'photo', android: 'image', web: 'image' } },
  {
    label: 'تجهيزات علاج الجذور',
    icon: { ios: 'cross.case', android: 'medical_services', web: 'medical_services' },
  },
  {
    label: 'التعقيم والمتابعة',
    icon: { ios: 'shield', android: 'verified_user', web: 'verified_user' },
  },
];
const generalEquipment: typeof rootCanalEquipment = [
  {
    label: 'تجهيزات الفحص',
    icon: { ios: 'cross.case', android: 'medical_services', web: 'medical_services' },
  },
  {
    label: 'تجهيزات الخدمة',
    icon: { ios: 'wrench.and.screwdriver', android: 'build', web: 'build' },
  },
  {
    label: 'التعقيم والمتابعة',
    icon: { ios: 'shield', android: 'verified_user', web: 'verified_user' },
  },
];

/** Branch service descriptions are sourced from catalog data, never custom fabricated prices. */
function ProviderBranchServices({ branch }: { branch: Branch }) {
  return (
    <View className="gap-2">
      <View className="flex-row-reverse items-center justify-between">
        <AppText align="right" variant="heading-4" className="font-ui-bold">
          الخدمات المتوفرة بالفرع
        </AppText>
        <AppText variant="caption" className="text-content-secondary">
          {branch.services.length} خدمات
        </AppText>
      </View>
      {branch.services.length ? (
        <Accordion
          selectionMode="single"
          isCollapsible
          variant="default"
          className="overflow-hidden rounded-[16px] border border-border-subtle bg-surface-default"
        >
          {branch.services.map(({ code, family }) => (
            <Accordion.Item key={code} value={code}>
              <Accordion.Trigger className="min-h-[65px] flex-row-reverse items-center gap-2.5 px-3 py-2.5">
                <View className="h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-action-subtle">
                  <ServiceIcon serviceId={code} size={29} />
                </View>
                <AppText
                  align="right"
                  variant="label"
                  className="min-w-0 flex-1 font-ui-semibold"
                  numberOfLines={2}
                >
                  {family.title}
                </AppText>
                <Accordion.Indicator />
              </Accordion.Trigger>
              <Accordion.Content className="px-4 pb-4">
                <AppText align="right" variant="label" className="text-content-secondary">
                  {family.description}
                </AppText>
              </Accordion.Content>
            </Accordion.Item>
          ))}
        </Accordion>
      ) : (
        <AppText align="right" variant="caption" className="text-content-secondary">
          تفاصيل الخدمات غير متاحة حالياً.
        </AppText>
      )}
    </View>
  );
}

/** Display-only HeroUI chips. These are illustrative fixture descriptions, NOT verified inventory. */
function ProviderBranchEquipment({ serviceCode }: { serviceCode: string }) {
  const examples = serviceCode === 'root-canal' ? rootCanalEquipment : generalEquipment;

  return (
    <View className="gap-2">
      <AppText align="right" variant="heading-4" className="font-ui-bold">
        تجهيزات الفرع
      </AppText>
      <View className="flex-row-reverse flex-wrap gap-2">
        {examples.map((item) => (
          <Chip
            key={item.label}
            variant="soft"
            color="default"
            size="md"
            className="min-h-[35px] flex-row-reverse items-center gap-1.5"
          >
            <AppIcon name={item.icon} tone="secondary" size={15} />
            <Chip.Label>{item.label}</Chip.Label>
          </Chip>
        ))}
      </View>
      <AppText align="right" variant="caption" className="text-content-secondary">
        التجهيزات المذكورة أمثلة ضمن النموذج، يرجى تأكيد المتوفر منها مع الفرع قبل الحجز.
      </AppText>
    </View>
  );
}

export default function ProviderBranchScreen() {
  const router = useRouter();
  const [mapError, setMapError] = useState(false);
  const {
    providerId,
    serviceCode: requestedServiceCode,
    patientId,
    origin,
    assessmentDraftId,
  } = useLocalSearchParams<{
    providerId?: string;
    serviceCode?: string;
    fromProfile?: string;
    patientId?: string;
    origin?: string;
    assessmentDraftId?: string;
  }>();

  const branch = getBranchView(providerId ?? '');
  const provider = getMockProvider(providerId);
  const serviceCode =
    requestedServiceCode && provider?.serviceCodes.includes(requestedServiceCode)
      ? requestedServiceCode
      : null;
  const doctor = getPenDoctorsForService(serviceCode ?? provider?.serviceCodes[0] ?? '').find(
    (item) => item.id === providerId,
  );

  // We only know branch names and areas from the fixtures; never invent precise coordinates.
  const openBranchOnMap = async () => {
    if (!branch) return;
    setMapError(false);
    try {
      const query = [branch.name, branch.area, 'حلب', 'سوريا'].join('، ');
      await Linking.openURL(
        'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query),
      );
    } catch {
      setMapError(true);
    }
  };

  if (!branch || !doctor) {
    return (
      <Screen>
        <StateView
          actionLabel="العودة للأطباء"
          onAction={() =>
            serviceCode
              ? router.replace({ pathname: '/discover/providers/results', params: { serviceCode } })
              : router.replace('/discover/search')
          }
          title="الفرع غير موجود"
        />
      </Screen>
    );
  }

  const openDoctor = (id: string, fallbackService: string | null) => {
    router.push({
      pathname: '/discover/provider/[providerId]',
      params: {
        providerId: id,
        ...(fallbackService ? { serviceCode: fallbackService } : {}),
        ...(patientId ? { patientId } : {}),
        ...(origin === 'assessment' ? { origin, assessmentDraftId } : {}),
      },
    });
  };
  const selectedDoctorName = doctor.name;

  return (
    <Screen contentClassName="px-0 py-0">
      <DiscoveryHeader
        title="ملف الفرع"
        showShareAction
        shareMessage={`ملف الفرع: ${branch.name} · ${branch.area}، حلب`}
      />
      <View className="min-h-0 flex-1">
        <ScrollView
          className="min-h-0 flex-1"
          contentContainerClassName="mx-auto w-full max-w-[430px] gap-4 px-4 pb-6 pt-3"
          showsVerticalScrollIndicator={false}
        >
          <View className="gap-2">
            <ProviderPhotoGallery />
            <View className="gap-1">
              <AppText align="right" variant="heading-3" className="font-ui-bold">
                {branch.name}
              </AppText>
              <View className="flex-row-reverse items-center gap-1.5">
                <AppIcon
                  name={{ ios: 'mappin', android: 'place', web: 'place' }}
                  tone="secondary"
                  size={16}
                />
                <AppText variant="label" className="text-content-secondary">
                  {branch.area} · حلب
                </AppText>
              </View>
              <AppText align="right" variant="caption" className="text-content-secondary">
                {branch.singleListedDoctor
                  ? 'طبيب واحد مسجّل بهذا الفرع ضمن البيانات الحالية'
                  : `${branch.doctors.length} أطباء مسجلون في هذا الفرع`}
              </AppText>
            </View>
          </View>

          <View className="flex-row-reverse gap-2">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`عرض ${branch.name} على الخريطة`}
              className="min-h-[59px] min-w-0 flex-1 items-center justify-center gap-1 rounded-[12px] border border-border-subtle bg-surface-default px-2"
              onPress={() => void openBranchOnMap()}
            >
              <AppIcon name={{ ios: 'map', android: 'map', web: 'map' }} tone="action" size={20} />
              <AppText variant="caption" className="font-ui-semibold">
                الموقع
              </AppText>
            </Pressable>
            <View className="min-h-[59px] min-w-0 flex-1 items-center justify-center gap-1 rounded-[12px] border border-border-subtle bg-surface-default px-2">
              <AppIcon
                name={{ ios: 'clock', android: 'schedule', web: 'schedule' }}
                tone="secondary"
                size={20}
              />
              <AppText variant="caption" className="text-content-secondary">
                الدوام غير متاح
              </AppText>
            </View>
            <View className="min-h-[59px] min-w-0 flex-1 items-center justify-center gap-1 rounded-[12px] border border-border-subtle bg-surface-default px-2">
              <AppIcon
                name={{ ios: 'phone', android: 'call', web: 'call' }}
                tone="secondary"
                size={20}
              />
              <AppText variant="caption" className="text-content-secondary">
                الرقم غير متاح
              </AppText>
            </View>
          </View>

          <View className="gap-2">
            <AppText align="right" variant="heading-4" className="font-ui-bold">
              عن الفرع
            </AppText>
            <AppText align="right" variant="label" className="text-content-secondary">
              {branch.name} في منطقة {branch.area}. يمكنك استعراض الخدمات والأطباء المسجلين ضمن
              بيانات النموذج، وتأكيد تفاصيل المكان والتجهيزات عند التواصل مع الفرع.
            </AppText>
          </View>

          <View className="gap-2 rounded-[13px] bg-surface-subtle p-3">
            <View className="flex-row-reverse items-start gap-2">
              <AppIcon
                name={{ ios: 'info.circle', android: 'info_outline', web: 'info_outline' }}
                size={17}
                tone="secondary"
              />
              <View className="min-w-0 flex-1 gap-1">
                <AppText align="right" variant="label" className="font-ui-semibold">
                  حالة بيانات الفرع
                </AppText>
                <AppText align="right" variant="caption" className="text-content-secondary">
                  تاريخ آخر تحقق معتمد: غير متاح. الصور والتجهيزات الظاهرة أمثلة وليست توثيقاً لفرع
                  فعلي.
                </AppText>
                <AppText align="right" variant="caption" className="text-content-secondary">
                  تعليمات الوصول وتجهيزات الإتاحة وساعات الدوام الموثقة بانتظار بيانات العيادة.
                </AppText>
                {serviceCode ? (
                  <AppText align="right" variant="caption" className="text-content-secondary">
                    توفر الخدمة في هذا الفرع معروض للتجربة فقط؛ يُعاد التحقق من أهلية الفرع عند
                    الحجز.
                  </AppText>
                ) : null}
              </View>
            </View>
          </View>

          <ProviderBranchServices branch={branch} />
          {serviceCode ? <ProviderBranchEquipment serviceCode={serviceCode} /> : null}

          <View className="gap-2">
            <AppText align="right" variant="heading-4" className="font-ui-bold">
              {branch.singleListedDoctor ? 'الطبيب في هذا الفرع' : 'الأطباء في هذا الفرع'}
            </AppText>
            {branch.singleListedDoctor ? (
              <ScreenCard className="gap-2 rounded-[15px] p-3">
                <View className="flex-row-reverse items-center gap-3">
                  <ProviderAvatar providerId={branch.doctors[0]!.id} size={56} />
                  <View className="min-w-0 flex-1 items-end gap-1">
                    <AppText align="right" variant="label" className="w-full font-ui-bold">
                      {branch.doctors[0]!.name}
                    </AppText>
                    <AppText
                      align="right"
                      variant="caption"
                      className="w-full text-content-secondary"
                    >
                      {branch.doctors[0]!.specialty}
                    </AppText>
                    <AppText
                      align="right"
                      variant="caption"
                      className="w-full text-content-secondary"
                    >
                      الطبيب المدرج في هذا الفرع
                    </AppText>
                  </View>
                </View>
              </ScreenCard>
            ) : (
              <View className="gap-2">
                {branch.doctors.map((item) => {
                  const itemService =
                    serviceCode && item.serviceCodes.includes(serviceCode) ? serviceCode : null;
                  return (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`عرض ملف ${item.name}`}
                      onPress={() => openDoctor(item.id, itemService)}
                      key={item.id}
                      className="min-h-[83px] flex-row-reverse items-center gap-3 rounded-[14px] border border-border-subtle bg-surface-default p-3"
                    >
                      <ProviderAvatar providerId={item.id} size={55} />
                      <View className="min-w-0 flex-1 items-end gap-1">
                        <AppText align="right" variant="label" className="w-full font-ui-bold">
                          {item.name}
                        </AppText>
                        <AppText
                          align="right"
                          variant="caption"
                          className="w-full text-content-secondary"
                        >
                          {item.specialty}
                        </AppText>
                      </View>
                      <AppIcon
                        name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }}
                        tone="secondary"
                        size={17}
                      />
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>

          <View className="gap-2">
            <AppText align="right" variant="heading-4" className="font-ui-bold">
              الموقع والعنوان
            </AppText>
            <ScreenCard className="gap-2 rounded-[15px] p-3">
              <View className="flex-row-reverse items-start gap-2">
                <View className="h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-action-subtle">
                  <AppIcon
                    name={{ ios: 'mappin.and.ellipse', android: 'place', web: 'place' }}
                    tone="action"
                    size={21}
                  />
                </View>
                <View className="min-w-0 flex-1 items-end gap-1">
                  <AppText align="right" variant="label" className="font-ui-semibold">
                    {branch.area} · حلب
                  </AppText>
                  <AppText align="right" variant="caption" className="text-content-secondary">
                    العنوان التفصيلي والإحداثيات غير متوفرة حالياً.
                  </AppText>
                </View>
              </View>
              <Button
                label="البحث عن الفرع على الخريطة"
                variant="outline"
                size="compact"
                onPress={() => void openBranchOnMap()}
              />
              <AppText align="right" variant="caption" className="text-content-secondary">
                تُفتح نتائج بحث حسب اسم الفرع والمنطقة، وليس دبوس موقع مؤكد.
              </AppText>
              {mapError ? (
                <AppText align="right" variant="caption" className="text-tone-danger-text">
                  تعذّر فتح الخريطة، تأكد من الاتصال وجرّب مرة ثانية.
                </AppText>
              ) : null}
            </ScreenCard>
          </View>
        </ScrollView>

        <View className="border-t border-border-subtle bg-surface-default px-4 pb-3 pt-3">
          <View className="mx-auto w-full max-w-[398px] gap-1">
            <Button
              label={serviceCode ? `احجز مع ${selectedDoctorName}` : 'اختر خدمة للحجز'}
              endIcon={{ ios: 'calendar', android: 'event', web: 'event' }}
              className="min-h-[50px] rounded-[12px]"
              onPress={() =>
                router.push({
                  pathname: serviceCode ? '/booking/slots' : '/discover/provider/[providerId]',
                  params: {
                    providerId: doctor.id,
                    ...(serviceCode ? { serviceCode } : {}),
                    ...(patientId ? { patientId } : {}),
                    ...(origin === 'assessment' ? { origin, assessmentDraftId } : {}),
                  },
                })
              }
              variant="primary"
            />
            {!branch.singleListedDoctor ? (
              <AppText align="center" variant="caption" className="text-content-secondary">
                الحجز مع الطبيب المختار، وليس مع جميع أطباء الفرع.
              </AppText>
            ) : null}
          </View>
        </View>
      </View>
    </Screen>
  );
}
