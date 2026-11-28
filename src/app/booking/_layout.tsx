import { Stack } from 'expo-router';

import { BookingDraftProvider } from '@/shared/state/booking-draft-provider';
import { useAppTheme } from '@/shared/theme/use-app-theme';

export default function BookingLayout() {
  const { colors } = useAppTheme();
  return (
    <BookingDraftProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.surface.canvas },
        }}
      />
    </BookingDraftProvider>
  );
}
