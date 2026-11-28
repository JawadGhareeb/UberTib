import { Radio } from 'heroui-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { FlatList, ScrollView, View } from 'react-native';

import { useCareDrafts } from '@/shared/state/care-draft-provider';
import { createBookingCareDraft } from '@/shared/utils/booking-care-draft';
import { BookingSaveLaterAction } from '@/shared/components/booking/booking-save-later-action';
import { BookingJourneyProgress } from '@/shared/components/booking/booking-journey-progress';
import { canBookForPatient } from '@/shared/utils/patient-booking-permissions';
import { useFamilyMembers } from '@/shared/state/family-members-store';
import { useMockScenario } from '@/shared/state/scenario-store';
import { BookingHeader } from '@/shared/components/booking/booking-v5-ui';
import { ProviderPortrait } from '@/shared/components/discovery/provider-photo-gallery';


import { useAppDirection } from '@/shared/utils/app-direction';
import { AppIcon, AppText, Button, Screen, StateView } from '@/shared/components/ui';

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


function dayName(key: string) {
  const date = new Date(key + 'T12:00:00');
  return Number.isNaN(date.getTime())
    ? 'اليوم'
    : date.toLocaleDateString('ar-SY', { weekday: 'short' });
}
function monthName(key: string) {
  const date = new Date(key + 'T12:00:00');
  return Number.isNaN(date.getTime())
    ? ''
    : date.toLocaleDateString('ar-SY-u-nu-latn', { month: 'long', year: 'numeric' });
}

export default function SlotSelectionScreen() {
  const router = useRouter();
  const { saveDraft, hydrated, removeDraft } = useCareDrafts();
  const { isRTL } = useAppDirection();
  const scenario = useMockScenario((state) => state.scenario);
  const { members } = useFamilyMembers();
  const {
    providerId,
    serviceCode,
    patientId,
    dateKey: savedDateKey,
    timeLabel: savedTime,
    origin,
    assessmentDraftId,
    branchId,
  } = useLocalSearchParams<{
    providerId?: string;
    serviceCode?: string;
    patientId?: string;
    dateKey?: string;
    timeLabel?: string;
    origin?: string;
    assessmentDraftId?: string;
    branchId?: string;
  }>();
  const provider = useMemo(() => getMockProvider(providerId), [providerId]);
  const availableDays = useMemo(
    () => getNonPastMockAvailability(provider?.availability ?? []),
    [provider],
  );
  const initialDateKey =
    savedDateKey && availableDays.some((day) => day.dateKey === savedDateKey)
      ? savedDateKey
      : (availableDays[0]?.dateKey ?? '');
  const [dateKey, setDateKey] = useState(initialDateKey);
  const [slot, setSlot] = useState(
    savedTime &&
      availableDays.some((day) => day.dateKey === savedDateKey && day.slots.includes(savedTime))
      ? savedTime
      : '',
  );

  const selectedDay = useMemo(
    () => availableDays.find((day) => day.dateKey === dateKey),
    [dateKey, availableDays],
  );
  const serviceName =
    penServiceGroups.flatMap((group) => group.families).find((family) => family.id === serviceCode)
      ?.title ?? 'الخدمة المختارة';
  const bookingFields = useMemo(
    () =>
      provider && serviceCode
        ? {
            providerId: provider.id,
            serviceCode,
            ...(branchId ? { branchId } : {}),
            priceAtSelection: getMockProviderPriceLabel(provider, serviceCode),
            ...(dateKey ? { dateKey, dateLabel: selectedDay?.dateLabel } : {}),
            ...(slot && selectedDay ? { timeLabel: slot } : {}),
            ...(patientId ? { patientId } : {}),
            ...(origin === 'assessment'
              ? { origin: 'assessment' as const, assessmentDraftId }
              : {}),
          }
        : null,
    [
      provider,
      serviceCode,
      branchId,
      dateKey,
      selectedDay,
      slot,
      patientId,
      origin,
      assessmentDraftId,
    ],
  );
  useEffect(() => {
    if (!hydrated || !bookingFields) return;
    void saveDraft(createBookingCareDraft(bookingFields, 'slots'));
    if (origin === 'assessment') {
      // The single assisted journey now continues as this appointment draft.
      if (assessmentDraftId) void removeDraft(assessmentDraftId);
    }
  }, [hydrated, bookingFields, origin, assessmentDraftId, saveDraft, removeDraft]);

  if (!provider || !provider.serviceCodes.includes(serviceCode ?? '')) {
    return (
      <Screen contentClassName="px-0 py-0">
        <BookingHeader title="اختيار الموعد" />
        <View className="px-4 pt-6">
          <StateView
            actionLabel="العودة للأطباء"
            onAction={() =>
              router.replace({
                pathname: '/discover/providers/results',
                params: { serviceCode: serviceCode ?? 'dental-checkup' },
              })
            }
            title="بيانات اختيار الموعد غير مكتملة"
            description="اختَر طبيباً وخدمة متاحة للبدء باختيار الموعد."
          />
        </View>
      </Screen>
    );
  }

  return (
    <Screen contentClassName="px-0 py-0">
      <BookingHeader title="اختيار الموعد" />
      <ScrollView
        contentContainerClassName="mx-auto w-full max-w-[430px] gap-3 px-4 pb-28 pt-3"
        showsVerticalScrollIndicator={false}
      >
        <BookingJourneyProgress step={1} />
        <View className="flex-row-reverse items-center justify-between gap-3">
          <View className="min-w-0 flex-1 items-end gap-1">
            <AppText align="right" variant="heading-3" className="font-ui-bold">
              اختَر اليوم والوقت
            </AppText>
            <AppText align="right" variant="caption" className="text-content-secondary">
              حدد الوقت الأنسب إلك. العيادة بتؤكد الموعد بعد إرسال الطلب.
            </AppText>
          </View>
          <View className="h-11 w-11 items-center justify-center rounded-[12px] bg-action-subtle">
            <AppIcon
              name={{ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }}
              tone="action"
              size={23}
            />
          </View>
        </View>
        <View className="gap-2 rounded-[14px] border border-border-subtle bg-surface-default p-3">
          <View className="flex-row-reverse items-center gap-3">
            <ProviderPortrait size={45} uri={provider.imageUrl} />
            <View className="min-w-0 flex-1 items-end gap-1">
              <AppText align="right" variant="label" className="font-ui-semibold">
                {provider.name}
              </AppText>
              <AppText align="right" variant="caption" className="text-content-secondary">
                {provider.branch} · {provider.area}
              </AppText>
            </View>
          </View>
          <View className="border-t border-border-subtle pt-2">
            <AppText align="right" variant="caption" className="text-content-secondary">
              {serviceName}
            </AppText>
          </View>
        </View>
        <View className="gap-2">
          <View className="flex-row-reverse items-center justify-between">
            <AppText align="right" variant="heading-4" className="font-ui-bold">
              1. اختر اليوم
            </AppText>
            <AppText variant="caption" className="text-content-link">
              {dateKey ? monthName(dateKey) : 'الأيام المتاحة'}
            </AppText>
          </View>
          {availableDays.length ? (
            <FlatList
              horizontal
              inverted={isRTL}
              data={availableDays}
              keyExtractor={(item) => item.dateKey}
              ItemSeparatorComponent={() => <View className="w-2" />}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingVertical: 2 }}
              renderItem={({ item }) => {
                const selected = item.dateKey === dateKey;
                return (
                  <Radio
                    isSelected={selected}
                    onSelectedChange={() => {
                      setDateKey(item.dateKey);
                      setSlot('');
                    }}
                    accessibilityLabel={item.dateLabel}
                    className={`min-h-[84px] min-w-[78px] items-center justify-center gap-1 rounded-[12px] border px-3 py-2 ${selected ? 'border-action-primary bg-action-primary' : 'border-border-subtle bg-surface-default'}`}
                  >
                    <AppText
                      align="center"
                      variant="caption"
                      className={selected ? 'text-content-on-action' : 'text-content-secondary'}
                    >
                      {dayName(item.dateKey)}
                    </AppText>
                    <AppText
                      direction="ltr"
                      align="center"
                      variant="heading-4"
                      className={selected ? 'font-ui-bold text-content-on-action' : 'font-ui-bold'}
                    >
                      {item.dateKey.split('-')[2]?.replace(/^0/, '')}
                    </AppText>
                  </Radio>
                );
              }}
            />
          ) : (
            <View className="rounded-[12px] bg-surface-subtle p-4">
              <AppText align="center" variant="label" className="text-content-secondary">
                ما في أيام مستقبلية متاحة ضمن البيانات الحالية للطبيب.
              </AppText>
            </View>
          )}
        </View>
        <View className="gap-2 rounded-[15px] border border-border-subtle bg-surface-default p-3">
          <View className="flex-row-reverse items-center justify-between gap-2">
            <AppText align="right" variant="heading-4" className="font-ui-bold">
              2. اختر الساعة
            </AppText>
            <AppText variant="caption" className="text-content-secondary">
              {selectedDay ? selectedDay.dateLabel : 'اختر يوماً أولاً'}
            </AppText>
          </View>
          {selectedDay?.slots.length ? (
            <View className="flex-row-reverse flex-wrap justify-between gap-y-2">
              {selectedDay.slots.map((time) => {
                const selected = slot === time;
                return (
                  <Radio
                    key={time}
                    isSelected={selected}
                    onSelectedChange={() => setSlot(time)}
                    accessibilityLabel={'الساعة ' + time}
                    className={`min-h-[47px] w-[48.5%] items-center justify-center rounded-[11px] border px-3 ${selected ? 'border-action-primary bg-action-primary' : 'border-border-subtle bg-surface-subtle'}`}
                  >
                    <AppText
                      direction="ltr"
                      align="center"
                      variant="label"
                      className={
                        selected
                          ? 'font-ui-bold text-content-on-action'
                          : 'font-ui-semibold text-content-primary'
                      }
                    >
                      {time}
                    </AppText>
                  </Radio>
                );
              })}
            </View>
          ) : (
            <View className="rounded-[11px] bg-surface-subtle p-3">
              <AppText align="right" variant="caption" className="text-content-secondary">
                {selectedDay
                  ? 'ما في ساعات متاحة بهاليوم، جرّب يوم تاني.'
                  : 'اختَر اليوم حتى تظهر الساعات المتاحة.'}
              </AppText>
            </View>
          )}
        </View>
        {selectedDay && slot ? (
          <View className="flex-row-reverse items-center gap-2 rounded-[12px] bg-action-subtle p-3">
            <AppIcon
              name={{ ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }}
              tone="action"
              size={20}
            />
            <AppText align="right" variant="label" className="min-w-0 flex-1 font-ui-semibold">
              اختيارك: {selectedDay.dateLabel} · {slot}
            </AppText>
          </View>
        ) : null}
        <View className="flex-row-reverse items-start gap-2 rounded-[11px] bg-tone-info-fill p-3">
          <AppIcon
            name={{ ios: 'info.circle', android: 'info_outline', web: 'info_outline' }}
            tone="info"
            size={18}
          />
          <AppText align="right" variant="caption" className="min-w-0 flex-1 text-tone-info-text">
            المواعيد المعروضة قابلة للاختيار، لكن الحجز ما بيصير مؤكداً إلا بعد موافقة العيادة.
          </AppText>
        </View>
      </ScrollView>
      <View className="border-t border-border-subtle bg-surface-default px-4 pb-3 pt-3">
        <View className="mx-auto w-full max-w-[430px] gap-2">
          <Button
            className="min-h-[52px] rounded-[12px]"
            disabled={!slot || !selectedDay}
            endIcon={{ ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' }}
            label={
              patientId &&
              canBookForPatient(patientId, scenario) &&
              members.some((member) => member.id === patientId)
                ? 'متابعة لمراجعة الحجز'
                : 'متابعة لتحديد المريض'
            }
            onPress={() => {
              if (!selectedDay || !slot) return;
              router.push({
                pathname:
                  patientId &&
                  canBookForPatient(patientId, scenario) &&
                  members.some((member) => member.id === patientId)
                    ? '/booking/review'
                    : '/booking/patient',
                params: {
                  dateKey: selectedDay.dateKey,
                  dateLabel: selectedDay.dateLabel,
                  providerId: provider.id,
                  serviceCode: serviceCode ?? '',
                  ...(branchId ? { branchId } : {}),
                  priceAtSelection: getMockProviderPriceLabel(provider, serviceCode),
                  timeLabel: slot,
                  ...(patientId ? { patientId } : {}),
                  ...(origin === 'assessment' ? { origin, assessmentDraftId } : {}),
                },
              });
            }}
          />
          {bookingFields ? <BookingSaveLaterAction data={bookingFields} step="slots" /> : null}
        </View>
      </View>
    </Screen>
  );
}
