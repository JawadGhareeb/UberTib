
import type { MockScenarioDefinition } from '@/shared/state/scenario-store';

// Local representation training fixtures and helpers.
const mockGrants = [
  {
    id: 'grant-001',
    subjectPatientId: 'patient-002',
    subjectName: 'سارة خالد',
    granteeName: 'أحمد خالد',
    statusLabel: 'فعال',
    purpose: 'إدارة المواعيد ومتابعة الرعاية',
    actions: ['عرض المواعيد', 'إدارة الحجوزات', 'عرض ملخص الرعاية'],
    dataScope: 'بيانات المواعيد وملخص الرعاية',
    effectiveLabel: 'من 1 سبتمبر 2026 حتى 1 مارس 2027',
    basisLabel: 'تفويض موثّق بعد التحقق',
    directionLabel: 'أدير نيابة عنها',
  },
  {
    id: 'grant-002',
    subjectPatientId: 'patient-001',
    subjectName: 'أحمد خالد',
    granteeName: 'ليلى خالد',
    statusLabel: 'منتهي',
    purpose: 'متابعة موعد سابق',
    actions: ['عرض الموعد'],
    dataScope: 'الموعد المحدد فقط',
    effectiveLabel: 'من 1 أغسطس حتى 31 أغسطس 2026',
    basisLabel: 'تفويض مؤقت',
    directionLabel: 'منحتها تفويضاً',
  },
  {
    id: 'grant-003',
    subjectPatientId: 'patient-001',
    subjectName: 'أحمد خالد',
    granteeName: 'مها خالد',
    statusLabel: 'فعال',
    purpose: 'إدارة الحجوزات خلال فترة العلاج',
    actions: ['عرض المواعيد', 'إدارة الحجوزات'],
    dataScope: 'المواعيد والحجوزات فقط',
    effectiveLabel: 'من 20 سبتمبر 2026 حتى 20 ديسمبر 2026',
    basisLabel: 'تفويض مباشر من صاحب الحساب',
    directionLabel: 'منحتها تفويضاً',
  },
  {
    id: 'grant-004',
    subjectPatientId: 'patient-004',
    subjectName: 'خالد خالد',
    granteeName: 'أحمد خالد',
    statusLabel: 'فعال',
    purpose: 'تنسيق زيارات متابعة والدي',
    actions: ['عرض المواعيد', 'إدارة الحجوزات'],
    dataScope: 'المواعيد فقط',
    effectiveLabel: 'من 10 أكتوبر 2026 حتى 10 أبريل 2027',
    basisLabel: 'تفويض بعد التحقق من العلاقة',
    directionLabel: 'أدير نيابة عنه',
  },
  {
    id: 'grant-005',
    subjectPatientId: 'patient-003',
    subjectName: 'ليلى خالد',
    granteeName: 'أحمد خالد',
    statusLabel: 'قيد التحقق',
    purpose: 'متابعة حجوزات الأسرة',
    actions: ['عرض المواعيد', 'إدارة الحجوزات'],
    dataScope: 'تفاصيل المواعيد دون الملف الصحي',
    effectiveLabel: 'يبدأ بعد اكتمال التحقق',
    basisLabel: 'طلب تفويض غير معتمد',
    directionLabel: 'أدير نيابة عنها',
  },
] as const;

function getMockGrantsForScenario(scenario: MockScenarioDefinition) {
  if (!scenario.flags?.representationPending) {
    return mockGrants;
  }

  return mockGrants.map((grant, index) =>
    index === 0
      ? {
          ...grant,
          statusLabel: 'قيد التحقق',
          effectiveLabel: 'يبدأ بعد اكتمال التحقق',
          basisLabel: 'طلب تفويض قيد المراجعة',
        }
      : grant,
  );
}


// Fixed demo authorization subjects; locally added members are not authorized.
const demoBookingSubjects = [
    {
      id: 'patient-001',
      name: 'أحمد خالد',
      relation: 'حسابي',
      initials: 'أخ',
      active: true,
    },
    {
      id: 'patient-002',
      name: 'سارة خالد',
      relation: 'ابنتي',
      initials: 'سخ',
      active: false,
    },
    { id: 'patient-003', name: 'ليلى خالد', relation: 'زوجتي', initials: 'لخ', active: false },
    { id: 'patient-004', name: 'خالد خالد', relation: 'والدي', initials: 'خخ', active: false },
  ];

/**
 * Demo authorization for choosing a booking subject.
 * A health-assessment permission must not be treated as booking permission.
 * Production booking submission still requires authoritative server validation.
 */
export function canBookForPatient(patientId: string | undefined, scenario: MockScenarioDefinition) {
  const patient = demoBookingSubjects.find((item) => item.id === patientId);
  if (!patient) return false;
  if (patient.active) return true;

  return getMockGrantsForScenario(scenario).some(
    (grant) =>
      grant.subjectPatientId === patient.id &&
      grant.directionLabel.startsWith('أدير نيابة') &&
      grant.statusLabel === 'فعال' &&
      grant.actions.some((action) => action === 'إدارة الحجوزات'),
  );
}
