import { useLocalSearchParams, useRouter } from 'expo-router';
import { SectionTabs } from '@/shared/components/ui/section-tabs';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { DiscoveryHeader, ScreenCard } from '@/shared/components/discovery/pen-discovery-ui';


import { useAppDirection } from '@/shared/utils/app-direction';
import { AppIcon, AppText, EmptyState, Screen, StateView } from '@/shared/components/ui';
import { useAppTheme } from '@/shared/theme/use-app-theme';
import { cn } from '@/shared/utils/cn';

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


type ReviewTab = 'الأحدث' | 'مع تعليق' | 'الخدمة نفسها';
type MinRating = 0 | 4 | 5;

function ScoreStars({ rating, size = 12 }: { rating: number; size?: number }) {
  const { colors } = useAppTheme();
  return (
    <View
      accessible
      accessibilityLabel={`${rating.toFixed(1)} من 5 نجوم`}
      className="flex-row items-center justify-center gap-[2px]"
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <AppIcon
          color={star <= Math.round(rating) ? colors.text.primary : colors.border.default}
          key={star}
          name={{ ios: 'star.fill', android: 'star', web: 'star' }}
          size={size}
        />
      ))}
    </View>
  );
}

function Progress({
  label,
  value,
  compact = false,
}: {
  label: string;
  value: number;
  compact?: boolean;
}) {
  const { rowClassName } = useAppDirection();
  return (
    <View className="min-w-0 flex-1 gap-1">
      <View className={cn('items-center justify-between gap-1', rowClassName)}>
        <AppText
          className="text-content-secondary"
          style={{ fontSize: compact ? 9 : 10, lineHeight: 15 }}
          variant="caption"
        >
          {label}
        </AppText>
        {!compact ? (
          <AppText
            direction="ltr"
            className="text-content-secondary"
            style={{ fontSize: 10, lineHeight: 15 }}
            variant="caption"
          >
            {value}%
          </AppText>
        ) : null}
      </View>
      <View className="h-[4px] overflow-hidden rounded-full bg-border-subtle">
        <View className="h-full rounded-full bg-action-primary" style={{ width: `${value}%` }} />
      </View>
    </View>
  );
}

export default function ProviderReviewsScreen() {
  const router = useRouter();
  const { rowClassName } = useAppDirection();
  const { colors } = useAppTheme();
  const { providerId, serviceCode } = useLocalSearchParams<{
    providerId?: string;
    serviceCode?: string;
  }>();
  const [filter, setFilter] = useState<ReviewTab>('الأحدث');
  const [minRating, setMinRating] = useState<MinRating>(0);
  const [showRatingOptions, setShowRatingOptions] = useState(false);

  const provider = getMockProvider(providerId);
  const providerReviews = useMemo(
    () => penReviews.filter((review) => review.providerId === providerId),
    [providerId],
  );
  const metrics = useMemo(() => {
    if (!providerReviews.length) return null;
    const average = (key: 'explanation' | 'punctuality' | 'communication') =>
      Math.round(
        providerReviews.reduce((sum, review) => sum + review[key], 0) / providerReviews.length,
      );
    return {
      explanation: average('explanation'),
      punctuality: average('punctuality'),
      communication: average('communication'),
    };
  }, [providerReviews]);
  const visibleReviews = useMemo(
    () =>
      providerReviews
        .filter((review) => {
          if (filter === 'مع تعليق' && !review.body.trim()) return false;
          if (filter === 'الخدمة نفسها' && serviceCode && review.serviceCode !== serviceCode)
            return false;
          return review.rating >= minRating;
        })
        .sort((a, b) => b.dateKey.localeCompare(a.dateKey)),
    [filter, minRating, providerReviews, serviceCode],
  );

  if (!provider || (serviceCode && !provider.serviceCodes.includes(serviceCode))) {
    return (
      <Screen>
        <StateView
          title="التقييمات غير متاحة"
          actionLabel="العودة للأطباء"
          onAction={() => router.replace('/discover/providers/results')}
        />
      </Screen>
    );
  }

  return (
    <Screen contentClassName="px-0 py-0">
      <DiscoveryHeader
        title="التقييمات"
        showFilterAction
        onFilterPress={() => setShowRatingOptions((previous) => !previous)}
        onBackPress={() =>
          router.canGoBack()
            ? router.back()
            : router.replace({
                pathname: '/discover/provider/[providerId]',
                params: { providerId: provider.id, ...(serviceCode ? { serviceCode } : {}) },
              })
        }
      />

      <ScrollView
        contentContainerClassName="mx-auto w-full max-w-[430px] px-3 pb-[32px] pt-2"
        showsVerticalScrollIndicator={false}
      >
        <ScreenCard className="rounded-[15px] p-[11px]">
          <View className={cn('items-center gap-3', rowClassName)}>
            <View className="w-[89px] items-center justify-center gap-[3px]">
              <AppText
                direction="ltr"
                className="font-ui-bold text-content-primary"
                style={{ fontSize: 29, lineHeight: 34 }}
                variant="heading-2"
              >
                {provider.rating.toFixed(1)}
              </AppText>
              <ScoreStars rating={provider.rating} size={12} />
              <AppText
                align="center"
                className="text-content-secondary"
                style={{ fontSize: 10, lineHeight: 15 }}
                variant="caption"
              >
                {provider.reviews} تقييماً مفصلاً
              </AppText>
            </View>
            <View className="min-w-0 flex-1 gap-[5px]">
              {metrics ? (
                <>
                  <Progress label="وضوح الشرح" value={metrics.explanation} />
                  <Progress label="الالتزام بالموعد" value={metrics.punctuality} />
                  <Progress label="التواصل" value={metrics.communication} />
                </>
              ) : (
                <AppText align="center" className="text-content-secondary" variant="caption">
                  محاور التقييم التفصيلية غير متاحة حالياً.
                </AppText>
              )}
            </View>
          </View>
        </ScreenCard>

        <View className="mt-2">
          <SectionTabs
            value={filter}
            onValueChange={setFilter}
            items={[
              { value: 'الخدمة نفسها', label: 'الخدمة نفسها' },
              { value: 'مع تعليق', label: 'مع تعليق' },
              { value: 'الأحدث', label: 'الأحدث' },
            ]}
          />
        </View>

        {showRatingOptions ? (
          <View className={cn('mt-2 items-center gap-2', rowClassName)}>
            {(
              [
                [0, 'كل التقييمات'],
                [4, '4 نجوم فأعلى'],
                [5, '5 نجوم'],
              ] as const
            ).map(([value, label]) => (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: minRating === value }}
                className={cn(
                  'min-h-[36px] min-w-0 flex-1 items-center justify-center rounded-[10px] border px-1',
                  minRating === value
                    ? 'border-action-primary bg-action-subtle'
                    : 'border-border-subtle bg-surface-default',
                )}
                key={value}
                onPress={() => setMinRating(value)}
              >
                <AppText
                  align="center"
                  className={
                    minRating === value
                      ? 'font-ui-semibold text-content-link'
                      : 'text-content-secondary'
                  }
                  numberOfLines={1}
                  variant="caption"
                >
                  {label}
                </AppText>
              </Pressable>
            ))}
          </View>
        ) : null}

        <View className="mt-2 gap-2">
          {visibleReviews.length ? (
            visibleReviews.map((review) => (
              <ScreenCard
                className="rounded-[15px] p-[11px]"
                key={`${review.providerId}:${review.dateKey}:${review.name}`}
              >
                <View className={cn('items-center gap-2', rowClassName)}>
                  <View className="h-[37px] w-[37px] shrink-0 items-center justify-center rounded-full bg-action-subtle">
                    <AppText
                      align="center"
                      className="font-ui-semibold text-content-link"
                      variant="label"
                    >
                      {review.initials}
                    </AppText>
                  </View>
                  <View className="min-w-0 flex-1">
                    <View className={cn('items-center justify-between gap-2', rowClassName)}>
                      <AppText className="font-ui-bold text-content-primary" variant="label">
                        {review.name}
                      </AppText>
                      <View className="flex-row items-center gap-1">
                        <AppText
                          direction="ltr"
                          className="font-ui-semibold text-content-primary"
                          style={{ fontSize: 11, lineHeight: 17 }}
                          variant="caption"
                        >
                          {review.rating.toFixed(1)}
                        </AppText>
                        <AppIcon
                          name={{ ios: 'star.fill', android: 'star', web: 'star' }}
                          size={11}
                          color={colors.text.primary}
                        />
                      </View>
                    </View>
                    <AppText
                      align="right"
                      className="mt-0.5 text-content-secondary"
                      variant="caption"
                    >
                      {review.meta}
                    </AppText>
                  </View>
                </View>
                <AppText align="right" className="mt-[7px] text-content-primary" variant="caption">
                  {review.body}
                </AppText>
                <View className={cn('mt-[7px] gap-[7px]', rowClassName)}>
                  <Progress compact label="الشرح" value={review.explanation} />
                  <Progress compact label="الالتزام" value={review.punctuality} />
                  <Progress compact label="التواصل" value={review.communication} />
                </View>
                <View className="mt-[7px] flex-row items-center gap-1 self-start">
                  <AppIcon
                    name={{ ios: 'checkmark.seal.fill', android: 'verified', web: 'verified' }}
                    size={13}
                    tone="success"
                  />
                  <AppText className="text-tone-success-text" variant="caption">
                    زيارة موثقة (نموذج)
                  </AppText>
                </View>
              </ScreenCard>
            ))
          ) : (
            <EmptyState
              title="ما في تقييمات تفصيلية مطابقة حالياً"
              description="جرّب تغيير الفلتر لعرض التقييمات المتاحة."
              actionLabel="عرض كل التقييمات"
              onAction={() => {
                setFilter('الأحدث');
                setMinRating(0);
              }}
              icon={{ ios: 'star', android: 'star', web: 'star' }}
            />
          )}
        </View>

        <View
          className={cn(
            'mt-2 items-center gap-2 rounded-[12px] bg-tone-info-fill p-[10px]',
            rowClassName,
          )}
        >
          <AppIcon
            name={{ ios: 'info.circle', android: 'info_outline', web: 'info_outline' }}
            size={16}
            tone="info"
          />
          <AppText className="min-w-0 flex-1 text-tone-info-text" variant="caption">
            المعلومات المعروضة للتوضيح فقط، والتقييمات الفعلية تظهر بعد التحقق من الزيارات.
          </AppText>
        </View>
      </ScrollView>
    </Screen>
  );
}
