import type { MockScenarioDefinition } from '@/shared/state/scenario-store';
import { Radio } from 'heroui-native';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { KeyboardResponsiveScrollView } from '@/shared/components/ui/keyboard-responsive-scroll-view';

import { AssessmentImagePreview } from '@/shared/components/media/assessment-image-preview';
import { CareActionFooter } from '@/shared/components/care/care-financial-ui';
import { CareV5Badge, CareV5Card, CareV5Header } from '@/shared/components/care/care-v5-ui';

import {
  AppIcon,
  AppText,
  Button,
  ReadStateBoundary,
  Screen,
  StateView,
  TextField,
} from '@/shared/components/ui';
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


const issueTypes = [
  {
    id: 'treatment',
    label: 'مشكلة في العلاج أو المتابعة',
    icon: { ios: 'cross.case.fill', android: 'medical_services', web: 'medical_services' },
  },
  {
    id: 'appointment',
    label: 'مشكلة في الموعد أو التواصل',
    icon: { ios: 'calendar.badge.exclamationmark', android: 'event_busy', web: 'event_busy' },
  },
  {
    id: 'payment',
    label: 'نزاع على دفعة خارجية',
    icon: { ios: 'banknote.fill', android: 'payments', web: 'payments' },
  },
  {
    id: 'refund',
    label: 'طلب استرداد وفق الشروط',
    icon: { ios: 'arrow.uturn.backward.circle.fill', android: 'undo', web: 'undo' },
  },
  {
    id: 'refund-execution',
    label: 'مشكلة في تنفيذ الاسترداد',
    icon: { ios: 'exclamationmark.bubble.fill', android: 'report_problem', web: 'report_problem' },
  },
] as const;

type IssueType = (typeof issueTypes)[number]['id'];
type LocalEvidence = { uri: string; fileName: string };

export default function ClaimsScreen() {
  const { caseId } = useLocalSearchParams<{ caseId: string }>();
  const router = useRouter();
  const params = useLocalSearchParams<{ issue?: string }>();
  const claimSubmissions = useMockScenario((state) => state.claimSubmissions);
  const getSurfaceState = useMockScenario((state) => state.getSurfaceState);
  const submitCaseIssue = useMockScenario((state) => state.submitCaseIssue);
  const submitRefundRequest = useMockScenario((state) => state.submitRefundRequest);
  const scenario = useMockScenario((state) => state.scenario);
  const readState = getSurfaceState('claims');
  const financeAvailable = caseId === 'case-001';
  const availableTypes = issueTypes.filter(
    (item) =>
      (item.id !== 'refund-execution' || params.issue === 'refund-execution') &&
      (financeAvailable ||
        (item.id !== 'payment' && item.id !== 'refund' && item.id !== 'refund-execution')),
  );
  const initialType: IssueType =
    availableTypes.find((item) => item.id === params.issue)?.id ?? 'treatment';
  const [choice, setChoice] = useState<{ issue: string | undefined; type: IssueType }>();
  const type = choice && choice.issue === params.issue ? choice.type : initialType;
  const [description, setDescription] = useState('');
  const [refundAmount, setRefundAmount] = useState('');
  const [evidenceImages, setEvidenceImages] = useState<LocalEvidence[]>([]);
  const evidenceTitles = evidenceImages.map((item) => item.fileName);
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  const [attachmentError, setAttachmentError] = useState('');
  const careCase = getMockCareCaseForScenario(caseId, scenario);
  const existingRefund = claimSubmissions.find(
    (claim) => claim.caseId === caseId && claim.id === `session-refund-${caseId}`,
  );
  const acceptedTotal = Number(careCase?.acceptedTotalLabel.replace(/[^0-9]/g, '') ?? 0);
  const amountValue = Number(refundAmount);
  const validRefundAmount =
    refundAmount.trim().length > 0 &&
    Number.isSafeInteger(amountValue) &&
    amountValue > 0 &&
    amountValue <= acceptedTotal;

  if (!careCase) {
    return (
      <Screen contentClassName="px-0 py-0">
        <CareV5Header title="الإبلاغ عن مشكلة" leftIcon="shield" />
        <View className="px-4 pt-5">
          <StateView title="الحالة غير موجودة" />
        </View>
      </Screen>
    );
  }

  const addEvidence = async () => {
    if (picking || evidenceImages.length >= 3) return;
    setPicking(true);
    setAttachmentError('');
    try {
      const response = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: false,
        quality: 0.8,
      });
      if (response.canceled || !response.assets[0]) return;
      const asset = response.assets[0];
      if (!asset.uri) return;
      if (asset.fileSize && asset.fileSize > 25 * 1024 * 1024) {
        setAttachmentError('حجم الصورة أكبر من 25 ميغابايت.');
        return;
      }
      setEvidenceImages((current) =>
        current.some((image) => image.uri === asset.uri)
          ? current
          : [
              ...current,
              { uri: asset.uri, fileName: asset.fileName || `صورة ${current.length + 1}` },
            ],
      );
    } catch {
      setAttachmentError('تعذّر فتح الصور، حاول مرة ثانية.');
    } finally {
      setPicking(false);
    }
  };

  const submit = () => {
    if (description.trim().length < 8 || readState !== 'success') return;
    if (type === 'refund') {
      if (!financeAvailable || existingRefund || !validRefundAmount) return;
      submitRefundRequest({
        caseId,
        amountLabel: `${amountValue.toLocaleString('en-US')} ل.س`,
        reason: description.trim(),
      });
      router.push({
        pathname: '/care/[caseId]/claims/[claimId]',
        params: { caseId, claimId: `session-refund-${caseId}` },
      });
      return;
    }
    const issueLabel = issueTypes.find((item) => item.id === type)?.label ?? 'مشكلة';
    const issueCategory = {
      treatment: 'clinical',
      appointment: 'appointment',
      payment: 'external-payment-dispute',
      'refund-execution': 'refund-execution',
    } as const;
    submitCaseIssue({
      caseId,
      type: issueCategory[type],
      reason: `${issueLabel}: ${description.trim()}`,
      evidenceTitles,
    });
    router.push({
      pathname: '/care/[caseId]/claims/[claimId]',
      params: { caseId, claimId: `session-issue-${caseId}-${issueCategory[type]}` },
    });
  };

  return (
    <Screen contentClassName="px-0 py-0">
      <CareV5Header leftIcon="shield" title="الإبلاغ عن مشكلة" />
      <ReadStateBoundary
        emptyTitle="إنشاء المشكلة غير متاح"
        permissionDescription="التفويض الحالي ما عاد يسمح بإرسال مشكلة أو شكوى لهالمريض."
        permissionTitle="ما عاد في صلاحية لإرسال المشكلة"
        state={readState}
        staleAtLabel="آخر تحديث محفوظ"
      >
        <KeyboardResponsiveScrollView
          contentContainerClassName="mx-auto w-full max-w-[430px] gap-3 px-4 pb-28 pt-3"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="gap-2 rounded-[14px] bg-action-subtle p-3">
            <View className="flex-row-reverse items-center gap-2">
              <AppIcon
                name={{
                  ios: 'exclamationmark.bubble',
                  android: 'report_problem',
                  web: 'report_problem',
                }}
                tone="action"
                size={22}
              />
              <View className="min-w-0 flex-1 items-end gap-0.5">
                <AppText align="right" variant="heading-4" className="font-ui-bold">
                  خبرنا شو صار معك
                </AppText>
                <AppText align="right" variant="caption" className="text-content-secondary">
                  المشكلة مرتبطة بهذه الحالة تحديداً
                </AppText>
              </View>
            </View>
            <View className="flex-row-reverse justify-between border-t border-action-primary/20 pt-2">
              <AppText align="right" variant="caption" className="text-content-secondary">
                الحالة #{getMockCareReferenceLabel(caseId)}
              </AppText>
              <AppText align="left" variant="caption" className="min-w-0 flex-1 font-ui-semibold">
                {careCase.title}
              </AppText>
            </View>
          </View>

          <View className="gap-2">
            <AppText align="right" variant="heading-4" className="font-ui-bold">
              1. نوع المشكلة
            </AppText>
            {availableTypes.map((item) => {
              const selected = item.id === type;
              return (
                <Radio
                  key={item.id}
                  isSelected={selected}
                  onSelectedChange={() => setChoice({ issue: params.issue, type: item.id })}
                  accessibilityLabel={item.label}
                  className={`min-h-[55px] flex-row-reverse items-center gap-3 rounded-[12px] border px-3 py-2 ${selected ? 'border-action-primary bg-action-subtle' : 'border-border-subtle bg-surface-default'}`}
                >
                  <View className="h-9 w-9 items-center justify-center rounded-[10px] bg-action-subtle">
                    <AppIcon name={item.icon} size={19} tone="action" />
                  </View>
                  <AppText
                    align="right"
                    variant="label"
                    className={
                      selected
                        ? 'min-w-0 flex-1 font-ui-semibold text-content-link'
                        : 'min-w-0 flex-1 text-content-primary'
                    }
                  >
                    {item.label}
                  </AppText>
                  <Radio.Indicator />
                </Radio>
              );
            })}
          </View>

          <CareV5Card className="gap-1 rounded-[13px] p-3">
            <AppText align="right" variant="label" className="font-ui-bold">
              مرجع المشكلة
            </AppText>
            <AppText align="right" variant="caption" className="text-content-secondary">
              {careCase.provider} · {careCase.branch} · {careCase.planVersionLabel}
            </AppText>
            <AppText align="right" variant="caption" className="text-content-secondary">
              إجمالي الخطة: {careCase.acceptedTotalLabel}
            </AppText>
          </CareV5Card>

          {type === 'refund' ? (
            <View className="gap-2">
              <TextField
                label="مبلغ الاسترداد المطلوب (ل.س)"
                placeholder="أدخل المبلغ"
                direction="ltr"
                keyboardType="number-pad"
                maxLength={9}
                value={refundAmount}
                onChangeText={(value) => setRefundAmount(value.replace(/[^0-9]/g, ''))}
                error={
                  refundAmount.length > 0 && !validRefundAmount
                    ? 'أدخل مبلغاً صحيحاً لا يتجاوز إجمالي الخطة المرتبطة بالحالة.'
                    : undefined
                }
                helperText="المبلغ يخضع للتحقق من الدفعات الفعلية والشروط؛ إرسال الطلب لا يعني الموافقة."
              />
              {existingRefund ? (
                <View className="rounded-[12px] bg-tone-warning-fill p-3">
                  <CareV5Badge label="قيد المراجعة" tone="warning" />
                  <AppText align="right" variant="caption" className="mt-2 text-content-secondary">
                    في طلب استرداد مرسل لهذه الحالة، ما في داعي تعيد إرساله.
                  </AppText>
                </View>
              ) : null}
            </View>
          ) : null}

          <View className="gap-1">
            <AppText align="right" variant="heading-4" className="font-ui-bold">
              2. تفاصيل المشكلة
            </AppText>
            <TextField
              label={type === 'refund' ? 'سبب طلب الاسترداد' : 'اشرح ما حدث'}
              multiline
              maxLength={500}
              placeholder={
                type === 'refund'
                  ? 'خبرنا ليش عم تطلب الاسترداد'
                  : 'اشرح المشكلة والأثر عليك، وأي معلومات بتساعد بالمراجعة'
              }
              value={description}
              onChangeText={setDescription}
              helperText={`${description.length}/500 · الحد الأدنى 8 أحرف`}
              error={
                description.trim().length > 0 && description.trim().length < 8
                  ? 'وصف المشكلة لازم يكون 8 أحرف على الأقل.'
                  : undefined
              }
            />
          </View>

          {type !== 'refund' ? (
            <View className="gap-2">
              <View className="flex-row-reverse items-center justify-between gap-2">
                <AppText align="right" variant="heading-4" className="font-ui-bold">
                  3. الصور الداعمة
                </AppText>
                <AppText variant="caption" className="text-content-secondary">
                  اختيارية · حتى 3 صور
                </AppText>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="إضافة صورة داعمة من المعرض"
                disabled={picking || evidenceImages.length >= 3}
                className="min-h-[89px] items-center justify-center gap-2 rounded-[13px] border-2 border-dashed border-action-primary/30 bg-action-subtle p-3"
                onPress={() => void addEvidence()}
              >
                <AppIcon
                  name={{
                    ios: 'photo.badge.plus',
                    android: 'add_photo_alternate',
                    web: 'add_photo_alternate',
                  }}
                  tone="action"
                  size={25}
                />
                <AppText variant="label" className="font-ui-semibold text-content-link">
                  {evidenceImages.length >= 3 ? 'وصلت للحد الأقصى' : 'إضافة صورة من الجهاز'}
                </AppText>
              </Pressable>
              {evidenceImages.map((image) => (
                <CareV5Card
                  key={image.uri}
                  className="min-h-[58px] flex-row-reverse items-center gap-2 rounded-[12px] p-2"
                >
                  <View className="h-10 w-10 items-center justify-center rounded-[9px] bg-action-subtle">
                    <AppIcon
                      name={{ ios: 'photo', android: 'image', web: 'image' }}
                      size={19}
                      tone="action"
                    />
                  </View>
                  <AppText
                    align="right"
                    variant="caption"
                    numberOfLines={1}
                    className="min-w-0 flex-1 font-ui-semibold"
                  >
                    {image.fileName}
                  </AppText>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={'معاينة ' + image.fileName}
                    className="h-10 w-10 items-center justify-center rounded-[10px] bg-action-subtle"
                    onPress={() => setPreviewUri(image.uri)}
                  >
                    <AppIcon
                      name={{ ios: 'eye', android: 'visibility', web: 'visibility' }}
                      tone="action"
                      size={19}
                    />
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={'حذف ' + image.fileName}
                    className="h-10 w-10 items-center justify-center rounded-[10px] bg-surface-subtle"
                    onPress={() =>
                      setEvidenceImages((current) =>
                        current.filter((item) => item.uri !== image.uri),
                      )
                    }
                  >
                    <AppIcon
                      name={{ ios: 'trash', android: 'delete_outline', web: 'delete_outline' }}
                      tone="danger"
                      size={19}
                    />
                  </Pressable>
                </CareV5Card>
              ))}
              <View className="flex-row-reverse items-start gap-2 rounded-[11px] bg-tone-warning-fill p-3">
                <AppIcon
                  name={{ ios: 'lock.shield', android: 'lock', web: 'lock' }}
                  tone="warning"
                  size={18}
                />
                <AppText
                  align="right"
                  variant="caption"
                  className="min-w-0 flex-1 text-tone-warning-text"
                >
                  الصور المختارة قابلة للمعاينة على جهازك، ويُحفظ اسم الملف فقط.
                </AppText>
              </View>
            </View>
          ) : (
            <View className="rounded-[11px] bg-tone-info-fill p-3">
              <AppText align="right" variant="caption" className="text-tone-info-text">
                إثبات الدفع والاسترداد يخضع لمراجعة الجهة المختصة. مرفقات هذا الطلب محفوظة على
                جهازك.
              </AppText>
            </View>
          )}

          {attachmentError ? (
            <AppText align="right" variant="caption" className="text-tone-danger-text">
              {attachmentError}
            </AppText>
          ) : null}
        </KeyboardResponsiveScrollView>
        <CareActionFooter>
          <Button
            className="min-h-[52px] rounded-[12px]"
            disabled={
              readState !== 'success' ||
              description.trim().length < 8 ||
              (type === 'refund' &&
                (!financeAvailable || Boolean(existingRefund) || !validRefundAmount))
            }
            endIcon={{ ios: 'paperplane.fill', android: 'send', web: 'send' }}
            label={
              type === 'refund'
                ? existingRefund
                  ? 'طلب الاسترداد قيد المراجعة'
                  : 'إرسال طلب الاسترداد للمراجعة'
                : 'إرسال المشكلة للمراجعة'
            }
            onPress={submit}
          />
        </CareActionFooter>
        <AssessmentImagePreview
          images={evidenceImages}
          activeUri={previewUri}
          onChange={setPreviewUri}
          onClose={() => setPreviewUri(null)}
        />
      </ReadStateBoundary>
    </Screen>
  );
}