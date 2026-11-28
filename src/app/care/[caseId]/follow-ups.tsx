import type { MockScenarioDefinition } from '@/shared/state/scenario-store';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { AssessmentImagePreview } from '@/shared/components/media/assessment-image-preview';
import { CareV5Badge, CareV5Card, CareV5Header } from '@/shared/components/care/care-v5-ui';

import {
  AppIcon,
  AppText,
  Button,
  ReadStateBoundary,
  Screen,
  StateView,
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


export default function FollowUpsScreen() {
  const { caseId } = useLocalSearchParams<{ caseId: string }>();
  const router = useRouter();
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const getSurfaceState = useMockScenario((state) => state.getSurfaceState);
  const scenario = useMockScenario((state) => state.scenario);
  const stageEvidenceDrafts = useMockScenario((state) => state.stageEvidenceDrafts);
  const readState = getSurfaceState('care');
  const careCase = getMockCareCaseForScenario(caseId, scenario);
  const availablePhotos = Object.values(stageEvidenceDrafts)
    .filter((item) => item.caseId === caseId && Boolean(item.localUri))
    .map((item) => ({ uri: item.localUri, fileName: item.fileName }));
  const rootDraft = stageEvidenceDrafts[caseId + ':stage-root-canal'];
  const canAddRootEvidence =
    caseId === 'case-001' && careCase?.stages.some((stage) => stage.id === 'stage-root-canal');

  if (!careCase) {
    return (
      <Screen contentClassName="px-0 py-0">
        <CareV5Header leftIcon="image" title="الأدلة والمتابعة" />
        <View className="px-4 pt-6">
          <StateView title="الحالة غير موجودة" />
        </View>
      </Screen>
    );
  }

  const currentStage = careCase.stages.find((item) => item.status === 'current');
  const stageIndex = careCase.stages.findIndex((item) => item.status === 'current');
  const openStage = (stageId: string) =>
    router.push({
      pathname: '/care/[caseId]/stage/[stageId]',
      params: { caseId, stageId },
    });

  return (
    <Screen contentClassName="px-0 py-0">
      <CareV5Header leftIcon="image" title="الأدلة والمتابعة" />
      <ReadStateBoundary
        emptyDescription="لما ينضاف دليل أو متابعة رح تظهر هون."
        emptyTitle="ما في أدلة أو متابعات حالياً"
        permissionDescription="التفويض الحالي ما عاد يسمح بعرض أدلة ومتابعات هالحالة."
        permissionTitle="ما عاد في صلاحية لعرض الأدلة"
        state={readState}
        staleAtLabel="آخر تحديث محفوظ"
      >
        <ScrollView
          contentContainerClassName="mx-auto w-full max-w-[430px] gap-3 px-4 pb-24 pt-3"
          showsVerticalScrollIndicator={false}
        >
          <View className="gap-2 rounded-[16px] border border-border-subtle bg-surface-default p-3.5">
            <View className="flex-row-reverse items-center justify-between gap-2">
              <View className="min-w-0 flex-1 items-end gap-1">
                <AppText align="right" variant="heading-4" className="font-ui-bold">
                  {careCase.title}
                </AppText>
                <AppText align="right" variant="caption" className="text-content-secondary">
                  {careCase.provider} · {careCase.branch}
                </AppText>
              </View>
              <CareV5Badge
                label={careCase.statusLabel}
                tone={careCase.progress >= 100 ? 'success' : 'primary'}
              />
            </View>
            <View className="flex-row-reverse items-center gap-2 rounded-[11px] bg-action-subtle p-3">
              <AppIcon
                name={{ ios: 'calendar.badge.clock', android: 'event_note', web: 'event_note' }}
                size={19}
                tone="action"
              />
              <View className="min-w-0 flex-1 items-end gap-0.5">
                <AppText align="right" variant="label" className="font-ui-semibold">
                  {currentStage
                    ? `المرحلة ${stageIndex + 1} من ${careCase.stages.length}: ${currentStage.title}`
                    : 'مراحل العلاج'}
                </AppText>
                <AppText align="right" variant="caption" className="text-content-secondary">
                  {careCase.nextAction}
                </AppText>
              </View>
            </View>
          </View>

          <View className="gap-2">
            <View className="flex-row-reverse items-center justify-between gap-2">
              <AppText align="right" variant="heading-4" className="font-ui-bold">
                الأدلة العلاجية
              </AppText>
              <AppText variant="caption" className="text-content-secondary">
                صور حسب المرحلة
              </AppText>
            </View>
            <AppText align="right" variant="caption" className="text-content-secondary">
              المعاينة متاحة للصور المحفوظة على جهازك. قد تحتوي السجلات الأخرى على أسماء مرفقات دون
              صور.
            </AppText>
            {caseId === 'case-001' ? (
              <View className="gap-2">
                {[
                  {
                    key: 'before',
                    title: 'قبل العلاج',
                    subtitle: 'مرجع توثيق ما قبل العلاج',
                    state: 'مقبول',
                    tone: 'success' as const,
                  },
                  {
                    key: 'during',
                    title: 'أثناء العلاج',
                    subtitle: 'سجل توثيق مرحلة العلاج',
                    state: 'مقبول',
                    tone: 'success' as const,
                  },
                  {
                    key: 'after',
                    title: 'بعد العلاج',
                    subtitle: 'الأشعة النهائية للمرحلة الحالية',
                    state: rootDraft ? 'مسودة محلية' : 'دليل مطلوب',
                    tone: 'warning' as const,
                  },
                ].map((evidence) => (
                  <CareV5Card
                    key={evidence.key}
                    className="min-h-[73px] flex-row-reverse items-center gap-3 rounded-[13px] p-3"
                  >
                    <View className="h-11 w-11 items-center justify-center rounded-[11px] bg-action-subtle">
                      <AppIcon
                        name={{ ios: 'photo.on.rectangle', android: 'image', web: 'image' }}
                        tone="action"
                        size={22}
                      />
                    </View>
                    <View className="min-w-0 flex-1 items-end gap-1">
                      <AppText align="right" variant="label" className="font-ui-semibold">
                        {evidence.title}
                      </AppText>
                      <AppText align="right" variant="caption" className="text-content-secondary">
                        {evidence.subtitle}
                      </AppText>
                      <CareV5Badge label={evidence.state} tone={evidence.tone} />
                    </View>
                    {evidence.key === 'after' && rootDraft?.localUri ? (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="معاينة الأشعة المختارة"
                        className="h-10 w-10 items-center justify-center rounded-[11px] bg-action-subtle"
                        onPress={() => setPreviewUri(rootDraft.localUri)}
                      >
                        <AppIcon
                          name={{ ios: 'eye', android: 'visibility', web: 'visibility' }}
                          size={20}
                          tone="action"
                        />
                      </Pressable>
                    ) : null}
                  </CareV5Card>
                ))}
                {canAddRootEvidence ? (
                  <View className="gap-2 rounded-[13px] bg-tone-warning-fill p-3">
                    <AppText align="right" variant="label" className="font-ui-semibold">
                      {rootDraft
                        ? 'المسودة بحاجة لإرسال ومراجعة'
                        : 'الأشعة النهائية مطلوبة لإغلاق المرحلة'}
                    </AppText>
                    <AppText align="right" variant="caption" className="text-content-secondary">
                      الصورة المختارة محلياً لا تُحسب مقبولة ولا تُرسل للطبيب تلقائياً.
                    </AppText>
                    <Button
                      size="sm"
                      label={rootDraft ? 'تحديث صورة الأشعة' : 'إضافة صورة الأشعة'}
                      onPress={() => openStage('stage-root-canal')}
                    />
                  </View>
                ) : null}
              </View>
            ) : (
              <CareV5Card className="rounded-[13px] p-3">
                <AppText align="right" variant="label" className="font-ui-semibold">
                  الأدلة المرتبطة بالحالة
                </AppText>
                <AppText align="right" variant="caption" className="mt-1 text-content-secondary">
                  ما في صور طبية قابلة للمعاينة ضمن بيانات هذه الحالة.
                </AppText>
              </CareV5Card>
            )}
          </View>

          {availablePhotos.length && caseId !== 'case-001' ? (
            <View className="gap-2">
              {availablePhotos.map((photo) => (
                <CareV5Card key={photo.uri} className="flex-row-reverse items-center gap-2 p-3">
                  <AppText align="right" variant="label" className="min-w-0 flex-1">
                    {photo.fileName}
                  </AppText>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={'عرض ' + photo.fileName}
                    className="h-10 w-10 items-center justify-center rounded-[10px] bg-action-subtle"
                    onPress={() => setPreviewUri(photo.uri)}
                  >
                    <AppIcon
                      name={{ ios: 'eye', android: 'visibility', web: 'visibility' }}
                      size={19}
                      tone="action"
                    />
                  </Pressable>
                </CareV5Card>
              ))}
            </View>
          ) : null}

          <View className="gap-2">
            <AppText align="right" variant="heading-4" className="font-ui-bold">
              مواعيد المتابعة
            </AppText>
            {careCase.followUps.length ? (
              careCase.followUps.map((followUp) => (
                <CareV5Card
                  key={followUp.id}
                  className="flex-row-reverse items-center gap-3 rounded-[13px] p-3"
                >
                  <View className="h-11 w-11 items-center justify-center rounded-[11px] bg-surface-subtle">
                    <AppIcon
                      name={{ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }}
                      tone="action"
                      size={19}
                    />
                  </View>
                  <View className="min-w-0 flex-1 items-end gap-1">
                    <AppText align="right" variant="label" className="font-ui-semibold">
                      {followUp.title}
                    </AppText>
                    <AppText align="right" variant="caption" className="text-content-secondary">
                      {followUp.dateLabel}
                    </AppText>
                  </View>
                  <CareV5Badge
                    label={followUp.statusLabel}
                    tone={
                      followUp.state === 'completed'
                        ? 'success'
                        : followUp.state === 'due' || followUp.state === 'overdue'
                          ? 'warning'
                          : 'info'
                    }
                  />
                </CareV5Card>
              ))
            ) : (
              <View className="rounded-[12px] bg-surface-subtle p-3">
                <AppText align="right" variant="caption" className="text-content-secondary">
                  ما في مواعيد متابعة مسجلة لهذه الحالة.
                </AppText>
              </View>
            )}
          </View>

          {scenario.flags?.careStageReopened && caseId === 'case-001' ? (
            <View className="gap-1 rounded-[12px] bg-tone-warning-fill p-3">
              <AppText align="right" variant="label" className="font-ui-bold">
                إعادة فتح المرحلة موثقة
              </AppText>
              <AppText align="right" variant="caption" className="text-content-secondary">
                طلب الطبيب صورة أوضح. السجل السابق محفوظ، والمسودة الحالية تحتاج مراجعة.
              </AppText>
            </View>
          ) : null}
        </ScrollView>
        <AssessmentImagePreview
          images={availablePhotos}
          activeUri={previewUri}
          onChange={setPreviewUri}
          onClose={() => setPreviewUri(null)}
        />
      </ReadStateBoundary>
    </Screen>
  );
}