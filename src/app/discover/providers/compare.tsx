import { Card as HeroCard, Avatar, Button as NavigationHeroButton } from 'heroui-native';

import { Pressable, View, ScrollView, useWindowDimensions, Share } from 'react-native';
import { AppIcon, AppText, Button, Screen, StateView } from '@/shared/components/ui';
import { useLocalSearchParams, useRouter } from 'expo-router';




import { useDiscoverySession } from '@/shared/state/discovery-session-store';



import type { AppIconName } from '@/shared/components/ui/app-icon';
import { useAppTheme } from '@/shared/theme/use-app-theme';
import Svg, { Circle, Path, G, Rect } from 'react-native-svg';
import { useState } from 'react';


type OutlineIconName =
  | 'user-round'
  | 'mars'
  | 'venus'
  | 'calendar-days'
  | 'camera'
  | 'images'
  | 'file'
  | 'pencil'
  | 'arrow-right'
  | 'map-pin';

function OutlineIcon({
  name,
  size = 24,
  color = 'currentColor',
  strokeWidth = 2,
}: {
  name: OutlineIconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {name === 'user-round' ? (
        <>
          <Circle cx={12} cy={8} r={5} />
          <Path d="M20 21a8 8 0 0 0-16 0" />
        </>
      ) : name === 'mars' ? (
        <>
          <Path d="M16 3h5v5" />
          <Path d="m21 3-6.75 6.75" />
          <Circle cx={10} cy={14} r={6} />
        </>
      ) : name === 'venus' ? (
        <>
          <Path d="M12 15v7" />
          <Path d="M9 19h6" />
          <Circle cx={12} cy={9} r={6} />
        </>
      ) : name === 'calendar-days' ? (
        <>
          <Rect x={3} y={3} width={18} height={18} rx={2} />
          <Path d="M8 2v4M16 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" />
        </>
      ) : name === 'arrow-right' ? (
        <Path d="M5 12h14m-7-7 7 7-7 7" />
      ) : name === 'map-pin' ? (
        <>
          <Path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
          <Circle cx={12} cy={10} r={2} />
        </>
      ) : name === 'camera' ? (
        <>
          <Path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z" />
          <Circle cx={12} cy={13} r={3} />
        </>
      ) : name === 'images' ? (
        <>
          <Rect x={8} y={8} width={13} height={13} rx={2} />
          <Path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
          <Circle cx={15} cy={13} r={1} />
          <Path d="m9 20 4-4 2 2 2-2 4 4" />
        </>
      ) : name === 'file' ? (
        <>
          <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <Path d="M14 2v6h6M8 13h8M8 17h8" />
        </>
      ) : (
        <>
          <Path d="m16 5 3 3M4 20l4.5-1 11-11a2.1 2.1 0 0 0-3-3l-11 11z" />
        </>
      )}
    </Svg>
  );
}

function AuthBackButton({
  onPress,
  label = 'رجوع',
}: {
  onPress: () => void;
  label?: string;
}) {
  const { colors } = useAppTheme();
  return (
    <NavigationHeroButton
      variant="ghost"
      size="sm"
      className="h-11 w-11 items-center justify-center rounded-[13px] bg-action-subtle p-0"
      onPress={onPress}
      accessibilityLabel={label}
    >
      <OutlineIcon name="arrow-right" size={24} color={colors.action.primary} />
    </NavigationHeroButton>
  );
}



type AppDirection = 'rtl' | 'ltr';

type AppDirectionValue = {
  direction: AppDirection;
  isRTL: boolean;
  rowClassName: 'flex-row-reverse' | 'flex-row';
  rowReverseClassName: 'flex-row' | 'flex-row-reverse';
  startClassName: 'self-end' | 'self-start';
  endClassName: 'self-start' | 'self-end';
  textAlign: 'right' | 'left';
  writingDirection: AppDirection;
};

const rtl: AppDirectionValue = {
  direction: 'rtl',
  isRTL: true,
  rowClassName: 'flex-row-reverse',
  rowReverseClassName: 'flex-row',
  startClassName: 'self-end',
  endClassName: 'self-start',
  textAlign: 'right',
  writingDirection: 'rtl',
};

function useAppDirection(): AppDirectionValue {
  return rtl;
}

function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}

function DiscoveryHeader({
  title,
  subtitle,
  showBack = true,
  showSearchAction = false,
  showShareAction = false,
  showFavoriteAction = false,
  showFilterAction = false,
  onFilterPress,
  onBackPress,
  shareMessage,
}: {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  showSearchAction?: boolean;
  showShareAction?: boolean;
  showFavoriteAction?: boolean;
  showFilterAction?: boolean;
  onFilterPress?: () => void;
  onBackPress?: () => void;
  shareMessage?: string;
}) {
  const router = useRouter();
  const { rowClassName } = useAppDirection();
  // A presentation-only toggle while there is no favorites persistence contract.
  const [favorite, setFavorite] = useState(false);

  return (
    <View
      className={cn(
        'mx-auto h-16 w-full max-w-[430px] items-center justify-between px-4',
        (showShareAction || showFavoriteAction || showFilterAction) &&
          'border-b border-border-subtle bg-surface-default',
        rowClassName,
      )}
    >
      <AuthBackButton
        onPress={() => {
          if (!showBack) return router.replace('/(tabs)/home');
          if (onBackPress) return onBackPress();
          if (router.canGoBack()) return router.back();
          return router.replace('/discover');
        }}
      />

      <View className="min-w-0 flex-1 items-center px-2">
        <AppText
          align="center"
          className="w-full font-ui-bold"
          numberOfLines={1}
          variant="heading-3"
        >
          {title}
        </AppText>
        {subtitle ? (
          <AppText align="center" className="text-content-secondary" variant="caption">
            {subtitle}
          </AppText>
        ) : null}
      </View>

      {showShareAction ? (
        <Pressable
          accessibilityLabel="مشاركة ملف الطبيب"
          accessibilityRole="button"
          className="h-11 w-11 items-center justify-center rounded-full bg-action-subtle"
          onPress={() => {
            void Share.share({ message: shareMessage ?? title });
          }}
        >
          <AppIcon
            name={{ ios: 'square.and.arrow.up', android: 'share', web: 'share' }}
            size={19}
            tone="action"
          />
        </Pressable>
      ) : showFavoriteAction ? (
        <Pressable
          accessibilityLabel={
            favorite ? 'إلغاء تحديد الخدمة كمفضلة مؤقتاً' : 'تحديد الخدمة كمفضلة مؤقتاً'
          }
          accessibilityRole="button"
          accessibilityState={{ selected: favorite }}
          className="h-11 w-11 items-center justify-center rounded-full bg-action-subtle"
          onPress={() => setFavorite((current) => !current)}
        >
          <AppIcon
            name={
              favorite
                ? { ios: 'heart.fill', android: 'favorite', web: 'favorite' }
                : { ios: 'heart', android: 'favorite_border', web: 'favorite_border' }
            }
            size={21}
            tone="action"
          />
        </Pressable>
      ) : showFilterAction ? (
        <Pressable
          accessibilityLabel="تصفية النتائج"
          accessibilityRole="button"
          className="h-11 w-11 items-center justify-center rounded-full bg-action-subtle"
          onPress={onFilterPress}
        >
          <AppIcon
            name={{ ios: 'slider.horizontal.3', android: 'tune', web: 'tune' }}
            size={21}
            tone="action"
          />
        </Pressable>
      ) : showSearchAction ? (
        <Pressable
          accessibilityLabel="البحث في الخدمات"
          accessibilityRole="button"
          className="h-11 w-11 items-center justify-center rounded-full bg-action-subtle"
          onPress={() => router.push('/discover/search')}
        >
          <AppIcon
            name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }}
            size={21}
            tone="action"
          />
        </Pressable>
      ) : (
        <View className="h-11 w-11" />
      )}
    </View>
  );
}

function ProviderAvatar({
  providerId,
  imageUrl,
  initials,
  size = 52,
}: {
  providerId?: string;
  imageUrl?: string;
  initials?: string;
  size?: number;
}) {
  const provider = getMockProvider(providerId);
  const uri = imageUrl ?? provider?.imageUrl;
  const fallback = initials ?? provider?.initials ?? 'د';

  return (
    <Avatar
      color="accent"
      variant="soft"
      size="lg"
      style={{ width: size, height: size }}
      accessibilityLabel="صورة توضيحية للطبيب"
    >
      {uri ? <Avatar.Image source={{ uri }} /> : null}
      <Avatar.Fallback>{fallback}</Avatar.Fallback>
    </Avatar>
  );
}

function ProviderSelectedServiceSummary({
  serviceCode,
  title,
}: {
  serviceCode: string;
  title: string;
}) {
  return (
    <View
      className="flex-row-reverse items-center gap-3 rounded-[16px] border border-border-subtle bg-surface-subtle px-3 py-3"
      accessible
      accessibilityLabel={'الخدمة المختارة: ' + title}
    >
      <View className="h-[52px] w-[52px] shrink-0 items-center justify-center rounded-[14px] bg-action-subtle">
        <ServiceIcon serviceId={serviceCode} size={34} />
      </View>
      <View className="min-w-0 flex-1 items-end gap-1">
        <AppText align="right" variant="caption" className="w-full text-content-secondary">
          عم تبحث عن أطباء لخدمة
        </AppText>
        <AppText
          align="right"
          variant="heading-4"
          className="w-full font-ui-bold"
          numberOfLines={2}
        >
          {title}
        </AppText>
      </View>
    </View>
  );
}

type DentalServiceIconId =
  | 'extraction' | 'wisdom-teeth' | 'minor-surgery' | 'periodontics'
  | 'implant' | 'bone-graft' | 'sinus-lift' | 'surgery-complications'
  | 'crowns' | 'bridges' | 'veneers' | 'implant-prosthetics'
  | 'rehab-cosmetic' | 'root-canal' | 'root-retreatment'
  | 'broken-instrument' | 'perforation' | 'root-complications'
  | 'apical-surgery' | 'dental-checkup' | 'dental-filling'
  | 'dental-cleaning' | 'teeth-whitening' | 'pediatric-dentistry'
  | 'dentures' | 'dental-emergency';

const dentalServiceIconIds: readonly DentalServiceIconId[] = [
  'extraction', 'wisdom-teeth', 'minor-surgery', 'periodontics',
  'implant', 'bone-graft', 'sinus-lift', 'surgery-complications',
  'crowns', 'bridges', 'veneers', 'implant-prosthetics',
  'rehab-cosmetic', 'root-canal', 'root-retreatment',
  'broken-instrument', 'perforation', 'root-complications',
  'apical-surgery', 'dental-checkup', 'dental-filling',
  'dental-cleaning', 'teeth-whitening', 'pediatric-dentistry',
  'dentures', 'dental-emergency',
] as const;

interface ServiceIconProps {
  serviceId: string;
  size?: number;
  color?: string;
}

const TOOTH = 'M14 8C19 5 22 9 24 9s5-4 10-1c5 3 4 9 2 15l-3 14c-.6 3-3.8 3-4.7 0l-3.2-9c-.4-1.2-1.8-1.2-2.2 0l-3.2 9c-1 3-4.1 3-4.7 0l-3-14c-2-6-3-12 2-15Z';

function ServiceIcon({ serviceId, size = 28, color }: ServiceIconProps) {
  const { colors } = useAppTheme();
  const stroke = color ?? colors.action.primary;
  const soft = colors.action.subtle;
  const contrast = colors.text.secondary;
  const alert = colors.tone.warning.text;
  // Don't mislabel an unknown backend service with an unrelated dental procedure.
  // New codes need an explicit icon in the registry and a corresponding test case.
  const known = dentalServiceIconIds.includes(serviceId as DentalServiceIconId);
  if (!known) {
    return (
      <Svg width={size} height={size} viewBox="0 0 48 48" fill="none" accessible={false}>
        <Circle cx={24} cy={24} r={18} stroke={contrast} strokeWidth={2} />
        <Path
          d="M18 19c0-8 12-8 12 0 0 4-6 4-6 9"
          stroke={contrast}
          strokeWidth={2.4}
          strokeLinecap="round"
        />
        <Circle cx={24} cy={34} r={1.6} fill={contrast} />
      </Svg>
    );
  }
  const icon = serviceId as DentalServiceIconId;

  const hasStandardTooth = !([
    'wisdom-teeth', 'implant', 'bone-graft', 'sinus-lift',
    'bridges', 'implant-prosthetics', 'rehab-cosmetic', 'dentures',
  ] as string[]).includes(icon);

  const detail = (() => {
    switch (icon) {
      case 'extraction':
        return <G stroke={stroke} strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <Path d="M25 21 41 5m-9 0h9v9" /><Path d="m16 19 6 6" stroke={contrast} />
        </G>;
      case 'wisdom-teeth':
        return <G fill={soft} stroke={stroke} strokeWidth={1.8} strokeLinejoin="round">
          <Path d={TOOTH} transform="translate(-8 0) scale(.88)" />
          <Path d={TOOTH} transform="translate(16 7) scale(.65)" />
          <Circle cx={38} cy={12} r={3} fill="none" stroke={contrast} strokeDasharray="2 2" />
        </G>;
      case 'minor-surgery':
        return <G stroke={stroke} strokeWidth={2.2} strokeLinecap="round" fill="none">
          <Path d="m5 36 30-30 6 6-30 30m16-28 6 6" /><Path d="M6 30 15 40" stroke={contrast} strokeDasharray="2 3" />
        </G>;
      case 'periodontics':
        return <G fill="none" strokeLinecap="round">
          <Path d="M9 20q6-5 15 0t15 0" stroke={alert} strokeWidth={3} />
          <Path d="M12 25c7-3 16-3 24 0" stroke={stroke} strokeWidth={1.6} strokeDasharray="2 2" />
        </G>;
      case 'implant':
        return <G stroke={stroke} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <Path d="M14 11q10-12 20 0l-3 10H17Z" fill={soft} strokeWidth={2} />
          <Path d="M24 21v19m-5-16 10 4m-10 1 10 4m-10 1 10 4m-10-14v13m10-13v13" strokeWidth={2} />
        </G>;
      case 'bone-graft':
        return <G stroke={stroke} strokeWidth={2} fill="none" strokeLinecap="round">
          <Path d="M6 29q16-10 36 0l-2 10q-16-5-32 0Z" fill={soft} />
          <Circle cx={16} cy={30} r={2} /><Circle cx={24} cy={32} r={2} /><Circle cx={32} cy={30} r={2} />
          <Path d="M24 7v13m-6-7h12" />
        </G>;
      case 'sinus-lift':
        return <G stroke={stroke} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <Path d="M5 19q19-24 38 0M9 28q15-12 30 0" /><Path d="M24 39V18m-7 7 7-7 7 7" /><Path d="M11 32q13-5 26 0" stroke={contrast} />
        </G>;
      case 'surgery-complications':
        return <G stroke={alert} strokeWidth={2} strokeLinejoin="round" fill={soft}>
          <Path d="M34 23 45 41H23Z" /><Path d="M34 29v5" strokeLinecap="round" /><Circle cx={34} cy={37} r={1} fill={alert} />
        </G>;
      case 'crowns':
        return <G stroke={stroke} strokeWidth={2} strokeLinejoin="round" fill="none">
          <Path d="M11 18 9 8l9 4 6-8 6 8 9-4-2 10Z" fill={soft} /><Path d="M12 21h24" />
        </G>;
      case 'bridges':
        return <G stroke={stroke} strokeWidth={1.9} strokeLinejoin="round" fill={soft}>
          <Path d="M8 14q5-6 10 0l-2 23q-3 4-5 0Z" /><Path d="M19 14q5-6 10 0l-2 23q-3 4-5 0Z" />
          <Path d="M30 14q5-6 10 0l-2 23q-3 4-5 0Z" /><Path d="M9 13h30" stroke={contrast} strokeWidth={2.3} />
        </G>;
      case 'veneers':
        return <G stroke={stroke} strokeWidth={2} fill="none">
          <Path d="M19 12q10-3 15 1l-2 17-8 8-5-10Z" fill={soft} />
          <Path d="m33 5 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill={soft} strokeWidth={1.5} />
        </G>;
      case 'implant-prosthetics':
        return <G stroke={stroke} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <Path d="M12 14 10 7l8 3 6-7 6 7 8-3-2 7Z" fill={soft} strokeWidth={2} />
          <Path d="M13 17h22m-11 0v23m-7-19 14 5m-14 0 14 5m-14 0 14 5" strokeWidth={2} />
        </G>;
      case 'rehab-cosmetic':
        return <G stroke={stroke} fill={soft} strokeLinejoin="round" strokeWidth={1.8}>
          <Path d={TOOTH} transform="translate(-5 9) scale(.8)" />
          <Path d={TOOTH} transform="translate(14 9) scale(.8)" />
          <Path d="m24 2 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" />
        </G>;
      case 'root-canal':
        return <G stroke={stroke} strokeWidth={2} strokeLinecap="round" fill="none">
          <Path d="M19 17v12l-2 10m12-22v12l2 10" /><Circle cx={19} cy={17} r={1.8} fill={stroke} /><Circle cx={29} cy={17} r={1.8} fill={stroke} />
        </G>;
      case 'root-retreatment':
        return <G stroke={stroke} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <Path d="M21 15v17l-3 7m9-24v17l3 7" /><Path d="M35 15a12 12 0 0 0-21-4m0 0v-7m0 7h7" stroke={contrast} />
        </G>;
      case 'broken-instrument':
        return <G stroke={stroke} strokeWidth={2} strokeLinecap="round" fill="none">
          <Path d="M22 13v11m0 5v11m0-16 3 3-3 2m7-16v13l-3 3" />
          <Path d="M13 28h9" stroke={alert} strokeWidth={2.5} />
        </G>;
      case 'perforation':
        return <G stroke={stroke} strokeWidth={2} fill="none" strokeLinecap="round">
          <Path d="M20 15v21m8-21v21" /><Circle cx={33} cy={30} r={5} stroke={alert} strokeWidth={2.5} />
          <Path d="m36 30 6-3" stroke={alert} />
        </G>;
      case 'root-complications':
        return <G stroke={stroke} strokeLinecap="round" fill="none">
          <Path d="M20 16v21m8-21v21" strokeWidth={2} />
          <Circle cx={20} cy={39} r={3.5} stroke={alert} strokeWidth={2} />
          <Path d="M36 6v7" stroke={alert} strokeWidth={2.5} /><Circle cx={36} cy={17} r={1.3} fill={alert} />
        </G>;
      case 'apical-surgery':
        return <G stroke={stroke} strokeWidth={2} fill="none" strokeLinecap="round">
          <Path d="M20 15v19m8-19v19" /><Path d="M8 36h31" stroke={alert} strokeWidth={2.5} strokeDasharray="3 2" />
          <Path d="M35 31 43 26m-8 5 8 5" />
        </G>;
      case 'dental-checkup':
        return <G stroke={stroke} strokeWidth={2} fill="none">
          <Circle cx={31} cy={26} r={9} fill={soft} /><Path d="m37 33 8 8" strokeWidth={2.8} strokeLinecap="round" />
        </G>;
      case 'dental-filling':
        return <G stroke={stroke} strokeWidth={2} strokeLinejoin="round">
          <Path d="M18 13q6-5 12 0l1 8-7 4-7-4Z" fill={stroke} opacity={0.25} />
          <Path d="M19 17h10" fill="none" />
        </G>;
      case 'dental-cleaning':
        return <G stroke={stroke} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <Path d="M29 8 43 22m-11-1 5 5m-4-12 7 7M22 26l7-7" />
          <Path d="M12 27h8m-5-4h8" stroke={contrast} strokeWidth={1.4} />
          <Circle cx={37} cy={8} r={2} fill={soft} />
        </G>;
      case 'teeth-whitening':
        return <G fill={soft} stroke={stroke} strokeWidth={1.8} strokeLinejoin="round">
          <Path d="m35 3 2 7 7 2-7 2-2 7-2-7-7-2 7-2Z" />
          <Path d="m11 23 2 4 4 2-4 2-2 4-2-4-4-2 4-2Z" />
        </G>;
      case 'pediatric-dentistry':
        return <G stroke={stroke} fill={soft} strokeWidth={1.8} strokeLinejoin="round">
          <Path d={TOOTH} transform="translate(16 21) scale(.48)" />
          <Path d="M35 4v9m-4-4h8" strokeLinecap="round" />
        </G>;
      case 'dentures':
        return <G stroke={stroke} strokeLinejoin="round" strokeWidth={2} fill={soft}>
          <Path d="M6 22q18-26 36 0l-3 6q-15-15-30 0Z" />
          <Path d="M10 31q14 14 28 0l-2 7q-12 7-24 0Z" />
          <Path d="M16 15v9m8-11v11m8-9v9M19 32v7m10-7v7" strokeWidth={1.2} />
        </G>;
      case 'dental-emergency':
        return <G stroke={alert} strokeWidth={2} strokeLinejoin="round" fill={alert}>
          <Path d="M31 4 22 23h8l-8 19 20-24H32Z" />
        </G>;
    }
  })();

  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" fill="none" accessible={false}>
      {hasStandardTooth ? (
        <Path d={TOOTH} stroke={stroke} strokeWidth={2} strokeLinejoin="round" fill={soft} />
      ) : null}
      {detail}
    </Svg>
  );
}


// Local discovery utilities.
type ScientificGrade = 'A' | 'B' | 'C' | 'D' | 'F' | 'pending';

type FinancialGrade = 'A' | 'B' | 'C' | 'D';

type ProtectionGrade = FinancialGrade | null;

interface MockProviderClassificationFixture {
  scientific: ScientificGrade;
  pricing: FinancialGrade | null;
  protection: ProtectionGrade;
}

const fixtures: Record<string, MockProviderClassificationFixture> = {
  'provider-layan': {
    scientific: 'A',
    pricing: 'B',
    protection: 'A',
  },
  'provider-omar': { scientific: 'B', pricing: 'B', protection: null },
  'provider-karim': { scientific: 'C', pricing: 'D', protection: 'D' },
  'provider-rima': { scientific: 'A', pricing: 'C', protection: 'A' },
  'provider-rama': { scientific: 'B', pricing: 'C', protection: 'C' },
  'provider-yazan': { scientific: 'D', pricing: 'D', protection: null },
  'provider-rana': { scientific: 'pending', pricing: null, protection: null },
  'provider-nour-hassan': { scientific: 'B', pricing: 'B', protection: 'B' },
  'provider-nour': { scientific: 'B', pricing: 'B', protection: null },
  'provider-samer': { scientific: 'B', pricing: 'C', protection: 'C' },
  'provider-hala': { scientific: 'A', pricing: 'B', protection: 'B' },
  'provider-majed': {
    scientific: 'A',
    pricing: 'C',
    protection: 'A',
  },
  'provider-dima': { scientific: 'B', pricing: 'C', protection: 'B' },
  'provider-fadi': {
    scientific: 'A',
    pricing: 'B',
    protection: 'A',
  },
  'provider-rasha': { scientific: 'C', pricing: 'C', protection: null },
  'provider-tarek': { scientific: 'C', pricing: 'D', protection: 'D' },
  'provider-lina': { scientific: 'B', pricing: 'B', protection: 'B' },
  'provider-bassam': { scientific: 'D', pricing: 'D', protection: null },
  'provider-salwa': { scientific: 'B', pricing: 'C', protection: 'C' },
  'provider-anas': { scientific: 'C', pricing: 'C', protection: null },
};

const scientificLabels: Record<ScientificGrade, string> = {
  A: 'أداء سريري مرجعي',
  B: 'أداء سريري متقدم',
  C: 'أداء سريري معياري',
  D: 'أداء ضمن نطاق محافظ',
  F: 'لا يستوفي شروط المجال أو الفرع',
  pending: 'الأداء قيد التقييم',
};

const pricingLabels: Record<FinancialGrade, string> = {
  A: 'فئة سعرية عليا',
  B: 'فئة سعرية متقدمة',
  C: 'فئة سعرية متوسطة',
  D: 'فئة سعرية اقتصادية',
};

const protectionLabels: Record<FinancialGrade, string> = {
  A: 'حماية موسّعة',
  B: 'حماية مرتفعة',
  C: 'حماية أساسية',
  D: 'حماية محدودة',
};

type DoctorClassificationView = {
  providerId: string;
  serviceCode: string | null;
  branch: string;
  scientific: ScientificGrade;
  scientificLabel: string;
  pricing: FinancialGrade | null;
  pricingLabel: string;
  protection: ProtectionGrade;
  protectionLabel: string;
  rating: number | null;
  reviews: number;
  priceLabel: string;
  verified: false;
};

const order: Record<FinancialGrade, number> = { A: 0, B: 1, C: 2, D: 3 };

function getDoctorClassification(
  provider: MockProvider,
  serviceCode: string | null = null,
): DoctorClassificationView {
  // A doctor being in the catalog does not verify a classification or protection.
  const source = fixtures[provider.id];
  // UI mock categories are attached to the doctor and remain identical
  // in search, service results, comparison, and profile views.
  const scientific: ScientificGrade = source?.scientific ?? 'pending';
  const scientificAllowsPricing = scientific !== 'pending' && scientific !== 'F';
  const pricing: FinancialGrade | null =
    scientificAllowsPricing && source?.pricing && order[source.pricing] >= order[scientific]
      ? source.pricing
      : null;
  const protection: ProtectionGrade =
    pricing &&
    provider.protectionActive &&
    source?.protection &&
    order[source.protection] <= order[pricing]
      ? source.protection
      : null;

  return {
    providerId: provider.id,
    serviceCode,
    branch: provider.branch,
    scientific,
    scientificLabel: scientificLabels[scientific],
    pricing,
    pricingLabel: pricing ? pricingLabels[pricing] : 'الفئة السعرية غير محددة',
    protection,
    protectionLabel: protection ? protectionLabels[protection] : 'الحماية غير مفعّلة',
    rating: provider.reviews > 0 ? provider.rating : null,
    reviews: provider.reviews,
    priceLabel: serviceCode
      ? (provider.prices[serviceCode]?.displayLabel ?? 'السعر بعد الفحص')
      : 'حدد الخدمة لعرض سعرها',
    verified: false,
  };
}

type ProviderEligibility = 'verified' | 'pending' | 'ineligible';

type ProviderEvidenceStatus = 'verified' | 'pending' | 'unavailable';

type ProviderDisplayOrigin = 'demo' | 'backend';

interface ProviderPresentationFacts {
  providerId: string;
  branchId: string | null;
  branchName: string;
  serviceCode: string;
  domainCode: string | null;
  origin: ProviderDisplayOrigin;
  eligibility: ProviderEligibility;
  evidenceStatus: ProviderEvidenceStatus;
  verifiedAt: string | null;
  lastUpdatedLabel: string | null;
  distanceKm: number | null;
  scientific: ScientificGrade | null;
  scientificLabel: string;
  pricing: FinancialGrade | null;
  pricingLabel: string;
  protection: FinancialGrade | null;
  protectionLabel: string;
  rating: number | null;
  verifiedVisitCount: number | null;
}

function getMockProviderPresentation(
  provider: MockProvider,
  serviceCode: string,
): ProviderPresentationFacts | null {
  if (!provider.serviceCodes.includes(serviceCode)) return null;
  const facts = getDoctorClassification(provider, serviceCode);
  return {
    providerId: provider.id,
    branchId: null, // Mock has no stable facility identity.
    branchName: provider.branch,
    serviceCode,
    domainCode: null, // Await authoritative domain/service mapping from backend.
    origin: 'demo',
    eligibility: 'pending',
    evidenceStatus: 'unavailable',
    verifiedAt: null,
    lastUpdatedLabel: provider.assessmentFreshnessLabel,
    distanceKm: getMockProviderDistanceKm(provider),
    scientific: facts.scientific,
    scientificLabel: facts.scientificLabel,
    pricing: facts.pricing,
    pricingLabel: facts.pricing ? facts.pricingLabel : 'غير محددة',
    protection: facts.protection,
    protectionLabel: facts.protection ? facts.protectionLabel : 'غير مفعّلة بالنموذج',
    rating: provider.reviews ? provider.rating : null,
    verifiedVisitCount: null, // Fixture review count is NOT a verified-visit count.
  };
}

function getEligibilityDisplay(facts: ProviderPresentationFacts): string {
  if (facts.origin === 'demo') return 'الخدمة متوفرة لدى الطبيب';
  if (facts.eligibility === 'verified') return 'مؤهل لهذه الخدمة والفرع';
  if (facts.eligibility === 'ineligible') return 'غير مؤهل لهذه الخدمة والفرع';
  return 'الأهلية قيد المراجعة';
}

function getVerificationDisplay(facts: ProviderPresentationFacts): string {
  if (facts.origin === 'demo') return facts.lastUpdatedLabel ?? 'بيانات تجريبية';
  return facts.verifiedAt && facts.evidenceStatus === 'verified'
    ? 'آخر تحقق: ' + facts.verifiedAt
    : 'قيد التحديث';
}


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

const fixedPrice = (
  amount: number,
  displayLabel: string,
  includesSummary?: string,
  extraCostSummary?: string,
): MockProviderPriceFact => ({
  mode: 'fixed',
  amount,
  currency: 'SYP',
  displayLabel,
  includesSummary,
  extraCostSummary,
});

const rangePrice = (
  amountMin: number,
  amountMax: number,
  displayLabel: string,
  includesSummary?: string,
  extraCostSummary?: string,
): MockProviderPriceFact => ({
  mode: 'range',
  amount_min: amountMin,
  amount_max: amountMax,
  currency: 'SYP',
  displayLabel,
  includesSummary,
  extraCostSummary,
});

const freePrice = (includesSummary?: string): MockProviderPriceFact => ({
  mode: 'free',
  amount: 0,
  currency: 'SYP',
  displayLabel: 'مجاني',
  includesSummary,
});

const mockProviders: MockProvider[] = [
  {
    id: 'provider-layan',
    name: 'د. ليان يوسف',
    initials: 'لي',
    imageUrl: 'https://i.pravatar.cc/240?img=47',
    specialty: 'اختصاص علاج الجذور والترميم',
    branch: 'مركز نور الأسنان',
    area: 'الجميلية',
    rating: 4.8,
    reviews: 124,
    experienceYears: 9,
    nextAvailable: 'السبت 24 تشرين الأول · 10:00 ص',
    assessmentFreshnessLabel: 'تم التحقق من الأهلية في 18 تشرين الأول 2026',
    protectionLabel: 'مستوى حماية تجريبي مشروط بالخدمة',
    protectionActive: true,
    serviceCodes: ['dental-checkup', 'dental-cleaning', 'dental-filling', 'root-canal'],
    prices: {
      'dental-checkup': fixedPrice(
        1250,
        '1,250 ل.س',
        'يشمل الفحص السريري الأولي لهذه الزيارة.',
        'أي تصوير أو إجراء علاجي لاحق يسعّر كبند منفصل إذا لزم.',
      ),
      'dental-cleaning': fixedPrice(1900, '1,900 ل.س', 'يشمل جلسة تنظيف الأسنان القياسية.'),
      'dental-filling': rangePrice(
        2250,
        2600,
        '2,250–2,600 ل.س',
        'النطاق يعتمد على نوع وموقع الحشوة.',
        'أي علاج إضافي بعد الفحص غير داخل هذا النطاق.',
      ),
      'root-canal': rangePrice(
        600,
        900,
        '600–900 ل.س',
        'النطاق التقريبي المعروض لعلاج الجذور في النموذج.',
        'السعر النهائي والتصوير والترميم يحددها الطبيب بعد التقييم.',
      ),
    },
    availability: [
      {
        dateKey: '2026-10-24',
        dateLabel: 'السبت 24 تشرين الأول',
        slots: ['10:00 ص', '10:30 ص', '11:30 ص', '5:30 م'],
      },
      {
        dateKey: '2026-10-25',
        dateLabel: 'الأحد 25 تشرين الأول',
        slots: ['9:30 ص', '12:00 م', '4:00 م'],
      },
      {
        dateKey: '2026-10-26',
        dateLabel: 'الاثنين 26 تشرين الأول',
        slots: ['10:30 ص', '2:00 م', '6:00 م'],
      },
    ],
  },
  {
    id: 'provider-omar',
    name: 'د. عمر الأحمد',
    initials: 'عا',
    imageUrl: 'https://i.pravatar.cc/240?img=12',
    specialty: 'علاج جذور الأسنان',
    branch: 'مركز الفرقان التخصصي',
    area: 'الفرقان',
    rating: 4.8,
    reviews: 94,
    experienceYears: 11,
    nextAvailable: 'السبت 24 تشرين الأول · 11:00 ص',
    assessmentFreshnessLabel: 'تم التحقق من الأهلية في 18 تشرين الأول 2026',
    protectionLabel: 'الحماية الممولة غير مفعلة لهذه الخدمة',
    protectionActive: false,
    serviceCodes: ['dental-checkup', 'dental-filling'],
    prices: {
      'dental-checkup': fixedPrice(1400, '1,400 ل.س', 'يشمل الفحص والتقييم الأولي.'),
      'dental-filling': fixedPrice(2500, '2,500 ل.س', 'يشمل حشوة قياسية واحدة.'),
    },
    availability: [
      {
        dateKey: '2026-10-24',
        dateLabel: 'السبت 24 تشرين الأول',
        slots: ['11:00 ص', '1:30 م', '6:30 م'],
      },
      {
        dateKey: '2026-10-26',
        dateLabel: 'الاثنين 26 تشرين الأول',
        slots: ['9:00 ص', '11:00 ص', '3:30 م'],
      },
    ],
  },
  {
    id: 'provider-karim',
    name: 'د. كريم حمدان',
    initials: 'كح',
    imageUrl: 'https://i.pravatar.cc/240?img=20',
    specialty: 'علاج الجذور',
    branch: 'عيادات الشفاء',
    area: 'الجميلية',
    rating: 4.7,
    reviews: 89,
    experienceYears: 10,
    nextAvailable: 'الخميس 10:30',
    assessmentFreshnessLabel: 'معلومات مهنية للتجربة · تتطلب تأكيداً',
    protectionLabel: 'مستوى حماية تجريبي مشروط بالخدمة',
    protectionActive: true,
    serviceCodes: ['root-canal'],
    prices: {
      'root-canal': fixedPrice(
        750,
        '750 ل.س',
        'السعر التوضيحي لعلاج الجذور في النموذج.',
        'قد تتغير البنود والتكلفة بعد الفحص.',
      ),
    },
    availability: [
      {
        dateKey: '2026-10-22',
        dateLabel: 'الخميس 22 تشرين الأول',
        slots: ['10:30 ص', '12:00 م'],
      },
    ],
  },
  {
    id: 'provider-rama',
    name: 'د. راما بركات',
    initials: 'رب',
    imageUrl: 'https://i.pravatar.cc/240?img=45',
    specialty: 'عناية وقائية وتجميلية',
    branch: 'عيادات الجميلية',
    area: 'الجميلية',
    rating: 4.7,
    reviews: 76,
    experienceYears: 6,
    nextAvailable: 'السبت 24 تشرين الأول · 9:00 ص',
    assessmentFreshnessLabel: 'تم التحقق من الأهلية في 17 تشرين الأول 2026',
    protectionLabel: 'مستوى حماية تجريبي مشروط بالخدمة',
    protectionActive: true,
    serviceCodes: ['dental-checkup', 'dental-cleaning', 'teeth-whitening'],
    prices: {
      'dental-checkup': freePrice('يشمل استشارة فحص أولية فقط.'),
      'dental-cleaning': fixedPrice(1750, '1,750 ل.س', 'يشمل جلسة تنظيف قياسية.'),
      'teeth-whitening': fixedPrice(
        4750,
        '4,750 ل.س',
        'يشمل جلسة التبييض المسجلة.',
        'أي علاج تمهيدي مطلوب قبل التبييض يسعّر منفصلاً.',
      ),
    },
    availability: [
      {
        dateKey: '2026-10-24',
        dateLabel: 'السبت 24 تشرين الأول',
        slots: ['9:00 ص', '12:30 م', '4:30 م'],
      },
      {
        dateKey: '2026-10-25',
        dateLabel: 'الأحد 25 تشرين الأول',
        slots: ['10:00 ص', '1:00 م', '5:00 م'],
      },
    ],
  },
  {
    id: 'provider-rana',
    name: 'د. رنا الخطيب',
    initials: 'رخ',
    imageUrl: 'https://i.pravatar.cc/240?img=45',
    specialty: 'علاج أمراض اللثة',
    branch: 'مركز الحمدانية لطب الأسنان',
    area: 'الحمدانية',
    rating: 4.8,
    reviews: 109,
    experienceYears: 12,
    nextAvailable: 'الخميس 29 تشرين الأول · 5:00 م',
    assessmentFreshnessLabel: 'تم تحديث المعلومات في 19 تشرين الأول 2026',
    protectionLabel: 'الحماية الممولة غير مفعلة لهذه الخدمة',
    protectionActive: false,
    serviceCodes: ['periodontics', 'dental-cleaning', 'dental-checkup'],
    prices: {
      periodontics: rangePrice(3000, 3500, '3,000–3,500 ل.س', 'يتحدد عدد الجلسات بعد تقييم اللثة.'),
      'dental-cleaning': fixedPrice(1900, '1,900 ل.س'),
      'dental-checkup': fixedPrice(1250, '1,250 ل.س'),
    },
    availability: [
      { dateKey: '2026-10-29', dateLabel: 'الخميس 29 تشرين الأول', slots: ['5:00 م', '6:00 م'] },
      { dateKey: '2026-10-31', dateLabel: 'السبت 31 تشرين الأول', slots: ['10:30 ص', '1:00 م'] },
    ],
  },
  {
    id: 'provider-nour-hassan',
    name: 'د. نور الحسن',
    initials: 'نح',
    imageUrl: 'https://i.pravatar.cc/240?img=42',
    specialty: 'التيجان والتركيبات السنية',
    branch: 'مركز نور الأسنان',
    area: 'الجميلية',
    rating: 4.8,
    reviews: 95,
    experienceYears: 10,
    nextAvailable: 'السبت 24 تشرين الأول · 12:00 م',
    assessmentFreshnessLabel: 'تم تحديث المعلومات في 19 تشرين الأول 2026',
    protectionLabel: 'مستوى حماية تجريبي مشروط بالخدمة',
    protectionActive: true,
    serviceCodes: ['crowns', 'bridges', 'dentures'],
    prices: {
      crowns: fixedPrice(9000, '9,000 ل.س', 'يشمل تاجاً واحداً بعد اعتماد قياسات السن.'),
      bridges: rangePrice(14000, 18000, '14,000–18,000 ل.س'),
      dentures: rangePrice(7000, 10000, '7,000–10,000 ل.س'),
    },
    availability: [
      { dateKey: '2026-10-24', dateLabel: 'السبت 24 تشرين الأول', slots: ['12:00 م', '3:00 م'] },
      { dateKey: '2026-10-27', dateLabel: 'الثلاثاء 27 تشرين الأول', slots: ['11:00 ص', '4:00 م'] },
    ],
  },
];

function futureDemoDay(daysAhead: number, slots: string[]): MockProviderAvailability {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  const dateKey = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
  const dateLabel = date.toLocaleDateString('ar-SY-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' });
  return { dateKey, dateLabel, slots };
}

for (const [index, provider] of mockProviders.entries()) {
  // These times are fixtures, not clinic-confirmed availability.
  provider.availability = [
    futureDemoDay(1 + (index % 2), ['9:30 ص', '11:00 ص', '2:30 م']),
    futureDemoDay(3 + (index % 3), ['10:00 ص', '12:30 م', '5:00 م']),
    futureDemoDay(7, ['9:00 ص', '4:00 م']),
  ];
  provider.nextAvailable = `${provider.availability[0]!.dateLabel} · ${provider.availability[0]!.slots[0]}`;
}

const demoDistanceKmByArea: Record<string, number> = {
  الجميلية: 2.4,
  الفرقان: 3.8,
  الأعظمية: 5.1,
  الحمدانية: 6.2,
  الشهباء: 4.6,
  السليمانية: 3.1,
  الموكامبو: 2.8,
  'صلاح الدين': 4.9,
  الزهراء: 5.5,
};

function getMockProviderDistanceKm(provider: MockProvider): number {
  return demoDistanceKmByArea[provider.area] ?? 3.6;
}

function getMockProvider(providerId?: string): MockProvider | undefined {
  return mockProviders.find((provider) => provider.id === providerId);
}

function getMockProviderPriceFact(
  provider: MockProvider,
  serviceCode?: string,
): MockProviderPriceFact | undefined {
  return serviceCode ? provider.prices[serviceCode] : undefined;
}

function getMockProviderPriceLabel(provider: MockProvider, serviceCode?: string): string {
  return getMockProviderPriceFact(provider, serviceCode)?.displayLabel ?? 'السعر غير متاح';
}

function getMockProviders(serviceCode?: string, area?: string): MockProvider[] {
  return mockProviders.filter((provider) => {
    const matchesService = !serviceCode || provider.serviceCodes.includes(serviceCode);
    const matchesArea = !area || area === 'كل المناطق' || provider.area === area;

    return matchesService && matchesArea;
  });
}

interface PenServiceFamily {
  id: string;
  groupCode: 'G01' | 'G02' | 'G03' | 'G04';
  title: string;
  description: string;
}

interface PenServiceGroup {
  code: PenServiceFamily['groupCode'];
  title: string;
  description: string;
  countLabel: string;
  families: PenServiceFamily[];
}

const penServiceGroups: PenServiceGroup[] = [
  {
    code: 'G01',
    title: 'جراحة، لثة وزراعة',
    description: 'للقلع، اللثة، الزراعة والإجراءات الجراحية المرتبطة بها.',
    countLabel: '8 عائلات متاحة حالياً',
    families: [
      {
        id: 'extraction',
        groupCode: 'G01',
        title: 'القلع',
        description: 'لإزالة سن عندما يقرر الطبيب أن الحفاظ عليه غير مناسب.',
      },
      {
        id: 'wisdom-teeth',
        groupCode: 'G01',
        title: 'أضراس العقل',
        description: 'لتقييم أضراس العقل عند الألم أو الانطمار أو صعوبة التنظيف.',
      },
      {
        id: 'minor-surgery',
        groupCode: 'G01',
        title: 'الجراحة الصغرى',
        description: 'لإجراءات فموية محدودة تحتاج تقييماً وتجهيزاً مناسبين.',
      },
      {
        id: 'periodontics',
        groupCode: 'G01',
        title: 'اللثة',
        description: 'للعناية باللثة والأنسجة الداعمة حول الأسنان.',
      },
      {
        id: 'implant',
        groupCode: 'G01',
        title: 'الزراعة',
        description: 'لتعويض سن مفقود بزرعة بعد تقييم العظم واللثة.',
      },
      {
        id: 'bone-graft',
        groupCode: 'G01',
        title: 'ترقيع العظم',
        description: 'لدعم كمية العظم في منطقة قد تحتاج زراعة أو ترميماً لاحقاً.',
      },
      {
        id: 'sinus-lift',
        groupCode: 'G01',
        title: 'رفع الجيب',
        description: 'لتهيئة عظم الفك العلوي قرب الجيب قبل الزراعة عند الحاجة.',
      },
      {
        id: 'surgery-complications',
        groupCode: 'G01',
        title: 'المضاعفات',
        description: 'لمراجعة مشكلة بعد جراحة أو زراعة مثل ألم مستمر أو تورم.',
      },
    ],
  },
  {
    code: 'G02',
    title: 'تركيبات وتجميل',
    description: 'للتيجان والجسور والفينير والتركيبات فوق الزرعات.',
    countLabel: '5 عائلات متاحة حالياً',
    families: [
      {
        id: 'crowns',
        groupCode: 'G02',
        title: 'التيجان',
        description: 'لتغطية سن ضعيف أو متضرر واستعادة شكله ووظيفته.',
      },
      {
        id: 'bridges',
        groupCode: 'G02',
        title: 'الجسور',
        description: 'لتعويض فراغ سن مفقود بتركيبة ثابتة بعد التقييم.',
      },
      {
        id: 'veneers',
        groupCode: 'G02',
        title: 'الفينير',
        description: 'قشرة رقيقة لتحسين شكل السطح الظاهر للسن بعد التقييم.',
      },
      {
        id: 'implant-prosthetics',
        groupCode: 'G02',
        title: 'التركيبات فوق الزرعات',
        description: 'لتركيب تاج أو جسر مدعوم بزرعات موجودة أو مخطط لها.',
      },
      {
        id: 'rehab-cosmetic',
        groupCode: 'G02',
        title: 'إعادة التأهيل والتجميل',
        description: 'لتنسيق عدة احتياجات وظيفية وجمالية ضمن خطة متكاملة.',
      },
    ],
  },
  {
    code: 'G03',
    title: 'علاج الجذور',
    description: 'لعلاج قنوات الجذر، إعادة العلاج والمضاعفات المرتبطة.',
    countLabel: '6 عائلات متاحة حالياً',
    families: [
      {
        id: 'root-canal',
        groupCode: 'G03',
        title: 'العلاج الأولي',
        description: 'لعلاج قنوات سن لم يسبق علاجه جذرياً بعد تقييم الطبيب.',
      },
      {
        id: 'root-retreatment',
        groupCode: 'G03',
        title: 'إعادة العلاج',
        description: 'لتقييم سن عولجت قنواته سابقاً وما زال يحتاج متابعة.',
      },
      {
        id: 'broken-instrument',
        groupCode: 'G03',
        title: 'الأدوات المكسورة',
        description: 'لمراجعة أداة عالقة أو مكسورة داخل قناة الجذر.',
      },
      {
        id: 'perforation',
        groupCode: 'G03',
        title: 'الثقوب',
        description: 'لتقييم فتحة غير مقصودة بين قناة الجذر والأنسجة المحيطة.',
      },
      {
        id: 'root-complications',
        groupCode: 'G03',
        title: 'المضاعفات',
        description: 'لمراجعة ألم أو تورم أو مشكلة مستمرة بعد علاج الجذور.',
      },
      {
        id: 'apical-surgery',
        groupCode: 'G03',
        title: 'الجراحة الذروية',
        description: 'لعلاج المنطقة حول نهاية الجذر جراحياً عندما يوصي الطبيب.',
      },
    ],
  },
  {
    code: 'G04',
    title: 'طب الأسنان العام',
    description: 'للفحص والوقاية والحشوات والأطفال والأطقم والإسعافات.',
    countLabel: '7 عائلات متاحة حالياً',
    families: [
      {
        id: 'dental-checkup',
        groupCode: 'G04',
        title: 'الفحص والوقاية',
        description: 'لفحص الأسنان واللثة ووضع خطوات وقائية مناسبة.',
      },
      {
        id: 'dental-filling',
        groupCode: 'G04',
        title: 'الحشوات',
        description: 'لترميم جزء متضرر من السن بعد إزالة الجزء غير السليم.',
      },
      {
        id: 'dental-cleaning',
        groupCode: 'G04',
        title: 'التنظيف',
        description: 'لإزالة الترسبات والعناية بصحة اللثة والأسنان.',
      },
      {
        id: 'teeth-whitening',
        groupCode: 'G04',
        title: 'التبييض',
        description: 'لتحسين لون الأسنان بخيارات يحدد الطبيب ملاءمتها.',
      },
      {
        id: 'pediatric-dentistry',
        groupCode: 'G04',
        title: 'الأطفال',
        description: 'لعناية سنية ملائمة للأطفال تشمل الفحص والوقاية والعلاج العام.',
      },
      {
        id: 'dentures',
        groupCode: 'G04',
        title: 'الأطقم',
        description: 'لتعويض عدة أسنان أو كامل الأسنان بتركيبة متحركة.',
      },
      {
        id: 'dental-emergency',
        groupCode: 'G04',
        title: 'الإسعافات',
        description: 'لألم أو كسر أو تورم يحتاج تقييماً سنياً قريباً.',
      },
    ],
  },
];

function findPenFamily(id?: string): PenServiceFamily | undefined {
  return penServiceGroups.flatMap((group) => group.families).find((family) => family.id === id);
}

function nextIllustrativeSlot(provider: ReturnType<typeof getMockProviders>[number]): string {
  // A fixture's old "today" label must not be shown after its calendar date has passed.
  // This remains sample availability, never a live booking confirmation.
  const now = new Date();
  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-');
  const firstFutureDay = provider.availability
    .filter((day) => day.dateKey >= today && day.slots.length > 0)
    .sort((a, b) => a.dateKey.localeCompare(b.dateKey))[0];
  return firstFutureDay
    ? firstFutureDay.dateLabel + ' · ' + firstFutureDay.slots[0]
    : 'يلزم تحديث المواعيد';
}

function getPenDoctorsForService(serviceCode = 'root-canal', area?: string) {
  return getMockProviders(serviceCode, area).map((provider) => {
    const price = getMockProviderPriceFact(provider, serviceCode);
    const displayPrice = getMockProviderPriceLabel(provider, serviceCode);
    return {
      id: provider.id,
      name: provider.name,
      imageUrl: provider.imageUrl,
      specialty: provider.specialty,
      branch: provider.branch,
      area: provider.area,
      eligibility: provider.assessmentFreshnessLabel,
      price: displayPrice,
      priceShort: displayPrice.replace(/\s*ل\.س$/, ''),
      priceLong: displayPrice,
      priceMeaning: price?.includesSummary ?? 'تفاصيل السعر تُراجع عند الحجز',
      next: nextIllustrativeSlot(provider),
      // Mock reference screen displays an example branch distance (not a live ETA).
      distance: getMockProviderDistanceKm(provider).toFixed(1) + ' كم',
      accessibility: 'راجع تفاصيل الفرع',
      terms: 'راجع شروط الحجز',
      availability: 'الموعد يحتاج تأكيد العيادة',
      rating: `${provider.rating} · ${provider.reviews}`,
      reviews: String(provider.reviews),
      reason: 'يدعم الطبيب الخدمة المطلوبة ضمن بيانات التوفر الحالية.',
      experience: `${provider.experienceYears} سنوات`,
    };
  });
}


type ComparisonDoctor = ReturnType<typeof getPenDoctorsForService>[number];

type ComparisonRowKey =
  | 'rating'
  | 'scientific'
  | 'pricing'
  | 'protection'
  | 'eligibility'
  | 'verification'
  | 'distance'
  | 'price'
  | 'appointment'
  | 'clinic'
  | 'included'
  | 'conditions';

/** Shared dimensions keep every doctor aligned with its fixed criterion label. */
const comparisonHeaderHeight = 200;
const comparisonRowDefinitions: readonly {
  key: ComparisonRowKey;
  label: string;
  height: number;
  icon: AppIconName;
}[] = [
  {
    key: 'rating',
    label: 'التقييم',
    height: 86,
    icon: { ios: 'star', android: 'star', web: 'star' },
  },
  {
    key: 'scientific',
    label: 'التصنيف العلمي',
    height: 100,
    icon: { ios: 'seal', android: 'workspace_premium', web: 'workspace_premium' },
  },
  {
    key: 'pricing',
    label: 'الفئة السعرية',
    height: 87,
    icon: { ios: 'creditcard', android: 'payments', web: 'payments' },
  },
  {
    key: 'protection',
    label: 'مستوى الحماية',
    height: 107,
    icon: { ios: 'shield', android: 'verified_user', web: 'verified_user' },
  },
  {
    key: 'eligibility',
    label: 'الأهلية',
    height: 103,
    icon: { ios: 'checkmark.seal', android: 'verified', web: 'verified' },
  },
  {
    key: 'verification',
    label: 'آخر تحقق',
    height: 95,
    icon: { ios: 'calendar', android: 'event', web: 'event' },
  },
  {
    key: 'distance',
    label: 'المسافة',
    height: 88,
    icon: { ios: 'location', android: 'place', web: 'place' },
  },
  {
    key: 'price',
    label: 'سعر الخدمة',
    height: 99,
    icon: { ios: 'creditcard', android: 'payments', web: 'payments' },
  },
  {
    key: 'appointment',
    label: 'أقرب موعد',
    height: 105,
    icon: { ios: 'calendar', android: 'event', web: 'event' },
  },
  {
    key: 'clinic',
    label: 'العيادة والمنطقة',
    height: 100,
    icon: { ios: 'building.2', android: 'business', web: 'business' },
  },
  {
    key: 'included',
    label: 'يشمل السعر',
    height: 118,
    icon: { ios: 'doc.text', android: 'description', web: 'description' },
  },
  {
    key: 'conditions',
    label: 'الملاحظات',
    height: 116,
    icon: { ios: 'info.circle', android: 'info', web: 'info' },
  },
] as const;

/** Use only service-scoped provider facts, never generated or generic prices. */
function getComparisonFacts(doctor: ComparisonDoctor, serviceCode: string | null) {
  const provider = getMockProvider(doctor.id);
  const price = provider
    ? serviceCode
      ? getMockProviderPriceFact(provider, serviceCode)
      : undefined
    : undefined;

  const presentation =
    provider && serviceCode ? getMockProviderPresentation(provider, serviceCode) : null;
  const classification = provider ? getDoctorClassification(provider) : null;

  const priceType = !serviceCode
    ? 'حدد الخدمة لعرض السعر'
    : !price
      ? 'السعر غير متاح'
      : price.mode === 'range'
        ? 'نطاق تقريبي'
        : price.mode === 'requires-plan'
          ? 'يتحدد بعد الفحص'
          : price.mode === 'free'
            ? 'خدمة مجانية حسب البيانات'
            : 'سعر معلن ضمن النموذج';

  return {
    initials: provider?.initials ?? 'د',
    scientific: classification?.scientificLabel ?? 'قيد التقييم',
    pricing: classification?.pricingLabel ?? 'غير محددة',
    protection: classification?.protectionLabel ?? 'غير مفعّلة',
    eligibility: presentation ? getEligibilityDisplay(presentation) : 'حسب الخدمة',
    verification: presentation
      ? getVerificationDisplay(presentation)
      : (provider?.assessmentFreshnessLabel ?? '—'),
    distance:
      presentation?.distanceKm != null
        ? presentation.distanceKm.toFixed(1) + ' كم'
        : provider
          ? getMockProviderDistanceKm(provider).toFixed(1) + ' كم'
          : '—',
    rating: provider?.reviews ? provider.rating.toFixed(1) : '—',
    reviews: provider?.reviews ? `${provider.reviews} تقييم` : 'لا توجد تقييمات',
    price: serviceCode ? doctor.price : 'حسب الخدمة المختارة',
    priceType,
    appointment: serviceCode ? doctor.next : 'بحسب الخدمة المختارة',
    clinic: doctor.branch,
    area: doctor.area,
    included: serviceCode
      ? (price?.includesSummary ?? 'التفاصيل تُراجع مع الطبيب بعد الفحص.')
      : (provider?.serviceCodes.map((code) => findPenFamily(code)?.title ?? code).join('، ') ??
        'الخدمات حسب الطبيب'),
    conditions: serviceCode
      ? (price?.extraCostSummary ?? 'الشروط والتكلفة النهائية تُراجع عند الحجز.')
      : 'حدد الخدمة من الفلاتر لمقارنة الأسعار وبنود العلاج بدقة.',
  };
}

function ComparisonValue({
  kind,
  facts,
}: {
  kind: ComparisonRowKey;
  facts: ReturnType<typeof getComparisonFacts>;
}) {
  if (kind === 'rating') {
    return (
      <View className="items-center gap-1">
        <View className="flex-row items-center gap-1">
          <AppIcon
            name={{ ios: 'star.fill', android: 'star', web: 'star' }}
            size={17}
            tone="action"
          />
          <AppText variant="body-strong" className="font-ui-bold">
            {facts.rating}
          </AppText>
        </View>
        <AppText align="center" variant="caption" className="text-content-secondary">
          {facts.reviews}
        </AppText>
      </View>
    );
  }

  const primary =
    kind === 'scientific'
      ? facts.scientific
      : kind === 'pricing'
        ? facts.pricing
        : kind === 'protection'
          ? facts.protection
          : kind === 'eligibility'
            ? facts.eligibility
            : kind === 'verification'
              ? facts.verification
              : kind === 'distance'
                ? facts.distance
                : kind === 'price'
                  ? facts.price
                  : kind === 'appointment'
                    ? facts.appointment
                    : kind === 'clinic'
                      ? facts.clinic
                      : kind === 'included'
                        ? facts.included
                        : facts.conditions;
  const secondary =
    kind === 'price'
      ? facts.priceType
      : kind === 'appointment'
        ? 'بحاجة لتأكيد العيادة'
        : kind === 'clinic'
          ? facts.area
          : undefined;

  return (
    <View className="w-full items-center gap-1">
      <AppText
        align="center"
        variant={kind === 'price' ? 'label' : 'caption'}
        className={kind === 'price' ? 'font-ui-bold' : 'font-ui-medium'}
        numberOfLines={
          kind === 'included' || kind === 'conditions' || kind === 'eligibility' ? 4 : 3
        }
      >
        {primary}
      </AppText>
      {secondary ? (
        <AppText
          align="center"
          variant="caption"
          className="text-content-secondary"
          numberOfLines={2}
        >
          {secondary}
        </AppText>
      ) : null}
    </View>
  );
}

/** Sticky doctor heading. The remove control gets its own place beside the avatar. */
function ProviderComparisonDoctorHeader({
  doctor,
  width,
  onRemove,
  onViewProfile,
  onChoose,
}: {
  doctor: ComparisonDoctor;
  width: number;
  onRemove: () => void;
  onViewProfile: () => void;
  onChoose: () => void;
}) {
  return (
    <HeroCard
      variant="default"
      style={{ width, height: comparisonHeaderHeight }}
      className="rounded-[15px] border border-border-subtle bg-surface-default px-2 py-2.5"
    >
      <View className="w-full items-center gap-1.5">
        <View className="w-full flex-row items-center justify-between">
          <View className="h-8 w-8" />
          <ProviderAvatar providerId={doctor.id} size={44} />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={'إزالة ' + doctor.name + ' من المقارنة'}
            hitSlop={5}
            className="h-8 w-8 items-center justify-center rounded-full border border-border-subtle bg-surface-subtle"
            onPress={onRemove}
          >
            <AppIcon
              name={{ ios: 'xmark', android: 'close', web: 'close' }}
              tone="secondary"
              size={15}
            />
          </Pressable>
        </View>
        <AppText align="center" variant="label" className="w-full font-ui-bold" numberOfLines={2}>
          {doctor.name}
        </AppText>
        <AppText
          align="center"
          variant="caption"
          className="w-full text-content-secondary"
          numberOfLines={2}
        >
          {doctor.specialty}
        </AppText>
        <View className="w-full gap-1.5 pt-1">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={'عرض ملف ' + doctor.name}
            className="min-h-[38px] flex-row-reverse items-center justify-center gap-1 rounded-[10px] border border-action-primary/55 bg-surface-default px-1.5"
            onPress={onViewProfile}
          >
            <AppIcon
              name={{ ios: 'person.crop.circle', android: 'account_circle', web: 'account_circle' }}
              size={16}
              tone="action"
            />
            <AppText
              align="center"
              variant="caption"
              className="font-ui-semibold text-content-link"
            >
              عرض الملف
            </AppText>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={'اختيار ' + doctor.name + ' للحجز'}
            className="min-h-[38px] items-center justify-center rounded-[10px] bg-action-primary px-1"
            onPress={onChoose}
          >
            <AppText
              align="center"
              variant="caption"
              className="font-ui-bold text-content-on-action"
            >
              اختيار الطبيب
            </AppText>
          </Pressable>
        </View>
      </View>
    </HeroCard>
  );
}

/** Values alone scroll vertically; the doctor heading always stays visible. */
function ProviderComparisonDoctorRows({
  doctor,
  serviceCode,
  width,
}: {
  doctor: ComparisonDoctor;
  serviceCode: string | null;
  width: number;
}) {
  const facts = getComparisonFacts(doctor, serviceCode);
  return (
    <View style={{ width }} className="gap-2">
      {comparisonRowDefinitions.map((row) => (
        <View
          key={row.key}
          style={{ height: row.height }}
          className="items-center justify-center rounded-[11px] border border-border-subtle bg-surface-subtle px-1.5 py-2"
        >
          <ComparisonValue kind={row.key} facts={facts} />
        </View>
      ))}
    </View>
  );
}

const columnGap = 8;
const maxScreenWidth = 430;

/** One horizontal owner for all doctor cards prevents competing scroll events and screen shaking. */
function ProviderComparisonGrid({
  doctors,
  serviceCode,
  onRemove,
  onViewProfile,
  onChoose,
}: {
  doctors: readonly ComparisonDoctor[];
  serviceCode: string | null;
  onRemove: (providerId: string) => void;
  onViewProfile: (providerId: string) => void;
  onChoose: (providerId: string) => void;
}) {
  const { width: screenWidth } = useWindowDimensions();
  const labelWidth = screenWidth <= 340 ? 62 : 74;
  const contentWidth = Math.min(screenWidth, maxScreenWidth) - 32;
  const doctorViewport = Math.max(0, contentWidth - labelWidth - columnGap);
  const doctorWidth = Math.max(95, Math.floor((doctorViewport - columnGap) / 2));
  const requiresScroll =
    doctorWidth * doctors.length + columnGap * (doctors.length - 1) > doctorViewport;

  return (
    <ScrollView
      className="min-h-0 flex-1"
      nestedScrollEnabled
      directionalLockEnabled
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator
      accessibilityLabel="معايير مقارنة الأطباء"
    >
      <View className="flex-row-reverse items-start gap-2 pb-2">
        <View style={{ width: labelWidth }} className="shrink-0 gap-2">
          <View
            style={{ height: comparisonHeaderHeight }}
            className="items-center justify-center gap-2 rounded-[13px] bg-action-subtle px-1"
          >
            <AppIcon
              name={{ ios: 'person.2', android: 'group', web: 'group' }}
              size={22}
              tone="action"
            />
            <AppText align="center" variant="caption" className="font-ui-bold">
              الأطباء
            </AppText>
            {requiresScroll ? (
              <AppText align="center" variant="caption" className="text-content-secondary">
                اسحب أفقياً
              </AppText>
            ) : null}
          </View>
          {comparisonRowDefinitions.map((row) => (
            <View
              key={row.key}
              style={{ height: row.height }}
              className="items-center justify-center gap-1 rounded-[11px] bg-action-subtle px-1"
            >
              <AppIcon name={row.icon} size={18} tone="action" />
              <AppText
                align="center"
                variant="caption"
                className="font-ui-semibold"
                numberOfLines={3}
              >
                {row.label}
              </AppText>
            </View>
          ))}
        </View>
        <ScrollView
          horizontal
          nestedScrollEnabled
          directionalLockEnabled
          scrollEnabled={requiresScroll}
          bounces={false}
          overScrollMode="never"
          showsHorizontalScrollIndicator={requiresScroll}
          style={{ width: doctorViewport, flexGrow: 0, flexShrink: 0 }}
          accessibilityLabel="اسحب أفقياً لمشاهدة بقية الأطباء"
        >
          <View className="flex-row-reverse items-start gap-2">
            {doctors.map((doctor) => (
              <View key={doctor.id} style={{ width: doctorWidth }} className="gap-2">
                <ProviderComparisonDoctorHeader
                  doctor={doctor}
                  width={doctorWidth}
                  onRemove={() => onRemove(doctor.id)}
                  onViewProfile={() => onViewProfile(doctor.id)}
                  onChoose={() => onChoose(doctor.id)}
                />
                <ProviderComparisonDoctorRows
                  doctor={doctor}
                  serviceCode={serviceCode}
                  width={doctorWidth}
                />
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
    </ScrollView>
  );
}

export default function ProviderComparisonScreen() {
  const router = useRouter();
  const {
    providerIds,
    serviceCode: requestedServiceCode,
    patientId,
    origin,
    assessmentDraftId,
    fromSearch,
  } = useLocalSearchParams<{
    providerIds?: string;
    serviceCode?: string;
    patientId?: string;
    origin?: string;
    assessmentDraftId?: string;
    fromSearch?: 'tab' | 'search' | 'favorites' | 'doctors';
  }>();
  const serviceCode = requestedServiceCode?.trim() || null;
  const getServiceState = useDiscoverySession((state) => state.getServiceState);
  const setComparisonProviders = useDiscoverySession((state) => state.setComparisonProviders);
  const setCatalogComparison = useDiscoverySession((state) => state.setCatalogComparison);
  const setDoctorBrowseComparison = useDiscoverySession((state) => state.setDoctorBrowseComparison);
  useDiscoverySession((state) => state.serviceStates);
  const routeIds = providerIds?.split(',').filter(Boolean) ?? [];
  const ids = [
    ...new Set(
      routeIds.length ? routeIds : getServiceState(serviceCode ?? undefined).comparisonProviderIds,
    ),
  ].slice(0, 3);
  const doctors = ids.flatMap((id) => {
    const provider = getMockProvider(id);
    const relevantService = serviceCode ?? provider?.serviceCodes[0];
    if (!provider || !relevantService) return [];
    const doctor = getPenDoctorsForService(relevantService).find((item) => item.id === id);
    return doctor ? [doctor] : [];
  });

  const returnToSelection = (selectedIds: string[]) => {
    if (fromSearch === 'doctors') {
      setDoctorBrowseComparison(
        selectedIds.length ? { serviceCode, providerIds: selectedIds } : null,
      );
      router.replace({ pathname: '/discover/search', params: { browseDoctors: '1' } });
      return;
    }
    if (fromSearch === 'favorites') {
      router.replace('/discover/favorites');
      return;
    }
    if (fromSearch === 'tab' || fromSearch === 'search') {
      setCatalogComparison(selectedIds.length ? { serviceCode, providerIds: selectedIds } : null);
      router.replace(fromSearch === 'tab' ? '/(tabs)/discover' : '/discover/search');
      return;
    }
    router.replace({
      pathname: '/discover/providers/results',
      params: {
        ...(serviceCode ? { serviceCode } : {}),
        ...(patientId ? { patientId } : {}),
        ...(origin === 'assessment' ? { origin, assessmentDraftId } : {}),
      },
    });
  };

  const editComparison = () => {
    const selectedIds = doctors.map((doctor) => doctor.id);
    if (serviceCode) setComparisonProviders(serviceCode, selectedIds);
    returnToSelection(selectedIds);
  };
  const removeDoctor = (providerId: string) => {
    const remaining = doctors
      .filter((doctor) => doctor.id !== providerId)
      .map((doctor) => doctor.id);
    if (serviceCode) setComparisonProviders(serviceCode, remaining);
    if (fromSearch === 'doctors') {
      setDoctorBrowseComparison(remaining.length ? { serviceCode, providerIds: remaining } : null);
    } else if (fromSearch === 'tab' || fromSearch === 'search') {
      setCatalogComparison(remaining.length ? { serviceCode, providerIds: remaining } : null);
    }
    if (remaining.length < 2) {
      returnToSelection(remaining);
      return;
    }
    router.replace({
      pathname: '/discover/providers/compare',
      params: {
        ...(serviceCode ? { serviceCode } : {}),
        providerIds: remaining.join(','),
        ...(patientId ? { patientId } : {}),
        ...(fromSearch ? { fromSearch } : {}),
      },
    });
  };

  if (doctors.length < 2) {
    return (
      <Screen contentClassName="px-0 py-0">
        <DiscoveryHeader subtitle="مقارنة حقائق" title="مقارنة الأطباء" />
        <View className="mx-auto w-full max-w-[430px] flex-1 px-4 pb-8">
          <StateView
            actionLabel="العودة لاختيار الأطباء"
            description={
              serviceCode
                ? 'اختر طبيبين على الأقل من نفس الخدمة قبل فتح المقارنة.'
                : 'اختر طبيبين على الأقل لعرض المقارنة العامة.'
            }
            onAction={() => returnToSelection(doctors.map((doctor) => doctor.id))}
            title="المقارنة تحتاج طبيبين"
          />
        </View>
      </Screen>
    );
  }

  return (
    <Screen contentClassName="px-0 py-0">
      <DiscoveryHeader subtitle={doctors.length + ' أطباء للمقارنة'} title="مقارنة الأطباء" />
      <View className="mx-auto w-full max-w-[430px] min-h-0 flex-1 px-4">
        {serviceCode ? (
          <View className="pb-3 pt-2">
            <ProviderSelectedServiceSummary
              serviceCode={serviceCode}
              title={findPenFamily(serviceCode)?.title ?? 'الخدمة المختارة'}
            />
          </View>
        ) : (
          <View className="pb-3 pt-2">
            <AppText align="right" variant="caption" className="text-content-secondary">
              المقارنة عامة بين الأطباء. تفاصيل الأسعار والتصنيف حسب الخدمة تظهر بعد اختيار خدمة
              محددة.
            </AppText>
          </View>
        )}

        <ProviderComparisonGrid
          doctors={doctors}
          serviceCode={serviceCode}
          onRemove={removeDoctor}
          onViewProfile={(providerId) =>
            router.push({
              pathname: '/discover/provider/[providerId]',
              params: {
                providerId,
                ...(serviceCode ? { serviceCode } : {}),
                ...(patientId ? { patientId } : {}),
                ...(origin === 'assessment' ? { origin, assessmentDraftId } : {}),
              },
            })
          }
          onChoose={(providerId) =>
            router.push({
              pathname: serviceCode ? '/booking/slots' : '/discover/provider/[providerId]',
              params: {
                providerId,
                ...(serviceCode ? { serviceCode } : {}),
                ...(patientId ? { patientId } : {}),
                ...(origin === 'assessment' ? { origin, assessmentDraftId } : {}),
              },
            })
          }
        />

        <View className="gap-2 border-t border-border-subtle bg-surface-canvas pb-3 pt-3">
          <View className="flex-row-reverse items-start gap-2 rounded-[12px] bg-tone-info-fill px-3 py-2.5">
            <AppIcon
              name={{ ios: 'info.circle', android: 'info', web: 'info' }}
              size={18}
              tone="info"
            />
            <AppText align="right" variant="caption" className="min-w-0 flex-1 text-tone-info-text">
              التفاصيل المعروضة للتجربة، ويتم تأكيد السعر والموعد عند إكمال الحجز.
            </AppText>
          </View>
          <Button
            className="min-h-[48px] rounded-[12px]"
            label={doctors.length < 3 ? 'إضافة طبيب أو تغيير الاختيار' : 'تغيير اختيار الأطباء'}
            onPress={editComparison}
            variant="outline"
            endIcon={{ ios: 'arrow.left.arrow.right', android: 'swap_horiz', web: 'swap_horiz' }}
          />
        </View>
      </View>
    </Screen>
  );
}
