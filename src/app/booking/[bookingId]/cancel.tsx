import type { MockScenarioDefinition } from '@/shared/state/scenario-store';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { KeyboardResponsiveScrollView } from '@/shared/components/ui/keyboard-responsive-scroll-view';

import { BookingHeader, BookingStatusBanner } from '@/shared/components/booking/booking-v5-ui';

import {
  AppText,
  Button,
  ConfirmationDialog,
  Screen,
  StateView,
  TextField,
} from '@/shared/components/ui';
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


export default function CancelBookingScreen() {
  const router = useRouter();
  const { bookingId } = useLocalSearchParams<{ bookingId?: string }>();
  const getBookingMutation = useMockScenario((state) => state.getBookingMutation);
  const scenario = useMockScenario((state) => state.scenario);
  const submitBookingCancellation = useMockScenario((state) => state.submitBookingCancellation);
  useMockScenario((state) => state.bookingMutations);
  const booking = getMockBookingForScenario(bookingId, scenario);
  const mutation = getBookingMutation(bookingId);
  const [reason, setReason] = useState('');
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const cancellationPending = mutation?.cancellation?.status === 'pending';

  if (!booking || !bookingId) {
    return (
      <Screen>
        <StateView actionLabel="العودة" onAction={() => router.back()} title="الحجز غير موجود" />
      </Screen>
    );
  }

  if (cancellationPending) {
    return (
      <Screen contentClassName="px-0 py-0">
        <BookingHeader showBack={false} subtitle="قيد المعالجة" title="طلب الإلغاء" />
        <View className="mx-auto w-full max-w-[390px] flex-1 justify-center px-4">
          <BookingStatusBanner
            body="استلمنا طلب الإلغاء. موعدك الحالي ما زال هو المرجع لحد ما توصل الحالة المؤكدة."
            title="طلب الإلغاء قيد المعالجة"
            tone="warning"
          />
          <Button
            className="mt-5"
            label="العودة لتفاصيل الحجز"
            onPress={() =>
              router.replace({
                pathname: '/booking/[bookingId]',
                params: { bookingId },
              })
            }
          />
        </View>
      </Screen>
    );
  }

  return (
    <Screen contentClassName="px-0 py-0">
      <BookingHeader subtitle="إجراء حساس" title="إلغاء الحجز" />

      <KeyboardResponsiveScrollView
        contentContainerClassName="mx-auto w-full max-w-[390px] px-4 pb-8"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <AppText className="font-ui-bold text-type-heading-3">تأكد قبل الإلغاء</AppText>
        <AppText className="mt-1 text-type-label  text-content-secondary" variant="caption">
          {booking.providerName} · {booking.dateLabel} · {booking.timeLabel}
        </AppText>

        <View className="mt-3">
          <BookingStatusBanner
            body={
              booking.cancellationConsequence ??
              'تعذر تحميل أثر الإلغاء، لذلك لا يمكن إرسال الطلب الآن.'
            }
            title="شو رح يصير بعد الإلغاء؟"
            tone="danger"
          />
        </View>

        <View className="mt-4">
          <TextField
            label="سبب الإلغاء"
            multiline
            onChangeText={setReason}
            placeholder="اكتب سبباً مختصراً"
            value={reason}
          />
        </View>

        <View className="mt-3">
          <BookingStatusBanner
            body="حتى بعد ضغط تأكيد الإلغاء، ما بنعرض الموعد كملغى قبل وصول النتيجة النهائية."
            title="حالة الطلب"
            tone="info"
          />
        </View>

        <View className="mt-4 gap-2">
          <Button
            disabled={!booking.cancellationConsequence || reason.trim().length < 3}
            label="تأكيد طلب الإلغاء"
            onPress={() => setConfirmingCancel(true)}
            variant="destructive"
          />
          <Button label="الاحتفاظ بالموعد" onPress={() => router.back()} variant="secondary" />
        </View>
      </KeyboardResponsiveScrollView>
      <ConfirmationDialog
        visible={confirmingCancel && !cancellationPending}
        title="تأكيد طلب إلغاء الحجز"
        description="لن يُعتبر الموعد ملغى قبل وصول رد العيادة. سيُسجّل طلب الإلغاء، مع الاحتفاظ بحالة الموعد الحالية حتى يُعتمد الإلغاء."
        confirmLabel="إرسال طلب الإلغاء"
        destructive
        onCancel={() => setConfirmingCancel(false)}
        onConfirm={() => {
          if (!booking.cancellationConsequence || reason.trim().length < 3 || cancellationPending)
            return;
          submitBookingCancellation(bookingId);
          setConfirmingCancel(false);
        }}
      />
    </Screen>
  );
}
