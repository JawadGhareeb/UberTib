import { Stack, useGlobalSearchParams, usePathname } from 'expo-router';

import { AssessmentSessionProvider, useAssessmentSession } from '@/shared/state/assessment-session-provider';
import { useAppTheme } from '@/shared/theme/use-app-theme';

import { useEffect, useRef, useState, type PropsWithChildren } from 'react';

import { useCareDrafts, type AssessmentSavedFields, type LocalCareDraft } from '@/shared/state/care-draft-provider';
import { useHealthNotes } from '@/shared/state/health-notes-store';



// Local assessment and booking utilities.
type AssessmentDraftRoute = Extract<LocalCareDraft['route'], `/assessment/${string}`>;

const routeDescriptions = {
  '/assessment/start': 'بداية تحديد الحالة',
  '/assessment/patient': 'اختيار المريض',
  '/assessment/complaint': 'تحديد المشكلة',
  '/assessment/location': 'مكان المشكلة',
  '/assessment/questions': 'تفاصيل الأعراض',
  '/assessment/health': 'مراجعة المعلومات الصحية',
  '/assessment/media': 'الصور والملفات',
  '/assessment/review': 'مراجعة الإجابات',
  '/assessment/needs-more-info': 'توضيح مكان المشكلة',
  '/assessment/manual-review': 'المراجعة الأولية',
} as const satisfies Record<AssessmentDraftRoute, string>;

function isAssessmentDraftRoute(path: string): path is AssessmentDraftRoute {
  return Object.prototype.hasOwnProperty.call(routeDescriptions, path);
}

function buildAssessmentDraft(
  route: AssessmentDraftRoute,
  assessment: AssessmentSavedFields,
  returnTo?: string,
): Omit<LocalCareDraft, 'updatedAt'> {
  return {
    id: 'assessment-' + assessment.patient,
    kind: 'assessment',
    title: assessment.complaint || 'ساعدني أحدد حالتي',
    detail: [routeDescriptions[route], assessment.location || undefined]
      .filter(Boolean)
      .join(' · '),
    route,
    params: returnTo === 'review' ? { returnTo: 'review' } : {},
    assessment,
  };
}



/**
 * Restore the saved assessment before a deep-linked step is rendered.
 * Persist every selection and step change, so leaving the app doesn't depend on
 * pressing the save button. A read-in-progress never writes an empty snapshot.
 */
function AssessmentDraftBridge({ children }: PropsWithChildren) {
  const pathname = usePathname();
  const { resumeDraftId, returnTo } = useGlobalSearchParams<{
    resumeDraftId?: string;
    returnTo?: string;
  }>();
  const { snapshot, restoreSnapshot } = useAssessmentSession();
  const { hydrated, getDraft, saveDraft, removeDraft } = useCareDrafts();
  const { getNotes, saveNote } = useHealthNotes();
  const [ready, setReady] = useState(false);
  const [restoredKey, setRestoredKey] = useState<string | null>(null);
  const previousPatient = useRef(snapshot.patient);
  const notes = getNotes(snapshot.patient);
  const pendingResume = !!resumeDraftId && restoredKey !== resumeDraftId;

  useEffect(() => {
    if (!hydrated || (ready && !pendingResume)) return;
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (cancelled) return;
      if (pendingResume && resumeDraftId) {
        const saved = getDraft(resumeDraftId);
        if (saved?.kind === 'assessment' && saved.assessment) {
          restoreSnapshot(saved.assessment);
          saved.assessment.healthNotes?.forEach((note) => {
            saveNote(saved.assessment!.patient, note);
          });
        }
        setRestoredKey(resumeDraftId);
      }
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, [hydrated, ready, pendingResume, resumeDraftId, getDraft, restoreSnapshot, saveNote]);

  useEffect(() => {
    if (!hydrated || !ready || pendingResume) return;
    if (previousPatient.current !== snapshot.patient) {
      const oldPatient = previousPatient.current;
      previousPatient.current = snapshot.patient;
      // The person step changes the owner of this same draft, not a new case.
      void removeDraft('assessment-' + oldPatient);
    }
    if (!isAssessmentDraftRoute(pathname)) return;
    // Opening the introduction must not destroy an unfinished existing attempt.
    if (pathname === '/assessment/start' && !resumeDraftId) {
      const existing = getDraft('assessment-' + snapshot.patient);
      if (existing?.assessment && existing.route !== '/assessment/start') return;
    }
    void saveDraft(buildAssessmentDraft(pathname, { ...snapshot, healthNotes: notes }, returnTo));
  }, [
    hydrated,
    ready,
    pendingResume,
    pathname,
    snapshot,
    notes,
    returnTo,
    resumeDraftId,
    getDraft,
    saveDraft,
    removeDraft,
  ]);

  if (!hydrated || !ready || pendingResume) return null;
  return children;
}

export default function AssessmentLayout() {
  const { colors } = useAppTheme();
  return (
    <AssessmentSessionProvider>
      <AssessmentDraftBridge>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.surface.canvas },
          }}
        />
      </AssessmentDraftBridge>
    </AssessmentSessionProvider>
  );
}