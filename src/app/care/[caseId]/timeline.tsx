import type { MockScenarioDefinition } from '@/shared/state/scenario-store';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { CareActionFooter } from '@/shared/components/care/care-financial-ui';
import { getCareStageSummary } from '@/shared/utils/care/care-overview-view';
import {
  CareFilterTabs,
  CareV5Badge,
  CareV5Card,
  CareV5Header,
  CareV5TimelineRow,
} from '@/shared/components/care/care-v5-ui';


import {
  AppIcon,
  AppText,
  Button,
  ReadStateBoundary,
  Screen,
  StateView,
} from '@/shared/components/ui';
import type { AppIconName } from '@/shared/components/ui/app-icon';
import { useAppDirection } from '@/shared/utils/app-direction';
import { cn } from '@/shared/utils/cn';
import { useMockScenario } from '@/shared/state/scenario-store';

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

function getMockCareReferenceLabel(caseId: string): string {
  return (
    (
      {
        'case-001': '2841',
        'case-002': '2705',
        'case-003': '2910',
        'case-004': '2764',
        'case-005': '3025',
        'case-006': '3048',
        'case-007': '3056',
        'case-008': '2894',
        'case-009': '2987',
        'case-010': '3012',
      } as Record<string, string>
    )[caseId] ?? '—'
  );
}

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

const mockClaims = [
  {
    id: 'claim-001',
    caseId: 'case-001',
    type: 'refund',
    typeLabel: 'طلب استرداد',
    title: 'طلب مراجعة جزء من التكلفة',
    amountLabel: '1,500 ل.س',
    statusLabel: 'قيد المراجعة',
    deadlineLabel: 'الرد المتوقع قبل 25 سبتمبر',
    evidenceProgressLabel: '2 من 3 مكتملة',
    evidence: [
      { id: 'e1', title: 'نسخة الخطة المقبولة', status: 'complete' as const },
      { id: 'e2', title: 'سجل الدفعة الخارجية', status: 'complete' as const },
      { id: 'e3', title: 'شرح سبب الطلب', status: 'pending' as const },
    ],
    history: [
      { id: 'h1', title: 'تم إنشاء الطلب', dateLabel: '17 سبتمبر · 9:20 ص' },
      { id: 'h2', title: 'بدأت المراجعة', dateLabel: '18 سبتمبر · 11:00 ص' },
    ],
    appealEligible: false,
  },
  {
    id: 'claim-002',
    caseId: 'case-001',
    type: 'protection',
    typeLabel: 'مطالبة حماية',
    title: 'مطالبة سابقة مرتبطة بالخدمة',
    amountLabel: '—',
    statusLabel: 'مغلقة',
    deadlineLabel: 'انتهت المراجعة',
    evidenceProgressLabel: '3 من 3 مكتملة',
    evidence: [
      { id: 'e1', title: 'السجل السريري المطلوب', status: 'complete' as const },
      { id: 'e2', title: 'إثبات الخطة الحاكمة', status: 'complete' as const },
      { id: 'e3', title: 'بيان سبب المطالبة', status: 'complete' as const },
    ],
    history: [
      { id: 'h1', title: 'تم إنشاء المطالبة', dateLabel: '3 سبتمبر' },
      { id: 'h2', title: 'اكتملت الأدلة', dateLabel: '5 سبتمبر' },
      { id: 'h3', title: 'أغلقت المراجعة', dateLabel: '14 سبتمبر' },
    ],
    appealEligible: false,
  },
  {
    id: 'claim-dispute-demo',
    caseId: 'case-001',
    type: 'external-payment-dispute',
    typeLabel: 'نزاع دفعة خارجية',
    title: 'قرار نزاع على دفعة شام كاش',
    amountLabel: '1,500 ل.س',
    statusLabel: 'قرار جزئي',
    deadlineLabel: 'الاستئناف حسب المهلة الحاكمة في هذه المعاينة',
    evidenceProgressLabel: '2 من 3 تمت مراجعتها',
    evidence: [
      { id: 'pd-1', title: 'إيصال الدفع الخارجي', status: 'complete' as const },
      { id: 'pd-2', title: 'إجابة العيادة', status: 'complete' as const },
      { id: 'pd-3', title: 'مرجع التحويل المتبقي', status: 'pending' as const },
    ],
    history: [
      { id: 'pd-h1', title: 'تم إنشاء النزاع', dateLabel: '22 حزيران' },
      { id: 'pd-h2', title: 'ردت العيادة', dateLabel: '23 حزيران' },
      { id: 'pd-h3', title: 'قرار جزئي موثّق', dateLabel: '24 حزيران' },
    ],
    decision: {
      outcomeLabel: 'مقبول جزئياً · 1,000 ل.س مثبت / 500 ل.س غير مثبت',
      confirmedAmountLabel: '1,000 ل.س',
      unverifiedAmountLabel: '500 ل.س',
      appealDeadlineLabel: '30 حزيران 2026 · مثال تصميمي',
      sourceLabel: 'فريق مراجعة المدفوعات · محاكاة',
      reason: 'ظهر إثبات خارجي لـ1,000 ل.س؛ لم يتوفر إثبات للمبلغ المتبقي في هذه المحاكاة.',
      effectLabel: 'القرار لا ينفذ أي تحويل؛ الدفعة تمت خارج المنصة.',
      decidedAtLabel: '24 حزيران 2026 · محاكاة',
      governingPolicyLabel: 'اللقطة المالية 2 · شروط النزاع',
    },
    appealEligible: true,
  },
  // Additional issue, refund and execution flows linked to actual care cases.
  {
    id: 'claim-003',
    caseId: 'case-003',
    type: 'clinical',
    typeLabel: 'مراجعة إجراء علاجي',
    title: 'مراجعة جلسة تنظيف عميق',
    amountLabel: '—',
    statusLabel: 'قيد المراجعة',
    deadlineLabel: 'الرد المتوقع في 30 تشرين الأول',
    evidenceProgressLabel: '2 من 3 مكتملة',
    evidence: [
      { id: 'claim-003-evidence-1', title: 'نسخة الخطة العلاجية', status: 'complete' as const },
      { id: 'claim-003-evidence-2', title: 'ملخص الجلسة الأولى', status: 'complete' as const },
      { id: 'claim-003-evidence-3', title: 'ملاحظات المريض', status: 'pending' as const },
    ],
    history: [
      { id: 'claim-003-history-1', title: 'إرسال الطلب', dateLabel: '19 تشرين الأول' },
      { id: 'claim-003-history-2', title: 'بدء المراجعة', dateLabel: '20 تشرين الأول' },
    ],
    appealEligible: false,
  },
  {
    id: 'claim-004',
    caseId: 'case-004',
    type: 'refund',
    typeLabel: 'طلب استرداد',
    title: 'مراجعة تكلفة تاج خزفي',
    amountLabel: '500 ل.س',
    statusLabel: 'مغلقة',
    deadlineLabel: 'اكتملت المراجعة في 1 تشرين الأول',
    evidenceProgressLabel: '3 من 3 مكتملة',
    evidence: [
      { id: 'claim-004-evidence-1', title: 'الخطة المقبولة', status: 'complete' as const },
      { id: 'claim-004-evidence-2', title: 'سجل التثبيت', status: 'complete' as const },
      { id: 'claim-004-evidence-3', title: 'تفاصيل الطلب', status: 'complete' as const },
    ],
    history: [
      { id: 'claim-004-history-1', title: 'إنشاء الطلب', dateLabel: '25 أيلول' },
      { id: 'claim-004-history-2', title: 'القرار النهائي', dateLabel: '1 تشرين الأول' },
    ],
    appealEligible: false,
  },
  {
    id: 'claim-005',
    caseId: 'case-007',
    type: 'appointment',
    typeLabel: 'اعتراض على موعد',
    title: 'تأجيل جلسة استكمال العلاج',
    amountLabel: '—',
    statusLabel: 'قيد المراجعة',
    deadlineLabel: 'الرد المتوقع في 23 تشرين الأول',
    evidenceProgressLabel: '2 من 3 مكتملة',
    evidence: [
      { id: 'claim-005-evidence-1', title: 'تأكيد الموعد السابق', status: 'complete' as const },
      { id: 'claim-005-evidence-2', title: 'شرح سبب الطلب', status: 'complete' as const },
      { id: 'claim-005-evidence-3', title: 'مرفقات إضافية', status: 'pending' as const },
    ],
    history: [
      { id: 'claim-005-history-1', title: 'تسجيل المشكلة', dateLabel: '20 تشرين الأول' },
      { id: 'claim-005-history-2', title: 'إحالة للعيادة', dateLabel: '21 تشرين الأول' },
    ],
    appealEligible: false,
  },
  {
    id: 'claim-006',
    caseId: 'case-009',
    type: 'refund-execution',
    typeLabel: 'متابعة تنفيذ استرداد',
    title: 'طلب إثبات استرداد خارجي',
    amountLabel: '600 ل.س',
    statusLabel: 'بانتظار مستند',
    deadlineLabel: 'بانتظار إثبات التحويل من العيادة',
    evidenceProgressLabel: '1 من 3 مكتملة',
    evidence: [
      { id: 'claim-006-evidence-1', title: 'القرار المعتمد', status: 'complete' as const },
      { id: 'claim-006-evidence-2', title: 'بيان التحويل الخارجي', status: 'pending' as const },
      { id: 'claim-006-evidence-3', title: 'رقم مرجع العملية', status: 'pending' as const },
    ],
    history: [
      { id: 'claim-006-history-1', title: 'تسجيل الاستحقاق', dateLabel: '13 تشرين الأول' },
      { id: 'claim-006-history-2', title: 'طلب مرجع التحويل', dateLabel: '18 تشرين الأول' },
    ],
    appealEligible: false,
  },
  {
    id: 'claim-007',
    caseId: 'case-005',
    type: 'clinical',
    typeLabel: 'استفسار عن العلاج',
    title: 'استفسار حول خيارات الترميم للطفل',
    amountLabel: '—',
    statusLabel: 'تم الرد',
    deadlineLabel: 'تم الرد في 19 تشرين الأول',
    evidenceProgressLabel: '2 من 2 مكتملة',
    evidence: [
      { id: 'claim-007-evidence-1', title: 'ملخص الحالة', status: 'complete' as const },
      { id: 'claim-007-evidence-2', title: 'استفسار ولي الأمر', status: 'complete' as const },
    ],
    history: [
      { id: 'claim-007-history-1', title: 'فتح الاستفسار', dateLabel: '17 تشرين الأول' },
      { id: 'claim-007-history-2', title: 'إضافة رد العيادة', dateLabel: '19 تشرين الأول' },
    ],
    appealEligible: false,
  },
] as const;

function getMockClaimsForScenario(scenario: MockScenarioDefinition) {
  if (scenario.flags?.claimDecision) {
    return mockClaims.map((claim, index) =>
      index === 0
        ? {
            ...claim,
            statusLabel: 'صدر القرار',
            deadlineLabel: 'أغلقت مرحلة المراجعة في 20 سبتمبر',
            evidenceProgressLabel: '3 من 3 مكتملة',
            evidence: claim.evidence.map((item) => ({ ...item, status: 'complete' as const })),
            history: [
              ...claim.history,
              {
                id: 'h3-decision',
                title: 'صدر قرار المراجعة البشرية',
                dateLabel: '20 سبتمبر · 10:15 ص',
              },
            ],
            decision: {
              outcomeLabel: 'مقبولة جزئياً',
              sourceLabel: 'مراجعة بشرية · فريق المطالبات',
              reason:
                'تم قبول الجزء المرتبط بالخدمة غير المنفذة ورفض الجزء الذي لا تغطيه الشروط الحاكمة.',
              effectLabel:
                'تم تسجيل التزام خارجي على الطرف المعني. UperTib لم يجمع أو يحول أو ينفذ أي مبلغ.',
              decidedAtLabel: '20 سبتمبر 2026 · 10:15 ص',
              governingPolicyLabel: 'سياسة المطالبات v2026.09',
            },
            appealEligible: false,
          }
        : claim,
    );
  }

  if (scenario.flags?.claimAppealEligible) {
    return mockClaims.map((claim, index) =>
      index === 0
        ? {
            ...claim,
            statusLabel: 'مرفوضة',
            deadlineLabel: 'الاستئناف متاح حتى 28 سبتمبر',
            evidenceProgressLabel: '3 من 3 مكتملة',
            evidence: claim.evidence.map((item) => ({ ...item, status: 'complete' as const })),
            history: [
              ...claim.history,
              { id: 'h3-scenario', title: 'صدر القرار: مرفوضة', dateLabel: '19 سبتمبر · 9:30 ص' },
            ],
            decision: {
              outcomeLabel: 'مرفوضة',
              sourceLabel: 'مراجعة بشرية · فريق المطالبات',
              reason: 'الأدلة المقدمة لا تحقق شرط الاستحقاق وفق النسخة والسياسة الحاكمة.',
              effectLabel: 'لم ينشأ التزام مالي جديد. القرار قابل للاستئناف ضمن المهلة الظاهرة.',
              decidedAtLabel: '19 سبتمبر 2026 · 9:30 ص',
              governingPolicyLabel: 'سياسة المطالبات v2026.09',
            },
            appealEligible: true,
          }
        : claim,
    );
  }

  if (scenario.flags?.claimUnderReview) {
    return mockClaims.map((claim) => ({
      ...claim,
      statusLabel: 'قيد المراجعة',
      deadlineLabel: 'الرد المتوقع قبل 25 سبتمبر',
      appealEligible: false,
    }));
  }

  return mockClaims;
}


const filters = ['الكل', 'علاج', 'ماليات', 'مشكلات'] as const;
type Filter = (typeof filters)[number];
type TimelineCategory = Exclude<Filter, 'الكل'>;
type TimelineTone = 'primary' | 'success' | 'warning' | 'info' | 'danger';

interface CaseEvent {
  id: string;
  title: string;
  detail: string;
  date: string;
  tag: string;
  tone: TimelineTone;
  category: TimelineCategory;
  claimId?: string;
  icon: AppIconName;
}

export default function CaseTimelineScreen() {
  const { caseId } = useLocalSearchParams<{ caseId: string }>();
  const router = useRouter();
  const { rowClassName } = useAppDirection();
  const getSurfaceState = useMockScenario((state) => state.getSurfaceState);
  const scenario = useMockScenario((state) => state.scenario);
  const claimSubmissions = useMockScenario((state) => state.claimSubmissions);
  const financialSubmissions = useMockScenario((state) => state.financialSubmissions);
  const reviewSubmissions = useMockScenario((state) => state.reviewSubmissions);
  const [filter, setFilter] = useState<Filter>('الكل');
  const readState = getSurfaceState('care');
  const claimsReadState = getSurfaceState('claims');
  const reviewsAvailable = getSurfaceState('reviews') === 'success';
  const careCase = getMockCareCaseForScenario(caseId, scenario);
  const submittedReview = reviewSubmissions.find((review) => review.caseId === caseId);

  if (!careCase) {
    return (
      <Screen contentClassName="px-0 py-0">
        <CareV5Header leftIcon="question" title="الحالة العلاجية" />
        <View className="px-4 pt-5">
          <StateView title="الحالة غير موجودة" />
        </View>
      </Screen>
    );
  }

  // Only the first demo case has a populated finance/refund flow. Other cases
  // must never open its hard-coded financial records under a different case ID.
  const hasDemoFinancialRecord = caseId === 'case-001';
  const submittedRefund = claimSubmissions.find(
    (claim) => claim.caseId === caseId && claim.kind === 'refund',
  );
  const openRefundFollowUp = () => {
    if (submittedRefund) {
      router.push({
        pathname: '/care/[caseId]/claims/[claimId]',
        params: { caseId, claimId: submittedRefund.id },
      });
      return;
    }
    router.push({ pathname: '/care/[caseId]/claims/refund', params: { caseId } });
  };

  const events: CaseEvent[] = [
    ...careCase.timeline.map((event): CaseEvent => ({
      id: event.id,
      title: event.title,
      detail: event.detail,
      date: event.dateLabel,
      tag: event.title.includes('دفعة')
        ? 'مالية'
        : event.title.includes('متابعة')
          ? 'متابعة'
          : event.title.includes('الخطة')
            ? 'شروط مقبولة'
            : event.title.includes('المرحلة')
              ? 'دليل ناقص'
              : event.title.includes('تشخيص')
                ? 'سجل طبي'
                : event.title.includes('استجابة')
                  ? 'حجز'
                  : 'تقييم أولي',
      tone:
        event.title.includes('دفعة') || event.title.includes('الخطة')
          ? 'success'
          : event.title.includes('المرحلة') || event.title.includes('متابعة')
            ? 'warning'
            : 'info',
      category: event.title.includes('دفعة') ? 'ماليات' : 'علاج',
      icon: event.title.includes('دفعة')
        ? { ios: 'banknote', android: 'payments', web: 'payments' }
        : event.title.includes('متابعة')
          ? { ios: 'calendar.badge.clock', android: 'event_repeat', web: 'event_repeat' }
          : event.title.includes('المرحلة')
            ? { ios: 'photo.on.rectangle', android: 'image', web: 'image' }
            : event.title.includes('الخطة')
              ? { ios: 'checkmark.rectangle', android: 'fact_check', web: 'fact_check' }
              : event.title.includes('تشخيص')
                ? { ios: 'stethoscope', android: 'medical_services', web: 'medical_services' }
                : event.title.includes('استجابة')
                  ? { ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }
                  : { ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' },
    })),
    ...financialSubmissions
      .filter((event) => event.caseId === caseId)
      .map((event): CaseEvent => ({
        id: event.id,
        title: event.title,
        detail: event.detail,
        date: event.dateLabel,
        tag: event.statusLabel,
        tone: 'warning',
        category: 'ماليات',
        icon: { ios: 'banknote', android: 'payments', web: 'payments' },
      })),
    ...[
      ...getMockClaimsForScenario(scenario).filter((claim) => claim.caseId === caseId),
      ...claimSubmissions.filter((claim) => claim.caseId === caseId),
    ].map((claim): CaseEvent => ({
      id: claim.id,
      claimId: claim.id,
      title: claim.title,
      detail: claim.history[0]?.title ?? 'قُدّم الطلب للمراجعة',
      date: claim.history[0]?.dateLabel ?? 'الآن',
      tag: claim.statusLabel,
      tone: 'warning',
      category: 'مشكلات',
      icon: { ios: 'exclamationmark.triangle', android: 'warning', web: 'warning' },
    })),
  ];

  const visibleEvents =
    filter === 'الكل' ? events : events.filter((event) => event.category === filter);

  const openFinance = () =>
    router.push({ pathname: '/care/[caseId]/financial', params: { caseId } });
  return (
    <Screen contentClassName="px-0 py-0">
      <CareV5Header leftIcon="question" title="الحالة العلاجية" />
      <ReadStateBoundary
        emptyDescription="لما يصير تحديث على الحالة رح يظهر ضمن الخط الزمني."
        emptyTitle="ما في أحداث على الحالة بعد"
        permissionDescription="التفويض الحالي ما عاد يسمح بعرض تاريخ هالحالة."
        permissionTitle="ما عاد في صلاحية لعرض الخط الزمني"
        state={readState}
        staleAtLabel="آخر تحديث محفوظ"
      >
        <ScrollView
          contentContainerClassName={
            hasDemoFinancialRecord
              ? 'mx-auto w-full max-w-[430px] px-4 pb-[156px] pt-2'
              : 'mx-auto w-full max-w-[430px] px-4 pb-[98px] pt-2'
          }
          showsVerticalScrollIndicator={false}
        >
          <View className="rounded-[15px] border border-action-primary/30 bg-action-subtle p-3">
            <View className={cn('items-center gap-2', rowClassName)}>
              <AppIcon
                name={{ ios: 'folder.badge.plus', android: 'folder_shared', web: 'folder_shared' }}
                size={20}
                tone="action"
              />
              <AppText
                align="right"
                className="min-w-0 flex-1 font-ui-bold text-content-primary"
                numberOfLines={2}
                variant="heading-4"
              >
                {careCase.title}
              </AppText>
              <CareV5Badge
                label={careCase.statusLabel}
                tone={careCase.progress >= 100 ? 'success' : 'primary'}
              />
            </View>
            <AppText
              align="right"
              className="mt-1 text-content-secondary"
              numberOfLines={2}
              variant="caption"
            >
              الحالة #{getMockCareReferenceLabel(caseId)} · {careCase.provider} · {careCase.branch}
            </AppText>
            <View className={cn('mt-2 items-center gap-2', rowClassName)}>
              <CareV5Badge label={careCase.planVersionLabel + ' مقبولة'} tone="success" />
              <AppText className="font-ui-bold text-content-link" variant="caption">
                {careCase.acceptedTotalLabel}
              </AppText>
              <AppText className="min-w-0 flex-1 text-content-secondary" variant="badge">
                {careCase.service}
              </AppText>
            </View>
          </View>

          {careCase.progress >= 100 && reviewsAvailable ? (
            <View className="mt-2 rounded-[13px] border border-tone-success-border bg-tone-success-fill p-[10px]">
              <View className={cn('items-center gap-2', rowClassName)}>
                <AppIcon
                  name={{ ios: 'star.circle', android: 'star_outline', web: 'star_outline' }}
                  size={22}
                  tone="success"
                />
                <View className="min-w-0 flex-1 items-end">
                  <AppText
                    align="right"
                    className="font-ui-semibold text-content-primary"
                    variant="label"
                  >
                    {submittedReview ? 'تم إرسال تقييمك لهذه الحالة' : 'اكتمل العلاج، قيّم تجربتك'}
                  </AppText>
                  <AppText align="right" className="text-content-secondary" variant="caption">
                    {submittedReview
                      ? 'راجع تقييمك وحالة التحقق من التجربة.'
                      : 'تقييمك مرتبط بهذه الحالة العلاجية المكتملة.'}
                  </AppText>
                </View>
              </View>
              <Button
                className="mt-2 h-[46px] rounded-[11px]"
                endIcon={{ ios: 'star', android: 'star', web: 'star' }}
                label={submittedReview ? 'عرض تقييمي' : 'تقييم الحالة المكتملة'}
                onPress={() =>
                  router.push(
                    submittedReview
                      ? {
                          pathname: '/care/[caseId]/reviews/[reviewId]',
                          params: { caseId, reviewId: submittedReview.id },
                        }
                      : {
                          pathname: '/care/[caseId]/reviews/new',
                          params: { caseId },
                        },
                  )
                }
              />
            </View>
          ) : null}

          <CareFilterTabs
            items={filters}
            selected={filter}
            onChange={(item) => setFilter(item as Filter)}
          />
          <View className="mt-2 rounded-[12px] bg-surface-subtle px-3 py-2.5">
            <AppText align="right" variant="caption" className="text-content-secondary">
              {filter === 'الكل'
                ? 'كل تحديثات الحالة العلاجية والمالية والشكاوى محفوظة هون.'
                : filter === 'علاج'
                  ? 'المراحل والجلسات والمتابعات المرتبطة بهذه الخطة.'
                  : filter === 'ماليات'
                    ? 'الأحداث المالية المسجلة، بدون افتراض تأكيد الدفعات الخارجية.'
                    : 'طلباتك المرتبطة بهذه الحالة وحالة مراجعة كل طلب.'}
            </AppText>
          </View>
          {filter === 'الكل' || filter === 'علاج' ? (
            <View className="mt-2 gap-2 rounded-[14px] border border-border-subtle bg-surface-default p-3">
              <View className="flex-row-reverse items-center justify-between gap-2">
                <AppText align="right" variant="label" className="font-ui-bold">
                  المرحلة الحالية
                </AppText>
                <CareV5Badge
                  label={`${getCareStageSummary(careCase).finished} / ${getCareStageSummary(careCase).total}`}
                  tone="info"
                />
              </View>
              <AppText align="right" variant="label" className="mt-2 font-ui-semibold">
                {getCareStageSummary(careCase).current?.title ??
                  (careCase.progress >= 100 ? 'العلاج مكتمل' : 'بانتظار تحديث المرحلة')}
              </AppText>
              {careCase.progress < 100 && careCase.nextAction !== 'لا يوجد إجراء مطلوب' ? (
                <View className="mt-2 gap-1 rounded-[10px] bg-action-subtle p-2.5">
                  <AppText align="right" variant="caption" className="text-content-secondary">
                    الإجراء التالي
                  </AppText>
                  <AppText align="right" variant="label" className="font-ui-semibold">
                    {careCase.nextAction}
                  </AppText>
                  <AppText align="right" variant="caption" className="text-content-secondary">
                    {careCase.nextDateLabel}
                  </AppText>
                </View>
              ) : null}
              {filter === 'علاج' ? (
                <Button
                  className="mt-3"
                  label="عرض المراحل والخطة"
                  size="sm"
                  variant="outline"
                  onPress={() =>
                    router.push({ pathname: '/care/[caseId]/plan', params: { caseId } })
                  }
                />
              ) : null}
            </View>
          ) : null}
          {filter === 'ماليات' ? (
            <View className="mt-2 gap-2 rounded-[14px] border border-border-subtle bg-surface-default p-3">
              <AppText align="right" variant="label" className="font-ui-bold">
                الملخص المالي
              </AppText>
              <View className="flex-row-reverse items-center justify-between gap-2 rounded-[10px] bg-action-subtle px-3 py-2">
                <AppText align="right" variant="caption" className="text-content-secondary">
                  قيمة الخطة المقبولة
                </AppText>
                <AppText direction="ltr" variant="label" className="font-ui-bold text-content-link">
                  {careCase.acceptedTotalLabel}
                </AppText>
              </View>
              <AppText align="right" variant="caption" className="text-content-secondary">
                {hasDemoFinancialRecord
                  ? 'راجع حالة كل دفعة في السجل المالي؛ المبلغ غير المؤكد ليس مبلغاً مدفوعاً.'
                  : 'ما في تفاصيل دفعات إضافية مسجّلة لهذه الحالة.'}
              </AppText>
              {hasDemoFinancialRecord ? (
                <Button
                  label="عرض السجل المالي"
                  size="sm"
                  variant="outline"
                  onPress={openFinance}
                />
              ) : null}
            </View>
          ) : null}
          {filter === 'مشكلات' ? (
            <View className="mt-2 rounded-[14px] border border-border-subtle bg-surface-default p-3">
              <View className="flex-row-reverse items-center justify-between gap-2">
                <AppText align="right" variant="label" className="font-ui-bold">
                  الشكاوى والطلبات
                </AppText>
                <CareV5Badge
                  label={`${events.filter((item) => item.category === 'مشكلات').length} طلب`}
                  tone="info"
                />
              </View>
              <AppText align="right" variant="caption" className="mt-1 text-content-secondary">
                افتح أي طلب من السجل لمعرفة حالته. إرسال شكوى لا يعني صدور قرار أو استحقاق استرداد.
              </AppText>
              <Button
                className="mt-3"
                disabled={claimsReadState !== 'success'}
                label="الإبلاغ عن مشكلة"
                size="sm"
                onPress={() =>
                  router.push({ pathname: '/care/[caseId]/claims', params: { caseId } })
                }
              />
              {submittedRefund ? (
                <Button
                  className="mt-2"
                  label="متابعة طلب الاسترداد"
                  onPress={openRefundFollowUp}
                  size="sm"
                  variant="outline"
                />
              ) : null}
              {hasDemoFinancialRecord ? (
                <AppText align="right" variant="caption" className="mt-2 text-content-secondary">
                  للاعتراض على دفعة أو مراجعة استرداد، افتح السجل المالي واختر العملية المرتبطة.
                </AppText>
              ) : null}
            </View>
          ) : null}

          <View className="mt-2 gap-[6px]">
            {visibleEvents.map((event) => (
              <Pressable
                accessibilityRole={event.claimId ? 'button' : undefined}
                disabled={!event.claimId}
                key={event.id}
                onPress={() => {
                  if (event.claimId) {
                    router.push({
                      pathname: '/care/[caseId]/claims/[claimId]',
                      params: { caseId, claimId: event.claimId },
                    });
                  }
                }}
              >
                <CareV5TimelineRow
                  date={event.date.split(' · ')[0] ?? event.date}
                  title={event.title}
                  detail={event.detail}
                  tag={event.tag}
                  tone={event.tone}
                  icon={event.icon}
                />
              </Pressable>
            ))}
            {visibleEvents.length === 0 ? (
              <CareV5Card className="items-center gap-1 px-4 py-4">
                <AppText align="center" className="font-ui-semibold" variant="label">
                  ما في أحداث ضمن هذا التصنيف
                </AppText>
                <AppText align="center" className="text-content-secondary" variant="caption">
                  أي تحديث جديد رح يظهر هون تلقائياً ضمن الحالة
                </AppText>
              </CareV5Card>
            ) : null}
          </View>

          <View className={cn('mt-2 flex-wrap items-center gap-1.5', rowClassName)}>
            <CareV5Badge label="التحديثات محفوظة" tone="warning" />
            <CareV5Badge label="مراجعة عند الإكمال" tone="info" />
            <CareV5Badge label="الأحداث مرتبطة بالخطة" tone="success" />
          </View>
          <AppText className="mt-1 text-content-secondary" variant="badge">
            يظهر المحتوى من سجلّ الحالة وملفاتها؛ الإجراءات المالية والسريرية تُراجع بحسب الحالة.
          </AppText>
        </ScrollView>

        <CareActionFooter>
          <Button
            className="h-[52px] rounded-[12px]"
            endIcon={{ ios: 'doc.text.fill', android: 'description', web: 'description' }}
            label="خطتي العلاجية"
            onPress={() => router.push({ pathname: '/care/[caseId]/plan', params: { caseId } })}
          />
          {hasDemoFinancialRecord ? (
            <Button
              className="h-11 rounded-[11px]"
              endIcon={{
                ios: 'building.columns.fill',
                android: 'account_balance',
                web: 'account_balance',
              }}
              label="الشروط المالية"
              onPress={openFinance}
              size="sm"
              variant="secondary"
            />
          ) : null}
        </CareActionFooter>
      </ReadStateBoundary>
    </Screen>
  );
}
