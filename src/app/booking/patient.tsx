import { useLocalSearchParams, useRouter } from 'expo-router';
import { Radio, RadioGroup } from 'heroui-native';
import { useEffect, useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';

import { useCareDrafts } from '@/shared/state/care-draft-provider';
import { createBookingCareDraft } from '@/shared/utils/booking-care-draft';
import { BookingSaveLaterAction } from '@/shared/components/booking/booking-save-later-action';
import { BookingJourneyProgress } from '@/shared/components/booking/booking-journey-progress';
import { BookingHeader } from '@/shared/components/booking/booking-v5-ui';
import { canBookForPatient } from '@/shared/utils/patient-booking-permissions';

import { useFamilyMembers } from '@/shared/state/family-members-store';
import { AppIcon, AppText, Button, Screen, StateView } from '@/shared/components/ui';
import { useMockScenario } from '@/shared/state/scenario-store';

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


export default function BookingPatientSelectionScreen() {
  const router = useRouter();
  const { saveDraft, hydrated } = useCareDrafts();
  const scenario = useMockScenario((state) => state.scenario);
  const { members } = useFamilyMembers();
  const {
    providerId,
    serviceCode,
    dateKey,
    dateLabel,
    timeLabel,
    patientId,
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
    origin?: string;
    assessmentDraftId?: string;
    branchId?: string;
    priceAtSelection?: string;
  }>();
  const provider = getMockProvider(providerId);
  const chosenDay = getNonPastMockAvailability(provider?.availability ?? []).find(
    (day) => day.dateKey === dateKey,
  );
  const validSlot = Boolean(
    provider?.serviceCodes.includes(serviceCode ?? '') &&
    chosenDay?.dateLabel === dateLabel &&
    chosenDay?.slots.includes(timeLabel ?? ''),
  );
  const [selectedId, setSelectedId] = useState(
    patientId && members.some((member) => member.id === patientId) ? patientId : 'patient-001',
  );
  const bookingFields = useMemo(
    () => ({
      providerId: providerId ?? '',
      serviceCode: serviceCode ?? '',
      ...(branchId ? { branchId } : {}),
      ...(priceAtSelection ? { priceAtSelection } : {}),
      dateKey,
      dateLabel,
      timeLabel,
      patientId: selectedId,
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
      selectedId,
      origin,
      assessmentDraftId,
    ],
  );
  useEffect(() => {
    if (hydrated && validSlot && providerId && serviceCode) {
      void saveDraft(createBookingCareDraft(bookingFields, 'patient'));
    }
  }, [hydrated, validSlot, providerId, serviceCode, bookingFields, saveDraft]);
  const canContinue =
    canBookForPatient(selectedId, scenario) && members.some((p) => p.id === selectedId);

  if (!validSlot) {
    return (
      <Screen>
        <StateView
          title="اختر الموعد أولاً"
          description="حدد اليوم والساعة قبل اختيار المريض."
          actionLabel="اختيار الموعد"
          onAction={() =>
            router.replace({
              pathname: '/booking/slots',
              params: {
                providerId: providerId ?? '',
                serviceCode: serviceCode ?? '',
                ...(branchId ? { branchId } : {}),
              },
            })
          }
        />
      </Screen>
    );
  }

  return (
    <Screen contentClassName="px-0 py-0">
      <BookingHeader title="لمن هذا الحجز؟" />
      <ScrollView
        contentContainerClassName="mx-auto w-full max-w-[430px] gap-3 px-4 pb-28 pt-3"
        showsVerticalScrollIndicator={false}
      >
        <BookingJourneyProgress step={2} />
        <View className="flex-row-reverse items-center gap-2 rounded-[12px] bg-surface-subtle p-3">
          <AppIcon
            name={{ ios: 'calendar', android: 'event', web: 'event' }}
            size={18}
            tone="action"
          />
          <View className="min-w-0 flex-1 items-end gap-0.5">
            <AppText align="right" variant="caption" className="text-content-secondary">
              موعدك المختار
            </AppText>
            <AppText align="right" variant="label" className="font-ui-semibold">
              {dateLabel} · {timeLabel}
            </AppText>
          </View>
        </View>
        <View className="gap-1">
          <AppText align="right" variant="heading-4" className="font-ui-bold">
            اختر المريض
          </AppText>
          <AppText align="right" variant="caption" className="text-content-secondary">
            نفس اختيار المريض بالتقييم، لكن بصلاحية حجز مستقلة لكل فرد.
          </AppText>
        </View>

        <RadioGroup
          value={selectedId}
          onValueChange={(id) => {
            if (canBookForPatient(id, scenario) && members.some((person) => person.id === id)) {
              setSelectedId(id);
            }
          }}
          className="gap-2"
        >
          {members.map((person) => {
            const allowed = canBookForPatient(person.id, scenario);
            const selected = person.id === selectedId;
            const subtitle = person.active
              ? 'أنا · الملف الشخصي الأساسي'
              : person.relation + (person.age === null ? '' : ' · ' + person.age + ' سنة');
            return (
              <RadioGroup.Item
                key={person.id}
                value={person.id}
                isDisabled={!allowed}
                accessibilityLabel={
                  person.name + (allowed ? '، مسموح بالحجز' : '، الحجز يحتاج تفويضاً')
                }
                className={
                  'min-h-[72px] flex-row-reverse items-center gap-3 rounded-[13px] border px-3 py-2.5 ' +
                  (selected
                    ? 'border-action-primary bg-action-subtle'
                    : !allowed
                      ? 'border-border-subtle bg-surface-subtle'
                      : 'border-border-subtle bg-surface-default')
                }
              >
                <View className="h-9 w-9 items-center justify-center rounded-full bg-surface-subtle">
                  <AppIcon
                    name={
                      !allowed
                        ? { ios: 'lock.fill', android: 'lock', web: 'lock' }
                        : { ios: 'person', android: 'person_outline', web: 'person_outline' }
                    }
                    tone={!allowed ? 'secondary' : 'action'}
                    size={19}
                  />
                </View>
                <View className="min-w-0 flex-1 items-end gap-0.5">
                  <AppText
                    align="right"
                    variant="label"
                    numberOfLines={1}
                    className="w-full font-ui-bold"
                  >
                    {person.name}
                  </AppText>
                  <AppText
                    align="right"
                    variant="caption"
                    numberOfLines={1}
                    className="w-full text-content-secondary"
                  >
                    {subtitle}
                  </AppText>
                  <AppText
                    align="right"
                    variant="caption"
                    numberOfLines={2}
                    className={
                      allowed ? 'w-full text-content-link' : 'w-full text-tone-danger-text'
                    }
                  >
                    {person.active
                      ? 'ملفي الشخصي'
                      : allowed
                        ? 'يمكنك الحجز نيابةً عنه'
                        : 'يلزم تفويض صالح لإدارة الحجوزات'}
                  </AppText>
                </View>
                <Radio />
              </RadioGroup.Item>
            );
          })}
        </RadioGroup>

        <Button
          label="إضافة فرد من الأسرة"
          endIcon={{ ios: 'person.badge.plus', android: 'person_add', web: 'person_add' }}
          onPress={() => router.push('/profile/dependents/new')}
          size="sm"
          variant="outline"
        />
        <View className="flex-row-reverse items-start gap-2 rounded-[11px] bg-tone-info-fill p-3">
          <AppIcon
            name={{ ios: 'lock.shield', android: 'lock', web: 'lock' }}
            size={18}
            tone="info"
          />
          <AppText align="right" variant="caption" className="min-w-0 flex-1 text-tone-info-text">
            إضافة فرد جديد لا تمنح صلاحية الحجز تلقائياً. ولا تُشارك معلوماته الطبية مع العيادة بدون
            صلاحية مناسبة.
          </AppText>
        </View>
      </ScrollView>
      <View className="border-t border-border-subtle bg-surface-canvas px-4 pb-3 pt-3">
        <View className="mx-auto w-full max-w-[430px] gap-2">
          <Button
            className="min-h-[52px] rounded-[12px]"
            disabled={!canContinue}
            endIcon={{ ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' }}
            label="متابعة لمراجعة الحجز"
            onPress={() => {
              if (!canContinue) return;
              router.push({
                pathname: '/booking/review',
                params: {
                  providerId: providerId ?? '',
                  serviceCode: serviceCode ?? '',
                  ...(branchId ? { branchId } : {}),
                  ...(priceAtSelection ? { priceAtSelection } : {}),
                  dateKey: dateKey ?? '',
                  dateLabel: dateLabel ?? '',
                  timeLabel: timeLabel ?? '',
                  patientId: selectedId,
                  ...(origin === 'assessment' ? { origin, assessmentDraftId } : {}),
                },
              });
            }}
          />
          <BookingSaveLaterAction data={bookingFields} step="patient" />
        </View>
      </View>
    </Screen>
  );
}
