

import type { AppIconName } from '@/shared/components/ui/app-icon';

import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button as HeroButton, Card as HeroCard, Button as NavigationHeroButton } from 'heroui-native';
import { ScrollView, View, Pressable, Share } from 'react-native';




import { AppIcon, AppText, Screen, StateView } from '@/shared/components/ui';
import { useAssessmentEntry } from '@/shared/hooks/use-assessment-entry';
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


function AssessmentEntryCard() {
  const startAssessment = useAssessmentEntry();

  return (
    <HeroCard
      variant="default"
      className="gap-3 rounded-[18px] border border-border-subtle bg-action-subtle p-4"
    >
      <View className="flex-row-reverse items-center gap-3">
        <View className="h-11 w-11 shrink-0 items-center justify-center rounded-[13px] bg-surface-default">
          <AppIcon
            name={{
              ios: 'stethoscope',
              android: 'medical_information',
              web: 'medical_information',
            }}
            size={24}
            tone="action"
          />
        </View>
        <View className="min-w-0 flex-1 items-end gap-1">
          <AppText align="right" variant="heading-4" className="w-full">
            مو متأكد من حالتك؟
          </AppText>
          <AppText align="right" variant="caption" numberOfLines={2} className="w-full">
            جاوب على أسئلة بسيطة لنساعدك تختار الخطوة المناسبة.
          </AppText>
        </View>
      </View>
      <HeroButton
        variant="primary"
        className="min-h-[48px] w-full rounded-[12px] bg-action-primary"
        onPress={startAssessment}
      >
        <HeroButton.Label
          className="w-full shrink-0 font-ui-semibold text-content-on-action"
          style={{ textAlign: 'center', writingDirection: 'rtl' }}
        >
          ساعدني أحدد حالتي
        </HeroButton.Label>
      </HeroButton>
    </HeroCard>
  );
}


// Local styling and direction utilities.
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


// Local training fixtures and their helpers.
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

function findPenGroup(code?: string): PenServiceGroup | undefined {
  return penServiceGroups.find((group) => group.code === code);
}

function findPenFamily(id?: string): PenServiceFamily | undefined {
  return penServiceGroups.flatMap((group) => group.families).find((family) => family.id === id);
}


interface ServiceDetailCopy {
  title: string;
  description: string;
  whenToConsider: string;
  planNote: string;
  preparationNote: string;
}

/** Patient-friendly copy varies by service while the layout stays consistent. */
function getServiceDetailCopy(family: PenServiceFamily): ServiceDetailCopy {
  if (family.id === 'root-canal') {
    return {
      title: 'العلاج الأولي لقنوات الجذر',
      description: 'يساعد على الحفاظ على السن عندما تحتاج الأنسجة الداخلية تقييماً وعناية متخصصة.',
      whenToConsider:
        'إذا كان السن بحاجة إلى تقييم قنواته ولم يسبق علاجه جذرياً. الطبيب يحدد إن كان علاج الجذور مناسباً.',
      planNote: 'حالة السن وصورته وإمكانية ترميمه لاحقاً قد تغيّر الخطة بعد الفحص.',
      preparationNote: 'صورة سابقة أو تقرير إحالة إذا توفر؛ مو شرط حتى تبدأ البحث عن طبيب.',
    };
  }

  return {
    title: family.title,
    description: family.description,
    whenToConsider:
      family.id === 'implant-prosthetics'
        ? 'إذا عندك زرعة جاهزة للتركيب، أو عم تستكشف تعويض أسنان مفقودة. الطبيب يفحص ثبات الزرعات واللثة والإطباق قبل اقتراح الخطة.'
        : 'إذا كانت هالخدمة الأقرب لحاجتك، الطبيب بيفحص حالتك وبيشرح الخيارات المناسبة قبل أي إجراء.',
    planNote: 'الفحص والتصوير عند الحاجة بيساعدوا الطبيب يحدد الإجراء والخطة المناسبة.',
    preparationNote:
      'أي صور أو تقارير سابقة قد تساعد الطبيب على فهم الحالة، لكنها مو شرط للبحث عن طبيب.',
  };
}

function ServiceFactRow({
  icon,
  title,
  description,
}: {
  icon: AppIconName;
  title: string;
  description: string;
}) {
  const { rowClassName } = useAppDirection();

  return (
    <View className={cn('items-start gap-3 py-2', rowClassName)}>
      <View className="h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-action-subtle">
        <AppIcon name={icon} size={20} tone="action" />
      </View>
      <View className="min-w-0 flex-1 items-end gap-1">
        <AppText align="right" variant="label" className="w-full font-ui-semibold">
          {title}
        </AppText>
        <AppText align="right" variant="label" className="w-full text-content-secondary">
          {description}
        </AppText>
      </View>
    </View>
  );
}

/** UI only: the screen owns navigation; the feature's copy module owns text. */
function ServiceDetailContent({
  serviceId,
  groupTitle,
  copy,
}: {
  serviceId: string;
  groupTitle: string;
  copy: ServiceDetailCopy;
}) {
  const { rowClassName } = useAppDirection();

  return (
    <>
      <HeroCard
        variant="default"
        className="rounded-[16px] border border-border-subtle bg-action-subtle p-3"
      >
        <View className={cn('items-start gap-3', rowClassName)}>
          <View className="h-14 w-14 shrink-0 items-center justify-center rounded-[14px] bg-surface-default">
            <ServiceIcon serviceId={serviceId} size={40} />
          </View>
          <View className="min-w-0 flex-1 items-end gap-1">
            <AppText align="right" className="w-full text-content-link" variant="caption">
              {groupTitle}
            </AppText>
            <AppText align="right" className="w-full font-ui-bold" variant="heading-3">
              {copy.title}
            </AppText>
            <AppText align="right" className="w-full text-content-secondary" variant="label">
              {copy.description}
            </AppText>
          </View>
        </View>
      </HeroCard>

      <View className="mt-5 gap-2">
        <AppText align="right" className="font-ui-bold" variant="heading-4">
          ليش ممكن تبحث عنها؟
        </AppText>
        <AppText align="right" className="text-content-secondary" variant="label">
          {copy.whenToConsider}
        </AppText>
      </View>

      <View className="mt-5 gap-2">
        <AppText align="right" className="font-ui-bold" variant="heading-4">
          شو لازم تعرف قبل الموعد؟
        </AppText>
        <View className="gap-1">
          <ServiceFactRow
            icon={{ ios: 'checkmark.shield', android: 'verified_user', web: 'verified_user' }}
            title="الفحص والخطة"
            description={copy.planNote}
          />
          <View className="h-px bg-border-subtle" />
          <ServiceFactRow
            icon={{ ios: 'creditcard', android: 'payments', web: 'payments' }}
            title="السعر والتفاصيل"
            description="السعر النهائي والتفاصيل تُراجع مع الطبيب."
          />
          <View className="h-px bg-border-subtle" />
          <ServiceFactRow
            icon={{ ios: 'doc.text', android: 'description', web: 'description' }}
            title="صور أو تقارير سابقة"
            description={copy.preparationNote}
          />
        </View>
      </View>

      <View
        className={cn('mt-4 items-start gap-2 rounded-[12px] bg-tone-info-fill p-3', rowClassName)}
      >
        <AppIcon
          name={{ ios: 'info.circle', android: 'info', web: 'info' }}
          size={19}
          tone="info"
        />
        <AppText align="right" variant="label" className="min-w-0 flex-1 text-tone-info-text">
          المعلومات للتوجيه فقط؛ التشخيص والخطة النهائية مسؤولية الطبيب.
        </AppText>
      </View>
    </>
  );
}

/** One service detail journey for every dental service family, including root canal. */
export default function ServiceDetailScreen() {
  const router = useRouter();
  const { serviceCode = 'root-canal' } = useLocalSearchParams<{ serviceCode?: string }>();
  const family = findPenFamily(serviceCode);
  const group = family ? findPenGroup(family.groupCode) : undefined;

  if (!family) {
    return (
      <Screen>
        <StateView
          title="الخدمة غير موجودة"
          actionLabel="العودة للخدمات"
          onAction={() => router.replace('/discover')}
        />
      </Screen>
    );
  }

  const copy = getServiceDetailCopy(family);

  return (
    <Screen contentClassName="px-0 py-0">
      <DiscoveryHeader title="تفاصيل الخدمة" />
      <ScrollView
        contentContainerClassName="mx-auto w-full max-w-[430px] px-4 pb-24 pt-3"
        showsVerticalScrollIndicator={false}
      >
        <ServiceDetailContent
          serviceId={family.id}
          groupTitle={group?.title ?? 'الخدمات'}
          copy={copy}
        />
        <View className="mt-6 gap-3">
          <HeroButton
            variant="primary"
            className="min-h-[50px] w-full rounded-[12px] bg-action-primary"
            onPress={() =>
              router.push({
                pathname: '/discover/providers/results',
                params: { serviceCode: family.id },
              })
            }
          >
            <HeroButton.Label
              className="w-full font-ui-semibold text-content-on-action"
              style={{ textAlign: 'center', writingDirection: 'rtl' }}
            >
              ابحث عن طبيب مؤهّل
            </HeroButton.Label>
          </HeroButton>
          <AssessmentEntryCard />
        </View>
      </ScrollView>
    </Screen>
  );
}
