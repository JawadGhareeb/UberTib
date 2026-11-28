import type { MockScenarioDefinition } from '@/shared/state/scenario-store';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';


import { BookingCard } from '@/shared/components/booking/booking-v5-ui';
import { CareV5Badge, CareV5Header } from '@/shared/components/care/care-v5-ui';
import { AppIcon, AppText, Button, Screen, StateView } from '@/shared/components/ui';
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

function getMockBookingForScenario(
  bookingId: string | undefined,
  scenario: MockScenarioDefinition,
): MockBooking | undefined {
  return getMockBookingsForScenario(scenario).find((booking) => booking.id === bookingId);
}


export default function BookingDetailScreen() {
  const router = useRouter();
  const { bookingId } = useLocalSearchParams<{ bookingId?: string }>();
  const scenario = useMockScenario((state) => state.scenario);
  const bookingRequests = useMockScenario((state) => state.bookingRequests);
  const booking =
    bookingRequests.find((request) => request.id === bookingId) ??
    getMockBookingForScenario(bookingId, scenario);
  const [actionsOpen, setActionsOpen] = useState(false);

  if (!bookingId || !booking) {
    return (
      <Screen>
        <StateView
          actionLabel="العودة للمواعيد"
          onAction={() => router.replace({ pathname: '/(tabs)/care', params: { tab: 'bookings' } })}
          title="الحجز غير موجود"
        />
      </Screen>
    );
  }

  const actionDeadlineLabel =
    'actionDeadlineLabel' in booking && typeof booking.actionDeadlineLabel === 'string'
      ? booking.actionDeadlineLabel
      : undefined;
  const isConfirmed = booking.status === 'confirmed';
  const isCancelled = booking.status === 'cancelled';
  const isClosed = booking.status === 'completed' || isCancelled;
  const isSessionRequest = bookingRequests.some((request) => request.id === booking.id);
  const hasAlternative =
    booking.id === 'booking-001' &&
    scenario.flags?.bookingAlternative === true &&
    booking.status === 'pending';
  const canReschedule = isConfirmed && !isSessionRequest;
  const canCancel =
    !isClosed &&
    !isSessionRequest &&
    'cancellationConsequence' in booking &&
    Boolean(booking.cancellationConsequence);
  const canManage = canReschedule || canCancel || hasAlternative;
  const tone =
    booking.status === 'cancelled'
      ? 'danger'
      : isConfirmed || booking.status === 'completed'
        ? 'success'
        : 'warning';

  return (
    <Screen contentClassName="px-0 py-0">
      <CareV5Header
        leftIcon={canManage ? 'more' : 'calendar'}
        onLeftPress={canManage ? () => setActionsOpen(true) : undefined}
        title="تفاصيل الحجز"
      />

      <ScrollView
        contentContainerClassName="mx-auto w-full max-w-[430px] px-4 pb-[120px] pt-2"
        showsVerticalScrollIndicator={false}
      >
        <View className="gap-3 rounded-[16px] border border-border-subtle bg-surface-default p-3.5">
          <View className="flex-row-reverse items-center justify-between gap-2">
            <AppText align="right" variant="caption" className="text-content-secondary">
              {isConfirmed ? 'موعدك المؤكد' : isClosed ? 'الحجز في السجل' : 'طلب موعد'}
            </AppText>
            <CareV5Badge label={booking.statusLabel} tone={tone} />
          </View>
          <AppText align="right" variant="heading-3" className="font-ui-bold">
            {booking.serviceName}
          </AppText>
          <View className="flex-row-reverse items-center gap-2.5">
            <View className="h-11 w-11 items-center justify-center rounded-[12px] bg-action-subtle">
              <AppIcon
                name={{
                  ios: 'person.crop.circle',
                  android: 'person_outline',
                  web: 'person_outline',
                }}
                size={21}
                tone="action"
              />
            </View>
            <View className="min-w-0 flex-1 items-end gap-0.5">
              <AppText align="right" variant="label" className="font-ui-semibold">
                {booking.providerName}
              </AppText>
              <AppText align="right" variant="caption" className="text-content-secondary">
                {booking.branch}
              </AppText>
            </View>
          </View>
          <View className="flex-row-reverse gap-2 border-t border-border-subtle pt-3">
            <View className="min-w-0 flex-1 items-end gap-1 rounded-[12px] bg-surface-subtle p-3">
              <AppIcon
                name={{ ios: 'calendar', android: 'event', web: 'event' }}
                tone="secondary"
                size={18}
              />
              <AppText align="right" variant="caption" className="text-content-secondary">
                التاريخ {isConfirmed ? 'المؤكد' : 'المطلوب'}
              </AppText>
              <AppText align="right" variant="label" className="font-ui-bold">
                {booking.dateLabel}
              </AppText>
            </View>
            <View className="min-w-0 flex-1 items-end gap-1 rounded-[12px] bg-surface-subtle p-3">
              <AppIcon
                name={{ ios: 'clock', android: 'schedule', web: 'schedule' }}
                tone="secondary"
                size={18}
              />
              <AppText align="right" variant="caption" className="text-content-secondary">
                الوقت {isConfirmed ? 'المؤكد' : 'المطلوب'}
              </AppText>
              <AppText align="right" variant="label" className="font-ui-bold">
                {booking.timeLabel}
              </AppText>
            </View>
          </View>
        </View>
        <View
          className={`mt-3 gap-2 rounded-[13px] p-3 ${booking.status === 'cancelled' ? 'bg-tone-danger-fill' : isConfirmed || booking.status === 'completed' ? 'bg-tone-success-fill' : 'bg-tone-warning-fill'}`}
        >
          <View className="flex-row-reverse items-center gap-2">
            <AppIcon
              name={{
                ios: isConfirmed ? 'checkmark.circle' : 'info.circle',
                android: isConfirmed ? 'check_circle' : 'info',
                web: isConfirmed ? 'check_circle' : 'info',
              }}
              tone={
                booking.status === 'cancelled'
                  ? 'danger'
                  : isConfirmed || booking.status === 'completed'
                    ? 'success'
                    : 'warning'
              }
              size={19}
            />
            <AppText align="right" variant="label" className="min-w-0 flex-1 font-ui-bold">
              {isConfirmed
                ? 'العيادة أكدت موعدك'
                : isClosed
                  ? 'الحجز محفوظ في السجل'
                  : 'الطلب بانتظار قرار العيادة'}
            </AppText>
          </View>
          <AppText align="right" variant="caption" className="text-content-secondary">
            {booking.note ?? 'لا تعتبر الموعد مؤكداً قبل وصول قرار العيادة.'}
          </AppText>
          {actionDeadlineLabel ? (
            <AppText
              align="right"
              variant="caption"
              className="font-ui-semibold text-tone-warning-text"
            >
              {actionDeadlineLabel}
            </AppText>
          ) : null}
        </View>
        <BookingCard className="mt-3 gap-2 rounded-[14px] p-3">
          <AppText align="right" variant="label" className="font-ui-bold">
            معلومات الحجز
          </AppText>
          <View className="flex-row-reverse items-center justify-between gap-2">
            <AppText align="right" variant="caption" className="text-content-secondary">
              المريض
            </AppText>
            <AppText align="left" variant="label" className="min-w-0 flex-1 font-ui-semibold">
              {booking.patientName}
            </AppText>
          </View>
          <View className="flex-row-reverse items-center justify-between gap-2 border-t border-border-subtle pt-2">
            <AppText align="right" variant="caption" className="text-content-secondary">
              السعر المعروض
            </AppText>
            <AppText direction="ltr" variant="label" className="font-ui-semibold">
              {booking.priceLabel}
            </AppText>
          </View>
          <AppText align="right" variant="caption" className="text-content-secondary">
            السعر عند طلب الموعد لا يمثل موافقة على خطة علاجية لاحقة.
          </AppText>
        </BookingCard>
        {'patientNote' in booking &&
        typeof booking.patientNote === 'string' &&
        booking.patientNote.trim() ? (
          <BookingCard className="mt-3 gap-1 rounded-[14px] p-3">
            <AppText align="right" variant="label" className="font-ui-semibold">
              ملاحظتك عند الحجز
            </AppText>
            <AppText align="right" variant="caption" className="text-content-secondary">
              {booking.patientNote}
            </AppText>
          </BookingCard>
        ) : null}
        {hasAlternative ? (
          <Button
            className="mt-3"
            label="مراجعة الموعد البديل"
            onPress={() =>
              router.push({
                pathname: '/booking/[bookingId]/alternative',
                params: { bookingId: booking.id },
              })
            }
          />
        ) : null}
      </ScrollView>

      <View className="absolute bottom-0 left-0 right-0 bg-surface-canvas px-4 pb-2 pt-2">
        <View className="mx-auto w-full max-w-[430px] gap-2">
          <Button
            label={isConfirmed || isClosed ? 'العودة إلى حجوزاتي' : 'متابعة حالة الطلب'}
            onPress={() => {
              if (isConfirmed || isClosed) {
                router.replace({ pathname: '/(tabs)/care', params: { tab: 'bookings' } });
              } else {
                router.push({
                  pathname: '/booking/[bookingId]/status',
                  params: { bookingId: booking.id },
                });
              }
            }}
          />
        </View>
      </View>

      <Modal
        animationType="fade"
        onRequestClose={() => setActionsOpen(false)}
        transparent
        visible={actionsOpen && canManage}
      >
        <Pressable className="flex-1 justify-end bg-black/30" onPress={() => setActionsOpen(false)}>
          <Pressable
            className="rounded-t-[22px] bg-surface-default px-4 pb-6 pt-4"
            onPress={(event) => event.stopPropagation()}
          >
            <View className="mx-auto w-full max-w-[430px] gap-2">
              <AppText align="right" className="font-ui-bold" variant="label">
                إدارة الموعد
              </AppText>
              {hasAlternative ? (
                <Button
                  label="الرد على الموعد البديل"
                  onPress={() => {
                    setActionsOpen(false);
                    router.push({
                      pathname: '/booking/[bookingId]/alternative',
                      params: { bookingId },
                    });
                  }}
                  variant="outline"
                />
              ) : null}
              {canReschedule ? (
                <Button
                  label="طلب إعادة الجدولة"
                  onPress={() => {
                    setActionsOpen(false);
                    router.push({
                      pathname: '/booking/[bookingId]/reschedule',
                      params: { bookingId },
                    });
                  }}
                  variant="secondary"
                />
              ) : null}
              {canCancel ? (
                <Button
                  label="طلب إلغاء الحجز"
                  onPress={() => {
                    setActionsOpen(false);
                    router.push({ pathname: '/booking/[bookingId]/cancel', params: { bookingId } });
                  }}
                  variant="destructive"
                />
              ) : null}
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </Screen>
  );
}
