import type { MockScenarioDefinition } from '@/shared/state/scenario-store';
import { useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { View } from 'react-native';

import { CareScreenShell } from '@/shared/components/care/care-screen-shell';

import {
  AppText,
  Button,
  ReadStateBoundary,
  StateView,
  StatusIndicator,
  TextField,
} from '@/shared/components/ui';
import { useMockScenario } from '@/shared/state/scenario-store';

// Local care and record training fixtures.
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

function getMockClaimForScenario(claimId: string, scenario: MockScenarioDefinition) {
  return getMockClaimsForScenario(scenario).find((claim) => claim.id === claimId);
}


export default function ClaimAppealScreen() {
  const { caseId, claimId } = useLocalSearchParams<{ caseId: string; claimId: string }>();
  const claimAppealDrafts = useMockScenario((state) => state.claimAppealDrafts);
  const claimAppealIds = useMockScenario((state) => state.claimAppealIds);
  const claimSubmissions = useMockScenario((state) => state.claimSubmissions);
  const getSurfaceState = useMockScenario((state) => state.getSurfaceState);
  const scenario = useMockScenario((state) => state.scenario);
  const submitClaimAppeal = useMockScenario((state) => state.submitClaimAppeal);
  const claim =
    claimSubmissions.find((item) => item.id === claimId && item.caseId === caseId) ??
    getMockClaimForScenario(claimId, scenario);
  const readState = getSurfaceState('claims');
  const [reason, setReason] = useState('');
  const [localEvidenceName, setLocalEvidenceName] = useState<string>();
  const [attachmentError, setAttachmentError] = useState('');
  const pickLocalEvidence = async () => {
    try {
      setAttachmentError('');
      const response = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.8,
      });
      if (response.canceled || !response.assets[0]) return;
      const asset = response.assets[0];
      if (asset.fileSize && asset.fileSize > 25 * 1024 * 1024) {
        setAttachmentError('الصورة أكبر من الحجم المسموح.');
        return;
      }
      setLocalEvidenceName(asset.fileName ?? 'صورة داعمة');
    } catch {
      setAttachmentError('تعذر اختيار الصورة من الجهاز. حاول مرة ثانية.');
    }
  };
  const appealPending = claimAppealIds.includes(claimId);

  if (!claim || claim.caseId !== caseId) {
    return (
      <CareScreenShell eyebrow="استئناف المطالبة" title="الاستئناف">
        <StateView title="المطالبة غير موجودة" />
      </CareScreenShell>
    );
  }

  const canSubmit =
    readState === 'success' && claim.appealEligible && !appealPending && reason.trim().length >= 8;

  return (
    <CareScreenShell
      eyebrow="استئناف المطالبة"
      title={claim.appealEligible || appealPending ? 'راجع القرار' : 'الاستئناف غير متاح'}
    >
      <ReadStateBoundary
        emptyTitle="الاستئناف غير متاح"
        permissionDescription="التفويض الحالي ما عاد يسمح بعرض قرار المطالبة أو إرسال استئناف."
        permissionTitle="ما عاد في صلاحية للاستئناف"
        state={readState}
        staleAtLabel="آخر تحديث محفوظ"
      >
        <View className="mt-5 rounded-surface border border-border-subtle bg-surface-default p-4">
          <AppText className="text-content-secondary" variant="caption">
            القرار الأصلي
          </AppText>
          <AppText className="mt-1" variant="body-strong">
            {claim.statusLabel}
          </AppText>
          <AppText className="mt-2 text-content-secondary" variant="caption">
            {claim.deadlineLabel}
          </AppText>
        </View>

        {appealPending ? (
          <View className="mt-5">
            <StatusIndicator label="الاستئناف محفوظ · بانتظار المراجعة" tone="warning" />
            <AppText className="mt-2 text-content-secondary" variant="caption">
              القرار الأصلي بقي كما هو. بانتظار مراجعة الاستئناف.
            </AppText>
            {claimAppealDrafts[claimId] ? (
              <AppText className="mt-2 text-content-secondary" variant="caption">
                السبب: {claimAppealDrafts[claimId].reason}
                {claimAppealDrafts[claimId].evidenceName
                  ? ` · الصورة المحلية: ${claimAppealDrafts[claimId].evidenceName}`
                  : ''}
              </AppText>
            ) : null}
          </View>
        ) : !claim.appealEligible ? (
          <View className="mt-5">
            <StatusIndicator label="لا يوجد قرار قابل للاستئناف" tone="info" />
            <AppText className="mt-2 text-content-secondary" variant="caption">
              لما يصدر قرار نهائي قابل للاستئناف، رح يظهر الإجراء والمهلة هون.
            </AppText>
          </View>
        ) : (
          <>
            <View className="mt-5">
              <TextField
                label="سبب الاستئناف"
                multiline
                numberOfLines={4}
                onChangeText={setReason}
                placeholder="وضح سبب طلب إعادة المراجعة"
                value={reason}
              />
            </View>

            <View className="mt-3 gap-1">
              <Button
                label={
                  localEvidenceName ? 'تغيير الصورة الداعمة' : 'إضافة دليل جديد من الصور (اختياري)'
                }
                onPress={() => {
                  void pickLocalEvidence();
                }}
                variant="outline"
              />
              {localEvidenceName ? (
                <AppText className="text-content-secondary" variant="caption">
                  {localEvidenceName} · محفوظ محلياً ضمن التجربة، وليس مرفوعاً للسيرفر
                </AppText>
              ) : null}
              {attachmentError ? (
                <AppText className="text-tone-danger-text" variant="caption">
                  {attachmentError}
                </AppText>
              ) : null}
            </View>
            {readState === 'success' ? (
              <Button
                className="mt-6"
                disabled={!canSubmit}
                label="إرسال الاستئناف"
                onPress={() =>
                  submitClaimAppeal(claimId, {
                    reason: reason.trim(),
                    evidenceName: localEvidenceName,
                  })
                }
              />
            ) : (
              <AppText className="mt-5 text-content-secondary" variant="caption">
                إرسال الاستئناف متوقف مؤقتاً لحد ما نتحقق من القرار والمهلة الحاكمة.
              </AppText>
            )}
          </>
        )}
      </ReadStateBoundary>
    </CareScreenShell>
  );
}
