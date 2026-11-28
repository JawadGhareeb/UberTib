import { Tabs, useRouter } from 'expo-router';
import { useResolveClassNames } from 'uniwind';


import { Pressable, Text, View, useWindowDimensions } from 'react-native';


import { theme } from '@/shared/theme';
import { useAppTheme } from '@/shared/theme/use-app-theme';
import { memo } from 'react';
import { AppIcon } from '@/shared/components/ui/app-icon';

const PATIENT_TAB_HEIGHT = 56;

const PATIENT_TAB_TOP_PADDING = 8;

const PATIENT_TAB_BAR_HEIGHT = PATIENT_TAB_HEIGHT + PATIENT_TAB_TOP_PADDING;

type TabMarkKind = 'home' | 'discover' | 'care' | 'profile';

interface TabMarkProps {
  kind: TabMarkKind;
  focused: boolean;
  activeTintColor?: string;
  inactiveTintColor?: string;
}

const iconNames = {
  home: {
    active: { ios: 'house.fill', android: 'home_filled', web: 'home_filled' },
    inactive: { ios: 'house', android: 'home', web: 'home' },
  },
  discover: {
    active: { ios: 'square.grid.2x2.fill', android: 'grid_view', web: 'grid_view' },
    inactive: { ios: 'square.grid.2x2', android: 'grid_view', web: 'grid_view' },
  },
  care: {
    active: { ios: 'heart.text.square.fill', android: 'favorite', web: 'favorite' },
    inactive: { ios: 'heart.text.square', android: 'favorite_border', web: 'favorite_border' },
  },
  profile: {
    active: { ios: 'person.fill', android: 'person', web: 'person' },
    inactive: { ios: 'person', android: 'person_outline', web: 'person_outline' },
  },
} as const;

const TabMark = memo(function TabMark({
  kind,
  focused,
  activeTintColor,
  inactiveTintColor,
}: TabMarkProps) {
  const { colors } = useAppTheme();

  return (
    <View
      style={{
        width: 32,
        height: 32,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <AppIcon
        name={focused ? iconNames[kind].active : iconNames[kind].inactive}
        size={focused ? 23 : 22}
        color={
          focused
            ? (activeTintColor ?? colors.text.onAction)
            : (inactiveTintColor ?? colors.text.secondary)
        }
      />
    </View>
  );
});


// Local styling and direction utilities.
function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}



type PatientTabName = 'profile' | 'care' | 'discover' | 'home';

const patientTabDestinations: readonly {
  name: PatientTabName;
  label: string;
}[] = [
  { name: 'profile', label: 'حسابي' },
  { name: 'care', label: 'علاجي' },
  { name: 'discover', label: 'الخدمات' },
  { name: 'home', label: 'الرئيسية' },
];


function PatientTabItem({
  name,
  label,
  focused,
  onPress,
  onLongPress,
}: {
  name: PatientTabName;
  label: string;
  focused: boolean;
  onPress: () => void;
  onLongPress: () => void;
}) {
  const { colors } = useAppTheme();

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      className={cn(
        'min-h-[54px] flex-row-reverse items-center justify-center rounded-full',
        focused ? 'bg-action-primary px-2' : 'bg-transparent',
      )}
      style={{ flex: focused ? 2.5 : 1, minWidth: focused ? 98 : 44 }}
      onLongPress={onLongPress}
      onPress={onPress}
    >
      <TabMark
        kind={name}
        focused={focused}
        activeTintColor={colors.text.onAction}
        inactiveTintColor={colors.text.secondary}
      />
      {focused ? (
        <View className="w-[82px] shrink-0 items-center justify-center">
          <Text
            numberOfLines={1}
            style={{
              color: colors.text.onAction,
              fontFamily: theme.font.semibold,
              width: '100%',
              fontSize: 14,
              lineHeight: 23,
              textAlign: 'center',
              writingDirection: 'rtl',
              includeFontPadding: true,
            }}
          >
            {label}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}


function PatientBottomBar({
  active,
  onSelect,
  onLongPress,
  bottomInset = 8,
}: {
  active: PatientTabName;
  onSelect?: (name: PatientTabName) => void;
  onLongPress?: (name: PatientTabName) => void;
  bottomInset?: number;
}) {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { width: windowWidth } = useWindowDimensions();

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: Math.max(bottomInset, 14),
        alignItems: 'center',
      }}
    >
      <View
        className="rounded-full border border-border-subtle bg-surface-default px-1.5 py-1"
        style={{
          width: Math.max(0, Math.min(windowWidth - 40, 420)),
          height: PATIENT_TAB_BAR_HEIGHT,
          borderRadius: 36,
          backgroundColor: colors.surface.default,
          shadowColor: colors.surface.scrim,
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: 0.14,
          shadowRadius: 14,
          elevation: 9,
        }}
      >
        <View
          className="w-full flex-row items-center justify-between gap-1"
          style={{ height: PATIENT_TAB_HEIGHT, direction: 'ltr' }}
        >
          {patientTabDestinations.map(({ name, label }) => (
            <PatientTabItem
              key={name}
              name={name}
              label={label}
              focused={name === active}
              onLongPress={() => onLongPress?.(name)}
              onPress={() => (onSelect ? onSelect(name) : router.replace(`/(tabs)/${name}`))}
            />
          ))}
        </View>
      </View>
    </View>
  );
}


export default function PatientTabsLayout() {
  // React Navigation owns a separate tab scene surface. Keep its native
  // background in sync with the same Uniwind token as the screen canvas.
  const sceneStyle = useResolveClassNames('bg-surface-canvas');
  return (
    <Tabs
      initialRouteName="home"
      screenOptions={{
        lazy: true,
        // Avoid stale frozen native screens when tabs are switched quickly.
        // Keep lazy mounting so inactive tabs do not load eagerly.
        freezeOnBlur: false,
        headerShown: false,
        tabBarHideOnKeyboard: true,
        sceneStyle,
      }}
      tabBar={({ state, navigation, insets }) => (
        <PatientBottomBar
          active={(state.routes[state.index]?.name ?? 'home') as PatientTabName}
          bottomInset={Math.max(insets.bottom, 8)}
          onLongPress={(name) => {
            const route = state.routes.find((item) => item.name === name);
            if (route) navigation.emit({ type: 'tabLongPress', target: route.key });
          }}
          onSelect={(name) => {
            const route = state.routes.find((item) => item.name === name);
            if (!route) return;
            const event = navigation.emit({
              canPreventDefault: true,
              target: route.key,
              type: 'tabPress',
            });
            if (state.routes[state.index]?.name !== name && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          }}
        />
      )}
    >
      <Tabs.Screen name="profile" options={{ title: 'حسابي' }} />
      <Tabs.Screen name="care" options={{ title: 'علاجي' }} />
      <Tabs.Screen name="discover" options={{ title: 'الخدمات' }} />
      <Tabs.Screen name="home" options={{ title: 'الرئيسية' }} />
    </Tabs>
  );
}
