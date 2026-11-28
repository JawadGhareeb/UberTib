

import type { CareItem } from '@/shared/types/overview-items';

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

function isUpcomingMockBooking(
  booking: Pick<MockBooking, 'status' | 'dateKey'>,
  today: Date = new Date(),
): boolean {
  if (booking.status !== 'confirmed' || !booking.dateKey) return false;
  const [year, month, day] = booking.dateKey.split('-').map(Number);
  if (!year || !month || !day) return false;
  return new Date(year, month - 1, day, 23, 59, 59).getTime() >= today.getTime();
}


export type CareOverviewCounts = {
  activeCases: number;
  completedCases: number;
  upcomingBookings: number;
  pendingBookings: number;
};

export function getCareOverviewCounts(
  records: readonly CareItem[],
  today = new Date(),
): CareOverviewCounts {
  return records.reduce<CareOverviewCounts>(
    (counts, item) => {
      if (item.kind === 'case') {
        if (item.record.progress >= 100) counts.completedCases++;
        else counts.activeCases++;
      } else if (item.record.status === 'pending' || item.record.status === 'eligibility-review') {
        counts.pendingBookings++;
      } else if (isUpcomingMockBooking(item.record, today)) {
        counts.upcomingBookings++;
      }
      return counts;
    },
    { activeCases: 0, completedCases: 0, upcomingBookings: 0, pendingBookings: 0 },
  );
}

export function getCurrentCareStage(careCase: MockCareCase): MockCareStage | undefined {
  return careCase.stages.find((stage) => stage.status === 'current');
}

export function getCareStageSummary(careCase: MockCareCase) {
  const total = careCase.stages.length;
  const finished = careCase.stages.filter((stage) => stage.status === 'completed').length;
  return { finished, total, current: getCurrentCareStage(careCase) };
}

export function partitionCareRecords(records: readonly CareItem[], today = new Date()) {
  const cases = records
    .filter((item): item is Extract<CareItem, { kind: 'case' }> => item.kind === 'case')
    .map((item) => item.record)
    .sort((a, b) => {
      const activeDiff = Number(a.progress >= 100) - Number(b.progress >= 100);
      return activeDiff || a.id.localeCompare(b.id);
    });

  const bookings = records
    .filter((item): item is Extract<CareItem, { kind: 'booking' }> => item.kind === 'booking')
    .map((item) => item.record)
    .sort((a, b) => {
      const priority = (booking: typeof a) =>
        booking.status === 'pending' || booking.status === 'eligibility-review'
          ? 0
          : isUpcomingMockBooking(booking, today)
            ? 1
            : booking.status === 'confirmed'
              ? 2
              : booking.status === 'completed'
                ? 3
                : 4;
      const result = priority(a) - priority(b);
      if (result) return result;
      const firstDate = 'dateKey' in a ? a.dateKey : undefined;
      const secondDate = 'dateKey' in b ? b.dateKey : undefined;
      if (firstDate && secondDate) {
        return priority(a) <= 2
          ? firstDate.localeCompare(secondDate)
          : secondDate.localeCompare(firstDate);
      }
      return a.id.localeCompare(b.id);
    });

  return { cases, bookings };
}
