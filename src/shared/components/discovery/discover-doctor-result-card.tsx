import { useRouter } from 'expo-router';
import { Button as HeroButton, Card as HeroCard } from 'heroui-native';
import { ProviderAvatar } from '@/shared/components/discovery/provider-avatar';
import { DoctorClassificationChips } from '@/shared/components/discovery/doctor-classification-chips';
import { useDoctorFavorites } from '@/shared/state/doctor-favorites-provider';
import { Pressable, View } from 'react-native';



import { AppIcon, AppText } from '@/shared/components/ui';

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












interface Doctor { id: string; name: string; specialty: string; branch: string; area: string; price: string; next: string; }

export function DiscoverDoctorResultCard({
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
