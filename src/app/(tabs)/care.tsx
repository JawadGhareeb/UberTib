import type { MockScenarioDefinition } from '@/shared/state/scenario-store';
import { useState } from 'react';
import { Platform, Pressable, View, ScrollView, useWindowDimensions } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { AppIcon, AppText, ReadStateNotice, Screen } from '@/shared/components/ui';
import { AppliedFilterChips, type AppliedFilterItem } from '@/shared/components/filters/applied-filter-chips';
import { BottomSheet, Button as HeroButton, Chip } from 'heroui-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { type StructuralReadState } from '@/shared/types/structural-read-state';
import { type BookingItem, type CareItem } from '@/shared/types/overview-items';

import { type LocalCareDraft, useCareDrafts } from '@/shared/state/care-draft-provider';
import { CaseRow } from '@/shared/components/care/case-overview-card';
import { BookingRow } from '@/shared/components/care/booking-overview-card';
import { SectionTabs } from '@/shared/components/ui/section-tabs';

import { useMockScenario } from '@/shared/state/scenario-store';
import { getDraftCaseDisplay } from '@/shared/utils/care/care-draft-display';
import { AppHeader } from '@/shared/components/navigation';
import { PATIENT_TAB_BAR_HEIGHT } from '@/shared/components/navigation/patient-tab-metrics';
import { partitionCareRecords } from '@/shared/utils/care/care-overview-view';

// Local care and record training fixtures.
type CareStageStatus = 'completed' | 'current' | 'upcoming';

interface MockCareStage {
  id: string;
  title: string;
  status: CareStageStatus;
  statusLabel: string;
  dateLabel: string;
  note: string;
  correction?: {
    previousStatusLabel: string;
    reason: string;
    correctedAtLabel: string;
  };
}

interface MockTreatmentPlanItem {
  id: string;
  title: string;
  quantityLabel: string;
  priceLabel: string;
  statusLabel: string;
}

interface MockPlanAmendment {
  caseId: string;
  proposedVersionLabel: string;
  supersedesVersionLabel: string;
  previousAcceptedTotalLabel: string;
  proposedTotalLabel: string;
  priceDifferenceLabel: string;
  reason: string;
  changedItems: {
    id: string;
    title: string;
    change: string;
  }[];
}

const mockPlanAmendment: MockPlanAmendment = {
  caseId: 'case-001',
  proposedVersionLabel: 'الخطة 3',
  supersedesVersionLabel: 'الخطة 2',
  previousAcceptedTotalLabel: '2,250 ل.س',
  proposedTotalLabel: '2,875 ل.س',
  priceDifferenceLabel: '+625 ل.س',
  reason: 'تم اقتراح تعديل على النسخة المقبولة بعد تقييم بنية السن وشرح خيارات الترميم للمريض.',
  changedItems: [
    {
      id: 'amendment-line-001',
      title: 'بناء قلب للضرس 46',
      change: 'إضافة بند جديد بقيمة 375 ل.س لدعم الترميم بعد تقييم بنية السن.',
    },
    {
      id: 'amendment-line-002',
      title: 'الترميم النهائي',
      change: 'تغيير المادة من كومبوزيت قياسي إلى ترميم خزفي مختبري بفرق 250 ل.س.',
    },
  ],
};

interface MockFollowUp {
  id: string;
  bookingId?: string;
  title: string;
  dateLabel: string;
  statusLabel: string;
  actionLabel: string;
  note: string;
  state?: 'scheduled' | 'due' | 'overdue' | 'completed' | 'later';
}

interface MockCareTimelineEvent {
  id: string;
  title: string;
  dateLabel: string;
  detail: string;
}

interface MockCareCase {
  id: string;
  title: string;
  service: string;
  provider: string;
  branch: string;
  statusLabel: string;
  progress: number;
  startedAtLabel: string;
  nextAction: string;
  nextDateLabel: string;
  acceptedTotalLabel: string;
  planVersionLabel: string;
  planAcceptedAtLabel: string;
  stages: MockCareStage[];
  treatmentPlan: MockTreatmentPlanItem[];
  followUps: MockFollowUp[];
  timeline: MockCareTimelineEvent[];
}

const mockCareCases: MockCareCase[] = [
  {
    id: 'case-001',
    title: '46 علاج جذور الضرس',
    service: 'علاج العصب',
    provider: 'د. ليان يوسف',
    branch: 'مركز نور الأسنان · الجميلية',
    statusLabel: 'قيد العلاج',
    progress: 66,
    startedAtLabel: 'بدأت في 7 سبتمبر 2026',
    nextAction: 'دليل مالي مطلوب قبل الإكمال',
    nextDateLabel: 'الأربعاء، 28 تشرين الأول · 4:00 م',
    acceptedTotalLabel: '2,250 ل.س',
    planVersionLabel: 'الخطة 2',
    planAcceptedAtLabel: 'تمت الموافقة في 8 سبتمبر 2026',
    stages: [
      {
        id: 'stage-assessment',
        title: 'الفحص والتشخيص',
        status: 'completed',
        statusLabel: 'مكتملة',
        dateLabel: '7 سبتمبر',
        note: 'تم تقييم السن وتأكيد الحاجة لعلاج العصب.',
      },
      {
        id: 'stage-root-canal',
        title: 'تنظيف وعلاج القنوات',
        status: 'current',
        statusLabel: 'الحالية',
        dateLabel: 'من 14 أيلول حتى 28 تشرين الأول',
        note: 'تمت الجلسة الأولى، والجلسة التالية لاستكمال تنظيف القنوات وإغلاقها.',
      },
      {
        id: 'stage-restoration',
        title: 'الترميم النهائي',
        status: 'upcoming',
        statusLabel: 'قادمة',
        dateLabel: 'بعد إكمال العلاج',
        note: 'تبدأ بعد إكمال مرحلة علاج القنوات وتقييم السن.',
      },
      {
        id: 'stage-followup-close',
        title: 'المتابعة وإغلاق الحالة',
        status: 'upcoming',
        statusLabel: 'قادمة',
        dateLabel: 'بعد الترميم النهائي',
        note: 'تُراجع الأدلة النهائية واستجابة السن بعد العلاج قبل إغلاق الحالة.',
      },
    ],
    treatmentPlan: [
      {
        id: 'plan-line-001',
        title: 'علاج عصب للضرس',
        quantityLabel: '1 سن',
        priceLabel: '1,750 ل.س',
        statusLabel: 'ضمن الخطة',
      },
      {
        id: 'plan-line-002',
        title: 'ترميم نهائي',
        quantityLabel: '1 سن',
        priceLabel: '500 ل.س',
        statusLabel: 'ضمن الخطة',
      },
    ],
    followUps: [
      {
        id: 'follow-up-001',
        bookingId: 'booking-016',
        title: 'جلسة استكمال علاج العصب',
        dateLabel: 'الأربعاء، 28 تشرين الأول · 4:00 م',
        statusLabel: 'محجوزة',
        state: 'scheduled',
        actionLabel: 'عرض الموعد',
        note: 'تجنب المضغ القاسي على الجهة المعالجة حتى موعد الجلسة.',
      },
      {
        id: 'follow-up-002',
        title: 'متابعة بعد إكمال العلاج',
        dateLabel: 'بعد 14 يوماً من الإكمال',
        statusLabel: 'لاحقاً',
        state: 'later',
        actionLabel: 'لا إجراء الآن',
        note: 'تظهر للتأكد من استقرار الحالة بعد إكمال الخطة.',
      },
    ],
    timeline: [
      {
        id: 'event-001',
        title: 'تقييم أولي مساعد',
        dateLabel: '7 سبتمبر',
        detail: 'الملخص الأولي لا يُعد تشخيصاً نهائياً؛ ينتظر الفحص السريري.',
      },
      {
        id: 'event-002',
        title: 'استجابة المركز والموعد',
        dateLabel: '7 سبتمبر',
        detail: 'قبل المركز الحالة وتم تسجيل الموعد في سجل الزيارة.',
      },
      {
        id: 'event-003',
        title: 'تشخيص الطبيب بعد الفحص',
        dateLabel: '8 سبتمبر',
        detail: 'التهاب لبي غير عكوس بالضرس 46؛ سُجّل التشخيص في ملف الحالة.',
      },
      {
        id: 'event-004',
        title: 'قبول الخطة والشروط',
        dateLabel: '8 سبتمبر',
        detail: 'تمت الموافقة على الخطة 2 وشروطها المالية حسب سجل الحالة.',
      },
      {
        id: 'event-005',
        title: 'المرحلة الأولى والأدلة',
        dateLabel: '14 سبتمبر',
        detail: 'انتهت الجلسة الأولى؛ ما زالت الأشعة النهائية مطلوبة للإكمال.',
      },
      {
        id: 'event-006',
        title: 'دفعة خارجية مسجلة',
        dateLabel: '14 سبتمبر',
        detail: 'تم تسجيل دفعة نقدية في العيادة بقيمة 750 ل.س في سجل الحالة.',
      },
      {
        id: 'event-007',
        title: 'متابعة مستحقة',
        dateLabel: '20 سبتمبر',
        detail: 'تذكير بموعد المتابعة مع حفظ سجل الزيارة.',
      },
    ],
  },
  {
    id: 'case-002',
    title: 'ترميم حشوة خلفية',
    service: 'حشوات الأسنان',
    provider: 'د. عمر الأحمد',
    branch: 'مركز الفرقان التخصصي',
    statusLabel: 'مكتملة',
    progress: 100,
    startedAtLabel: 'بدأت في 22 أغسطس 2026',
    nextAction: 'لا يوجد إجراء مطلوب',
    nextDateLabel: 'المتابعة الدورية بعد 6 أشهر',
    acceptedTotalLabel: '2,500 ل.س',
    planVersionLabel: 'الخطة 1',
    planAcceptedAtLabel: 'تمت الموافقة في 22 أغسطس 2026',
    stages: [
      {
        id: 'stage-filling-assessment',
        title: 'الفحص والتحضير',
        status: 'completed',
        statusLabel: 'مكتملة',
        dateLabel: '22 أغسطس',
        note: 'تم تقييم السن وتحضيره للترميم.',
      },
      {
        id: 'stage-filling',
        title: 'الترميم النهائي',
        status: 'completed',
        statusLabel: 'مكتملة',
        dateLabel: '24 أغسطس',
        note: 'تم إكمال الحشوة وفحص الإطباق.',
      },
    ],
    treatmentPlan: [
      {
        id: 'plan-line-filling',
        title: 'حشوة تجميلية',
        quantityLabel: '1 سن',
        priceLabel: '2,500 ل.س',
        statusLabel: 'مكتملة',
      },
    ],
    followUps: [
      {
        id: 'follow-up-filling',
        title: 'متابعة دورية',
        dateLabel: 'فبراير 2027',
        statusLabel: 'لاحقاً',
        state: 'later',
        actionLabel: 'لا إجراء الآن',
        note: 'متابعة روتينية ضمن الزيارة الدورية القادمة.',
      },
    ],
    timeline: [
      {
        id: 'event-filling-001',
        title: 'بدء الحالة',
        dateLabel: '22 أغسطس',
        detail: 'تم توثيق الحاجة للترميم بعد الفحص.',
      },
      {
        id: 'event-filling-002',
        title: 'إكمال العلاج',
        dateLabel: '24 أغسطس',
        detail: 'اكتمل الترميم النهائي وأغلقت الحالة.',
      },
    ],
  },
  {
    id: 'case-003',
    title: 'تنظيف وعلاج اللثة',
    service: 'علاج اللثة',
    provider: 'د. رنا الخطيب',
    branch: 'مركز الحمدانية لطب الأسنان',
    statusLabel: 'قيد العلاج',
    progress: 40,
    startedAtLabel: 'بدأت في 12 سبتمبر 2026',
    nextAction: 'جلسة تنظيف عميق للجهة اليسرى',
    nextDateLabel: 'الخميس، 29 تشرين الأول · 5:00 م',
    acceptedTotalLabel: '3,500 ل.س',
    planVersionLabel: 'الخطة 1',
    planAcceptedAtLabel: 'تمت الموافقة في 12 سبتمبر 2026',
    stages: [
      {
        id: 'stage-gum-assessment',
        title: 'فحص اللثة',
        status: 'completed',
        statusLabel: 'مكتملة',
        dateLabel: '12 سبتمبر',
        note: 'تم تقييم حالة اللثة وتحديد مناطق الالتهاب.',
      },
      {
        id: 'stage-deep-cleaning',
        title: 'التنظيف العميق',
        status: 'current',
        statusLabel: 'الحالية',
        dateLabel: 'من 18 أيلول حتى 29 تشرين الأول',
        note: 'بدأ تنظيف الجهة اليمنى، والجلسة القادمة لاستكمال الجهة اليسرى.',
      },
      {
        id: 'stage-gum-review',
        title: 'إعادة التقييم',
        status: 'upcoming',
        statusLabel: 'قادمة',
        dateLabel: 'بعد أسبوعين',
        note: 'إعادة فحص استجابة اللثة بعد إكمال جلسات التنظيف.',
      },
    ],
    treatmentPlan: [
      {
        id: 'plan-gum-001',
        title: 'تنظيف عميق للثة',
        quantityLabel: 'جلستان',
        priceLabel: '3,000 ل.س',
        statusLabel: 'ضمن الخطة',
      },
      {
        id: 'plan-gum-002',
        title: 'جلسة متابعة',
        quantityLabel: '1 جلسة',
        priceLabel: '500 ل.س',
        statusLabel: 'ضمن الخطة',
      },
    ],
    followUps: [
      {
        id: 'follow-up-gum-001',
        bookingId: 'booking-008',
        title: 'استكمال التنظيف العميق',
        dateLabel: 'الخميس، 29 تشرين الأول · 5:00 م',
        statusLabel: 'قادمة',
        state: 'scheduled',
        actionLabel: 'عرض التفاصيل',
        note: 'الاستمرار بالتنظيف المنزلي اللطيف حتى موعد الجلسة.',
      },
    ],
    timeline: [
      {
        id: 'event-gum-001',
        title: 'بدء خطة علاج اللثة',
        dateLabel: '12 سبتمبر',
        detail: 'تم اعتماد خطة العلاج بعد فحص اللثة.',
      },
      {
        id: 'event-gum-002',
        title: 'إكمال الجلسة الأولى',
        dateLabel: '18 سبتمبر',
        detail: 'تم تنظيف الجهة اليمنى وتسجيل استجابة جيدة.',
      },
    ],
  },
  {
    id: 'case-004',
    title: 'ترميم وتاج',
    service: 'التركيبات السنية',
    provider: 'د. نور الحسن',
    branch: 'مركز نور الأسنان · الجميلية',
    statusLabel: 'مكتملة',
    progress: 100,
    startedAtLabel: 'بدأت في 2 سبتمبر 2026',
    nextAction: 'متاحة لتقييم التجربة',
    nextDateLabel: 'اكتملت 20 سبتمبر 2026',
    acceptedTotalLabel: '9,000 ل.س',
    planVersionLabel: 'الخطة 1',
    planAcceptedAtLabel: 'تمت الموافقة في 2 سبتمبر 2026',
    stages: [
      {
        id: 'stage-crown-prep',
        title: 'تحضير السن',
        status: 'completed',
        statusLabel: 'مكتملة',
        dateLabel: '2 سبتمبر',
        note: 'تم تحضير السن وأخذ القياسات.',
      },
      {
        id: 'stage-crown-temp',
        title: 'التاج المؤقت',
        status: 'completed',
        statusLabel: 'مكتملة',
        dateLabel: '2 سبتمبر',
        note: 'تم تركيب تاج مؤقت لحين تجهيز التاج النهائي.',
      },
      {
        id: 'stage-crown-lab',
        title: 'تجهيز التاج',
        status: 'completed',
        statusLabel: 'مكتملة',
        dateLabel: '17 سبتمبر',
        note: 'وصل التاج النهائي من المختبر وتمت مراجعته.',
      },
      {
        id: 'stage-crown-fit',
        title: 'التثبيت النهائي',
        status: 'completed',
        statusLabel: 'مكتملة',
        dateLabel: '20 سبتمبر',
        note: 'تم تثبيت التاج وفحص الإطباق وأغلقت الحالة.',
      },
    ],
    treatmentPlan: [
      {
        id: 'plan-crown-001',
        title: 'تاج خزفي',
        quantityLabel: '1 تاج',
        priceLabel: '9,000 ل.س',
        statusLabel: 'ضمن الخطة',
      },
    ],
    followUps: [
      {
        id: 'follow-up-crown-001',
        bookingId: 'booking-009',
        title: 'تثبيت التاج النهائي',
        dateLabel: '20 سبتمبر · زيارة مكتملة',
        statusLabel: 'مكتملة',
        state: 'completed',
        actionLabel: 'لا إجراء مطلوب',
        note: 'تمت متابعة التثبيت وإغلاق العلاج.',
      },
    ],
    timeline: [
      {
        id: 'event-crown-001',
        title: 'تحضير السن وأخذ القياس',
        dateLabel: '2 سبتمبر',
        detail: 'تم تحضير السن وإرسال القياسات للمختبر.',
      },
      {
        id: 'event-crown-002',
        title: 'اكتملت زيارة التاج النهائي',
        dateLabel: '20 سبتمبر',
        detail: 'تم تثبيت التاج النهائي وتوثيق إكمال الحالة.',
      },
    ],
  },
];

function getMockCareCase(caseId: string): MockCareCase | undefined {
  return mockCareCases.find((item) => item.id === caseId);
}

function getMockCareCaseForScenario(
  caseId: string,
  scenario: MockScenarioDefinition,
): MockCareCase | undefined {
  const careCase = getMockCareCase(caseId);

  if (!careCase) {
    return undefined;
  }

  if (scenario.flags?.carePlanAmendmentAccepted && caseId === 'case-001') {
    return {
      ...careCase,
      acceptedTotalLabel: mockPlanAmendment.proposedTotalLabel,
      planVersionLabel: mockPlanAmendment.proposedVersionLabel,
      planAcceptedAtLabel: 'تمت الموافقة في 20 سبتمبر 2026',
      treatmentPlan: careCase.treatmentPlan.map((item) =>
        item.id === 'plan-line-002'
          ? {
              ...item,
              title: 'ترميم نهائي مدعّم',
              priceLabel: '1,125 ل.س',
              statusLabel: 'ضمن الخطة المقبولة',
            }
          : item,
      ),
      timeline: [
        ...careCase.timeline,
        {
          id: 'event-amendment-accepted',
          title: 'تم اعتماد تعديل الخطة',
          dateLabel: '20 سبتمبر · 11:40 ص',
          detail:
            'تمت ترقية الخطة 3 إلى النسخة الحاكمة بعد وصول تأكيد الموافقة، وبقيت الخطة 2 محفوظة كسجل تاريخي.',
        },
      ],
    };
  }

  if (scenario.flags?.careStageReopened && caseId === 'case-001') {
    return {
      ...careCase,
      stages: careCase.stages.map((stage) =>
        stage.id === 'stage-assessment'
          ? {
              ...stage,
              status: 'current',
              statusLabel: 'أُعيد فتحها للتصحيح',
              dateLabel: 'أعيد فتحها في 20 سبتمبر',
              note: 'تمت إعادة فتح المرحلة لتصحيح توثيق التشخيص قبل متابعة الخطة. الحدث السابق بقي محفوظاً في السجل.',
              correction: {
                previousStatusLabel: 'كانت مكتملة',
                reason:
                  'وردت ملاحظة سريرية موثقة تتطلب تصحيح تفاصيل التشخيص، لذلك أعيد فتح المرحلة بدلاً من تعديل السجل السابق بصمت.',
                correctedAtLabel: '20 سبتمبر 2026 · 9:10 ص',
              },
            }
          : stage,
      ),
    };
  }

  if (
    (scenario.flags?.followUpDue ||
      scenario.flags?.followUpOverdue ||
      scenario.flags?.followUpCompleted) &&
    caseId === 'case-001'
  ) {
    return {
      ...careCase,
      followUps: careCase.followUps.map((followUp, index) => {
        if (index !== 0) {
          return followUp;
        }

        if (scenario.flags?.followUpCompleted) {
          return {
            ...followUp,
            state: 'completed',
            statusLabel: 'مكتملة',
            actionLabel: 'عرض السجل',
            note: 'تم تسجيل تنفيذ المتابعة في 20 سبتمبر ولم يعد هناك إجراء مطلوب للمريض.',
          };
        }

        if (scenario.flags?.followUpOverdue) {
          return {
            ...followUp,
            bookingId: undefined,
            state: 'overdue',
            statusLabel: 'متأخرة',
            dateLabel: 'كان موعدها 18 سبتمبر',
            actionLabel: 'احجز المتابعة',
            note: 'موعد المتابعة المستحق مرّ بدون تسجيل إكمال. المتابعة ما زالت مطلوبة حتى يتم حجزها أو إغلاقها بمعلومة authoritative.',
          };
        }

        return {
          ...followUp,
          bookingId: undefined,
          state: 'due',
          statusLabel: 'مستحقة الآن',
          dateLabel: 'مستحقة اليوم',
          actionLabel: 'احجز المتابعة',
          note: 'المتابعة أصبحت مستحقة حسب الخطة، وتظل ظاهرة هنا حتى لو لم يصل أي إشعار خارجي.',
        };
      }),
    };
  }

  return careCase;
}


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

function isUpcomingMockBooking(
  booking: Pick<MockBooking, 'status' | 'dateKey'>,
  today: Date = new Date(),
): boolean {
  if (booking.status !== 'confirmed' || !booking.dateKey) return false;
  const [year, month, day] = booking.dateKey.split('-').map(Number);
  if (!year || !month || !day) return false;
  return new Date(year, month - 1, day, 23, 59, 59).getTime() >= today.getTime();
}


type CareMainTab = 'cases' | 'bookings';
type CareCaseQuickFilter = 'الكل' | 'قيد العلاج' | 'مكتملة' | 'مسودة';
type CareBookingQuickFilter = 'الكل' | 'القادمة' | 'بانتظار التأكيد';
const caseQuickFilters: readonly CareCaseQuickFilter[] = [
  'الكل',
  'قيد العلاج',
  'مكتملة',
  'مسودة',
];
const bookingQuickFilters: readonly CareBookingQuickFilter[] = [
  'الكل',
  'القادمة',
  'بانتظار التأكيد',
];

type CaseAdvancedFilters = {
  actionRequired: boolean;
  provider: string;
  clinic: string;
};
type BookingAdvancedFilters = {
  status: 'all' | 'confirmed' | 'pending' | 'completed' | 'cancelled';
  period: 'all' | 'future' | 'past';
  dateFrom: string | null;
  dateTo: string | null;
  provider: string;
  clinic: string;
  patient: string;
};
const defaultCaseAdvanced: CaseAdvancedFilters = {
  actionRequired: false,
  provider: '',
  clinic: '',
};
const defaultBookingAdvanced: BookingAdvancedFilters = {
  status: 'all',
  period: 'all',
  dateFrom: null,
  dateTo: null,
  provider: '',
  clinic: '',
  patient: '',
};

function bookingDateKey(record: BookingItem) {
  return 'dateKey' in record && typeof record.dateKey === 'string' ? record.dateKey : undefined;
}
function todayDateKey(date: Date) {
  const y = date.getFullYear();
  return [
    y,
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

function isCaseActionRequired(careCase: MockCareCase): boolean {
  return (
    careCase.progress < 100 &&
    Boolean(careCase.nextAction.trim() && careCase.nextAction !== 'لا يوجد إجراء مطلوب')
  );
}
function filterCaseRecords(
  records: readonly MockCareCase[],
  quick: CareCaseQuickFilter,
  advanced: CaseAdvancedFilters,
): MockCareCase[] {
  return records
    .filter(
      (careCase) =>
        (quick === 'الكل' ||
          (quick === 'مكتملة'
            ? careCase.progress >= 100
            : quick === 'مسودة'
              ? false
              : careCase.progress < 100)) &&
        (!advanced.actionRequired || isCaseActionRequired(careCase)) &&
        (!advanced.provider || careCase.provider === advanced.provider) &&
        (!advanced.clinic || careCase.branch === advanced.clinic),
    )
    .sort(
      (a, b) =>
        Number(isCaseActionRequired(b)) - Number(isCaseActionRequired(a)) ||
        Number(a.progress >= 100) - Number(b.progress >= 100) ||
        a.id.localeCompare(b.id),
    );
}

/** A draft is a case-list status, not a separate treatment section. */
function filterDraftCaseRecords(
  drafts: readonly LocalCareDraft[],
  quick: CareCaseQuickFilter,
  advanced: CaseAdvancedFilters,
): LocalCareDraft[] {
  if (quick !== 'الكل' && quick !== 'مسودة') return [];
  return drafts
    .filter((draft) => {
      const { provider, branch } = getDraftCaseDisplay(draft);
      return (
        (!advanced.provider || provider === advanced.provider) &&
        (!advanced.clinic || branch === advanced.clinic)
      );
      // Every unfinished draft has a user action: resume the interrupted flow.
    })
    .sort((a, b) => b.updatedAt - a.updatedAt);
}

function filterBookingRecords(
  records: readonly BookingItem[],
  quick: CareBookingQuickFilter,
  advanced: BookingAdvancedFilters,
  now = new Date(),
): BookingItem[] {
  const today = todayDateKey(now);
  return records.filter((booking) => {
    const pending = booking.status === 'pending' || booking.status === 'eligibility-review';
    const upcoming = isUpcomingMockBooking(booking, now);
    const dateKey = bookingDateKey(booking);
    const quickMatches =
      quick === 'الكل' ||
      (quick === 'القادمة' && upcoming) ||
      (quick === 'بانتظار التأكيد' && pending);
    const statusMatches =
      advanced.status === 'all' ||
      (advanced.status === 'pending' ? pending : booking.status === advanced.status);
    const periodMatches =
      (advanced.period === 'all' ||
        (advanced.period === 'future' ? upcoming : Boolean(dateKey && dateKey < today))) &&
      (!advanced.dateFrom || Boolean(dateKey && dateKey >= advanced.dateFrom)) &&
      (!advanced.dateTo || Boolean(dateKey && dateKey <= advanced.dateTo));
    return (
      quickMatches &&
      statusMatches &&
      periodMatches &&
      (!advanced.provider || booking.providerName === advanced.provider) &&
      (!advanced.clinic || booking.branch === advanced.clinic) &&
      (!advanced.patient || booking.patientName === advanced.patient)
    );
  });
}

function caseAdvancedLabels(filters: CaseAdvancedFilters): string[] {
  return [filters.actionRequired ? 'مطلوب مني إجراء' : '', filters.provider, filters.clinic].filter(
    Boolean,
  );
}
function bookingAdvancedLabels(filters: BookingAdvancedFilters): string[] {
  const statusLabels = {
    all: '',
    confirmed: 'مؤكد',
    pending: 'بانتظار التأكيد',
    completed: 'مكتمل',
    cancelled: 'ملغى',
  };
  const periodLabels = { all: '', future: 'القادمة', past: 'السابقة' };
  return [
    statusLabels[filters.status],
    periodLabels[filters.period],
    filters.dateFrom ? 'من ' + filters.dateFrom : '',
    filters.dateTo ? 'حتى ' + filters.dateTo : '',
    filters.provider,
    filters.clinic,
    filters.patient,
  ].filter(Boolean);
}


function toISO(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}
function fromISO(key: string | null): Date {
  if (!key) return new Date();
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year || 2026, (month || 1) - 1, day || 1, 12);
}
function display(key: string | null) {
  return key
    ? fromISO(key).toLocaleDateString('ar', { year: 'numeric', month: 'short', day: 'numeric' })
    : 'اختار التاريخ';
}

function CareBookingDateFilter({
  value,
  onChange,
}: {
  value: BookingAdvancedFilters;
  onChange: (next: BookingAdvancedFilters) => void;
}) {
  const [active, setActive] = useState<'dateFrom' | 'dateTo' | null>(null);
  const choose = (field: 'dateFrom' | 'dateTo', selected: Date) => {
    const iso = toISO(selected);
    // Keep the two bounds valid even when the user changes the first one.
    onChange({
      ...value,
      [field]: iso,
      ...(field === 'dateFrom' && value.dateTo && iso > value.dateTo ? { dateTo: iso } : {}),
      ...(field === 'dateTo' && value.dateFrom && iso < value.dateFrom ? { dateFrom: iso } : {}),
    });
  };
  return (
    <View className="gap-2">
      <View className="flex-row-reverse items-center justify-between gap-2">
        <AppText align="right" variant="label" className="font-ui-semibold">
          نطاق تاريخ محدد
        </AppText>
        {value.dateFrom || value.dateTo ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="مسح نطاق التاريخ"
            className="min-h-[38px] justify-center"
            onPress={() => onChange({ ...value, dateFrom: null, dateTo: null })}
          >
            <AppText variant="caption" className="text-content-link">
              مسح التاريخ
            </AppText>
          </Pressable>
        ) : null}
      </View>
      <View className="flex-row-reverse gap-2">
        {(['dateFrom', 'dateTo'] as const).map((field) => (
          <Pressable
            key={field}
            accessibilityRole="button"
            accessibilityLabel={
              field === 'dateFrom' ? 'اختيار تاريخ البداية' : 'اختيار تاريخ النهاية'
            }
            className="min-h-[60px] min-w-0 flex-1 items-end justify-center gap-1 rounded-[12px] bg-surface-subtle px-3"
            onPress={() => setActive(field)}
          >
            <AppText align="right" variant="caption" className="text-content-secondary">
              {field === 'dateFrom' ? 'من' : 'إلى'}
            </AppText>
            <View className="flex-row-reverse items-center gap-2">
              <AppIcon
                name={{ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }}
                tone="action"
                size={16}
              />
              <AppText align="right" variant="label" className="min-w-0 flex-1" numberOfLines={1}>
                {display(value[field])}
              </AppText>
            </View>
          </Pressable>
        ))}
      </View>
      {active ? (
        <DateTimePicker
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          value={fromISO(value[active])}
          onChange={(event, date) => {
            if (event.type === 'set' && date) choose(active, date);
            if (Platform.OS !== 'ios') setActive(null);
          }}
        />
      ) : null}
      {active && Platform.OS === 'ios' ? (
        <Pressable
          className="min-h-[40px] self-end justify-center px-3"
          accessibilityRole="button"
          accessibilityLabel="تأكيد اختيار التاريخ"
          onPress={() => setActive(null)}
        >
          <AppText variant="label" className="text-content-link">
            تم
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

const bookingStatusLabels: Record<BookingAdvancedFilters['status'], string> = {
  all: '',
  confirmed: 'مؤكد',
  pending: 'بانتظار التأكيد',
  completed: 'مكتمل',
  cancelled: 'ملغى',
};
const bookingPeriodLabels: Record<BookingAdvancedFilters['period'], string> = {
  all: '',
  future: 'القادمة',
  past: 'السابقة',
};

/** All dismiss actions update only their own tab and their own filter field. */
function CareAppliedFilterChips({
  tab,
  caseQuick,
  bookingQuick,
  caseFilters,
  bookingFilters,
  onCaseQuickChange,
  onBookingQuickChange,
  onCaseChange,
  onBookingChange,
  onClearAll,
  inset = false,
}: {
  tab: CareMainTab;
  caseQuick: CareCaseQuickFilter;
  bookingQuick: CareBookingQuickFilter;
  caseFilters: CaseAdvancedFilters;
  bookingFilters: BookingAdvancedFilters;
  onCaseQuickChange: (value: CareCaseQuickFilter) => void;
  onBookingQuickChange: (value: CareBookingQuickFilter) => void;
  onCaseChange: (value: CaseAdvancedFilters) => void;
  onBookingChange: (value: BookingAdvancedFilters) => void;
  onClearAll?: () => void;
  inset?: boolean;
}) {
  const items: AppliedFilterItem[] = [];

  if (tab === 'cases') {
    if (caseQuick !== 'الكل') {
      items.push({
        key: 'case-status',
        label: caseQuick,
        onRemove: () => onCaseQuickChange('الكل'),
      });
    }
    if (caseFilters.actionRequired) {
      items.push({
        key: 'case-action',
        label: 'مطلوب مني إجراء',
        onRemove: () => onCaseChange({ ...caseFilters, actionRequired: false }),
      });
    }
    if (caseFilters.provider) {
      items.push({
        key: 'case-provider',
        label: caseFilters.provider,
        onRemove: () => onCaseChange({ ...caseFilters, provider: '' }),
      });
    }
    if (caseFilters.clinic) {
      items.push({
        key: 'case-clinic',
        label: caseFilters.clinic,
        onRemove: () => onCaseChange({ ...caseFilters, clinic: '' }),
      });
    }
  } else {
    if (bookingQuick !== 'الكل') {
      items.push({
        key: 'booking-quick',
        label: bookingQuick,
        onRemove: () => onBookingQuickChange('الكل'),
      });
    }
    if (bookingFilters.status !== 'all') {
      items.push({
        key: 'booking-status',
        label: bookingStatusLabels[bookingFilters.status],
        onRemove: () => onBookingChange({ ...bookingFilters, status: 'all' }),
      });
    }
    if (bookingFilters.period !== 'all') {
      items.push({
        key: 'booking-period',
        label: bookingPeriodLabels[bookingFilters.period],
        onRemove: () => onBookingChange({ ...bookingFilters, period: 'all' }),
      });
    }
    if (bookingFilters.dateFrom) {
      items.push({
        key: 'booking-from',
        label: 'من ' + bookingFilters.dateFrom,
        onRemove: () => onBookingChange({ ...bookingFilters, dateFrom: null }),
      });
    }
    if (bookingFilters.dateTo) {
      items.push({
        key: 'booking-to',
        label: 'حتى ' + bookingFilters.dateTo,
        onRemove: () => onBookingChange({ ...bookingFilters, dateTo: null }),
      });
    }
    if (bookingFilters.provider) {
      items.push({
        key: 'booking-provider',
        label: bookingFilters.provider,
        onRemove: () => onBookingChange({ ...bookingFilters, provider: '' }),
      });
    }
    if (bookingFilters.clinic) {
      items.push({
        key: 'booking-clinic',
        label: bookingFilters.clinic,
        onRemove: () => onBookingChange({ ...bookingFilters, clinic: '' }),
      });
    }
    if (bookingFilters.patient) {
      items.push({
        key: 'booking-patient',
        label: bookingFilters.patient,
        onRemove: () => onBookingChange({ ...bookingFilters, patient: '' }),
      });
    }
  }

  if (!items.length) return null;

  return (
    <View className={inset ? 'px-4' : undefined}>
      <AppliedFilterChips items={items} onClearAll={onClearAll} />
    </View>
  );
}

type FilterOptions = { providers: string[]; clinics: string[]; patients: string[] };
const bookingStatus = [
  { key: 'all', label: 'كل الحالات' },
  { key: 'confirmed', label: 'مؤكد' },
  { key: 'pending', label: 'بانتظار التأكيد' },
  { key: 'completed', label: 'مكتمل' },
  { key: 'cancelled', label: 'ملغى' },
] as const;
const bookingPeriods = [
  { key: 'all', label: 'كل الفترات' },
  { key: 'future', label: 'القادمة' },
  { key: 'past', label: 'السابقة' },
] as const;

function FilterOptionsRow<T extends string>({
  title,
  choices,
  selected,
  onChange,
}: {
  title: string;
  choices: readonly { key: T; label: string }[];
  selected: T;
  onChange: (value: T) => void;
}) {
  return (
    <View className="gap-2">
      <AppText align="right" variant="label" className="font-ui-semibold">
        {title}
      </AppText>
      <View className="flex-row-reverse flex-wrap gap-2">
        {choices.map((choice) => (
          <Chip
            key={choice.key}
            color={choice.key === selected ? 'accent' : 'default'}
            variant={choice.key === selected ? 'primary' : 'soft'}
            size="lg"
            accessibilityRole="button"
            accessibilityState={{ selected: choice.key === selected }}
            onPress={() => onChange(choice.key)}
          >
            <Chip.Label>{choice.label}</Chip.Label>
          </Chip>
        ))}
      </View>
    </View>
  );
}
const optionalChoices = (items: readonly string[]) => [
  { key: '', label: 'الكل' },
  ...items.map((item) => ({ key: item, label: item })),
];

function CareAdvancedFilterSheet({
  open,
  tab,
  options,
  caseDraft,
  bookingDraft,
  caseQuickDraft,
  bookingQuickDraft,
  onCaseQuickDraft,
  onBookingQuickDraft,
  onCaseDraft,
  onBookingDraft,
  onOpenChange,
  onApply,
}: {
  open: boolean;
  tab: CareMainTab;
  options: FilterOptions;
  caseDraft: CaseAdvancedFilters;
  bookingDraft: BookingAdvancedFilters;
  caseQuickDraft: CareCaseQuickFilter;
  bookingQuickDraft: CareBookingQuickFilter;
  onCaseQuickDraft: (value: CareCaseQuickFilter) => void;
  onBookingQuickDraft: (value: CareBookingQuickFilter) => void;
  onCaseDraft: (filters: CaseAdvancedFilters) => void;
  onBookingDraft: (filters: BookingAdvancedFilters) => void;
  onOpenChange: (open: boolean) => void;
  onApply: () => void;
}) {
  const { height } = useWindowDimensions();
  return (
    <BottomSheet isOpen={open} onOpenChange={onOpenChange}>
      <BottomSheet.Portal>
        <BottomSheet.Overlay />
        <BottomSheet.Content contentContainerClassName="gap-3 bg-surface-default px-4 pb-7 pt-3">
          <View className="min-h-[44px] flex-row-reverse items-center justify-between gap-2">
            <BottomSheet.Title className="font-ui-semibold text-content-primary">
              {tab === 'cases' ? 'تصفية الحالات العلاجية' : 'تصفية الحجوزات'}
            </BottomSheet.Title>
            <BottomSheet.Close />
          </View>
          <CareAppliedFilterChips
            tab={tab}
            caseQuick={caseQuickDraft}
            bookingQuick={bookingQuickDraft}
            caseFilters={caseDraft}
            bookingFilters={bookingDraft}
            onCaseQuickChange={onCaseQuickDraft}
            onBookingQuickChange={onBookingQuickDraft}
            onCaseChange={onCaseDraft}
            onBookingChange={onBookingDraft}
          />
          <ScrollView
            nestedScrollEnabled
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            style={{ maxHeight: Math.max(240, height * 0.54) }}
            contentContainerStyle={{ gap: 18, paddingBottom: 8 }}
          >
            {tab === 'cases' ? (
              <>
                <FilterOptionsRow
                  title="حالة العلاج"
                  choices={caseQuickFilters.map((key) => ({ key, label: key }))}
                  selected={caseQuickDraft}
                  onChange={onCaseQuickDraft}
                />
                <FilterOptionsRow
                  title="الطبيب"
                  choices={optionalChoices(options.providers)}
                  selected={caseDraft.provider}
                  onChange={(provider) => onCaseDraft({ ...caseDraft, provider })}
                />
                <FilterOptionsRow
                  title="العيادة أو المركز"
                  choices={optionalChoices(options.clinics)}
                  selected={caseDraft.clinic}
                  onChange={(clinic) => onCaseDraft({ ...caseDraft, clinic })}
                />
              </>
            ) : (
              <>
                <FilterOptionsRow
                  title="عرض الحجوزات"
                  choices={bookingQuickFilters.map((key) => ({ key, label: key }))}
                  selected={bookingQuickDraft}
                  onChange={(next) => {
                    onBookingQuickDraft(next);
                    if (next !== 'الكل') {
                      onBookingDraft({ ...bookingDraft, status: 'all', period: 'all' });
                    }
                  }}
                />
                <FilterOptionsRow
                  title="حالة الحجز"
                  choices={bookingStatus}
                  selected={bookingDraft.status}
                  onChange={(status) => {
                    onBookingQuickDraft('الكل');
                    onBookingDraft({ ...bookingDraft, status });
                  }}
                />
                <FilterOptionsRow
                  title="الفترة"
                  choices={bookingPeriods}
                  selected={bookingDraft.period}
                  onChange={(period) => {
                    onBookingQuickDraft('الكل');
                    onBookingDraft({ ...bookingDraft, period });
                  }}
                />
                <CareBookingDateFilter value={bookingDraft} onChange={onBookingDraft} />
                <FilterOptionsRow
                  title="الطبيب"
                  choices={optionalChoices(options.providers)}
                  selected={bookingDraft.provider}
                  onChange={(provider) => onBookingDraft({ ...bookingDraft, provider })}
                />
                <FilterOptionsRow
                  title="العيادة أو المركز"
                  choices={optionalChoices(options.clinics)}
                  selected={bookingDraft.clinic}
                  onChange={(clinic) => onBookingDraft({ ...bookingDraft, clinic })}
                />
                {options.patients.length > 1 ? (
                  <FilterOptionsRow
                    title="صاحب الحجز"
                    choices={optionalChoices(options.patients)}
                    selected={bookingDraft.patient}
                    onChange={(patient) => onBookingDraft({ ...bookingDraft, patient })}
                  />
                ) : null}
              </>
            )}
          </ScrollView>
          <View className="flex-row-reverse gap-2 pt-2">
            <HeroButton
              variant="primary"
              className="min-h-[48px] flex-1 rounded-[12px] bg-action-primary"
              onPress={onApply}
            >
              <HeroButton.Label
                className="w-full font-ui-semibold text-content-on-action"
                style={{ textAlign: 'center', writingDirection: 'rtl' }}
              >
                عرض النتائج
              </HeroButton.Label>
            </HeroButton>
            <HeroButton
              variant="outline"
              className="min-h-[48px] flex-1 rounded-[12px]"
              onPress={() => {
                if (tab === 'cases') {
                  onCaseQuickDraft('الكل');
                  onCaseDraft(defaultCaseAdvanced);
                } else {
                  onBookingQuickDraft('الكل');
                  onBookingDraft(defaultBookingAdvanced);
                }
              }}
            >
              <HeroButton.Label
                className="w-full"
                style={{ textAlign: 'center', writingDirection: 'rtl' }}
              >
                إعادة تعيين
              </HeroButton.Label>
            </HeroButton>
          </View>
        </BottomSheet.Content>
      </BottomSheet.Portal>
    </BottomSheet>
  );
}

function CareTabEmpty({
  tab,
  filterActive,
  state,
}: {
  tab: CareMainTab;
  filterActive: boolean;
  state: StructuralReadState;
}) {
  const router = useRouter();
  if (state !== 'success' && state !== 'empty-filtered' && state !== 'empty-no-data') {
    return <ReadStateNotice state={state} />;
  }
  return (
    <View className="items-center gap-3 rounded-[16px] bg-surface-default px-4 py-10">
      <View className="h-14 w-14 items-center justify-center rounded-full bg-action-subtle">
        <AppIcon
          name={
            tab === 'cases'
              ? { ios: 'heart.text.square', android: 'medical_services', web: 'medical_services' }
              : { ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }
          }
          size={27}
          tone="action"
        />
      </View>
      <AppText variant="body-strong" align="center">
        {filterActive
          ? 'ما لقينا نتائج ضمن الفلاتر'
          : tab === 'cases'
            ? 'ما عندك حالات علاجية حالياً'
            : 'ما عندك حجوزات حالياً'}
      </AppText>
      <AppText variant="caption" align="center" className="text-content-secondary">
        {filterActive
          ? 'جرّب تغيّر الفلاتر لحتى تظهر سجلات أكتر.'
          : tab === 'cases'
            ? 'الحالات الموثّقة من العيادة رح تظهر هون.'
            : 'لما تطلب موعد عند طبيب بتقدر تتابعه من هون.'}
      </AppText>
      {!filterActive ? (
        <HeroButton
          variant="outline"
          className="min-h-[44px] w-full rounded-[12px]"
          onPress={() => router.push('/(tabs)/discover')}
        >
          <HeroButton.Label
            className="w-full"
            style={{ textAlign: 'center', writingDirection: 'rtl' }}
          >
            استكشف الخدمات
          </HeroButton.Label>
        </HeroButton>
      ) : null}
    </View>
  );
}

const canShowRecords = (state: StructuralReadState) =>
  state === 'success' || state === 'partial' || state === 'stale';

function StateNotice({ state }: { state: StructuralReadState }) {
  return state !== 'success' ? <ReadStateNotice state={state} /> : null;
}

function CareCasesContent({
  cases,
  drafts = [],
  state,
  filterActive,
  onDraftContinue,
  onDraftRemove,
}: {
  cases: MockCareCase[];
  drafts?: LocalCareDraft[];
  state: StructuralReadState;
  filterActive: boolean;
  onDraftContinue?: (draft: LocalCareDraft) => void;
  onDraftRemove?: (draft: LocalCareDraft) => void;
}) {
  if (
    (!canShowRecords(state) && drafts.length === 0) ||
    (cases.length === 0 && drafts.length === 0)
  ) {
    return (
      <View className="gap-3 px-4">
        <CareTabEmpty tab="cases" state={state} filterActive={filterActive} />
      </View>
    );
  }

  return (
    <View className="gap-3 px-4">
      <StateNotice state={state} />
      {drafts.map((draft) => (
        <CaseRow
          key={draft.id}
          item={draft}
          onContinueDraft={onDraftContinue}
          onRemoveDraft={onDraftRemove}
        />
      ))}
      {canShowRecords(state) ? cases.map((item) => <CaseRow key={item.id} item={item} />) : null}
    </View>
  );
}

function CareBookingsContent({
  bookings,
  state,
  filterActive,
}: {
  bookings: BookingItem[];
  state: StructuralReadState;
  filterActive: boolean;
}) {
  const router = useRouter();
  if (!canShowRecords(state) || bookings.length === 0) {
    return (
      <View className="gap-3 px-4">
        <CareTabEmpty tab="bookings" state={state} filterActive={filterActive} />
      </View>
    );
  }
  return (
    <View className="gap-3 px-4">
      <StateNotice state={state} />
      {bookings.map((item) => (
        <BookingRow
          key={item.id}
          item={item}
          onPress={() =>
            router.push({
              pathname: '/booking/[bookingId]',
              params: { bookingId: item.id },
            })
          }
        />
      ))}
    </View>
  );
}

const items = [
  {
    key: 'cases',
    label: 'حالاتي العلاجية',
    icon: { ios: 'heart.text.square', android: 'medical_services', web: 'medical_services' },
  },
  {
    key: 'bookings',
    label: 'حجوزاتي',
    icon: { ios: 'calendar', android: 'calendar_month', web: 'calendar_month' },
  },
] as const;

/** Tabs and the single filter affordance share one balanced horizontal row. */
function CareMainTabs({
  selected,
  onChange,
  onOpenFilters,
  filtersActive,
}: {
  selected: CareMainTab;
  onChange: (tab: CareMainTab) => void;
  onOpenFilters: () => void;
  filtersActive: boolean;
}) {
  return (
    <View className="mx-4 flex-row-reverse items-center gap-2">
      <View className="min-w-0 flex-1">
        <SectionTabs
          items={items.map((item) => ({ value: item.key, label: item.label, icon: item.icon }))}
          value={selected}
          onValueChange={onChange}
          solidActive
        />
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="تصفية السجلات"
        accessibilityHint="عرض فلاتر الحالة أو الحجز داخل النافذة"
        onPress={onOpenFilters}
        className={
          'h-[56px] w-[53px] shrink-0 items-center justify-center rounded-[13px] border ' +
          (filtersActive
            ? 'border-action-primary bg-action-subtle'
            : 'border-border-subtle bg-surface-default')
        }
      >
        <AppIcon
          name={{ ios: 'slider.horizontal.3', android: 'tune', web: 'tune' }}
          size={22}
          tone="action"
        />
        {filtersActive ? (
          <View className="absolute right-2 top-2 h-[6px] w-[6px] rounded-full bg-action-primary" />
        ) : null}
      </Pressable>
    </View>
  );
}

function CareOverviewIntro() {
  return (
    <View className="gap-1 px-4">
      <AppText align="right" variant="heading-2">علاجك ومواعيدك</AppText>
      <AppText align="right" variant="label" className="text-content-secondary">
        تابع تقدم العلاج وحالة حجوزاتك بمكان واحد.
      </AppText>
    </View>
  );
}

const isVisibleRead = (state: string) =>
  !['empty-no-data', 'loading-initial', 'error-fetch', 'error-permission'].includes(state);

function useCareOverviewRecords() {
  const scenario = useMockScenario((state) => state.scenario);
  const bookingRequests = useMockScenario((state) => state.bookingRequests);
  const getSurfaceState = useMockScenario((state) => state.getSurfaceState);
  const bookingState = getSurfaceState('booking');
  const careState = getSurfaceState('care');
  const bookings = isVisibleRead(bookingState)
    ? [...bookingRequests, ...getMockBookingsForScenario(scenario)]
    : [];
  const cases =
    isVisibleRead(careState) && !scenario.flags?.emptyNewPatient
      ? mockCareCases.flatMap((item) => {
          const current = getMockCareCaseForScenario(item.id, scenario);
          return current ? [current] : [];
        })
      : [];
  const records: CareItem[] = [
    ...bookings.map((record): CareItem => ({ kind: 'booking', record })),
    ...cases.map((record): CareItem => ({ kind: 'case', record })),
  ];
  return { records, bookingState, careState };
}

const unique = (items: string[]) => [...new Set(items)].sort((a, b) => a.localeCompare(b, 'ar'));

export default function MyCasesOverviewScreen() {
  const { tab: requestedTab } = useLocalSearchParams<{ tab?: string }>();
  const router = useRouter();
  const { drafts, removeDraft, hydrated, persistError } = useCareDrafts();
  const { records, bookingState, careState } = useCareOverviewRecords();
  const { cases, bookings } = partitionCareRecords(records);

  const [manualTab, setManualTab] = useState<CareMainTab>(() =>
    cases.some((item) => item.progress < 100) ? 'cases' : 'bookings',
  );
  // Explicit navigation params win over previous local selections. Manual
  // switches clear that one-shot intent so both tabs remain interactive.
  const tab: CareMainTab =
    requestedTab === 'cases' || requestedTab === 'bookings' ? requestedTab : manualTab;
  const changeTab = (next: CareMainTab) => {
    setManualTab(next);
    if (requestedTab) router.setParams({ tab: undefined });
  };

  const [caseQuick, setCaseQuick] = useState<CareCaseQuickFilter>('الكل');
  const [bookingQuick, setBookingQuick] = useState<CareBookingQuickFilter>('الكل');
  const [caseAdvanced, setCaseAdvanced] = useState<CaseAdvancedFilters>(defaultCaseAdvanced);
  const [bookingAdvanced, setBookingAdvanced] =
    useState<BookingAdvancedFilters>(defaultBookingAdvanced);
  const [caseDraft, setCaseDraft] = useState<CaseAdvancedFilters>(defaultCaseAdvanced);
  const [bookingDraft, setBookingDraft] = useState<BookingAdvancedFilters>(defaultBookingAdvanced);
  const [caseQuickDraft, setCaseQuickDraft] = useState<CareCaseQuickFilter>('الكل');
  const [bookingQuickDraft, setBookingQuickDraft] = useState<CareBookingQuickFilter>('الكل');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filteredCases = filterCaseRecords(cases, caseQuick, caseAdvanced);
  const filteredDrafts = hydrated ? filterDraftCaseRecords(drafts, caseQuick, caseAdvanced) : [];
  const filteredBookings = filterBookingRecords(bookings, bookingQuick, bookingAdvanced);
  const casesActive = caseQuick !== 'الكل' || caseAdvancedLabels(caseAdvanced).length > 0;
  const bookingsActive =
    bookingQuick !== 'الكل' || bookingAdvancedLabels(bookingAdvanced).length > 0;
  const showCases = tab === 'cases';
  const draftDoctors = drafts
    .map(getDraftCaseDisplay)
    .filter((item) => item.provider !== 'لم يتم اختيار الطبيب بعد');
  const options = showCases
    ? {
        providers: unique([
          ...cases.map((item) => item.provider),
          ...draftDoctors.map((item) => item.provider),
        ]),
        clinics: unique([
          ...cases.map((item) => item.branch),
          ...draftDoctors.map((item) => item.branch),
        ]),
        patients: [] as string[],
      }
    : {
        providers: unique(bookings.map((item) => item.providerName)),
        clinics: unique(bookings.map((item) => item.branch)),
        patients: unique(bookings.map((item) => item.patientName)),
      };

  const resumeDraft = (draft: LocalCareDraft) => {
    router.push({
      pathname:
        draft.kind === 'assessment' && !draft.assessment ? '/assessment/start' : draft.route,
      params: {
        ...(draft.params ?? {}),
        ...(draft.kind === 'assessment' && draft.assessment ? { resumeDraftId: draft.id } : {}),
      },
    });
  };
  const deleteDraft = (draft: LocalCareDraft) => {
    void removeDraft(draft.id);
  };

  const openFilters = () => {
    setCaseQuickDraft(caseQuick);
    setBookingQuickDraft(bookingQuick);
    setCaseDraft({ ...caseAdvanced });
    setBookingDraft({ ...bookingAdvanced });
    setFiltersOpen(true);
  };
  const applyFilters = () => {
    if (showCases) {
      setCaseQuick(caseQuickDraft);
      setCaseAdvanced(caseDraft);
    } else {
      setBookingQuick(bookingQuickDraft);
      setBookingAdvanced(bookingDraft);
    }
    setFiltersOpen(false);
  };

  return (
    <Screen contentClassName="px-0 py-0" header={<AppHeader variant="primary" title="علاجي" />}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerClassName="mx-auto w-full max-w-[430px] gap-4 pt-4"
        contentContainerStyle={{ paddingBottom: PATIENT_TAB_BAR_HEIGHT + 44 }}
        showsVerticalScrollIndicator={false}
      >
        <CareOverviewIntro />
        <CareMainTabs
          selected={tab}
          onChange={changeTab}
          onOpenFilters={openFilters}
          filtersActive={showCases ? casesActive : bookingsActive}
        />
        <CareAppliedFilterChips
          inset
          tab={tab}
          caseQuick={caseQuick}
          bookingQuick={bookingQuick}
          caseFilters={caseAdvanced}
          bookingFilters={bookingAdvanced}
          onCaseQuickChange={setCaseQuick}
          onBookingQuickChange={setBookingQuick}
          onCaseChange={setCaseAdvanced}
          onBookingChange={setBookingAdvanced}
          onClearAll={() => {
            if (showCases) {
              setCaseQuick('الكل');
              setCaseAdvanced(defaultCaseAdvanced);
            } else {
              setBookingQuick('الكل');
              setBookingAdvanced(defaultBookingAdvanced);
            }
          }}
        />
        {showCases && !hydrated ? (
          <AppText align="right" variant="caption" className="px-4 text-content-secondary">
            عم نسترجع مسوداتك المحفوظة...
          </AppText>
        ) : null}
        {showCases && persistError ? (
          <AppText align="right" variant="caption" className="px-4 text-tone-danger-text">
            تعذّر مزامنة المسودات مع تخزين الجهاز. تأكد من مساحة التخزين وحاول مرة ثانية.
          </AppText>
        ) : null}
        {showCases ? (
          <CareCasesContent
            cases={filteredCases}
            drafts={filteredDrafts}
            state={careState}
            filterActive={casesActive}
            onDraftContinue={resumeDraft}
            onDraftRemove={deleteDraft}
          />
        ) : (
          <CareBookingsContent
            bookings={filteredBookings}
            state={bookingState}
            filterActive={bookingsActive}
          />
        )}
      </ScrollView>
      <CareAdvancedFilterSheet
        open={filtersOpen}
        tab={tab}
        options={options}
        caseDraft={caseDraft}
        bookingDraft={bookingDraft}
        caseQuickDraft={caseQuickDraft}
        bookingQuickDraft={bookingQuickDraft}
        onCaseQuickDraft={setCaseQuickDraft}
        onBookingQuickDraft={setBookingQuickDraft}
        onCaseDraft={setCaseDraft}
        onBookingDraft={setBookingDraft}
        onOpenChange={setFiltersOpen}
        onApply={applyFilters}
      />
    </Screen>
  );
}
