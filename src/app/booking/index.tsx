import type { MockScenarioDefinition } from '@/shared/state/scenario-store';
import { cn } from '@/shared/utils/cn';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';


import { CareFilterTabs, CareV5Badge, CareV5Card } from '@/shared/components/care/care-v5-ui';
import { AppHeader } from '@/shared/components/navigation';
import { AppIcon, AppText, Screen } from '@/shared/components/ui';
import { useMockScenario } from '@/shared/state/scenario-store';

// Local booking training fixtures and helpers.
type MockBookingStatus =
  'confirmed' | 'pending' | 'eligibility-review' | 'cancelled' | 'completed';

interface MockBooking {
  id: string;
  serviceCode: string;
  serviceName: string;
  providerId: string;
  providerName: string;
  branch: string;
  patientName: string;
  dateLabel: string;
  timeLabel: string;
  priceLabel: string;
  status: MockBookingStatus;
  /** ISO local date; display labels alone are not sortable. */
  dateKey?: string;
  statusLabel: string;
  note?: string;
  cancellationConsequence?: string;
  closureReasonCode?: 'ALTERNATIVE_EXPIRED' | 'PROVIDER_ELIGIBILITY_SUSPENDED';
  eligibilityReviewDueLabel?: string;
  actionDeadlineLabel?: string;
}

const mockBookings: MockBooking[] = [
  {
    id: 'booking-001',
    serviceCode: 'dental-checkup',
    serviceName: 'فحص الأسنان',
    providerId: 'provider-layan',
    providerName: 'د. ليان يوسف',
    branch: 'مركز نور الأسنان',
    patientName: 'أحمد خالد',
    dateKey: '2026-10-24',
    dateLabel: 'السبت 24 تشرين الأول 2026',
    timeLabel: '10:30 ص',
    priceLabel: '1,250 ل.س',
    status: 'confirmed',
    statusLabel: 'مؤكد',
    note: 'يفضل الوصول قبل الموعد بـ10 دقائق.',
    cancellationConsequence:
      'إلغاء هذا الحجز يلغي الموعد الحالي فقط. لا يوجد أثر مالي مسجل على هذا الحجز، وأي موعد جديد يحتاج طلباً جديداً.',
  },
  {
    id: 'booking-002',
    serviceCode: 'dental-cleaning',
    serviceName: 'تنظيف الأسنان',
    providerId: 'provider-rama',
    providerName: 'د. راما بركات',
    branch: 'عيادات الجميلية',
    patientName: 'أحمد خالد',
    dateKey: '2026-08-28',
    dateLabel: '28 آب 2026',
    timeLabel: '12:30 م',
    priceLabel: '1,750 ل.س',
    status: 'completed',
    statusLabel: 'مكتمل',
  },
  {
    id: 'booking-009',
    serviceCode: 'crowns',
    serviceName: 'تثبيت التاج النهائي',
    providerId: 'provider-nour-hassan',
    providerName: 'د. نور الحسن',
    branch: 'مركز نور الأسنان',
    patientName: 'أحمد خالد',
    dateKey: '2026-09-20',
    dateLabel: 'الأحد 20 أيلول 2026',
    timeLabel: '10:00 ص',
    priceLabel: '9,000 ل.س',
    status: 'completed',
    statusLabel: 'مكتمل',
    note: 'تم تثبيت التاج النهائي وإغلاق الحالة 2764.',
  },
  {
    id: 'booking-006',
    serviceCode: 'root-canal',
    serviceName: 'علاج الجذور',
    providerId: 'provider-karim',
    providerName: 'د. كريم حمدان',
    branch: 'عيادات الشفاء',
    patientName: 'أحمد خالد',
    dateKey: '2026-10-22',
    dateLabel: 'الخميس 22 تشرين الأول 2026',
    timeLabel: '10:30 ص',
    priceLabel: '750 ل.س',
    status: 'confirmed',
    statusLabel: 'مؤكد',
    note: 'موعد منفصل، لا يرتبط تلقائياً بأي حالة علاجية.',
  },
  {
    id: 'booking-007',
    serviceCode: 'teeth-whitening',
    serviceName: 'تبييض الأسنان',
    providerId: 'provider-rama',
    providerName: 'د. راما بركات',
    branch: 'عيادات الجميلية',
    patientName: 'أحمد خالد',
    dateKey: '2026-10-24',
    dateLabel: 'السبت 24 تشرين الأول 2026',
    timeLabel: '9:00 ص',
    priceLabel: '4,750 ل.س',
    status: 'cancelled',
    statusLabel: 'ملغى',
    note: 'تم إلغاء هذا الموعد؛ لا يُعد قابلاً للحضور.',
    cancellationConsequence: 'لا توجد دفعة مثبتة عليه في بيانات التجربة.',
  },
  {
    id: 'booking-008',
    serviceCode: 'periodontics',
    serviceName: 'تنظيف عميق للثة',
    providerId: 'provider-rana',
    providerName: 'د. رنا الخطيب',
    branch: 'مركز الحمدانية لطب الأسنان',
    patientName: 'أحمد خالد',
    dateKey: '2026-10-29',
    dateLabel: 'الخميس 29 تشرين الأول 2026',
    timeLabel: '5:00 م',
    priceLabel: '3,500 ل.س',
    status: 'confirmed',
    statusLabel: 'مؤكد',
    note: 'متابعة علاج اللثة، مرتبط بالحالة 2910.',
  },
  {
    id: 'booking-016',
    serviceCode: 'root-canal',
    serviceName: 'استكمال علاج الجذور',
    providerId: 'provider-layan',
    providerName: 'د. ليان يوسف',
    branch: 'مركز نور الأسنان',
    patientName: 'أحمد خالد',
    dateKey: '2026-10-28',
    dateLabel: 'الأربعاء 28 تشرين الأول 2026',
    timeLabel: '4:00 م',
    priceLabel: '600–900 ل.س',
    status: 'confirmed',
    statusLabel: 'مؤكد',
    note: 'موعد متابعة مرتبط بالحالة 2841.',
  },
];

const mockAlternativeAppointment = {
  bookingId: 'booking-001',
  providerId: 'provider-layan',
  serviceCode: 'dental-checkup',
  requestedDateLabel: 'السبت 24 تشرين الأول',
  requestedTimeLabel: '10:30 ص',
  proposedDateLabel: 'الأحد 25 تشرين الأول',
  proposedTimeLabel: '12:00 م',
  decisionDeadlineLabel: '23 تشرين الأول · 8:00 م',
  reason: 'تعديل على جدول العيادة.',
} as const;

function getMockBookingsForScenario(scenario: MockScenarioDefinition): MockBooking[] {
  if (scenario.flags?.bookingEligibilityCancelled) {
    return mockBookings.map((booking, index) =>
      index === 0
        ? {
            ...booking,
            status: 'cancelled',
            statusLabel: 'أُلغي بدون عقوبة',
            closureReasonCode: 'PROVIDER_ELIGIBILITY_SUSPENDED',
            note: 'لم تُستعد أهلية مقدم الخدمة قبل مهلة المراجعة، لذلك أُلغي الموعد تلقائياً. لا توجد عقوبة على المريض.',
            cancellationConsequence:
              'يمكنك اختيار مقدم خدمة أو موعد جديد. الحجز الملغى يبقى محفوظاً كسجل ولا يعود للحالة المؤكدة.',
          }
        : booking,
    );
  }

  if (scenario.flags?.bookingEligibilityRestored) {
    return mockBookings.map((booking, index) =>
      index === 0
        ? {
            ...booking,
            status: 'confirmed',
            statusLabel: 'مؤكد بعد المراجعة',
            note: 'اكتملت مراجعة الأهلية بقرار جديد صالح، وعاد الموعد للحالة المؤكدة ويمكن حضوره.',
          }
        : booking,
    );
  }

  if (scenario.flags?.bookingAlternativeExpired) {
    return mockBookings.map((booking, index) =>
      index === 0
        ? {
            ...booking,
            status: 'cancelled',
            statusLabel: 'الموعد لم يتأكد',
            closureReasonCode: 'ALTERNATIVE_EXPIRED',
            note: 'انتهت مهلة قبول الموعد البديل، لذلك أغلق طلب الحجز بدون تأكيد. ما في أي عقوبة على المريض.',
            cancellationConsequence:
              'يمكنك إرسال طلب حجز جديد لوقت أو مقدم خدمة آخر. الاقتراح السابق ما عاد قابل للقبول.',
          }
        : booking,
    );
  }

  if (scenario.flags?.bookingEligibilityReview) {
    return mockBookings.map((booking, index) =>
      index === 0
        ? {
            ...booking,
            status: 'eligibility-review',
            statusLabel: 'تحت مراجعة الأهلية',
            eligibilityReviewDueLabel: 'يجب حسم المراجعة قبل ساعتين من الموعد',
            actionDeadlineLabel: 'القرار المتوقع قبل الموعد بساعتين',
            note: 'تم تعليق قابلية حضور الموعد مؤقتاً بعد تغيّر أهلية مقدم الخدمة. لا تتوجه للموعد قبل تحديث الحالة.',
          }
        : booking,
    );
  }

  if (scenario.flags?.bookingAlternative) {
    return mockBookings.map((booking, index) =>
      index === 0
        ? {
            ...booking,
            status: 'pending',
            statusLabel: 'بانتظار قرارك على البديل',
            actionDeadlineLabel: `مهلة القرار: ${mockAlternativeAppointment.decisionDeadlineLabel}`,
            note: 'الموعد المطلوب أصلاً لم يتم تأكيده. العيادة اقترحت وقتاً بديلاً ضمن مهلة محددة.',
          }
        : booking,
    );
  }

  if (scenario.flags?.bookingPending) {
    return mockBookings.map((booking, index) =>
      index === 0
        ? {
            ...booking,
            status: 'pending',
            statusLabel: 'قيد التأكيد',
            actionDeadlineLabel: 'الرد المتوقع خلال 30 دقيقة',
            note: 'تم إرسال طلب الحجز، والعيادة عم تراجع توفر الموعد قبل التأكيد النهائي.',
          }
        : booking,
    );
  }

  return mockBookings;
}


interface BookingCaseCardData {
  id: string;
  bookingId: string;
  title: string;
  meta: string;
  status: string;
  tone: 'primary' | 'warning' | 'info';
  amount: string;
  note: string;
  completedSteps?: number;
}

function BookingCaseCard({
  careCase,
  onPress,
}: {
  careCase: BookingCaseCardData;
  onPress: () => void;
}) {
  const iconTone = careCase.tone === 'warning' ? 'warning' : careCase.tone === 'info' ? 'info' : 'action';
  const badgeBackground = careCase.tone === 'warning' ? 'bg-tone-warning-fill' : careCase.tone === 'info' ? 'bg-tone-info-fill' : 'bg-action-subtle';
  const noteColor = careCase.tone === 'warning' ? 'text-tone-warning-text' : careCase.tone === 'info' ? 'text-tone-info-text' : 'text-content-link';

  return (
    <Pressable
      accessibilityLabel={`${careCase.title}، ${careCase.status}، عرض الحالة`}
      accessibilityRole="button"
      onPress={onPress}
    >
      <CareV5Card className="min-h-[116px] px-3 py-[10px]">
        <View className="flex-row items-center gap-2">
          <CareV5Badge label={careCase.status} tone={careCase.tone} />
          <AppText
            align="right"
            className="min-w-0 flex-1 font-ui-bold"
            numberOfLines={1}
            style={{ fontSize: 13, lineHeight: 20 }}
            variant="label"
          >
            {careCase.title}
          </AppText>
          <View className={cn('h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[10px]', badgeBackground)}>
            <AppIcon
              name={{ ios: 'cross.case', android: 'medical_services', web: 'medical_services' }}
              size={19}
              tone={iconTone}
            />
          </View>
        </View>

        <AppText
          align="right"
          className="mt-1 w-full text-content-secondary"
          numberOfLines={1}
          style={{ fontSize: 10, lineHeight: 17 }}
          variant="caption"
        >
          {careCase.meta}
        </AppText>

        <View className="mt-[7px] flex-row items-center justify-between gap-2">
          <AppText
            direction="ltr"
            className="shrink-0 font-ui-bold"
            numberOfLines={1}
            style={{ fontSize: 11, lineHeight: 17 }}
            variant="label"
          >
            {careCase.amount}
          </AppText>
          <AppText
            align="right"
            className={cn('min-w-0 flex-1 font-ui-medium', noteColor)}
            numberOfLines={1}
            style={{ fontSize: 10.5, lineHeight: 17 }}
            variant="caption"
          >
            {careCase.note}
          </AppText>
        </View>

        {typeof careCase.completedSteps === 'number' ? (
          <View
            accessibilityLabel={`تقدّم العلاج: ${careCase.completedSteps} من 4`}
            className="mt-[6px] flex-row gap-1"
          >
            {[0, 1, 2, 3].map((step) => (
              <View
                className={cn(
                  'h-[5px] flex-1 rounded-full',
                  step < (careCase.completedSteps ?? 0) ? 'bg-action-primary' : 'bg-border-subtle',
                )}
                key={step}
              />
            ))}
          </View>
        ) : null}
      </CareV5Card>
    </Pressable>
  );
}

const filters = ['الكل', 'قادمة', 'مكتملة', 'ملغاة'] as const;
type BookingFilter = (typeof filters)[number];

function bookingFilter(booking: MockBooking): Exclude<BookingFilter, 'الكل'> {
  if (booking.status === 'completed') return 'مكتملة';
  if (booking.status === 'cancelled') return 'ملغاة';
  return 'قادمة';
}

export default function MyBookingsScreen() {
  const router = useRouter();
  const scenario = useMockScenario((state) => state.scenario);
  const bookingRequests = useMockScenario((state) => state.bookingRequests);
  const [filter, setFilter] = useState<BookingFilter>('الكل');
  // Use canonical booking IDs/data rather than a separate visual-only case list.
  const bookings = [...bookingRequests, ...getMockBookingsForScenario(scenario)];
  const visibleBookings =
    filter === 'الكل' ? bookings : bookings.filter((booking) => bookingFilter(booking) === filter);
  const upcomingCount = bookings.filter((booking) => bookingFilter(booking) === 'قادمة').length;

  return (
    <Screen contentClassName="px-0 py-0" header={<AppHeader variant="primary" title="حجوزاتي" />}>
      <ScrollView
        contentContainerClassName="mx-auto w-full max-w-[430px] px-4 pb-5 pt-[7px]"
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row items-center justify-between gap-3">
          <CareV5Badge label={`${upcomingCount} حجوزات قادمة`} />
          <View className="min-w-0 flex-1 items-end">
            <AppText align="right" className="font-ui-bold" variant="heading-4">
              مواعيدي وحجوزاتي
            </AppText>
          </View>
        </View>

        <CareFilterTabs
          iconPlacement="inline"
          items={filters}
          onChange={(next) => setFilter(next as BookingFilter)}
          selected={filter}
        />

        <View className="mt-[7px] gap-[7px]">
          {visibleBookings.map((booking) => {
            const tone =
              booking.status === 'pending' || booking.status === 'eligibility-review'
                ? 'warning'
                : booking.status === 'completed'
                  ? 'primary'
                  : 'info';
            return (
              <BookingCaseCard
                careCase={{
                  id: booking.id,
                  bookingId: booking.id,
                  title: booking.serviceName,
                  meta: `${booking.providerName} · ${booking.branch} · ${booking.patientName}`,
                  status: booking.statusLabel,
                  tone,
                  amount: booking.priceLabel,
                  note: booking.note ?? `${booking.dateLabel} · ${booking.timeLabel}`,
                  completedSteps:
                    booking.status === 'completed'
                      ? 4
                      : booking.status === 'confirmed'
                        ? 2
                        : booking.status === 'cancelled'
                          ? 0
                          : 1,
                }}
                key={booking.id}
                onPress={() =>
                  router.push({
                    pathname: '/booking/[bookingId]',
                    params: { bookingId: booking.id },
                  })
                }
              />
            );
          })}
          {visibleBookings.length === 0 ? (
            <View className="items-center rounded-[12px] bg-surface-default px-4 py-6">
              <AppText align="center" className="font-ui-semibold" variant="label">
                ما في حجوزات ضمن هذا التصنيف
              </AppText>
            </View>
          ) : null}
        </View>
      </ScrollView>
    </Screen>
  );
}
