import { Chip } from 'heroui-native';
import { View } from 'react-native';

import {
  getDoctorCategoryBadges,
  type DoctorBadgeCategory,
} from '@/shared/utils/discovery/doctor-classification';

// Local training fixtures and their helpers.
interface MockProviderAvailability {
  dateKey: string;
  dateLabel: string;
  slots: string[];
}

type MockProviderPriceMode = 'fixed' | 'range' | 'free' | 'requires-plan';

interface MockProviderPriceFact {
  mode: MockProviderPriceMode;
  amount?: number;
  amount_min?: number;
  amount_max?: number;
  currency: 'SYP';
  displayLabel: string;
  includesSummary?: string;
  extraCostSummary?: string;
}

interface MockProvider {
  id: string;
  name: string;
  initials: string;
  imageUrl: string;
  specialty: string;
  branch: string;
  area: string;
  rating: number;
  reviews: number;
  experienceYears: number;
  nextAvailable: string;
  assessmentFreshnessLabel: string;
  protectionLabel: string;
  protectionActive: boolean;
  serviceCodes: string[];
  prices: Record<string, MockProviderPriceFact>;
  availability: MockProviderAvailability[];
}



const categoryColors: Record<DoctorBadgeCategory, 'accent' | 'default' | 'success'> = {
  scientific: 'accent',
  pricing: 'default',
  protection: 'success',
};

/** Reusable, doctor-scoped HeroUI Chips for search cards and profile. */
export function DoctorClassificationChips({
  provider,
  compact = false,
}: {
  provider: MockProvider;
  compact?: boolean;
}) {
  return (
    <View className="flex-row-reverse flex-wrap items-center gap-1.5">
      {getDoctorCategoryBadges(provider).map((badge) => (
        <Chip
          key={badge.key}
          size="sm"
          variant="soft"
          color={categoryColors[badge.key]}
          className={
            compact ? 'min-h-[25px] rounded-full px-2' : 'min-h-[29px] rounded-full px-2.5'
          }
          accessible
          accessibilityRole="text"
          accessibilityLabel={badge.label}
        >
          <Chip.Label className="font-ui-semibold text-type-caption">{badge.label}</Chip.Label>
        </Chip>
      ))}
    </View>
  );
}
