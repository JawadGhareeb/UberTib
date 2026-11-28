import { Redirect, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';


import { Button, Typography, Button as NavigationHeroButton } from 'heroui-native';
import {
  AccessibilityInfo,
  Image,
  type ImageSourcePropType,
  Animated,
  BackHandler,
  Easing,
  Platform,
  Pressable,
  ScrollView,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';



import { useAppTheme } from '@/shared/theme/use-app-theme';

import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import { theme } from '@/shared/theme';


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



interface BrandLogoProps {
  size?: number;
  layout?: 'horizontal' | 'stacked';
  appearance?: 'auto' | 'light' | 'dark';
}

const lightLogo = require('../../shared/assets/black-logo-header.png');

const darkLogo = require('../../shared/assets/white-logo-header.png');

function BrandLogo({
  size = 36,
  layout = 'horizontal',
  appearance = 'auto',
}: BrandLogoProps) {
  const { scheme } = useAppTheme();
  const useDarkLogo = appearance === 'dark' || (appearance === 'auto' && scheme === 'dark');
  const width = size * (layout === 'stacked' ? 4 : 3.6);
  const dimensions = { width, height: width / 2 };

  return (
    <View accessibilityLabel="UberTib" accessibilityRole="image" style={dimensions}>
      <Image
        fadeDuration={0}
        resizeMode="contain"
        source={lightLogo}
        style={[dimensions, { position: 'absolute', opacity: useDarkLogo ? 0 : 1 }]}
      />
      <Image
        fadeDuration={0}
        resizeMode="contain"
        source={darkLogo}
        style={[dimensions, { position: 'absolute', opacity: useDarkLogo ? 1 : 0 }]}
      />
    </View>
  );
}


type OnboardingStep = 0 | 1 | 2 | 3;

const illustrations: Record<1 | 2 | 3, ImageSourcePropType> = {
  1: require('../../shared/assets/doctor.png'),
  2: require('../../shared/assets/time.png'),
  3: require('../../shared/assets/welcome.png'),
};

const labels = [
  'رسم سن يوضح بداية رحلة العناية بالأسنان',
  'رسم طبيب أسنان يستمع إلى مريضة',
  'رسم توضيحي للمواعيد ومتابعة مراحل العلاج',
  'رسم ترحيبي ببداية تجربة UberTib',
] as const;

/**
 * The first illustration reuses the original tooth path and orbit composition
 * from feat/heroui-native-foundation's intro-artwork.tsx.
 * Remaining illustrations are the user-supplied transparent PNG assets.
 */
function ToothIllustration({ height }: { height: number }) {
  const { colors } = useAppTheme();
  const teal = theme.brand.mark;

  return (
    <Svg width="100%" height={height} viewBox="0 0 320 280" fill="none" accessible={false}>
      <Circle cx="160" cy="139" r="116" fill={colors.action.subtle} />
      <Circle
        cx="160"
        cy="139"
        r="99"
        stroke={colors.border.default}
        strokeWidth="1.5"
        strokeDasharray="5 9"
      />
      <Circle
        cx="73"
        cy="66"
        r="24"
        fill={colors.surface.default}
        stroke={colors.border.subtle}
        strokeWidth="2"
      />
      <Path
        d="M65 66l6 6 11-13"
        stroke={teal}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle
        cx="249"
        cy="207"
        r="24"
        fill={colors.surface.default}
        stroke={colors.border.subtle}
        strokeWidth="2"
      />
      <Path d="M239 207h20M249 197v20" stroke={teal} strokeWidth="3" strokeLinecap="round" />
      <Path
        d="M159 71C138 56 114 61 102 78c-20 28-6 62 5 97l10 31c5 18 16 18 22 1l11-37c4-12 15-12 19 0l11 37c6 17 17 17 22-1l10-31c12-36 25-70 5-97-12-17-36-22-58-7z"
        fill={colors.surface.default}
        stroke={colors.text.primary}
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <Path d="M138 99c12 10 31 12 46 0" stroke={teal} strokeWidth="5" strokeLinecap="round" />
      <Circle cx="83" cy="205" r="5" fill={teal} />
      <Circle cx="241" cy="88" r="7" fill={colors.text.primary} />
      <Line
        x1="238"
        y1="90"
        x2="228"
        y2="100"
        stroke={colors.text.primary}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </Svg>
  );
}

function OnboardingArtwork({ step, height }: { step: OnboardingStep; height: number }) {
  const { colors } = useAppTheme();

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={labels[step]}
      style={{
        height,
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {step === 0 ? (
        <ToothIllustration height={height} />
      ) : (
        <>
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              width: height * 0.89,
              height: height * 0.89,
              borderRadius: height,
              backgroundColor: colors.action.subtle,
              opacity: 0.78,
            }}
          />
          <Image
            source={illustrations[step]}
            accessible={false}
            resizeMode="contain"
            style={{
              width: '100%',
              height: height * 0.94,
            }}
          />
        </>
      )}
    </View>
  );
}

type Props = {
  step: OnboardingStep;
  direction: 'forward' | 'back';
  onNext: () => void;
  onBack: () => void;
  onSkip: () => void;
  onBrowse: () => void;
  onLogin: () => void;
};

const arabicStepNumbers = ['١', '٢', '٣', '٤'] as const;

const pages = [
  {
    eyebrow: 'بداية أسهل',
    title: 'عنايتك بأسنانك بتبدأ من هون',
    description:
      'مو ضروري تعرف اسم المشكلة. احكي عن حاجتك، ومنساعدك تبدأ بتحديد حالتك أو استكشاف الأطباء والخدمات.',
  },
  {
    eyebrow: 'اختيار بثقة',
    title: 'اختار طبيبك بثقة ووضوح',
    description:
      'قارن بين الأطباء حسب تصنيفهم العلمي، تقييمات المرضى ومعلومات الأسعار، واختار اللي بناسبك.',
  },
  {
    eyebrow: 'رحلتك خطوة بخطوة',
    title: 'من الحجز للمتابعة، كل خطوة واضحة',
    description: 'قدّم طلب الموعد، انتظر تأكيد العيادة، وتابع مواعيدك وخطتك العلاجية من مكان واحد.',
  },
  {
    eyebrow: 'أهلاً في UberTib',
    title: 'جاهز تبلّش رحلتك؟',
    description: 'سجّل دخولك لتتابع حجوزاتك وعلاجك، أو استكشف الأطباء والخدمات أولاً كزائر.',
  },
] as const;

function OnboardingScreen({
  step,
  direction,
  onNext,
  onBack,
  onSkip,
  onBrowse,
  onLogin,
}: Props) {
  const { colors } = useAppTheme();
  const { height: windowHeight } = useWindowDimensions();
  const artworkHeight = Math.max(210, Math.min(345, Math.round(windowHeight * 0.36)));
  const page = pages[step];

  // Leave the first frame fully visible; transitions only run when the user
  // changes steps. This avoids reintroducing the Android cold-start blank view.
  const [opacity] = useState(() => new Animated.Value(1));
  const [translation] = useState(() => new Animated.Value(0));
  const previousStep = useRef(step);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (active) setReducedMotion(enabled);
      })
      .catch(() => undefined);
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReducedMotion,
    );
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (previousStep.current === step) return;
    previousStep.current = step;

    opacity.stopAnimation();
    translation.stopAnimation();
    if (reducedMotion) {
      opacity.setValue(1);
      translation.setValue(0);
      return;
    }

    opacity.setValue(0.35);
    // In an Arabic journey the next page enters from the left.
    translation.setValue(direction === 'forward' ? -22 : 22);
    const animation = Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 260,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(translation, {
        toValue: 0,
        duration: 280,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [step, direction, reducedMotion, opacity, translation]);

  useEffect(() => {
    if (Platform.OS !== 'android' || step === 0) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onBack();
      return true;
    });
    return () => subscription.remove();
  }, [step, onBack]);

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={{ flex: 1, backgroundColor: colors.surface.canvas }}
    >
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <View
          style={{
            flexGrow: 1,
            width: '100%',
            maxWidth: 430,
            alignSelf: 'center',
            paddingHorizontal: 24,
            paddingTop: 14,
            paddingBottom: 20,
          }}
        >
          <View
            style={{
              minHeight: 56,
              // Keep the physical positions stable on Android and iOS:
              // logo on the left, navigation actions on the right.
              flexDirection: 'row',
              direction: 'ltr',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <BrandLogo size={30} />
            <View
              style={{
                flexDirection: 'row-reverse',
                direction: 'ltr',
                alignItems: 'center',
                justifyContent: 'flex-start',
                gap: 12,
              }}
            >
              {step > 0 ? <AuthBackButton onPress={onBack} /> : null}
              {step < 3 ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="تخطي الشرح والانتقال لخيارات الدخول"
                  hitSlop={10}
                  style={{
                    minWidth: 48,
                    minHeight: 44,
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                  onPress={onSkip}
                >
                  <Typography.Paragraph
                    type="body-sm"
                    className="font-ui-medium text-text-secondary"
                    style={{ textAlign: 'center', writingDirection: 'rtl' }}
                  >
                    تخطي
                  </Typography.Paragraph>
                </Pressable>
              ) : null}
            </View>
          </View>

          <View
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel="تقدم خطوات المقدمة"
            accessibilityValue={{ min: 1, max: 4, now: step + 1 }}
            style={{ marginTop: 18, flexDirection: 'row', direction: 'rtl', gap: 6 }}
          >
            {pages.map((_, index) => (
              <View
                key={index}
                style={{
                  flex: 1,
                  height: 5,
                  borderRadius: 5,
                  backgroundColor: index <= step ? colors.action.primary : colors.border.default,
                }}
              />
            ))}
          </View>
          <Typography.Paragraph
            type="body-sm"
            className="mt-3 font-ui-medium text-text-secondary"
            style={{ textAlign: 'right', writingDirection: 'rtl' }}
          >
            الخطوة {arabicStepNumbers[step]} من ٤
          </Typography.Paragraph>

          <Animated.View
            style={{
              marginTop: 16,
              opacity,
              transform: [{ translateX: translation }],
              gap: 18,
            }}
          >
            <OnboardingArtwork step={step} height={artworkHeight} />
            <View style={{ gap: 10, alignItems: 'stretch' }}>
              <View
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 6,
                  borderRadius: 20,
                  backgroundColor: colors.action.subtle,
                  alignSelf: 'flex-end',
                }}
              >
                <Typography.Paragraph
                  type="body-sm"
                  className="font-ui-semibold"
                  style={{
                    color: colors.action.primary,
                    textAlign: 'right',
                    writingDirection: 'rtl',
                  }}
                >
                  {page.eyebrow}
                </Typography.Paragraph>
              </View>
              <Typography.Heading
                type="h1"
                className="w-full font-ui-bold text-text-primary"
                style={{ textAlign: 'right', writingDirection: 'rtl', lineHeight: 38 }}
              >
                {page.title}
              </Typography.Heading>
              <Typography.Paragraph
                className="w-full font-ui-regular text-text-secondary"
                style={{ textAlign: 'right', writingDirection: 'rtl', lineHeight: 26 }}
              >
                {page.description}
              </Typography.Paragraph>
            </View>
          </Animated.View>

          <View style={{ minHeight: 20, flexGrow: 1 }} />
          <View style={{ marginTop: 22, gap: 12 }}>
            {step < 3 ? (
              <Button
                variant="primary"
                size="lg"
                className="min-h-[52px] rounded-form-field"
                onPress={onNext}
              >
                <Button.Label className="font-ui-semibold">التالي</Button.Label>
              </Button>
            ) : (
              <>
                <Button
                  variant="primary"
                  size="lg"
                  className="min-h-[52px] rounded-form-field"
                  onPress={onLogin}
                >
                  <Button.Label className="font-ui-semibold">تسجيل الدخول</Button.Label>
                </Button>
                <Button
                  variant="tertiary"
                  size="lg"
                  className="min-h-[52px] rounded-form-field"
                  onPress={onBrowse}
                >
                  <Button.Label className="font-ui-semibold">التصفح كزائر</Button.Label>
                </Button>
                <Typography.Paragraph
                  type="body-sm"
                  className="font-ui-regular text-text-secondary"
                  style={{
                    textAlign: 'center',
                    writingDirection: 'rtl',
                    fontSize: 11,
                    lineHeight: 19,
                  }}
                >
                  فيك تستكشف بدون حساب، وللحجز والمتابعة رح نطلب منك تسجيل الدخول.
                </Typography.Paragraph>
              </>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

/** Preview the first-run screens without changing onboarding completion storage. */
export default function OnboardingDevPreview() {
  const router = useRouter();
  const [step, setStep] = useState<OnboardingStep>(0);
  const [direction, setDirection] = useState<'forward' | 'back'>('forward');

  if (!__DEV__) return <Redirect href="/" />;

  return (
    <OnboardingScreen
      step={step}
      direction={direction}
      onNext={() => {
        setDirection('forward');
        setStep((previous) => Math.min(previous + 1, 3) as OnboardingStep);
      }}
      onBack={() => {
        setDirection('back');
        setStep((previous) => Math.max(previous - 1, 0) as OnboardingStep);
      }}
      onSkip={() => {
        setDirection('forward');
        setStep(3);
      }}
      onBrowse={() => router.replace('/(tabs)/home')}
      onLogin={() => router.replace('/auth/phone')}
    />
  );
}
