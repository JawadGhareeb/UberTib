import { create } from 'zustand';
import { registerSessionStore } from '@/shared/state/session-stores';

// Local types.
type StructuralReadState =
  | 'loading-initial'
  | 'loading-refresh'
  | 'empty-no-data'
  | 'empty-filtered'
  | 'partial'
  | 'stale'
  | 'error-fetch'
  | 'error-permission'
  | 'success';



// Scenario configuration and shared session state.
export type MockReadState = StructuralReadState;

export type MockSurface =
  | 'home'
  | 'catalog'
  | 'providers'
  | 'booking'
  | 'care'
  | 'finance'
  | 'reviews'
  | 'claims'
  | 'notifications'
  | 'attention'
  | 'profile'
  | 'representation';

export type MockScenarioId =
  | 'happy-path'
  | 'empty-new-patient'
  | 'auth-challenge-expired'
  | 'auth-attempt-limit'
  | 'auth-challenge-used'
  | 'auth-resend-throttled'
  | 'booking-pending'
  | 'booking-alternative'
  | 'booking-alternative-expired'
  | 'booking-eligibility-review'
  | 'booking-eligibility-restored'
  | 'booking-eligibility-cancelled'
  | 'booking-revalidation-slot-unavailable'
  | 'booking-revalidation-eligibility-lost'
  | 'booking-revalidation-branch-unavailable'
  | 'booking-revalidation-service-unpublished'
  | 'provider-eligibility-unavailable'
  | 'care-plan-pending'
  | 'care-plan-amended'
  | 'care-plan-amendment-accepted'
  | 'care-stage-reopened'
  | 'follow-up-due'
  | 'follow-up-overdue'
  | 'follow-up-completed'
  | 'finance-lifecycle'
  | 'claim-under-review'
  | 'claim-decision'
  | 'protection-claim-eligible'
  | 'review-verification-pending'
  | 'claim-appeal-eligible'
  | 'review-appeal-eligible'
  | 'representation-pending'
  | 'stale-offline'
  | 'partial-failure'
  | 'permission-loss';

export interface MockScenarioDefinition {
  id: MockScenarioId;
  label: string;
  description: string;
  surfaceStates?: Partial<Record<MockSurface, MockReadState>>;
  flags?: {
    emptyNewPatient?: boolean;
    authChallengeExpired?: boolean;
    authAttemptLimit?: boolean;
    authChallengeUsed?: boolean;
    authResendThrottled?: boolean;
    bookingPending?: boolean;
    bookingAlternative?: boolean;
    bookingAlternativeExpired?: boolean;
    bookingEligibilityReview?: boolean;
    bookingEligibilityRestored?: boolean;
    bookingEligibilityCancelled?: boolean;
    bookingRevalidationSlotUnavailable?: boolean;
    bookingRevalidationEligibilityLost?: boolean;
    bookingRevalidationBranchUnavailable?: boolean;
    bookingRevalidationServiceUnpublished?: boolean;
    providerEligibilityUnavailable?: boolean;
    carePlanPending?: boolean;
    carePlanAmended?: boolean;
    carePlanAmendmentAccepted?: boolean;
    careStageReopened?: boolean;
    followUpDue?: boolean;
    followUpOverdue?: boolean;
    followUpCompleted?: boolean;
    financeLifecycle?: boolean;
    claimUnderReview?: boolean;
    claimDecision?: boolean;
    protectionClaimEligible?: boolean;
    reviewVerificationPending?: boolean;
    claimAppealEligible?: boolean;
    reviewAppealEligible?: boolean;
    representationPending?: boolean;
  };
}

export const defaultMockScenarioId: MockScenarioId = 'happy-path';

export const mockScenarios: Record<MockScenarioId, MockScenarioDefinition> = {
  'happy-path': {
    id: 'happy-path',
    label: 'المسار الطبيعي',
    description: 'كل البيانات الأساسية متاحة والحالات مستقرة.',
  },
  'empty-new-patient': {
    id: 'empty-new-patient',
    label: 'مريض جديد',
    description: 'لا توجد حجوزات أو حالات علاجية أو سجلات سابقة بعد.',
    flags: { emptyNewPatient: true },
    surfaceStates: {
      booking: 'empty-no-data',
      care: 'empty-no-data',
      finance: 'empty-no-data',
      reviews: 'empty-no-data',
      claims: 'empty-no-data',
      notifications: 'empty-no-data',
      attention: 'empty-no-data',
    },
  },
  'auth-challenge-expired': {
    id: 'auth-challenge-expired',
    label: 'انتهت صلاحية رمز التحقق',
    description: 'رمز التحقق لم يعد صالحاً ويجب طلب تحدٍ جديد بدلاً من إعادة استخدامه.',
    flags: { authChallengeExpired: true },
  },
  'auth-attempt-limit': {
    id: 'auth-attempt-limit',
    label: 'تم بلوغ حد محاولات التحقق',
    description: 'تم استهلاك محاولات التحقق المسموحة للتحدي الحالي ويجب إنشاء تحدٍ جديد.',
    flags: { authAttemptLimit: true },
  },
  'auth-challenge-used': {
    id: 'auth-challenge-used',
    label: 'رمز تحقق مستخدم سابقاً',
    description: 'التحدي أحادي الاستخدام ولا يمكن قبول الرمز مرة ثانية بعد استهلاكه.',
    flags: { authChallengeUsed: true },
  },
  'auth-resend-throttled': {
    id: 'auth-resend-throttled',
    label: 'إعادة إرسال الرمز ضمن مهلة الانتظار',
    description: 'إعادة الإرسال موقوفة مؤقتاً حتى انتهاء مهلة الـresend لمنع إنشاء تحديات متكررة.',
    flags: { authResendThrottled: true },
  },
  'booking-pending': {
    id: 'booking-pending',
    label: 'حجز قيد التأكيد',
    description: 'تم إرسال الحجز لكن النتيجة النهائية لم تُحسم بعد.',
    flags: { bookingPending: true },
  },
  'booking-alternative': {
    id: 'booking-alternative',
    label: 'اقتراح موعد بديل',
    description: 'طلب الحجز الأصلي غير مؤكد، وهناك موعد بديل بانتظار قرار المريض ضمن مهلة محددة.',
    flags: { bookingAlternative: true },
  },
  'booking-alternative-expired': {
    id: 'booking-alternative-expired',
    label: 'انتهت مهلة الموعد البديل',
    description: 'انتهت مهلة قبول الموعد البديل، والحجز أغلق بدون تأكيد وبدون أي عقوبة على المريض.',
    flags: { bookingAlternativeExpired: true },
  },
  'booking-eligibility-review': {
    id: 'booking-eligibility-review',
    label: 'الحجز تحت مراجعة الأهلية',
    description:
      'حجز مؤكد تم وضعه مؤقتاً تحت مراجعة أهلية مقدم الخدمة، ولا يجب اعتباره قابلاً للحضور حالياً.',
    flags: { bookingEligibilityReview: true },
  },
  'booking-eligibility-restored': {
    id: 'booking-eligibility-restored',
    label: 'تمت استعادة أهلية الحجز',
    description: 'اكتملت المراجعة بقرار أهلية جديد وعاد الحجز من ELIGIBILITY_REVIEW إلى مؤكد.',
    flags: { bookingEligibilityRestored: true },
  },
  'booking-eligibility-cancelled': {
    id: 'booking-eligibility-cancelled',
    label: 'إلغاء بسبب أهلية مقدم الخدمة',
    description: 'انتهت مهلة المراجعة بدون استعادة الأهلية، فأغلق الحجز بدون عقوبة على المريض.',
    flags: { bookingEligibilityCancelled: true },
  },
  'booking-revalidation-slot-unavailable': {
    id: 'booking-revalidation-slot-unavailable',
    label: 'الموعد لم يعد متاحاً عند الإرسال',
    description: 'فشل commit revalidation لأن السعة تغيرت قبل إنشاء طلب الحجز.',
    flags: { bookingRevalidationSlotUnavailable: true },
  },
  'booking-revalidation-eligibility-lost': {
    id: 'booking-revalidation-eligibility-lost',
    label: 'تغيرت أهلية مقدم الخدمة قبل الإرسال',
    description:
      'فشل commit revalidation لأن مقدم الخدمة لم يعد مؤهلاً لهذا السياق عند لحظة الإرسال.',
    flags: { bookingRevalidationEligibilityLost: true },
  },
  'booking-revalidation-branch-unavailable': {
    id: 'booking-revalidation-branch-unavailable',
    label: 'الفرع غير جاهز للحجز',
    description: 'فشل commit revalidation لأن جاهزية الفرع تغيرت قبل إرسال الطلب.',
    flags: { bookingRevalidationBranchUnavailable: true },
  },
  'booking-revalidation-service-unpublished': {
    id: 'booking-revalidation-service-unpublished',
    label: 'الخدمة لم تعد منشورة',
    description: 'فشل commit revalidation لأن الخدمة توقفت عن النشر قبل إرسال الحجز.',
    flags: { bookingRevalidationServiceUnpublished: true },
  },
  'provider-eligibility-unavailable': {
    id: 'provider-eligibility-unavailable',
    label: 'خيار مقدم الخدمة لم يعد مؤهلاً',
    description:
      'تغيرت الأهلية أثناء فتح بطاقة القرار، لذلك يتم سحب إجراء الحجز ويبقى تفسير الحالة متاحاً.',
    flags: { providerEligibilityUnavailable: true },
  },
  'care-plan-pending': {
    id: 'care-plan-pending',
    label: 'خطة علاج قيد الموافقة',
    description: 'الخطة موجودة لكنها لم تصبح مرجعاً مقبولاً بعد.',
    flags: { carePlanPending: true },
  },
  'care-plan-amended': {
    id: 'care-plan-amended',
    label: 'تعديل على خطة مقبولة',
    description:
      'تم اقتراح نسخة جديدة بعد خطة مقبولة، ويجب عرض ما تغير والسبب وفرق السعر قبل قبولها.',
    flags: { carePlanAmended: true },
  },
  'care-plan-amendment-accepted': {
    id: 'care-plan-amendment-accepted',
    label: 'تم اعتماد تعديل الخطة',
    description:
      'يمثل authoritative response بعد قبول التعديل: تصبح النسخة الجديدة حاكمة وتُنشأ لقطة مالية جديدة دون تغيير اللقطة التاريخية السابقة.',
    flags: { carePlanAmendmentAccepted: true },
  },
  'care-stage-reopened': {
    id: 'care-stage-reopened',
    label: 'مرحلة علاج أُعيد فتحها',
    description: 'مرحلة كانت مكتملة ثم أعيد فتحها كتسجيل تصحيحي مع سبب وتوقيت واضحين.',
    flags: { careStageReopened: true },
  },
  'follow-up-due': {
    id: 'follow-up-due',
    label: 'متابعة مستحقة الآن',
    description: 'المتابعة أصبحت مستحقة ويجب أن تظهر كإجراء مطلوب حتى بدون وصول إشعار.',
    flags: { followUpDue: true },
  },
  'follow-up-overdue': {
    id: 'follow-up-overdue',
    label: 'متابعة متأخرة',
    description: 'انقضى موعد المتابعة ولم تُسجّل كمكتملة بعد.',
    flags: { followUpOverdue: true },
  },
  'follow-up-completed': {
    id: 'follow-up-completed',
    label: 'متابعة مكتملة',
    description: 'تم تنفيذ المتابعة وأصبحت جزءاً من السجل بدلاً من كونها إجراء مطلوباً.',
    flags: { followUpCompleted: true },
  },
  'finance-lifecycle': {
    id: 'finance-lifecycle',
    label: 'دورة مالية متعددة الحالات',
    description:
      'يعرض السجل المالي حالات reported وconfirmed وdisputed وrefund pending وrefunded بشكل منفصل.',
    flags: { financeLifecycle: true },
  },
  'claim-under-review': {
    id: 'claim-under-review',
    label: 'مطالبة قيد المراجعة',
    description: 'المطالبة موجودة ولا يوجد إجراء متكرر مطلوب من المريض حالياً.',
    flags: { claimUnderReview: true },
  },
  'claim-decision': {
    id: 'claim-decision',
    label: 'قرار مطالبة صادر',
    description:
      'صدر قرار نهائي للمطالبة مع مصدر القرار وأثره، من دون اعتبار أن المنصة نفذت أي تحويل مالي.',
    flags: { claimDecision: true },
  },
  'protection-claim-eligible': {
    id: 'protection-claim-eligible',
    label: 'حماية فعالة على الحالة',
    description:
      'الشروط المقبولة للحالة تحتوي حماية فعالة، لذلك تصبح مطالبة الحماية متاحة وفق النسخة والسياسة الحاكمة.',
    flags: { protectionClaimEligible: true },
  },
  'review-verification-pending': {
    id: 'review-verification-pending',
    label: 'تقييم بانتظار التحقق',
    description: 'تم استلام التقييم لكنه لم يصبح منشوراً قبل اكتمال التحقق من التجربة وحالة النشر.',
    flags: { reviewVerificationPending: true },
  },
  'claim-appeal-eligible': {
    id: 'claim-appeal-eligible',
    label: 'استئناف متاح',
    description: 'صدر قرار وأصبح الاستئناف متاحاً ضمن المهلة.',
    flags: { claimAppealEligible: true },
  },
  'review-appeal-eligible': {
    id: 'review-appeal-eligible',
    label: 'استئناف تقييم متاح',
    description: 'صدر قرار على التقييم وأصبح الاستئناف متاحاً ضمن المهلة.',
    flags: { reviewAppealEligible: true },
  },
  'representation-pending': {
    id: 'representation-pending',
    label: 'تمثيل قيد التحقق',
    description: 'تم استلام طلب التمثيل وما زالت المراجعة جارية.',
    flags: { representationPending: true },
  },
  'stale-offline': {
    id: 'stale-offline',
    label: 'بيانات قديمة بدون اتصال',
    description: 'يتم عرض آخر بيانات آمنة مع توضيح وقت آخر تحديث.',
    surfaceStates: {
      home: 'stale',
      catalog: 'stale',
      providers: 'stale',
      booking: 'stale',
      care: 'stale',
      finance: 'stale',
      reviews: 'stale',
      claims: 'stale',
      notifications: 'stale',
      attention: 'stale',
      profile: 'stale',
      representation: 'stale',
    },
  },
  'partial-failure': {
    id: 'partial-failure',
    label: 'تحميل جزئي',
    description: 'جزء من البيانات متاح وجزء آخر تعذر تحميله.',
    surfaceStates: {
      home: 'partial',
      providers: 'partial',
      booking: 'partial',
      care: 'partial',
      notifications: 'partial',
      profile: 'partial',
    },
  },
  'permission-loss': {
    id: 'permission-loss',
    label: 'فقدان صلاحية',
    description: 'المحتوى الحساس غير متاح لأن الصلاحية لم تعد فعالة.',
    surfaceStates: {
      care: 'error-permission',
      finance: 'error-permission',
      reviews: 'error-permission',
      claims: 'error-permission',
      representation: 'error-permission',
    },
  },
};

export function getMockScenario(id: MockScenarioId): MockScenarioDefinition {
  return mockScenarios[id];
}

export function getMockSurfaceState(
  scenario: MockScenarioDefinition,
  surface: MockSurface,
): MockReadState {
  return scenario.surfaceStates?.[surface] ?? 'success';
}

/** Mock-only booking request, never an authoritative confirmed appointment. */
export interface MockBookingRequest {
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
  // Explicit, mock-only consent flags. No medical records or files are transmitted.
  sharingConsent?: {
    visitSummary: boolean;
    photos: boolean;
    medicalHistory: boolean;
  };
  status: 'pending';
  statusLabel: 'قيد التأكيد';
  note: string;
  patientNote?: string;
}

export interface MockStageEvidenceDraft {
  caseId: string;
  stageId: string;
  fileName: string;
  localUri: string;
  status: 'local-draft';
}

export interface MockBookingMutation {
  cancellation?: {
    status: 'pending';
  };
  reschedule?: {
    status: 'pending';
    proposedDateLabel: string;
    proposedTimeLabel: string;
  };
  alternative?: {
    status: 'pending';
    decision: 'accept' | 'decline';
  };
}

export interface MockDependentRequestInput {
  name: string;
  relation: string;
  legalBasis: string;
  documentReference: string;
  purpose: string;
  requestedActions: string[];
  dataScope: string;
}

export interface MockGrantRequestInput {
  subjectId: string;
  subjectName: string;
  granteeName: string;
  actions: string[];
  dataScope: string;
  period: string;
  purpose: string;
  legalBasis: string;
}

export interface MockRepresentationSubmission {
  id: string;
  kind: 'dependent' | 'grant';
  title: string;
  typeLabel: string;
  statusLabel: 'قيد التحقق';
  submittedAtLabel: string;
  detail: string;
  request: MockDependentRequestInput | MockGrantRequestInput;
}

export interface MockGrantMutation {
  revocation?: {
    status: 'pending';
  };
}

export interface MockClaimSubmission {
  id: string;
  caseId: string;
  kind: 'refund' | 'protection' | 'issue';
  type:
    | 'refund'
    | 'protection'
    | 'clinical'
    | 'appointment'
    | 'external-payment-dispute'
    | 'refund-execution';
  typeLabel: string;
  title: string;
  amountLabel: string;
  statusLabel: 'قيد المراجعة';
  deadlineLabel: string;
  evidenceProgressLabel: string;
  evidence: {
    id: string;
    title: string;
    status: 'complete' | 'pending';
  }[];
  history: {
    id: string;
    title: string;
    dateLabel: string;
  }[];
  appealEligible: false;
}

export interface MockReviewSubmission {
  id: string;
  caseId: string;
  title: string;
  provider: string;
  rating: number;
  comment: string;
  submittedAtLabel: string;
  statusLabel: 'التحقق من التجربة قيد المعالجة';
  appealEligible: false;
}

export interface MockFinancialSubmission {
  id: string;
  caseId: string;
  kind: 'external-payment' | 'refund-execution';
  title: string;
  amountLabel: string;
  dateLabel: string;
  statusLabel: string;
  detail: string;
}

export interface MockFinancialEventResponse {
  status: 'pending';
  decision: 'confirmed' | 'disputed';
  reason?: string;
}

interface MockScenarioContextValue {
  scenarioId: MockScenarioId;
  scenario: ReturnType<typeof getMockScenario>;
  setScenarioId: (scenarioId: MockScenarioId) => void;
  getSurfaceState: (surface: MockSurface) => MockReadState;

  bookingRequests: MockBookingRequest[];
  submitBookingRequest: (
    input: Omit<MockBookingRequest, 'id' | 'status' | 'statusLabel' | 'note'>,
  ) => void;
  getBookingMutation: (bookingId?: string) => MockBookingMutation | undefined;
  submitBookingCancellation: (bookingId: string) => void;
  submitBookingReschedule: (
    bookingId: string,
    proposal: { proposedDateLabel: string; proposedTimeLabel: string },
  ) => void;
  submitBookingAlternativeDecision: (bookingId: string, decision: 'accept' | 'decline') => void;

  representationSubmissions: MockRepresentationSubmission[];
  pendingGrantRevocationIds: string[];
  getGrantMutation: (grantId?: string) => MockGrantMutation | undefined;
  submitDependentRequest: (input: MockDependentRequestInput) => void;
  submitGrantRequest: (input: MockGrantRequestInput) => void;
  submitGrantRevocation: (grantId: string) => void;

  claimSubmissions: MockClaimSubmission[];
  claimAppealIds: string[];
  claimAppealDrafts: Record<string, { reason: string; evidenceName?: string }>;
  claimExplanationRequestIds: string[];
  requestClaimExplanation: (claimId: string) => void;
  submitRefundRequest: (input: { caseId: string; amountLabel: string; reason: string }) => void;
  submitProtectionClaim: (input: { caseId: string; reason: string }) => void;
  submitCaseIssue: (input: {
    caseId: string;
    type: 'clinical' | 'appointment' | 'external-payment-dispute' | 'refund-execution';
    reason: string;
    evidenceTitles?: string[];
  }) => void;
  submitClaimAppeal: (claimId: string, input: { reason: string; evidenceName?: string }) => void;

  reviewSubmissions: MockReviewSubmission[];
  reviewAppealIds: string[];
  submitReview: (input: {
    caseId: string;
    title: string;
    provider: string;
    rating: number;
    comment: string;
  }) => void;
  submitReviewAppeal: (reviewId: string) => void;

  financialSubmissions: MockFinancialSubmission[];
  financialEventResponses: Record<string, MockFinancialEventResponse>;
  submitExternalPayment: (input: {
    caseId: string;
    amountLabel: string;
    reference: string;
  }) => void;
  submitRefundExecution: (input: { caseId: string; reference: string }) => void;
  submitFinancialEventResponse: (
    eventId: string,
    decision: 'confirmed' | 'disputed',
    reason?: string,
  ) => void;

  stageEvidenceDrafts: Record<string, MockStageEvidenceDraft>;
  saveStageEvidenceDraft: (draft: MockStageEvidenceDraft) => void;

  planAcceptanceCaseIds: string[];
  planAmendmentDecisions: Record<string, 'accept' | 'reject'>;
  planAmendmentRejectionReasons: Record<string, string>;
  submitPlanAcceptance: (caseId: string, decision?: 'accept' | 'reject', reason?: string) => void;

  readNotificationIds: string[];
  markNotificationRead: (notificationId: string) => void;
}

interface MockScenarioStore extends MockScenarioContextValue {
  bookingMutations: Record<string, MockBookingMutation>;
  grantMutations: Record<string, MockGrantMutation>;
}

function upsertById<T extends { id: string }>(items: T[], next: T): T[] {
  return [next, ...items.filter((item) => item.id !== next.id)];
}

/** Mock actions are stable. Components select only the state they read. */
export const useMockScenario = create<MockScenarioStore>()((set, get) => {
  const setBookingRequests = (update: (value: MockBookingRequest[]) => MockBookingRequest[]) =>
    set((state) => ({ bookingRequests: update(state.bookingRequests) }));

  const setBookingMutations = (
    update: (value: Record<string, MockBookingMutation>) => Record<string, MockBookingMutation>,
  ) => set((state) => ({ bookingMutations: update(state.bookingMutations) }));

  const setRepresentationSubmissions = (
    update: (value: MockRepresentationSubmission[]) => MockRepresentationSubmission[],
  ) => set((state) => ({ representationSubmissions: update(state.representationSubmissions) }));

  const setGrantMutations = (
    update: (value: Record<string, MockGrantMutation>) => Record<string, MockGrantMutation>,
  ) =>
    set((state) => {
      const grantMutations = update(state.grantMutations);
      return {
        grantMutations,
        pendingGrantRevocationIds: Object.entries(grantMutations)
          .filter(([, mutation]) => mutation.revocation?.status === 'pending')
          .map(([grantId]) => grantId),
      };
    });

  const setClaimSubmissions = (update: (value: MockClaimSubmission[]) => MockClaimSubmission[]) =>
    set((state) => ({ claimSubmissions: update(state.claimSubmissions) }));

  const setClaimAppealIds = (update: (value: string[]) => string[]) =>
    set((state) => ({ claimAppealIds: update(state.claimAppealIds) }));

  const setClaimAppealDrafts = (
    update: (
      value: Record<string, { reason: string; evidenceName?: string }>,
    ) => Record<string, { reason: string; evidenceName?: string }>,
  ) => set((state) => ({ claimAppealDrafts: update(state.claimAppealDrafts) }));

  const setClaimExplanationRequestIds = (update: (value: string[]) => string[]) =>
    set((state) => ({ claimExplanationRequestIds: update(state.claimExplanationRequestIds) }));

  const setReviewSubmissions = (
    update: (value: MockReviewSubmission[]) => MockReviewSubmission[],
  ) => set((state) => ({ reviewSubmissions: update(state.reviewSubmissions) }));

  const setReviewAppealIds = (update: (value: string[]) => string[]) =>
    set((state) => ({ reviewAppealIds: update(state.reviewAppealIds) }));

  const setFinancialSubmissions = (
    update: (value: MockFinancialSubmission[]) => MockFinancialSubmission[],
  ) => set((state) => ({ financialSubmissions: update(state.financialSubmissions) }));

  const setFinancialEventResponses = (
    update: (
      value: Record<string, MockFinancialEventResponse>,
    ) => Record<string, MockFinancialEventResponse>,
  ) => set((state) => ({ financialEventResponses: update(state.financialEventResponses) }));

  const setStageEvidenceDrafts = (
    update: (
      value: Record<string, MockStageEvidenceDraft>,
    ) => Record<string, MockStageEvidenceDraft>,
  ) => set((state) => ({ stageEvidenceDrafts: update(state.stageEvidenceDrafts) }));

  const setPlanAcceptanceCaseIds = (update: (value: string[]) => string[]) =>
    set((state) => ({ planAcceptanceCaseIds: update(state.planAcceptanceCaseIds) }));

  const setPlanAmendmentDecisions = (
    update: (value: Record<string, 'accept' | 'reject'>) => Record<string, 'accept' | 'reject'>,
  ) => set((state) => ({ planAmendmentDecisions: update(state.planAmendmentDecisions) }));

  const setPlanAmendmentRejectionReasons = (
    update: (value: Record<string, string>) => Record<string, string>,
  ) =>
    set((state) => ({
      planAmendmentRejectionReasons: update(state.planAmendmentRejectionReasons),
    }));

  const setReadNotificationIds = (update: (value: string[]) => string[]) =>
    set((state) => ({ readNotificationIds: update(state.readNotificationIds) }));
  return {
    bookingMutations: {},
    grantMutations: {},
    scenarioId: defaultMockScenarioId,
    scenario: getMockScenario(defaultMockScenarioId),
    setScenarioId: (nextScenarioId) => {
      set({
        scenarioId: nextScenarioId,
        scenario: getMockScenario(nextScenarioId),
        bookingRequests: [],
        bookingMutations: {},
        representationSubmissions: [],
        grantMutations: {},
        claimSubmissions: [],
        claimAppealIds: [],
        claimAppealDrafts: {},
        claimExplanationRequestIds: [],
        reviewSubmissions: [],
        reviewAppealIds: [],
        financialSubmissions: [],
        financialEventResponses: {},
        stageEvidenceDrafts: {},
        planAcceptanceCaseIds: [],
        planAmendmentDecisions: {},
        planAmendmentRejectionReasons: {},
        readNotificationIds: [],
        pendingGrantRevocationIds: [],
      });
    },
    getSurfaceState: (surface) => getMockSurfaceState(get().scenario, surface),

    bookingRequests: [],
    submitBookingRequest: (input) => {
      setBookingRequests((current) => {
        // Repeated taps or a retry of the same mock request must not create a second appointment.
        if (
          current.some(
            (request) =>
              request.patientName === input.patientName &&
              request.providerId === input.providerId &&
              request.serviceCode === input.serviceCode &&
              request.dateLabel === input.dateLabel &&
              request.timeLabel === input.timeLabel,
          )
        )
          return current;
        return [
          {
            ...input,
            id: `session-booking-${current.length + 1}`,
            status: 'pending',
            statusLabel: 'قيد التأكيد',
            note: 'الطلب محفوظ، ولم يصل تأكيد من العيادة بعد.',
          },
          ...current,
        ];
      });
    },
    getBookingMutation: (bookingId) => (bookingId ? get().bookingMutations[bookingId] : undefined),
    submitBookingCancellation: (bookingId) => {
      setBookingMutations((current) => ({
        ...current,
        [bookingId]: { cancellation: { status: 'pending' } },
      }));
    },
    submitBookingReschedule: (bookingId, proposal) => {
      setBookingMutations((current) => ({
        ...current,
        [bookingId]: {
          reschedule: {
            status: 'pending',
            proposedDateLabel: proposal.proposedDateLabel,
            proposedTimeLabel: proposal.proposedTimeLabel,
          },
        },
      }));
    },
    submitBookingAlternativeDecision: (bookingId, decision) => {
      setBookingMutations((current) => ({
        ...current,
        [bookingId]: {
          alternative: {
            status: 'pending',
            decision,
          },
        },
      }));
    },

    representationSubmissions: [],
    pendingGrantRevocationIds: [],
    getGrantMutation: (grantId) => (grantId ? get().grantMutations[grantId] : undefined),
    submitDependentRequest: (input) => {
      setRepresentationSubmissions((current) => [
        {
          id: `session-dependent-${current.length + 1}`,
          kind: 'dependent',
          title: `طلب إضافة ${input.name}`,
          typeLabel: 'إضافة تابع',
          statusLabel: 'قيد التحقق',
          submittedAtLabel: 'الآن',
          detail: `تم استلام طلب إثبات العلاقة (${input.relation}) على أساس ${input.legalBasis}، مع مرجع ${input.documentReference} وغرض: ${input.purpose}. النطاق المطلوب: ${input.dataScope}. ما تم منح أي صلاحية بعد.`,
          request: input,
        },
        ...current,
      ]);
    },
    submitGrantRequest: (input) => {
      setRepresentationSubmissions((current) => [
        {
          id: `session-grant-${current.length + 1}`,
          kind: 'grant',
          title: `طلب تفويض لـ${input.granteeName}`,
          typeLabel: 'تفويض',
          statusLabel: 'قيد التحقق',
          submittedAtLabel: 'الآن',
          detail: `تم استلام تفويض على ${input.subjectName} لغرض: ${input.purpose}. الصلاحيات: ${input.actions.join('، ')}. النطاق: ${input.dataScope}. المدة: ${input.period}. ما رح يصبح فعالاً قبل اكتمال التحقق.`,
          request: input,
        },
        ...current,
      ]);
    },
    submitGrantRevocation: (grantId) => {
      setGrantMutations((current) => ({
        ...current,
        [grantId]: { revocation: { status: 'pending' } },
      }));
    },

    claimSubmissions: [],
    claimAppealIds: [],
    claimAppealDrafts: {},
    claimExplanationRequestIds: [],
    requestClaimExplanation: (claimId) => {
      setClaimExplanationRequestIds((current) =>
        current.includes(claimId) ? current : [claimId, ...current],
      );
    },
    submitRefundRequest: ({ caseId, amountLabel, reason }) => {
      const id = `session-refund-${caseId}`;
      const submission: MockClaimSubmission = {
        id,
        caseId,
        kind: 'refund',
        type: 'refund',
        typeLabel: 'طلب استرداد',
        title: 'طلب مراجعة مبلغ جديد',
        amountLabel,
        statusLabel: 'قيد المراجعة',
        deadlineLabel: 'الرد المتوقع قبل 25 سبتمبر',
        evidenceProgressLabel: 'الطلب مستلم',
        evidence: [
          { id: `${id}-e1`, title: 'سبب الطلب', status: 'complete' },
          { id: `${id}-e2`, title: 'مرجع الشروط المقبولة', status: 'complete' },
        ],
        history: [
          {
            id: `${id}-h1`,
            title: `تم إرسال الطلب: ${reason}`,
            dateLabel: 'الآن',
          },
        ],
        appealEligible: false,
      };
      setClaimSubmissions((current) => upsertById(current, submission));
    },
    submitProtectionClaim: ({ caseId, reason }) => {
      const id = `session-protection-${caseId}`;
      const submission: MockClaimSubmission = {
        id,
        caseId,
        kind: 'protection',
        type: 'protection',
        typeLabel: 'مطالبة حماية',
        title: 'مطالبة حماية جديدة',
        amountLabel: '—',
        statusLabel: 'قيد المراجعة',
        deadlineLabel: 'موعد الرد يظهر بعد اكتمال فحص الأدلة',
        evidenceProgressLabel: '3 من 3 مكتملة',
        evidence: [
          { id: `${id}-e1`, title: 'الخطة الحاكمة', status: 'complete' },
          { id: `${id}-e2`, title: 'السجل السريري المطلوب', status: 'complete' },
          { id: `${id}-e3`, title: 'شرح سبب المطالبة', status: 'complete' },
        ],
        history: [
          {
            id: `${id}-h1`,
            title: `تم إرسال المطالبة: ${reason}`,
            dateLabel: 'الآن',
          },
        ],
        appealEligible: false,
      };
      setClaimSubmissions((current) => upsertById(current, submission));
    },
    submitCaseIssue: ({ caseId, type, reason, evidenceTitles = [] }) => {
      const id = `session-issue-${caseId}-${type}`;
      const typeLabels = {
        clinical: 'مشكلة في العلاج أو المتابعة',
        appointment: 'مشكلة في الموعد أو التواصل',
        'external-payment-dispute': 'نزاع على دفعة خارجية',
        'refund-execution': 'مشكلة في تنفيذ الاسترداد',
      };
      const submission: MockClaimSubmission = {
        id,
        caseId,
        kind: 'issue',
        type,
        typeLabel: typeLabels[type],
        title: typeLabels[type],
        amountLabel: '—',
        statusLabel: 'قيد المراجعة',
        deadlineLabel: 'تظهر المهلة بعد مراجعة فريق الدعم',
        evidenceProgressLabel: evidenceTitles.length
          ? `${evidenceTitles.length} مرفق محلي بانتظار الإرسال`
          : 'لا يوجد مرفق محلي',
        evidence: evidenceTitles.map((title, index) => ({
          id: `${id}-e${index + 1}`,
          title,
          status: 'pending' as const,
        })),
        history: [
          {
            id: `${id}-h1`,
            title: `حُفظت المشكلة للمراجعة: ${reason}`,
            dateLabel: 'الآن',
          },
        ],
        appealEligible: false,
      };
      setClaimSubmissions((current) => upsertById(current, submission));
    },
    submitClaimAppeal: (claimId, input) => {
      if (!input.reason.trim()) return;
      setClaimAppealDrafts((current) => ({
        ...current,
        [claimId]: { reason: input.reason.trim(), evidenceName: input.evidenceName },
      }));
      setClaimAppealIds((current) => (current.includes(claimId) ? current : [claimId, ...current]));
    },

    reviewSubmissions: [],
    reviewAppealIds: [],
    submitReview: ({ caseId, title, provider, rating, comment }) => {
      const id = `session-review-${caseId}`;
      const submission: MockReviewSubmission = {
        id,
        caseId,
        title,
        provider,
        rating,
        comment,
        submittedAtLabel: 'الآن',
        statusLabel: 'التحقق من التجربة قيد المعالجة',
        appealEligible: false,
      };
      setReviewSubmissions((current) => upsertById(current, submission));
    },
    submitReviewAppeal: (reviewId) => {
      setReviewAppealIds((current) =>
        current.includes(reviewId) ? current : [reviewId, ...current],
      );
    },

    financialSubmissions: [],
    financialEventResponses: {},
    submitExternalPayment: ({ caseId, amountLabel, reference }) => {
      const id = `session-payment-${caseId}`;
      const submission: MockFinancialSubmission = {
        id,
        caseId,
        kind: 'external-payment',
        title: 'دفعة خارج المنصة · بلاغ جديد',
        amountLabel,
        dateLabel: 'الآن',
        statusLabel: 'بانتظار تأكيد العيادة',
        detail: `تم تسجيل مرجع الدفعة الخارجية: ${reference || 'بدون مرجع إضافي'}.`,
      };
      setFinancialSubmissions((current) => upsertById(current, submission));
    },
    submitRefundExecution: ({ caseId, reference }) => {
      const id = `session-refund-execution-${caseId}`;
      const submission: MockFinancialSubmission = {
        id,
        caseId,
        kind: 'refund-execution',
        title: 'تنفيذ استرداد خارج المنصة',
        amountLabel: '—',
        dateLabel: 'الآن',
        statusLabel: 'بانتظار التأكيد',
        detail: `تم تسجيل مرجع التنفيذ الخارجي: ${reference}.`,
      };
      setFinancialSubmissions((current) => upsertById(current, submission));
    },
    submitFinancialEventResponse: (eventId, decision, reason) => {
      setFinancialEventResponses((current) => ({
        ...current,
        [eventId]: { status: 'pending', decision, reason },
      }));
    },

    stageEvidenceDrafts: {},
    saveStageEvidenceDraft: (draft) => {
      // This records a device-local draft only. No server upload, clinical
      // approval, or stage completion occurs without an authoritative result.
      setStageEvidenceDrafts((current) => ({
        ...current,
        [draft.caseId + ':' + draft.stageId]: draft,
      }));
    },
    planAcceptanceCaseIds: [],
    planAmendmentDecisions: {},
    planAmendmentRejectionReasons: {},
    submitPlanAcceptance: (caseId, decision = 'accept', reason) => {
      setPlanAcceptanceCaseIds((current) =>
        current.includes(caseId) ? current : [caseId, ...current],
      );
      setPlanAmendmentDecisions((current) => ({
        ...current,
        [caseId]: decision,
      }));
      if (decision === 'reject' && reason?.trim()) {
        setPlanAmendmentRejectionReasons((current) => ({
          ...current,
          [caseId]: reason.trim(),
        }));
      }
    },

    readNotificationIds: [],
    markNotificationRead: (notificationId) => {
      setReadNotificationIds((current) =>
        current.includes(notificationId) ? current : [...current, notificationId],
      );
    },
  };
});

registerSessionStore(useMockScenario);
