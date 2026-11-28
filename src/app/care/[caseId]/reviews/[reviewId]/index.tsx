import type { MockScenarioDefinition } from '@/shared/state/scenario-store';
import { useAppDirection } from '@/shared/utils/app-direction';
import { cn } from '@/shared/utils/cn';
import { RatingStarIcon } from '@/shared/components/ui/rating-star-icon';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { View } from 'react-native';

import { CareScreenShell } from '@/shared/components/care/care-screen-shell';

import {
  AppText,
  Button,
  ReadStateBoundary,
  StateView,
  StatusIndicator,
  StatusTag,
} from '@/shared/components/ui';
import { useMockScenario } from '@/shared/state/scenario-store';

// Local care and record training fixtures.
const mockReviewRecord = {
  eligibleExperience: {
    id: 'experience-diagnosis-001',
    caseId: 'case-001',
    title: 'جلسة الفحص والتشخيص',
    provider: 'د. ليان يوسف',
    dateLabel: '7 سبتمبر 2026',
    windowLabel: 'متاح للتقييم حتى 7 أكتوبر',
  },
  existingReview: {
    id: 'review-001',
    caseId: 'case-001',
    title: 'جلسة سابقة من علاج العصب',
    provider: 'د. ليان يوسف',
    rating: 5,
    comment: 'التجربة كانت واضحة والمواعيد منظمة، والشرح قبل العلاج كان ممتازاً.',
    submittedAtLabel: '25 أغسطس 2026',
    statusLabel: 'منشور · تجربة موثقة',
    appealEligible: false,
  },
} as const;

function getMockReviewRecordForScenario(scenario: MockScenarioDefinition) {
  if (scenario.flags?.reviewVerificationPending) {
    return {
      ...mockReviewRecord,
      existingReview: {
        ...mockReviewRecord.existingReview,
        statusLabel: 'التحقق من التجربة قيد المعالجة',
        appealEligible: false,
        verificationDetail:
          'تم استلام التقييم، لكنه ما صار منشوراً قبل اكتمال التحقق من ارتباطه بتجربة مكتملة ومؤهلة.',
      },
    };
  }

  if (!scenario.flags?.reviewAppealEligible) {
    return mockReviewRecord;
  }

  return {
    ...mockReviewRecord,
    existingReview: {
      ...mockReviewRecord.existingReview,
      statusLabel: 'تم إيقاف النشر · قرار قابل للاستئناف',
      appealEligible: true,
      retirementReason: 'تم إيقاف النشر بقرار متعلق بأهلية النشر وفق السياسة الحاكمة.',
      appealDeadlineLabel: 'الاستئناف متاح حتى 30 سبتمبر',
    },
  };
}


interface RatingStarsProps {
  rating: number;
  size?: number;
}

/** Read-only rating display uses the same filled SVG as the rating picker. */
function RatingStars({ rating, size = 18 }: RatingStarsProps) {
  const { isRTL } = useAppDirection();
  const roundedRating = Math.max(0, Math.min(5, Math.round(rating)));

  return (
    <View
      accessibilityLabel={`${roundedRating} من 5`}
      accessible
      className={cn('items-center gap-1', isRTL ? 'flex-row-reverse' : 'flex-row')}
    >
      {[1, 2, 3, 4, 5].map((value) => (
        <RatingStarIcon filled={value <= roundedRating} key={value} size={size} />
      ))}
    </View>
  );
}

export default function MyReviewScreen() {
  const { caseId, reviewId } = useLocalSearchParams<{ caseId: string; reviewId: string }>();
  const router = useRouter();
  const getSurfaceState = useMockScenario((state) => state.getSurfaceState);
  const reviewAppealIds = useMockScenario((state) => state.reviewAppealIds);
  const reviewSubmissions = useMockScenario((state) => state.reviewSubmissions);
  const scenario = useMockScenario((state) => state.scenario);
  const readState = getSurfaceState('reviews');
  const scenarioReview = getMockReviewRecordForScenario(scenario).existingReview;
  const sessionReview = reviewSubmissions.find(
    (item) => item.id === reviewId && item.caseId === caseId,
  );
  const review =
    sessionReview ??
    (scenarioReview.id === reviewId && scenarioReview.caseId === caseId
      ? scenarioReview
      : undefined);

  if (!review) {
    return (
      <CareScreenShell eyebrow="تقييمي" title="التقييم">
        <StateView title="التقييم غير موجود" />
      </CareScreenShell>
    );
  }

  const appealPending = reviewAppealIds.includes(reviewId);
  const verificationPending =
    review.statusLabel.includes('التحقق') || review.statusLabel.includes('قيد المعالجة');
  const statusTone =
    appealPending ||
    verificationPending ||
    review.statusLabel.includes('بانتظار') ||
    review.appealEligible
      ? 'warning'
      : 'success';

  return (
    <CareScreenShell eyebrow="تقييمي" title={review.title}>
      <ReadStateBoundary
        emptyTitle="التقييم غير متاح"
        permissionDescription="التفويض الحالي ما عاد يسمح بعرض هالتقييم."
        permissionTitle="ما عاد في صلاحية لعرض التقييم"
        state={readState}
        staleAtLabel="آخر تحديث محفوظ"
      >
        <View className="mt-5 rounded-surface border border-border-subtle bg-surface-default p-4">
          <RatingStars rating={review.rating} size={20} />
          {review.comment ? <AppText className="mt-3">{review.comment}</AppText> : null}
          <AppText className="mt-3 text-content-secondary" variant="caption">
            {review.provider} · {review.submittedAtLabel}
          </AppText>
          <View className="mt-2 self-start">
            <StatusTag label={review.statusLabel} tone={statusTone} />
          </View>
        </View>

        {'verificationDetail' in review ? (
          <View className="mt-5 rounded-surface border border-tone-warning-border bg-tone-warning-fill p-4">
            <StatusIndicator label="التحقق من التجربة قيد المعالجة" tone="warning" />
            <AppText className="mt-2 text-content-secondary" variant="caption">
              {review.verificationDetail}
            </AppText>
          </View>
        ) : null}

        {'retirementReason' in review ? (
          <View className="mt-5 rounded-surface border border-tone-warning-border bg-tone-warning-fill p-4">
            <AppText className="text-tone-warning-text" variant="body-strong">
              سبب القرار
            </AppText>
            <AppText className="mt-2 text-content-secondary" variant="caption">
              {review.retirementReason}
            </AppText>
            <AppText className="mt-2 text-content-secondary" variant="caption">
              {review.appealDeadlineLabel}
            </AppText>
          </View>
        ) : null}

        {appealPending ? (
          <View className="mt-5">
            <StatusIndicator label="الاستئناف قيد المراجعة" tone="warning" />
            <AppText className="mt-2 text-content-secondary" variant="caption">
              القرار الأصلي بيضل ظاهر لحد ما يصدر قرار الاستئناف.
            </AppText>
          </View>
        ) : null}

        {review.appealEligible && !appealPending && readState === 'success' ? (
          <Button
            className="mt-5"
            label="استئناف القرار"
            onPress={() =>
              router.push({
                pathname: '/care/[caseId]/reviews/[reviewId]/appeal',
                params: { caseId, reviewId },
              })
            }
            variant="secondary"
          />
        ) : null}
      </ReadStateBoundary>
    </CareScreenShell>
  );
}
