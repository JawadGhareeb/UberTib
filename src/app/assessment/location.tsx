import Svg, { Path } from 'react-native-svg';
import { useAppTheme } from '@/shared/theme/use-app-theme';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { SectionTabs } from '@/shared/components/ui/section-tabs';
import { Radio } from 'heroui-native';

import { AssessmentScaffold } from '@/shared/components/assessment/assessment-scaffold';
import { useAuthSession } from '@/shared/state/auth-session-store';
import { useAssessmentSession, readableToothId, type DentitionMode } from '@/shared/state/assessment-session-provider';
import { AppIcon, AppText } from '@/shared/components/ui';
import { cn } from '@/shared/utils/cn';

/** Presentation fixtures are consistent throughout this mock assessment; they are not medical records. */
const ASSESSMENT_PATIENT_FIXTURES: Record<'self' | 'adam' | 'nour', { name: string; age: number; note: string }> = {
  self: { name: 'أحمد خالد', age: 34, note: 'أنا شخصياً' },
  adam: { name: 'سارة خالد', age: 8, note: 'ابنتي' },
  nour: { name: 'نور الخطيب', age: 17, note: 'ابنتي' },
};

/** Pure layout math for two curved dental arches, independent of screen pixels. */
const PERMANENT_UPPER = [
  '28',
  '27',
  '26',
  '25',
  '24',
  '23',
  '22',
  '21',
  '11',
  '12',
  '13',
  '14',
  '15',
  '16',
  '17',
  '18',
] as const;
const PERMANENT_LOWER = [
  '38',
  '37',
  '36',
  '35',
  '34',
  '33',
  '32',
  '31',
  '41',
  '42',
  '43',
  '44',
  '45',
  '46',
  '47',
  '48',
] as const;
const PRIMARY_UPPER = ['65', '64', '63', '62', '61', '51', '52', '53', '54', '55'] as const;
const PRIMARY_LOWER = ['75', '74', '73', '72', '71', '81', '82', '83', '84', '85'] as const;

type ToothShape = 'incisor' | 'canine' | 'premolar' | 'molar';

interface DentalArchPoint {
  code: string;
  x: number;
  y: number;
  lower: boolean;
}

/** Coordinates follow the chart labels: left of screen = your left, right = your right. FDI quadrants are mapped accordingly. */
function dentalArchPoints(
  codes: readonly string[],
  width: number,
  lower: boolean,
): DentalArchPoint[] {
  const centerX = width / 2;
  const radiusX = Math.max(50, (width - 62) / 2);
  const radiusY = Math.min(88, radiusX * 0.71);
  const baseline = lower ? 252 : 115;
  // Arc-length sampling prevents molars from bunching at the sides of the U.
  const samples = 180;
  const points = Array.from({ length: samples + 1 }, (_, i) => {
    const angle = Math.PI * (1 - i / samples);
    return {
      x: centerX + radiusX * Math.cos(angle),
      y: baseline + (lower ? 1 : -1) * radiusY * Math.sin(angle),
    };
  });
  const lengths = [0];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!;
    const b = points[i]!;
    lengths.push(lengths[i - 1]! + Math.hypot(b.x - a.x, b.y - a.y));
  }
  const total = lengths[lengths.length - 1]!;
  let segment = 1;
  return codes.map((code, index) => {
    const distance = (index / (codes.length - 1)) * total;
    while (segment < samples && lengths[segment]! < distance) segment++;
    const initial = lengths[segment - 1]!;
    const fraction = Math.max(
      0,
      Math.min(1, (distance - initial) / Math.max(0.00001, lengths[segment]! - initial)),
    );
    const previous = points[segment - 1]!;
    const next = points[segment]!;
    return {
      code,
      x: previous.x + (next.x - previous.x) * fraction,
      y: previous.y + (next.y - previous.y) * fraction,
      lower,
    };
  });
}

function toothShapeForCode(code: string): 'incisor' | 'canine' | 'premolar' | 'molar' {
  const position = Number(code.at(-1));
  if (position <= 2) return 'incisor';
  if (position === 3) return 'canine';
  if (['5', '6', '7', '8'].includes(code[0] ?? '') && position >= 4) return 'molar';
  return position <= 5 ? 'premolar' : 'molar';
}

interface DentalArchSelectorProps {
  mode: DentitionMode;
  selectedTeeth: string[];
  location: string;
  onToggleTooth: (tooth: string) => void;
  onClear: () => void;
}

/** Occlusal/crown view: rounded incisors, cusped canines and grooved molars.
 * This diagram is illustrative, not a clinical odontogram.
 */
const crownPaths: Record<ToothShape, { outline: string; detail: string }> = {
  incisor: {
    outline: 'M9 6C13 3 27 3 31 7C34 13 32 26 29 31C23 35 16 35 10 31C6 26 6 12 9 6Z',
    detail: 'M12 11C17 9 24 9 28 12M13 29C19 31 24 31 27 28',
  },
  canine: {
    outline: 'M20 3C25 5 31 8 32 15C33 22 27 30 20 35C13 30 7 22 8 15C9 8 15 5 20 3Z',
    detail: 'M14 14Q20 9 26 14M15 21L20 26L25 21',
  },
  premolar: {
    outline: 'M9 5C14 2 26 2 31 6C35 12 34 26 29 32C23 36 16 36 10 32C5 26 5 12 9 5Z',
    detail: 'M13 10Q20 16 27 10M20 13L20 28M12 25Q20 19 28 26',
  },
  molar: {
    outline: 'M9 5C15 2 26 2 32 6C36 12 35 28 30 33C24 36 15 36 9 33C5 29 4 12 9 5Z',
    detail: 'M13 10Q19 17 26 10M12 27Q20 20 28 27M19 13Q23 20 19 28',
  },
};

function DentalCrown({
  kind,
  selected,
  rotate,
  size,
}: {
  kind: ToothShape;
  selected: boolean;
  rotate: number;
  size: number;
}) {
  const { colors } = useAppTheme();
  const paths = crownPaths[kind];
  return (
    <View style={{ transform: [{ rotate: `${rotate}deg` }] }}>
      <Svg width={size} height={size * 1.06} viewBox="0 0 40 40">
        <Path
          d={paths.outline}
          fill={selected ? colors.action.subtle : colors.surface.default}
          stroke={selected ? colors.action.primary : colors.border.strong}
          strokeWidth={selected ? 2.4 : 1.55}
          strokeLinejoin="round"
        />
        <Path
          d={paths.detail}
          stroke={selected ? colors.action.primary : colors.border.default}
          strokeWidth={1.3}
          strokeLinecap="round"
          fill="none"
          opacity={selected ? 0.8 : 0.65}
        />
      </Svg>
    </View>
  );
}

function SelectableTooth({
  code,
  index,
  count,
  crownSize,
  lower,
  mixed,
  selected,
  x,
  y,
  onPress,
}: {
  code: string;
  index: number;
  count: number;
  crownSize: number;
  lower: boolean;
  mixed: boolean;
  selected: boolean;
  x: number;
  y: number;
  onPress: () => void;
}) {
  const kind = mixed
    ? index < 2 || index > count - 3
      ? 'molar'
      : index === 3 || index === count - 4
        ? 'canine'
        : 'incisor'
    : toothShapeForCode(code);
  const size = crownSize * (kind === 'molar' ? 1 : kind === 'incisor' ? 0.88 : 0.94);
  const rotate = (index / (count - 1) - 0.5) * (lower ? -58 : 58);
  return (
    <Pressable
      testID={`tooth-${code}`}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={
        mixed ? `موضع ${index + 1} في الفك ${lower ? 'السفلي' : 'العلوي'}` : readableToothId(code)
      }
      accessibilityHint="اضغط للاختيار أو إلغاء الاختيار"
      onPress={onPress}
      className="absolute items-center justify-center"
      style={{
        left: x - (count > 10 ? 14 : 18),
        top: y - (count > 10 ? 20 : 24),
        width: count > 10 ? 28 : 36,
        height: count > 10 ? 40 : 48,
      }}
    >
      <DentalCrown kind={kind} selected={selected} rotate={rotate} size={size} />
      {selected ? (
        <AppText
          align="center"
          direction="ltr"
          variant="caption"
          className="font-ui-bold text-content-link"
          style={{ fontSize: 9, lineHeight: 12 }}
        >
          {mixed ? 'موضع' : ''}
        </AppText>
      ) : null}
    </Pressable>
  );
}

function DentalArchSelector({
  mode,
  selectedTeeth,
  location,
  onToggleTooth,
  onClear,
}: DentalArchSelectorProps) {
  const { colors } = useAppTheme();
  const [width, setWidth] = useState(300);
  const primary = mode === 'primary';
  const mixed = mode === 'mixed' || mode === 'uncertain';
  const upper = mixed
    ? Array.from({ length: 10 }, (_, i) => `mixed-upper-${i + 1}`)
    : primary
      ? [...PRIMARY_UPPER]
      : [...PERMANENT_UPPER];
  const lower = mixed
    ? Array.from({ length: 10 }, (_, i) => `mixed-lower-${i + 1}`)
    : primary
      ? [...PRIMARY_LOWER]
      : [...PERMANENT_LOWER];
  const upperPoints = dentalArchPoints(upper, width, false);
  const lowerPoints = dentalArchPoints(lower, width, true);
  const crownSizeFor = (points: typeof upperPoints) => {
    const distances = points
      .slice(1)
      .map((point, index) => Math.hypot(point.x - points[index]!.x, point.y - points[index]!.y));
    // Adapt crown size to the narrowest gap, with larger crowns for the 10-tooth primary arches.
    return Math.min(points.length > 10 ? 29 : 35, Math.max(16, Math.min(...distances) * 1.02));
  };
  const upperCrownSize = crownSizeFor(upperPoints);
  const lowerCrownSize = crownSizeFor(lowerPoints);
  const radiusX = Math.max(50, (width - 62) / 2);
  const radiusY = Math.min(88, radiusX * 0.71);
  const curve = (lowerArch: boolean) => {
    const baseline = lowerArch ? 252 : 115;
    const dir = lowerArch ? 1 : -1;
    return `M ${width / 2 - radiusX} ${baseline} C ${width / 2 - radiusX} ${baseline + dir * radiusY * 0.8}, ${width / 2 - radiusX * 0.6} ${baseline + dir * radiusY}, ${width / 2} ${baseline + dir * radiusY} C ${width / 2 + radiusX * 0.6} ${baseline + dir * radiusY}, ${width / 2 + radiusX} ${baseline + dir * radiusY * 0.8}, ${width / 2 + radiusX} ${baseline}`;
  };

  return (
    <View className="gap-3 rounded-[16px] border border-border-subtle bg-surface-default p-3">
      <AppText align="right" variant="caption" className="text-content-secondary">
        اضغط على سن أو أكثر من الرسم، أو اختر المنطقة إذا ما بتعرف السن.
      </AppText>
      <View
        className="w-full overflow-hidden rounded-[18px] bg-surface-subtle"
        style={{ height: 397 }}
        onLayout={(event) => {
          const next = Math.floor(event.nativeEvent.layout.width);
          if (next >= 230 && next !== width) setWidth(next);
        }}
      >
        <Svg
          accessible={false}
          pointerEvents="none"
          width={width}
          height={397}
          className="absolute left-0 top-0"
        >
          <Path
            d={curve(false)}
            fill="none"
            stroke={colors.surface.default}
            strokeWidth={38}
            strokeLinecap="round"
            opacity={0.75}
          />
          <Path
            d={curve(true)}
            fill="none"
            stroke={colors.surface.default}
            strokeWidth={38}
            strokeLinecap="round"
            opacity={0.75}
          />
        </Svg>
        {upperPoints.map((point, index) => (
          <SelectableTooth
            key={point.code}
            code={point.code}
            index={index}
            count={upper.length}
            crownSize={upperCrownSize}
            x={point.x}
            y={point.y}
            mixed={mixed}
            lower={false}
            selected={selectedTeeth.includes(point.code)}
            onPress={() => onToggleTooth(point.code)}
          />
        ))}
        {lowerPoints.map((point, index) => (
          <SelectableTooth
            key={point.code}
            code={point.code}
            index={index}
            count={lower.length}
            crownSize={lowerCrownSize}
            x={point.x}
            y={point.y}
            mixed={mixed}
            lower
            selected={selectedTeeth.includes(point.code)}
            onPress={() => onToggleTooth(point.code)}
          />
        ))}
        <View
          pointerEvents="none"
          className="absolute left-0 right-0 top-[159px] items-center gap-8"
        >
          <AppText variant="caption" className="font-ui-semibold text-content-secondary">
            الفك العلوي
          </AppText>
          <AppText variant="caption" className="font-ui-semibold text-content-secondary">
            الفك السفلي
          </AppText>
        </View>
        <View pointerEvents="none" className="absolute bottom-3 left-3">
          <AppText variant="caption" className="text-content-secondary">
            يسارك
          </AppText>
        </View>
        <View pointerEvents="none" className="absolute bottom-3 right-3">
          <AppText variant="caption" className="text-content-secondary">
            يمينك
          </AppText>
        </View>
      </View>

      {location ? (
        <View className="gap-2 rounded-[11px] bg-action-subtle p-3">
          <View className="flex-row-reverse items-center gap-2">
            <AppIcon
              name={{ ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }}
              size={18}
              tone="action"
            />
            <AppText variant="label" className="min-w-0 flex-1 font-ui-semibold text-content-link">
              {selectedTeeth.length > 1 ? `تم تحديد ${selectedTeeth.length} أسنان` : 'مكان المشكلة'}
            </AppText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="مسح التحديد"
              onPress={onClear}
              className="min-h-[36px] justify-center px-2"
            >
              <AppText variant="caption" className="font-ui-semibold text-content-link">
                مسح
              </AppText>
            </Pressable>
          </View>
          {selectedTeeth.length > 0 ? (
            selectedTeeth.map((tooth) => (
              <AppText
                key={tooth}
                align="right"
                variant="label"
                className="font-ui-medium text-content-primary"
              >
                {readableToothId(tooth)}
              </AppText>
            ))
          ) : (
            <AppText align="right" variant="label">
              {location}
            </AppText>
          )}
        </View>
      ) : null}
    </View>
  );
}

const modes: { value: DentitionMode; label: string }[] = [
  { value: 'permanent', label: 'دائمة' },
  { value: 'primary', label: 'لبنية' },
];

function DentitionModeControl({
  value,
  onChange,
}: {
  value: DentitionMode;
  onChange: (next: DentitionMode) => void;
}) {
  return (
    <View className="gap-2">
      <View className="flex-row-reverse items-center justify-between gap-2">
        <AppText variant="label" className="font-ui-semibold">
          نمط الأسنان
        </AppText>
        <AppText variant="caption" className="text-content-secondary">
          يمكنك تغييره
        </AppText>
      </View>
      <SectionTabs
        items={modes}
        value={value === 'primary' ? 'primary' : 'permanent'}
        onValueChange={onChange}
        solidActive
      />
    </View>
  );
}

const regions = ['يمين علوي', 'يسار علوي', 'يمين سفلي', 'يسار سفلي'] as const;

export default function AssessmentLocationScreen() {
  const router = useRouter();
  const { returnTo, initialComplaint } = useLocalSearchParams<{
    returnTo?: string;
    initialComplaint?: string;
  }>();
  const {
    location,
    patient,
    dentitionMode,
    selectedTeeth,
    complaint,
    setComplaint,
    setDentitionMode,
    setRegionLocation,
    toggleTooth,
    clearDentalSelection,
  } = useAssessmentSession();
  const [showRegions, setShowRegions] = useState(false);
  // Restore the guest's chosen complaint after completing OTP; the assessment stack
  // may be remounted while the authentication flow is shown.
  useEffect(() => {
    if (initialComplaint && initialComplaint !== complaint) setComplaint(initialComplaint);
  }, [initialComplaint, complaint, setComplaint]);
  const patientName = ASSESSMENT_PATIENT_FIXTURES[patient].name;
  const { isAuthenticated } = useAuthSession();

  return (
    <AssessmentScaffold
      onPrimary={() => {
        if (returnTo === 'review') {
          if (router.canGoBack()) router.back();
          else router.replace('/assessment/review');
        } else {
          router.push('/assessment/questions');
        }
      }}
      primaryDisabled={!location}
      primaryLabel="متابعة"
      phase="المكان"
      title="حدد مكان المشكلة"
      topContent={
        <View className="flex-row-reverse items-center justify-between">
          <AppText variant="label" className="text-content-secondary">
            حدد السن أو المنطقة اللي بتوجعك.
          </AppText>
          <AppText variant="caption" className="text-content-link">
            {isAuthenticated ? patientName : 'تقييم مبدئي'}
          </AppText>
        </View>
      }
    >
      <DentitionModeControl value={dentitionMode} onChange={setDentitionMode} />
      <SectionTabs
        items={[
          { value: 'chart', label: 'تحديد من الرسم' },
          { value: 'region', label: 'اختيار المنطقة' },
        ]}
        value={showRegions ? 'region' : 'chart'}
        onValueChange={(next) => setShowRegions(next === 'region')}
        solidActive
      />
      {showRegions ? (
        <View className="gap-3 rounded-[17px] border border-border-subtle bg-surface-default p-3">
          <AppText align="right" variant="heading-4" className="font-ui-bold">
            أي جهة هي الأقرب للمشكلة؟
          </AppText>
          <AppText align="right" variant="caption" className="text-content-secondary">
            ما في داعي تعرف رقم السن. اختر المنطقة الأقرب.
          </AppText>
          <View className="flex-row-reverse flex-wrap justify-between gap-y-2">
            {regions.map((region) => (
              <Radio
                key={region}
                isSelected={location === region}
                onSelectedChange={() => setRegionLocation(region)}
                className={cn(
                  'min-h-[65px] w-[48.5%] flex-row-reverse items-center justify-center gap-2 rounded-[12px] border px-2',
                  location === region
                    ? 'border-action-primary bg-action-subtle'
                    : 'border-border-subtle bg-surface-subtle',
                )}
              >
                <Radio.Indicator />
                <AppText
                  variant="label"
                  className={
                    location === region ? 'font-ui-bold text-content-link' : 'text-content-primary'
                  }
                >
                  {region}
                </AppText>
              </Radio>
            ))}
          </View>
        </View>
      ) : (
        <DentalArchSelector
          location={location}
          mode={dentitionMode}
          selectedTeeth={selectedTeeth}
          onClear={clearDentalSelection}
          onToggleTooth={toggleTooth}
        />
      )}
    </AssessmentScaffold>
  );
}