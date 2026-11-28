import { Card as HeroCard } from 'heroui-native';
import { ProviderAvatar } from '@/shared/components/discovery/provider-avatar';
import { Pressable, View, ScrollView, useWindowDimensions } from 'react-native';
import { AppIcon, AppText, Button, Screen, StateView } from '@/shared/components/ui';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { ProviderSelectedServiceSummary } from '@/shared/components/discovery/provider-selected-service-summary';
import { DiscoveryHeader } from '@/shared/components/discovery/pen-discovery-ui';

import { useDiscoverySession } from '@/shared/state/discovery-session-store';

import { getMockProviderPresentation, getEligibilityDisplay, getVerificationDisplay } from '@/shared/utils/discovery/provider-presentation';
import { getDoctorClassification } from '@/shared/utils/discovery/doctor-classification';
import type { AppIconName } from '@/shared/components/ui/app-icon';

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


type ComparisonDoctor = ReturnType<typeof getPenDoctorsForService>[number];

type ComparisonRowKey =
  | 'rating'
  | 'scientific'
  | 'pricing'
  | 'protection'
  | 'eligibility'
  | 'verification'
  | 'distance'
  | 'price'
  | 'appointment'
  | 'clinic'
  | 'included'
  | 'conditions';

/** Shared dimensions keep every doctor aligned with its fixed criterion label. */
const comparisonHeaderHeight = 200;
const comparisonRowDefinitions: readonly {
  key: ComparisonRowKey;
  label: string;
  height: number;
  icon: AppIconName;
}[] = [
  {
    key: 'rating',
    label: 'التقييم',
    height: 86,
    icon: { ios: 'star', android: 'star', web: 'star' },
  },
  {
    key: 'scientific',
    label: 'التصنيف العلمي',
    height: 100,
    icon: { ios: 'seal', android: 'workspace_premium', web: 'workspace_premium' },
  },
  {
    key: 'pricing',
    label: 'الفئة السعرية',
    height: 87,
    icon: { ios: 'creditcard', android: 'payments', web: 'payments' },
  },
  {
    key: 'protection',
    label: 'مستوى الحماية',
    height: 107,
    icon: { ios: 'shield', android: 'verified_user', web: 'verified_user' },
  },
  {
    key: 'eligibility',
    label: 'الأهلية',
    height: 103,
    icon: { ios: 'checkmark.seal', android: 'verified', web: 'verified' },
  },
  {
    key: 'verification',
    label: 'آخر تحقق',
    height: 95,
    icon: { ios: 'calendar', android: 'event', web: 'event' },
  },
  {
    key: 'distance',
    label: 'المسافة',
    height: 88,
    icon: { ios: 'location', android: 'place', web: 'place' },
  },
  {
    key: 'price',
    label: 'سعر الخدمة',
    height: 99,
    icon: { ios: 'creditcard', android: 'payments', web: 'payments' },
  },
  {
    key: 'appointment',
    label: 'أقرب موعد',
    height: 105,
    icon: { ios: 'calendar', android: 'event', web: 'event' },
  },
  {
    key: 'clinic',
    label: 'العيادة والمنطقة',
    height: 100,
    icon: { ios: 'building.2', android: 'business', web: 'business' },
  },
  {
    key: 'included',
    label: 'يشمل السعر',
    height: 118,
    icon: { ios: 'doc.text', android: 'description', web: 'description' },
  },
  {
    key: 'conditions',
    label: 'الملاحظات',
    height: 116,
    icon: { ios: 'info.circle', android: 'info', web: 'info' },
  },
] as const;

/** Use only service-scoped provider facts, never generated or generic prices. */
function getComparisonFacts(doctor: ComparisonDoctor, serviceCode: string | null) {
  const provider = getMockProvider(doctor.id);
  const price = provider
    ? serviceCode
      ? getMockProviderPriceFact(provider, serviceCode)
      : undefined
    : undefined;

  const presentation =
    provider && serviceCode ? getMockProviderPresentation(provider, serviceCode) : null;
  const classification = provider ? getDoctorClassification(provider) : null;

  const priceType = !serviceCode
    ? 'حدد الخدمة لعرض السعر'
    : !price
      ? 'السعر غير متاح'
      : price.mode === 'range'
        ? 'نطاق تقريبي'
        : price.mode === 'requires-plan'
          ? 'يتحدد بعد الفحص'
          : price.mode === 'free'
            ? 'خدمة مجانية حسب البيانات'
            : 'سعر معلن ضمن النموذج';

  return {
    initials: provider?.initials ?? 'د',
    scientific: classification?.scientificLabel ?? 'قيد التقييم',
    pricing: classification?.pricingLabel ?? 'غير محددة',
    protection: classification?.protectionLabel ?? 'غير مفعّلة',
    eligibility: presentation ? getEligibilityDisplay(presentation) : 'حسب الخدمة',
    verification: presentation
      ? getVerificationDisplay(presentation)
      : (provider?.assessmentFreshnessLabel ?? '—'),
    distance:
      presentation?.distanceKm != null
        ? presentation.distanceKm.toFixed(1) + ' كم'
        : provider
          ? getMockProviderDistanceKm(provider).toFixed(1) + ' كم'
          : '—',
    rating: provider?.reviews ? provider.rating.toFixed(1) : '—',
    reviews: provider?.reviews ? `${provider.reviews} تقييم` : 'لا توجد تقييمات',
    price: serviceCode ? doctor.price : 'حسب الخدمة المختارة',
    priceType,
    appointment: serviceCode ? doctor.next : 'بحسب الخدمة المختارة',
    clinic: doctor.branch,
    area: doctor.area,
    included: serviceCode
      ? (price?.includesSummary ?? 'التفاصيل تُراجع مع الطبيب بعد الفحص.')
      : (provider?.serviceCodes.map((code) => findPenFamily(code)?.title ?? code).join('، ') ??
        'الخدمات حسب الطبيب'),
    conditions: serviceCode
      ? (price?.extraCostSummary ?? 'الشروط والتكلفة النهائية تُراجع عند الحجز.')
      : 'حدد الخدمة من الفلاتر لمقارنة الأسعار وبنود العلاج بدقة.',
  };
}

function ComparisonValue({
  kind,
  facts,
}: {
  kind: ComparisonRowKey;
  facts: ReturnType<typeof getComparisonFacts>;
}) {
  if (kind === 'rating') {
    return (
      <View className="items-center gap-1">
        <View className="flex-row items-center gap-1">
          <AppIcon
            name={{ ios: 'star.fill', android: 'star', web: 'star' }}
            size={17}
            tone="action"
          />
          <AppText variant="body-strong" className="font-ui-bold">
            {facts.rating}
          </AppText>
        </View>
        <AppText align="center" variant="caption" className="text-content-secondary">
          {facts.reviews}
        </AppText>
      </View>
    );
  }

  const primary =
    kind === 'scientific'
      ? facts.scientific
      : kind === 'pricing'
        ? facts.pricing
        : kind === 'protection'
          ? facts.protection
          : kind === 'eligibility'
            ? facts.eligibility
            : kind === 'verification'
              ? facts.verification
              : kind === 'distance'
                ? facts.distance
                : kind === 'price'
                  ? facts.price
                  : kind === 'appointment'
                    ? facts.appointment
                    : kind === 'clinic'
                      ? facts.clinic
                      : kind === 'included'
                        ? facts.included
                        : facts.conditions;
  const secondary =
    kind === 'price'
      ? facts.priceType
      : kind === 'appointment'
        ? 'بحاجة لتأكيد العيادة'
        : kind === 'clinic'
          ? facts.area
          : undefined;

  return (
    <View className="w-full items-center gap-1">
      <AppText
        align="center"
        variant={kind === 'price' ? 'label' : 'caption'}
        className={kind === 'price' ? 'font-ui-bold' : 'font-ui-medium'}
        numberOfLines={
          kind === 'included' || kind === 'conditions' || kind === 'eligibility' ? 4 : 3
        }
      >
        {primary}
      </AppText>
      {secondary ? (
        <AppText
          align="center"
          variant="caption"
          className="text-content-secondary"
          numberOfLines={2}
        >
          {secondary}
        </AppText>
      ) : null}
    </View>
  );
}

/** Sticky doctor heading. The remove control gets its own place beside the avatar. */
function ProviderComparisonDoctorHeader({
  doctor,
  width,
  onRemove,
  onViewProfile,
  onChoose,
}: {
  doctor: ComparisonDoctor;
  width: number;
  onRemove: () => void;
  onViewProfile: () => void;
  onChoose: () => void;
}) {
  return (
    <HeroCard
      variant="default"
      style={{ width, height: comparisonHeaderHeight }}
      className="rounded-[15px] border border-border-subtle bg-surface-default px-2 py-2.5"
    >
      <View className="w-full items-center gap-1.5">
        <View className="w-full flex-row items-center justify-between">
          <View className="h-8 w-8" />
          <ProviderAvatar providerId={doctor.id} size={44} />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={'إزالة ' + doctor.name + ' من المقارنة'}
            hitSlop={5}
            className="h-8 w-8 items-center justify-center rounded-full border border-border-subtle bg-surface-subtle"
            onPress={onRemove}
          >
            <AppIcon
              name={{ ios: 'xmark', android: 'close', web: 'close' }}
              tone="secondary"
              size={15}
            />
          </Pressable>
        </View>
        <AppText align="center" variant="label" className="w-full font-ui-bold" numberOfLines={2}>
          {doctor.name}
        </AppText>
        <AppText
          align="center"
          variant="caption"
          className="w-full text-content-secondary"
          numberOfLines={2}
        >
          {doctor.specialty}
        </AppText>
        <View className="w-full gap-1.5 pt-1">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={'عرض ملف ' + doctor.name}
            className="min-h-[38px] flex-row-reverse items-center justify-center gap-1 rounded-[10px] border border-action-primary/55 bg-surface-default px-1.5"
            onPress={onViewProfile}
          >
            <AppIcon
              name={{ ios: 'person.crop.circle', android: 'account_circle', web: 'account_circle' }}
              size={16}
              tone="action"
            />
            <AppText
              align="center"
              variant="caption"
              className="font-ui-semibold text-content-link"
            >
              عرض الملف
            </AppText>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={'اختيار ' + doctor.name + ' للحجز'}
            className="min-h-[38px] items-center justify-center rounded-[10px] bg-action-primary px-1"
            onPress={onChoose}
          >
            <AppText
              align="center"
              variant="caption"
              className="font-ui-bold text-content-on-action"
            >
              اختيار الطبيب
            </AppText>
          </Pressable>
        </View>
      </View>
    </HeroCard>
  );
}

/** Values alone scroll vertically; the doctor heading always stays visible. */
function ProviderComparisonDoctorRows({
  doctor,
  serviceCode,
  width,
}: {
  doctor: ComparisonDoctor;
  serviceCode: string | null;
  width: number;
}) {
  const facts = getComparisonFacts(doctor, serviceCode);
  return (
    <View style={{ width }} className="gap-2">
      {comparisonRowDefinitions.map((row) => (
        <View
          key={row.key}
          style={{ height: row.height }}
          className="items-center justify-center rounded-[11px] border border-border-subtle bg-surface-subtle px-1.5 py-2"
        >
          <ComparisonValue kind={row.key} facts={facts} />
        </View>
      ))}
    </View>
  );
}

const columnGap = 8;
const maxScreenWidth = 430;

/** One horizontal owner for all doctor cards prevents competing scroll events and screen shaking. */
function ProviderComparisonGrid({
  doctors,
  serviceCode,
  onRemove,
  onViewProfile,
  onChoose,
}: {
  doctors: readonly ComparisonDoctor[];
  serviceCode: string | null;
  onRemove: (providerId: string) => void;
  onViewProfile: (providerId: string) => void;
  onChoose: (providerId: string) => void;
}) {
  const { width: screenWidth } = useWindowDimensions();
  const labelWidth = screenWidth <= 340 ? 62 : 74;
  const contentWidth = Math.min(screenWidth, maxScreenWidth) - 32;
  const doctorViewport = Math.max(0, contentWidth - labelWidth - columnGap);
  const doctorWidth = Math.max(95, Math.floor((doctorViewport - columnGap) / 2));
  const requiresScroll =
    doctorWidth * doctors.length + columnGap * (doctors.length - 1) > doctorViewport;

  return (
    <ScrollView
      className="min-h-0 flex-1"
      nestedScrollEnabled
      directionalLockEnabled
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator
      accessibilityLabel="معايير مقارنة الأطباء"
    >
      <View className="flex-row-reverse items-start gap-2 pb-2">
        <View style={{ width: labelWidth }} className="shrink-0 gap-2">
          <View
            style={{ height: comparisonHeaderHeight }}
            className="items-center justify-center gap-2 rounded-[13px] bg-action-subtle px-1"
          >
            <AppIcon
              name={{ ios: 'person.2', android: 'group', web: 'group' }}
              size={22}
              tone="action"
            />
            <AppText align="center" variant="caption" className="font-ui-bold">
              الأطباء
            </AppText>
            {requiresScroll ? (
              <AppText align="center" variant="caption" className="text-content-secondary">
                اسحب أفقياً
              </AppText>
            ) : null}
          </View>
          {comparisonRowDefinitions.map((row) => (
            <View
              key={row.key}
              style={{ height: row.height }}
              className="items-center justify-center gap-1 rounded-[11px] bg-action-subtle px-1"
            >
              <AppIcon name={row.icon} size={18} tone="action" />
              <AppText
                align="center"
                variant="caption"
                className="font-ui-semibold"
                numberOfLines={3}
              >
                {row.label}
              </AppText>
            </View>
          ))}
        </View>
        <ScrollView
          horizontal
          nestedScrollEnabled
          directionalLockEnabled
          scrollEnabled={requiresScroll}
          bounces={false}
          overScrollMode="never"
          showsHorizontalScrollIndicator={requiresScroll}
          style={{ width: doctorViewport, flexGrow: 0, flexShrink: 0 }}
          accessibilityLabel="اسحب أفقياً لمشاهدة بقية الأطباء"
        >
          <View className="flex-row-reverse items-start gap-2">
            {doctors.map((doctor) => (
              <View key={doctor.id} style={{ width: doctorWidth }} className="gap-2">
                <ProviderComparisonDoctorHeader
                  doctor={doctor}
                  width={doctorWidth}
                  onRemove={() => onRemove(doctor.id)}
                  onViewProfile={() => onViewProfile(doctor.id)}
                  onChoose={() => onChoose(doctor.id)}
                />
                <ProviderComparisonDoctorRows
                  doctor={doctor}
                  serviceCode={serviceCode}
                  width={doctorWidth}
                />
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
    </ScrollView>
  );
}

export default function ProviderComparisonScreen() {
  const router = useRouter();
  const {
    providerIds,
    serviceCode: requestedServiceCode,
    patientId,
    origin,
    assessmentDraftId,
    fromSearch,
  } = useLocalSearchParams<{
    providerIds?: string;
    serviceCode?: string;
    patientId?: string;
    origin?: string;
    assessmentDraftId?: string;
    fromSearch?: 'tab' | 'search' | 'favorites' | 'doctors';
  }>();
  const serviceCode = requestedServiceCode?.trim() || null;
  const getServiceState = useDiscoverySession((state) => state.getServiceState);
  const setComparisonProviders = useDiscoverySession((state) => state.setComparisonProviders);
  const setCatalogComparison = useDiscoverySession((state) => state.setCatalogComparison);
  const setDoctorBrowseComparison = useDiscoverySession((state) => state.setDoctorBrowseComparison);
  useDiscoverySession((state) => state.serviceStates);
  const routeIds = providerIds?.split(',').filter(Boolean) ?? [];
  const ids = [
    ...new Set(
      routeIds.length ? routeIds : getServiceState(serviceCode ?? undefined).comparisonProviderIds,
    ),
  ].slice(0, 3);
  const doctors = ids.flatMap((id) => {
    const provider = getMockProvider(id);
    const relevantService = serviceCode ?? provider?.serviceCodes[0];
    if (!provider || !relevantService) return [];
    const doctor = getPenDoctorsForService(relevantService).find((item) => item.id === id);
    return doctor ? [doctor] : [];
  });

  const returnToSelection = (selectedIds: string[]) => {
    if (fromSearch === 'doctors') {
      setDoctorBrowseComparison(
        selectedIds.length ? { serviceCode, providerIds: selectedIds } : null,
      );
      router.replace({ pathname: '/discover/search', params: { browseDoctors: '1' } });
      return;
    }
    if (fromSearch === 'favorites') {
      router.replace('/discover/favorites');
      return;
    }
    if (fromSearch === 'tab' || fromSearch === 'search') {
      setCatalogComparison(selectedIds.length ? { serviceCode, providerIds: selectedIds } : null);
      router.replace(fromSearch === 'tab' ? '/(tabs)/discover' : '/discover/search');
      return;
    }
    router.replace({
      pathname: '/discover/providers/results',
      params: {
        ...(serviceCode ? { serviceCode } : {}),
        ...(patientId ? { patientId } : {}),
        ...(origin === 'assessment' ? { origin, assessmentDraftId } : {}),
      },
    });
  };

  const editComparison = () => {
    const selectedIds = doctors.map((doctor) => doctor.id);
    if (serviceCode) setComparisonProviders(serviceCode, selectedIds);
    returnToSelection(selectedIds);
  };
  const removeDoctor = (providerId: string) => {
    const remaining = doctors
      .filter((doctor) => doctor.id !== providerId)
      .map((doctor) => doctor.id);
    if (serviceCode) setComparisonProviders(serviceCode, remaining);
    if (fromSearch === 'doctors') {
      setDoctorBrowseComparison(remaining.length ? { serviceCode, providerIds: remaining } : null);
    } else if (fromSearch === 'tab' || fromSearch === 'search') {
      setCatalogComparison(remaining.length ? { serviceCode, providerIds: remaining } : null);
    }
    if (remaining.length < 2) {
      returnToSelection(remaining);
      return;
    }
    router.replace({
      pathname: '/discover/providers/compare',
      params: {
        ...(serviceCode ? { serviceCode } : {}),
        providerIds: remaining.join(','),
        ...(patientId ? { patientId } : {}),
        ...(fromSearch ? { fromSearch } : {}),
      },
    });
  };

  if (doctors.length < 2) {
    return (
      <Screen contentClassName="px-0 py-0">
        <DiscoveryHeader subtitle="مقارنة حقائق" title="مقارنة الأطباء" />
        <View className="mx-auto w-full max-w-[430px] flex-1 px-4 pb-8">
          <StateView
            actionLabel="العودة لاختيار الأطباء"
            description={
              serviceCode
                ? 'اختر طبيبين على الأقل من نفس الخدمة قبل فتح المقارنة.'
                : 'اختر طبيبين على الأقل لعرض المقارنة العامة.'
            }
            onAction={() => returnToSelection(doctors.map((doctor) => doctor.id))}
            title="المقارنة تحتاج طبيبين"
          />
        </View>
      </Screen>
    );
  }

  return (
    <Screen contentClassName="px-0 py-0">
      <DiscoveryHeader subtitle={doctors.length + ' أطباء للمقارنة'} title="مقارنة الأطباء" />
      <View className="mx-auto w-full max-w-[430px] min-h-0 flex-1 px-4">
        {serviceCode ? (
          <View className="pb-3 pt-2">
            <ProviderSelectedServiceSummary
              serviceCode={serviceCode}
              title={findPenFamily(serviceCode)?.title ?? 'الخدمة المختارة'}
            />
          </View>
        ) : (
          <View className="pb-3 pt-2">
            <AppText align="right" variant="caption" className="text-content-secondary">
              المقارنة عامة بين الأطباء. تفاصيل الأسعار والتصنيف حسب الخدمة تظهر بعد اختيار خدمة
              محددة.
            </AppText>
          </View>
        )}

        <ProviderComparisonGrid
          doctors={doctors}
          serviceCode={serviceCode}
          onRemove={removeDoctor}
          onViewProfile={(providerId) =>
            router.push({
              pathname: '/discover/provider/[providerId]',
              params: {
                providerId,
                ...(serviceCode ? { serviceCode } : {}),
                ...(patientId ? { patientId } : {}),
                ...(origin === 'assessment' ? { origin, assessmentDraftId } : {}),
              },
            })
          }
          onChoose={(providerId) =>
            router.push({
              pathname: serviceCode ? '/booking/slots' : '/discover/provider/[providerId]',
              params: {
                providerId,
                ...(serviceCode ? { serviceCode } : {}),
                ...(patientId ? { patientId } : {}),
                ...(origin === 'assessment' ? { origin, assessmentDraftId } : {}),
              },
            })
          }
        />

        <View className="gap-2 border-t border-border-subtle bg-surface-canvas pb-3 pt-3">
          <View className="flex-row-reverse items-start gap-2 rounded-[12px] bg-tone-info-fill px-3 py-2.5">
            <AppIcon
              name={{ ios: 'info.circle', android: 'info', web: 'info' }}
              size={18}
              tone="info"
            />
            <AppText align="right" variant="caption" className="min-w-0 flex-1 text-tone-info-text">
              التفاصيل المعروضة للتجربة، ويتم تأكيد السعر والموعد عند إكمال الحجز.
            </AppText>
          </View>
          <Button
            className="min-h-[48px] rounded-[12px]"
            label={doctors.length < 3 ? 'إضافة طبيب أو تغيير الاختيار' : 'تغيير اختيار الأطباء'}
            onPress={editComparison}
            variant="outline"
            endIcon={{ ios: 'arrow.left.arrow.right', android: 'swap_horiz', web: 'swap_horiz' }}
          />
        </View>
      </View>
    </Screen>
  );
}
