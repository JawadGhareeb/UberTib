import * as DocumentPicker from 'expo-document-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Accordion, Radio, RadioGroup } from 'heroui-native';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, Switch, View } from 'react-native';
import { KeyboardResponsiveScrollView } from '@/shared/components/ui/keyboard-responsive-scroll-view';

import { AssessmentImagePreview } from '@/shared/components/media/assessment-image-preview';
import { BookingJourneyProgress } from '@/shared/components/booking/booking-journey-progress';
import {
  BookingCard,
  BookingHeader,
  BookingProviderMiniCard,
  BookingStatusBanner,
} from '@/shared/components/booking/booking-v5-ui';
import {
  useBookingDraft,
  type BookingVisitReason,
} from '@/shared/state/booking-draft-provider';
import { canBookForPatient } from '@/shared/utils/patient-booking-permissions';


import { useFamilyMembers } from '@/shared/state/family-members-store';
import { bookingCareDraftId, useCareDrafts } from '@/shared/state/care-draft-provider';
import { createBookingCareDraft } from '@/shared/utils/booking-care-draft';
import { BookingSaveLaterAction } from '@/shared/components/booking/booking-save-later-action';
import { AppIcon, AppText, Button, Screen, StateView, TextField } from '@/shared/components/ui';
import { useMockScenario } from '@/shared/state/scenario-store';
import { useAppTheme } from '@/shared/theme/use-app-theme';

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


const visitReasons: { value: BookingVisitReason; label: string }[] = [
  { value: 'new', label: 'زيارة أولى' },
  { value: 'followup', label: 'متابعة علاج' },
  { value: 'other', label: 'استشارة أخرى' },
];

function canPreviewImage(file: { mimeType?: string; fileName: string }) {
  return (
    file.mimeType?.startsWith('image/') === true ||
    /\.(jpe?g|png|webp|heic|heif)$/i.test(file.fileName)
  );
}

export default function BookingReviewScreen() {
  const router = useRouter();
  const { removeDraft, saveDraft, getDraft, hydrated } = useCareDrafts();
  const scenario = useMockScenario((state) => state.scenario);
  const submitBookingRequest = useMockScenario((state) => state.submitBookingRequest);
  const { members } = useFamilyMembers();
  const {
    reason,
    setReason,
    note,
    setNote,
    attachment,
    setAttachment,
    prepareForService,
    clearDraft,
  } = useBookingDraft();
  const {
    providerId,
    serviceCode,
    dateKey,
    dateLabel,
    timeLabel,
    patientId,
    reason: legacyReason,
    origin,
    assessmentDraftId,
    branchId,
    priceAtSelection,
  } = useLocalSearchParams<{
    providerId?: string;
    serviceCode?: string;
    dateKey?: string;
    dateLabel?: string;
    timeLabel?: string;
    patientId?: string;
    reason?: string;
    origin?: string;
    assessmentDraftId?: string;
    branchId?: string;
    priceAtSelection?: string;
  }>();
  const [submitted, setSubmitted] = useState(false);
  const [restored, setRestored] = useState(false);
  const [shareVisitSummary, setShareVisitSummary] = useState(true);
  const [approvedPriceLabel, setApprovedPriceLabel] = useState<string | null>(null);
  const [reasonSelection, setReasonSelection] = useState<BookingVisitReason | null>(null);
  const [selectingFile, setSelectingFile] = useState(false);
  const [attachmentError, setAttachmentError] = useState('');
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const { colors } = useAppTheme();
  const [revalidationFailure, setRevalidationFailure] = useState<
    'slot' | 'eligibility' | 'branch' | 'service'
  >();

  useEffect(() => {
    if (providerId && serviceCode) prepareForService(providerId + ':' + serviceCode);
  }, [providerId, serviceCode, prepareForService]);

  const provider = getMockProvider(providerId);
  const chosenPatient = members.find((person) => person.id === patientId);
  const patientCanBook = canBookForPatient(patientId, scenario);
  const slotStillInSnapshot = Boolean(
    getNonPastMockAvailability(provider?.availability ?? []).some(
      (day) =>
        day.dateKey === dateKey &&
        day.dateLabel === dateLabel &&
        day.slots.includes(timeLabel ?? ''),
    ),
  );
  const currentPriceLabel = provider ? getMockProviderPriceLabel(provider, serviceCode) : '';
  const quotedPriceChanged = Boolean(priceAtSelection && priceAtSelection !== currentPriceLabel);
  const priceChangeApproved = approvedPriceLabel === currentPriceLabel;
  const activeReason: BookingVisitReason =
    reasonSelection ??
    (legacyReason === 'followup' || legacyReason === 'other' || legacyReason === 'new'
      ? legacyReason
      : reason);
  const visitReasonLabel =
    visitReasons.find((item) => item.value === activeReason)?.label ?? 'زيارة أولى';
  const serviceName =
    penServiceGroups.flatMap((group) => group.families).find((family) => family.id === serviceCode)
      ?.title ?? 'الخدمة المختارة';
  // Restore the persisted text and preferences after async hydration.
  useEffect(() => {
    if (!hydrated || restored || !providerId || !serviceCode) return;
    const saved = getDraft(bookingCareDraftId(providerId, serviceCode))?.booking;
    let canceled = false;
    void Promise.resolve().then(() => {
      if (canceled) return;
      if (saved) {
        setReasonSelection(saved.visitReason ?? 'new');
        setNote(saved.note ?? '');
        setShareVisitSummary(saved.shareVisitSummary ?? true);
        if (saved.attachmentName) {
          setAttachmentError(
            'المرفق السابق يحتاج إعادة اختيار قبل إرسال الطلب: ' + saved.attachmentName,
          );
        }
      }
      setRestored(true);
    });
    return () => {
      canceled = true;
    };
  }, [hydrated, restored, providerId, serviceCode, getDraft, setNote]);
  const bookingFields = useMemo(
    () => ({
      providerId: providerId ?? '',
      serviceCode: serviceCode ?? '',
      ...(branchId ? { branchId } : {}),
      ...(priceAtSelection ? { priceAtSelection } : {}),
      dateKey,
      dateLabel,
      timeLabel,
      patientId,
      visitReason: activeReason,
      note,
      shareVisitSummary,
      ...(attachment ? { attachmentName: attachment.fileName } : {}),
      ...(origin === 'assessment' ? { origin: 'assessment' as const, assessmentDraftId } : {}),
    }),
    [
      providerId,
      serviceCode,
      branchId,
      priceAtSelection,
      dateKey,
      dateLabel,
      timeLabel,
      patientId,
      activeReason,
      note,
      shareVisitSummary,
      attachment,
      origin,
      assessmentDraftId,
    ],
  );
  useEffect(() => {
    if (
      !hydrated ||
      !restored ||
      submitted ||
      !provider ||
      !serviceCode ||
      !slotStillInSnapshot ||
      !chosenPatient
    )
      return;
    void saveDraft(createBookingCareDraft(bookingFields, 'review'));
  }, [
    hydrated,
    restored,
    submitted,
    provider,
    serviceCode,
    slotStillInSnapshot,
    chosenPatient,
    bookingFields,
    saveDraft,
  ]);

  const pickAttachment = async () => {
    if (selectingFile) return;
    setSelectingFile(true);
    setAttachmentError('');
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['image/*', 'application/pdf'],
        multiple: false,
        copyToCacheDirectory: true,
      });
      if (result.canceled || !result.assets[0]) return;
      const file = result.assets[0];
      if (!file.uri) return;
      if (file.size && file.size > 25 * 1024 * 1024) {
        setAttachmentError('حجم الملف أكبر من 25 ميغابايت.');
        return;
      }
      setAttachment({
        uri: file.uri,
        fileName: file.name || 'مرفق محلي',
        mimeType: file.mimeType,
      });
    } catch {
      setAttachmentError('تعذّر اختيار الملف من الجهاز. حاول مرة ثانية.');
    } finally {
      setSelectingFile(false);
    }
  };

  if (
    !provider ||
    !dateLabel ||
    !timeLabel ||
    !slotStillInSnapshot ||
    !chosenPatient ||
    !patientCanBook ||
    !provider.serviceCodes.includes(serviceCode ?? '')
  ) {
    return (
      <Screen>
        <StateView
          actionLabel={provider && serviceCode && patientCanBook ? 'اختيار موعد جديد' : 'العودة'}
          onAction={() => {
            if (provider && serviceCode && patientCanBook) {
              router.replace({
                pathname: '/booking/slots',
                params: {
                  providerId: provider.id,
                  serviceCode,
                  ...(branchId ? { branchId } : {}),
                  ...(patientId ? { patientId } : {}),
                  ...(origin === 'assessment' ? { origin, assessmentDraftId } : {}),
                },
              });
            } else {
              router.back();
            }
          }}
          title={
            !patientCanBook
              ? 'التفويض لا يسمح بالحجز لهذا المريض'
              : 'الوقت المحفوظ لم يعد متاحاً أو بيانات الحجز غير مكتملة'
          }
          description="المسودة محفوظة، لكن لازم نتأكد من توفر الموعد وصلاحية الحجز قبل الإرسال."
        />
      </Screen>
    );
  }

  const submitBooking = () => {
    if (!patientCanBook || !slotStillInSnapshot || submitted) return;
    if (quotedPriceChanged && !priceChangeApproved) return;

    if (scenario.flags?.bookingRevalidationSlotUnavailable) {
      setRevalidationFailure('slot');
      return;
    }
    if (scenario.flags?.bookingRevalidationEligibilityLost) {
      setRevalidationFailure('eligibility');
      return;
    }
    if (scenario.flags?.bookingRevalidationBranchUnavailable) {
      setRevalidationFailure('branch');
      return;
    }
    if (
      scenario.flags?.bookingRevalidationServiceUnpublished ||
      !provider.serviceCodes.includes(serviceCode ?? '')
    ) {
      setRevalidationFailure('service');
      return;
    }

    // Only text selected for visit-summary sharing is sent by the mock.
    // Local files are NEVER uploaded; the request must explicitly say photos: false.
    const summaryText = shareVisitSummary
      ? [visitReasonLabel, note.trim()].filter(Boolean).join(' · ')
      : undefined;
    submitBookingRequest({
      providerId: provider.id,
      providerName: provider.name,
      serviceCode: serviceCode ?? '',
      serviceName,
      branch: provider.branch,
      patientName: chosenPatient.name,
      patientNote: summaryText || undefined,
      dateLabel,
      timeLabel,
      priceLabel: getMockProviderPriceLabel(provider, serviceCode),
      sharingConsent: {
        visitSummary: shareVisitSummary,
        photos: false,
        medicalHistory: false,
      },
    });
    clearDraft();
    void removeDraft(bookingCareDraftId(provider.id, serviceCode ?? ''));
    if (assessmentDraftId) void removeDraft(assessmentDraftId);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <Screen contentClassName="px-0 py-0">
        <BookingHeader showBack={false} subtitle="تم الإرسال" title="طلب الحجز" />
        <View className="mx-auto w-full max-w-[430px] flex-1 justify-center px-4">
          <View className="items-center">
            <View className="h-24 w-24 items-center justify-center rounded-full bg-tone-warning-fill">
              <AppIcon
                name={{ ios: 'clock.fill', android: 'schedule', web: 'schedule' }}
                size={36}
                tone="warning"
              />
            </View>
            <AppText align="center" variant="heading-3" className="mt-4 font-ui-bold">
              طلبك قيد التأكيد
            </AppText>
            <AppText
              align="center"
              variant="caption"
              className="mt-2 max-w-[300px] text-content-secondary"
            >
              تم حفظ طلبك ضمن حجوزاتي. الموعد ما بيصير مؤكداً قبل موافقة العيادة.
            </AppText>
          </View>
          <BookingCard className="mt-5 gap-1 p-3">
            <AppText align="right" variant="label" className="font-ui-bold">
              {provider.name}
            </AppText>
            <AppText align="right" variant="caption" className="text-content-secondary">
              {provider.branch} · {serviceName}
            </AppText>
            <AppText align="right" variant="label" className="text-content-link">
              {dateLabel} · {timeLabel}
            </AppText>
          </BookingCard>
          <BookingStatusBanner
            body="لا تعيد إرسال نفس الطلب. حالة الطلب رح تتحدث بعد وصول قرار العيادة."
            title="شو بصير هلق؟"
            tone="warning"
          />
          <Button
            className="mt-5"
            label="عرض مواعيدي"
            onPress={() =>
              router.replace({ pathname: '/(tabs)/care', params: { tab: 'bookings' } })
            }
          />
        </View>
      </Screen>
    );
  }

  const failureCopy = revalidationFailure
    ? {
        slot: {
          title: 'الموعد لم يعد متاحاً',
          body: 'تغيّر توفر الوقت قبل لحظة الإرسال. اختَر موعداً آخر.',
          action: 'اختيار موعد آخر',
        },
        eligibility: {
          title: 'تغيّرت أهلية الطبيب',
          body: 'الخيار لم يعد متاحاً لهذا السياق. ارجع لخيارات الأطباء.',
          action: 'خيارات الأطباء',
        },
        branch: {
          title: 'الفرع غير جاهز حالياً',
          body: 'تغيّرت جاهزية الفرع قبل الإرسال. اختَر فرعاً أو طبيباً آخر.',
          action: 'اختيار بديل',
        },
        service: {
          title: 'الخدمة لم تعد متاحة',
          body: 'توقفت الخدمة عن النشر قبل لحظة الإرسال. ما تم إنشاء أي طلب.',
          action: 'العودة للخدمات',
        },
      }[revalidationFailure]
    : undefined;

  const imagePreview =
    attachment && canPreviewImage(attachment)
      ? [{ uri: attachment.uri, fileName: attachment.fileName }]
      : [];

  return (
    <Screen contentClassName="px-0 py-0">
      <BookingHeader title="مراجعة الحجز" />
      <KeyboardResponsiveScrollView
        contentContainerClassName="mx-auto w-full max-w-[430px] gap-3 px-4 pb-28 pt-3"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <BookingJourneyProgress step={3} />
        <View className="gap-1">
          <AppText align="right" variant="heading-4" className="font-ui-bold">
            راجع تفاصيل حجزك
          </AppText>
          <AppText align="right" variant="caption" className="text-content-secondary">
            شيّك الموعد والمريض، وأضف معلومات للطبيب فقط إذا بتحب.
          </AppText>
        </View>
        <BookingCard className="gap-3 rounded-[14px] p-3">
          <BookingProviderMiniCard
            branch={provider.branch + ' · ' + provider.area}
            portraitUri={provider.imageUrl}
            providerName={provider.name}
            serviceName={serviceName}
          />
          <View className="gap-2 border-t border-border-subtle pt-3">
            <View className="flex-row-reverse items-center justify-between gap-2">
              <AppText align="right" variant="caption" className="text-content-secondary">
                المريض
              </AppText>
              <AppText align="left" variant="label" className="min-w-0 flex-1 font-ui-semibold">
                {chosenPatient.name}
              </AppText>
            </View>
            <View className="flex-row-reverse items-center justify-between gap-2">
              <AppText align="right" variant="caption" className="text-content-secondary">
                الموعد المطلوب
              </AppText>
              <AppText align="left" variant="label" className="min-w-0 flex-1 font-ui-semibold">
                {dateLabel} · {timeLabel}
              </AppText>
            </View>
            <View className="flex-row-reverse items-center justify-between gap-2">
              <AppText align="right" variant="caption" className="text-content-secondary">
                السعر المعروض
              </AppText>
              <AppText direction="ltr" variant="label" className="font-ui-bold text-content-link">
                {getMockProviderPriceLabel(provider, serviceCode)}
              </AppText>
            </View>
          </View>
        </BookingCard>

        <Accordion
          selectionMode="single"
          isCollapsible
          variant="surface"
          defaultValue={legacyReason || note.trim() || attachment ? 'visit-info' : undefined}
          className="rounded-[14px] border border-border-subtle bg-surface-default"
        >
          <Accordion.Item value="visit-info">
            <Accordion.Trigger>
              <View className="flex-row-reverse flex-1 items-center gap-3 py-1">
                <View className="h-10 w-10 items-center justify-center rounded-[11px] bg-action-subtle">
                  <AppIcon
                    name={{ ios: 'text.bubble', android: 'edit_note', web: 'edit_note' }}
                    tone="action"
                    size={21}
                  />
                </View>
                <View className="min-w-0 flex-1 items-end gap-1">
                  <AppText align="right" variant="label" className="font-ui-bold">
                    معلومات أولية للطبيب (اختياري)
                  </AppText>
                  <AppText align="right" variant="caption" className="text-content-secondary">
                    سبب الزيارة، ملاحظة أو مرفق محفوظ على جهازك
                  </AppText>
                </View>
                <Accordion.Indicator />
              </View>
            </Accordion.Trigger>
            <Accordion.Content>
              <View className="gap-4 border-t border-border-subtle px-3 pb-3 pt-3">
                <View className="gap-2">
                  <AppText align="right" variant="label" className="font-ui-semibold">
                    سبب الزيارة
                  </AppText>
                  <RadioGroup
                    value={activeReason}
                    onValueChange={(next) => {
                      setReason(next as BookingVisitReason);
                      setReasonSelection(next as BookingVisitReason);
                    }}
                    className="gap-2"
                  >
                    {visitReasons.map((item) => (
                      <RadioGroup.Item
                        key={item.value}
                        value={item.value}
                        className={
                          'min-h-[44px] flex-row-reverse items-center justify-between rounded-[11px] border px-3 py-2 ' +
                          (activeReason === item.value
                            ? 'border-action-primary bg-action-subtle'
                            : 'border-border-subtle bg-surface-default')
                        }
                      >
                        <AppText
                          align="right"
                          variant="label"
                          className="min-w-0 flex-1 font-ui-semibold"
                        >
                          {item.label}
                        </AppText>
                        <Radio />
                      </RadioGroup.Item>
                    ))}
                  </RadioGroup>
                </View>

                <TextField
                  label="ملاحظة للطبيب (اختيارية)"
                  value={note}
                  onChangeText={setNote}
                  placeholder="مثلاً: سبب الموعد أو سؤال بدك تسأله للطبيب"
                  multiline
                  maxLength={500}
                  helperText={`${note.length}/500`}
                />

                <View className="gap-2">
                  <AppText align="right" variant="label" className="font-ui-semibold">
                    مرفق محلي (اختياري)
                  </AppText>
                  <Button
                    label={attachment ? 'تغيير الملف' : 'اختيار صورة أو PDF'}
                    size="sm"
                    variant="outline"
                    loading={selectingFile}
                    onPress={() => void pickAttachment()}
                  />
                  {attachment ? (
                    <View className="flex-row-reverse items-center gap-2 rounded-[11px] bg-surface-subtle p-2.5">
                      <AppIcon
                        name={{
                          ios: 'doc.text',
                          android: 'insert_drive_file',
                          web: 'insert_drive_file',
                        }}
                        tone="action"
                        size={19}
                      />
                      <View className="min-w-0 flex-1 items-end gap-0.5">
                        <AppText
                          align="right"
                          variant="label"
                          numberOfLines={1}
                          className="w-full font-ui-semibold"
                        >
                          {attachment.fileName}
                        </AppText>
                        <AppText align="right" variant="caption" className="text-content-secondary">
                          على جهازك فقط
                        </AppText>
                      </View>
                      {canPreviewImage(attachment) ? (
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={'عرض ' + attachment.fileName}
                          className="h-10 w-10 items-center justify-center rounded-[10px] bg-action-subtle"
                          onPress={() => setPreviewUri(attachment.uri)}
                        >
                          <AppIcon
                            name={{ ios: 'eye', android: 'visibility', web: 'visibility' }}
                            size={19}
                            tone="action"
                          />
                        </Pressable>
                      ) : null}
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={'حذف ' + attachment.fileName}
                        className="h-10 w-10 items-center justify-center rounded-[10px] bg-surface-default"
                        onPress={() => {
                          setPreviewUri(null);
                          setAttachment(null);
                        }}
                      >
                        <AppIcon
                          name={{ ios: 'trash', android: 'delete_outline', web: 'delete_outline' }}
                          size={19}
                          tone="danger"
                        />
                      </Pressable>
                    </View>
                  ) : null}
                  {attachmentError ? (
                    <AppText align="right" variant="caption" className="text-tone-danger-text">
                      {attachmentError}
                    </AppText>
                  ) : null}
                  <View className="flex-row-reverse items-start gap-2 rounded-[10px] bg-tone-info-fill p-2.5">
                    <AppIcon
                      name={{ ios: 'info.circle', android: 'info_outline', web: 'info_outline' }}
                      tone="info"
                      size={17}
                    />
                    <AppText
                      align="right"
                      variant="caption"
                      className="min-w-0 flex-1 text-tone-info-text"
                    >
                      المرفق متاح للمعاينة على جهازك، ولا يُشارك مع الطبيب حتى يتم إرسال المرفقات.
                    </AppText>
                  </View>
                </View>
              </View>
            </Accordion.Content>
          </Accordion.Item>
        </Accordion>

        <View className="flex-row-reverse items-center gap-3 rounded-[12px] bg-surface-subtle p-3">
          <View className="min-w-0 flex-1 items-end gap-1">
            <AppText align="right" variant="label" className="font-ui-semibold">
              مشاركة سبب الزيارة والملاحظة
            </AppText>
            <AppText align="right" variant="caption" className="text-content-secondary">
              عند التفعيل، تُدرج المعلومات النصية ضمن طلب الحجز. لا يشمل الصور أو السجل الصحي.
            </AppText>
          </View>
          <Switch
            accessibilityLabel="مشاركة سبب الزيارة والملاحظة"
            accessibilityRole="switch"
            value={shareVisitSummary}
            onValueChange={setShareVisitSummary}
            thumbColor={colors.surface.default}
            trackColor={{ false: colors.border.strong, true: colors.action.primary }}
          />
        </View>
        <View className="flex-row-reverse items-start gap-2 rounded-[11px] bg-tone-info-fill p-3">
          <AppIcon
            name={{ ios: 'shield.lefthalf.filled', android: 'verified_user', web: 'verified_user' }}
            size={18}
            tone="info"
          />
          <AppText align="right" variant="caption" className="min-w-0 flex-1 text-tone-info-text">
            إرسال الطلب لا يؤكد الموعد. اسم المريض والخدمة والوقت يذهبون ضمن طلب الحجز، وما في رفع
            للملفات الطبية بهالنسخة.
          </AppText>
        </View>

        {quotedPriceChanged ? (
          <View className="gap-3 rounded-[13px] border border-border-subtle bg-surface-subtle p-3">
            <AppText align="right" variant="label" className="font-ui-bold">
              تغيّر السعر منذ اختيار الموعد
            </AppText>
            <AppText align="right" variant="caption" className="text-content-secondary">
              السعر عند الاختيار: {priceAtSelection}
            </AppText>
            <AppText align="right" variant="label">
              السعر الحالي: {currentPriceLabel}
            </AppText>
            <View className="flex-row-reverse items-center gap-3">
              <AppText
                align="right"
                variant="caption"
                className="min-w-0 flex-1 text-content-secondary"
              >
                أوافق على تقديم طلب الحجز بالسعر المعروض حالياً. العيادة تؤكد الموعد والتكلفة
                النهائية وفق شروط الخدمة.
              </AppText>
              <Switch
                accessibilityLabel="الموافقة على السعر المحدث"
                accessibilityRole="switch"
                value={priceChangeApproved}
                onValueChange={(approved) =>
                  setApprovedPriceLabel(approved ? currentPriceLabel : null)
                }
                thumbColor={colors.surface.default}
                trackColor={{ false: colors.border.strong, true: colors.action.primary }}
              />
            </View>
          </View>
        ) : null}

        {failureCopy ? (
          <View className="gap-2">
            <BookingStatusBanner body={failureCopy.body} title={failureCopy.title} tone="warning" />
            <Button
              label={failureCopy.action}
              variant="outline"
              onPress={() => {
                if (revalidationFailure === 'slot') {
                  router.replace({
                    pathname: '/booking/slots',
                    params: {
                      providerId: providerId ?? '',
                      serviceCode: serviceCode ?? '',
                      ...(branchId ? { branchId } : {}),
                      ...(patientId ? { patientId } : {}),
                      ...(origin === 'assessment' ? { origin, assessmentDraftId } : {}),
                    },
                  });
                } else if (revalidationFailure === 'service') {
                  router.replace('/discover');
                } else {
                  router.replace({
                    pathname: '/discover/providers/results',
                    params: { serviceCode: serviceCode ?? 'dental-checkup' },
                  });
                }
              }}
            />
          </View>
        ) : null}
      </KeyboardResponsiveScrollView>
      <View className="border-t border-border-subtle bg-surface-canvas px-4 pb-3 pt-3">
        <View className="mx-auto w-full max-w-[430px] gap-2">
          <Button
            className="min-h-[52px] rounded-[12px]"
            disabled={Boolean(revalidationFailure) || (quotedPriceChanged && !priceChangeApproved)}
            endIcon={{ ios: 'paperplane.fill', android: 'send', web: 'send' }}
            label="إرسال طلب الحجز"
            onPress={submitBooking}
          />
          <BookingSaveLaterAction data={bookingFields} step="review" />
        </View>
      </View>
      <AssessmentImagePreview
        images={imagePreview}
        activeUri={previewUri}
        onChange={setPreviewUri}
        onClose={() => setPreviewUri(null)}
      />
    </Screen>
  );
}