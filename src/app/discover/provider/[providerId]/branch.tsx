import { Accordion, Chip, Avatar, Button as NavigationHeroButton } from 'heroui-native';
import { View, Linking, Pressable, ScrollView, Image, Modal, Share } from 'react-native';

import { AppIcon, AppText, Button, Screen, StateView } from '@/shared/components/ui';
import { type AppIconName } from '@/shared/components/ui/app-icon';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState, type PropsWithChildren } from 'react';
import { useAppTheme } from '@/shared/theme/use-app-theme';
import Svg, { Circle, Path, G, Rect } from 'react-native-svg';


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

function ScreenCard({ children, className }: PropsWithChildren<{ className?: string }>) {
  // Do not emit two competing radius utilities: NativeWind stylesheet order
  // should never decide whether a screen-specific radius overrides the token.
  const hasRadius = className
    ?.split(/\s+/)
    .some((token) => /^rounded-(?!t-|r-|b-|l-|tl-|tr-|bl-|br-)/.test(token));
  return (
    <View
      className={cn(
        !hasRadius && 'rounded-surface',
        'border border-border-subtle bg-surface-default',
        className,
      )}
    >
      {children}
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

const CLINIC_TOUR = [
  {
    label: 'التجهيزات',
    uri: 'https://images.unsplash.com/photo-1704455306251-b4634215d98f?auto=format&fit=crop&w=720&q=78',
  },
  {
    label: 'غرفة العلاج',
    uri: 'https://images.unsplash.com/photo-1642844771937-23accb161a3d?auto=format&fit=crop&w=720&q=78',
  },
  {
    label: 'الاستقبال',
    uri: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=720&q=78',
  },
] as const;

const DEMO_CLINIC_PHOTOS = CLINIC_TOUR.map((photo) => photo.uri);

function Photo({
  uri,
  className,
  fallbackLabel = 'صورة العيادة',
}: {
  uri: string;
  className: string;
  fallbackLabel?: string;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <View className={`overflow-hidden rounded-[13px] bg-action-subtle ${className}`}>
      {failed ? (
        <View className="flex-1 items-center justify-center gap-1">
          <AppIcon
            name={{ ios: 'photo', android: 'image', web: 'image' }}
            size={25}
            tone="action"
          />
          <AppText align="center" className="text-content-secondary" variant="caption">
            {fallbackLabel}
          </AppText>
        </View>
      ) : (
        <Image
          accessibilityLabel={fallbackLabel + '، صورة توضيحية'}
          className="h-full w-full"
          onError={() => setFailed(true)}
          resizeMode="cover"
          source={{ uri }}
        />
      )}
    </View>
  );
}

function ProviderPhotoGallery({ compact = false }: { compact?: boolean }) {
  const [active, setActive] = useState(compact ? 0 : 2);
  const [previewOpen, setPreviewOpen] = useState(false);

  const openPreview = (index: number) => {
    setActive(index);
    setPreviewOpen(true);
  };

  return (
    <View>
      {compact ? (
        <View className="flex-row-reverse gap-2">
          {CLINIC_TOUR.map((photo, index) => (
            <Pressable
              accessibilityLabel={`عرض ${photo.label} بحجم أكبر، صورة توضيحية`}
              accessibilityRole="button"
              className="min-w-0 flex-1 items-center"
              key={photo.label}
              onPress={() => openPreview(index)}
            >
              <Photo className="h-[82px] w-full" fallbackLabel={photo.label} uri={photo.uri} />
              <AppText align="center" className="mt-1 text-content-secondary" variant="caption">
                {photo.label}
              </AppText>
            </Pressable>
          ))}
        </View>
      ) : (
        <View className="h-[144px] flex-row gap-2">
          <Pressable
            accessibilityLabel="عرض صورة العيادة بحجم أكبر"
            accessibilityRole="button"
            className="min-w-0 flex-1"
            onPress={() => openPreview(active)}
          >
            <Photo
              className="h-full w-full"
              key={DEMO_CLINIC_PHOTOS[active]}
              uri={DEMO_CLINIC_PHOTOS[active]!}
            />
          </Pressable>
          <View className="w-[95px] gap-2">
            {CLINIC_TOUR.map((photo, index) => ({ ...photo, index }))
              .filter((photo) => photo.index !== active)
              .map((photo) => (
                <Pressable
                  accessibilityLabel={`عرض ${photo.label} بحجم أكبر`}
                  accessibilityRole="button"
                  className="min-h-0 flex-1"
                  key={photo.label}
                  onPress={() => openPreview(photo.index)}
                >
                  <Photo className="h-full w-full" fallbackLabel={photo.label} uri={photo.uri} />
                </Pressable>
              ))}
          </View>
        </View>
      )}
      <AppText
        align="right"
        className="mt-1 text-content-secondary"
        style={{ fontSize: 10, lineHeight: 16 }}
        variant="caption"
      >
        صور توضيحية للتصميم، وليست صور هذا الفرع
      </AppText>

      <Modal
        animationType="fade"
        onRequestClose={() => setPreviewOpen(false)}
        transparent
        visible={previewOpen}
      >
        <View className="flex-1 items-center justify-center bg-surface-scrim/95 px-4">
          <View className="w-full max-w-[430px]">
            <Pressable
              accessibilityLabel="إغلاق الصورة"
              accessibilityRole="button"
              className="mb-3 h-11 w-11 self-end items-center justify-center rounded-full bg-surface-default"
              onPress={() => setPreviewOpen(false)}
            >
              <AppIcon name={{ ios: 'xmark', android: 'close', web: 'close' }} tone="secondary" />
            </Pressable>
            <Photo
              className="h-[270px] w-full"
              fallbackLabel={CLINIC_TOUR[active]!.label}
              uri={DEMO_CLINIC_PHOTOS[active]!}
            />
            <AppText align="center" className="mt-3 text-content-on-action" variant="label">
              {CLINIC_TOUR[active]!.label} · صورة توضيحية
            </AppText>
            <View className="mt-3 flex-row items-center justify-between">
              <Pressable
                accessibilityLabel="الصورة السابقة"
                accessibilityRole="button"
                className="h-11 w-11 items-center justify-center rounded-full bg-surface-default"
                onPress={() =>
                  setActive((index) => (index - 1 + CLINIC_TOUR.length) % CLINIC_TOUR.length)
                }
              >
                <AppIcon
                  name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }}
                  tone="secondary"
                />
              </Pressable>
              <AppText className="text-content-on-action" variant="caption">
                {active + 1} / {CLINIC_TOUR.length}
              </AppText>
              <Pressable
                accessibilityLabel="الصورة التالية"
                accessibilityRole="button"
                className="h-11 w-11 items-center justify-center rounded-full bg-surface-default"
                onPress={() => setActive((index) => (index + 1) % CLINIC_TOUR.length)}
              >
                <AppIcon
                  name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                  tone="secondary"
                />
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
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




/** The mock has no canonical branch IDs yet. Group by both displayed name and area. */
function getBranchView(providerId: string) {
  const current = mockProviders.find((provider) => provider.id === providerId);
  if (!current) return undefined;

  const doctors = mockProviders.filter(
    (provider) => provider.branch === current.branch && provider.area === current.area,
  );
  const serviceCodes = [...new Set(doctors.flatMap((provider) => provider.serviceCodes))];

  return {
    name: current.branch,
    area: current.area,
    doctors,
    services: serviceCodes
      .map((code) => ({ code, family: findPenFamily(code) }))
      .filter((item): item is { code: string; family: NonNullable<typeof item.family> } =>
        Boolean(item.family),
      ),
    /** A one-doctor listing is not proof of legal ownership or facility type. */
    singleListedDoctor: doctors.length === 1,
  };
}

type Branch = NonNullable<ReturnType<typeof getBranchView>>;

const rootCanalEquipment: { label: string; icon: AppIconName }[] = [
  { label: 'تصوير موضعي', icon: { ios: 'photo', android: 'image', web: 'image' } },
  {
    label: 'تجهيزات علاج الجذور',
    icon: { ios: 'cross.case', android: 'medical_services', web: 'medical_services' },
  },
  {
    label: 'التعقيم والمتابعة',
    icon: { ios: 'shield', android: 'verified_user', web: 'verified_user' },
  },
];
const generalEquipment: typeof rootCanalEquipment = [
  {
    label: 'تجهيزات الفحص',
    icon: { ios: 'cross.case', android: 'medical_services', web: 'medical_services' },
  },
  {
    label: 'تجهيزات الخدمة',
    icon: { ios: 'wrench.and.screwdriver', android: 'build', web: 'build' },
  },
  {
    label: 'التعقيم والمتابعة',
    icon: { ios: 'shield', android: 'verified_user', web: 'verified_user' },
  },
];

/** Branch service descriptions are sourced from catalog data, never custom fabricated prices. */
function ProviderBranchServices({ branch }: { branch: Branch }) {
  return (
    <View className="gap-2">
      <View className="flex-row-reverse items-center justify-between">
        <AppText align="right" variant="heading-4" className="font-ui-bold">
          الخدمات المتوفرة بالفرع
        </AppText>
        <AppText variant="caption" className="text-content-secondary">
          {branch.services.length} خدمات
        </AppText>
      </View>
      {branch.services.length ? (
        <Accordion
          selectionMode="single"
          isCollapsible
          variant="default"
          className="overflow-hidden rounded-[16px] border border-border-subtle bg-surface-default"
        >
          {branch.services.map(({ code, family }) => (
            <Accordion.Item key={code} value={code}>
              <Accordion.Trigger className="min-h-[65px] flex-row-reverse items-center gap-2.5 px-3 py-2.5">
                <View className="h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-action-subtle">
                  <ServiceIcon serviceId={code} size={29} />
                </View>
                <AppText
                  align="right"
                  variant="label"
                  className="min-w-0 flex-1 font-ui-semibold"
                  numberOfLines={2}
                >
                  {family.title}
                </AppText>
                <Accordion.Indicator />
              </Accordion.Trigger>
              <Accordion.Content className="px-4 pb-4">
                <AppText align="right" variant="label" className="text-content-secondary">
                  {family.description}
                </AppText>
              </Accordion.Content>
            </Accordion.Item>
          ))}
        </Accordion>
      ) : (
        <AppText align="right" variant="caption" className="text-content-secondary">
          تفاصيل الخدمات غير متاحة حالياً.
        </AppText>
      )}
    </View>
  );
}

/** Display-only HeroUI chips. These are illustrative fixture descriptions, NOT verified inventory. */
function ProviderBranchEquipment({ serviceCode }: { serviceCode: string }) {
  const examples = serviceCode === 'root-canal' ? rootCanalEquipment : generalEquipment;

  return (
    <View className="gap-2">
      <AppText align="right" variant="heading-4" className="font-ui-bold">
        تجهيزات الفرع
      </AppText>
      <View className="flex-row-reverse flex-wrap gap-2">
        {examples.map((item) => (
          <Chip
            key={item.label}
            variant="soft"
            color="default"
            size="md"
            className="min-h-[35px] flex-row-reverse items-center gap-1.5"
          >
            <AppIcon name={item.icon} tone="secondary" size={15} />
            <Chip.Label>{item.label}</Chip.Label>
          </Chip>
        ))}
      </View>
      <AppText align="right" variant="caption" className="text-content-secondary">
        التجهيزات المذكورة أمثلة ضمن النموذج، يرجى تأكيد المتوفر منها مع الفرع قبل الحجز.
      </AppText>
    </View>
  );
}

export default function ProviderBranchScreen() {
  const router = useRouter();
  const [mapError, setMapError] = useState(false);
  const {
    providerId,
    serviceCode: requestedServiceCode,
    patientId,
    origin,
    assessmentDraftId,
  } = useLocalSearchParams<{
    providerId?: string;
    serviceCode?: string;
    fromProfile?: string;
    patientId?: string;
    origin?: string;
    assessmentDraftId?: string;
  }>();

  const branch = getBranchView(providerId ?? '');
  const provider = getMockProvider(providerId);
  const serviceCode =
    requestedServiceCode && provider?.serviceCodes.includes(requestedServiceCode)
      ? requestedServiceCode
      : null;
  const doctor = getPenDoctorsForService(serviceCode ?? provider?.serviceCodes[0] ?? '').find(
    (item) => item.id === providerId,
  );

  // We only know branch names and areas from the fixtures; never invent precise coordinates.
  const openBranchOnMap = async () => {
    if (!branch) return;
    setMapError(false);
    try {
      const query = [branch.name, branch.area, 'حلب', 'سوريا'].join('، ');
      await Linking.openURL(
        'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query),
      );
    } catch {
      setMapError(true);
    }
  };

  if (!branch || !doctor) {
    return (
      <Screen>
        <StateView
          actionLabel="العودة للأطباء"
          onAction={() =>
            serviceCode
              ? router.replace({ pathname: '/discover/providers/results', params: { serviceCode } })
              : router.replace('/discover/search')
          }
          title="الفرع غير موجود"
        />
      </Screen>
    );
  }

  const openDoctor = (id: string, fallbackService: string | null) => {
    router.push({
      pathname: '/discover/provider/[providerId]',
      params: {
        providerId: id,
        ...(fallbackService ? { serviceCode: fallbackService } : {}),
        ...(patientId ? { patientId } : {}),
        ...(origin === 'assessment' ? { origin, assessmentDraftId } : {}),
      },
    });
  };
  const selectedDoctorName = doctor.name;

  return (
    <Screen contentClassName="px-0 py-0">
      <DiscoveryHeader
        title="ملف الفرع"
        showShareAction
        shareMessage={`ملف الفرع: ${branch.name} · ${branch.area}، حلب`}
      />
      <View className="min-h-0 flex-1">
        <ScrollView
          className="min-h-0 flex-1"
          contentContainerClassName="mx-auto w-full max-w-[430px] gap-4 px-4 pb-6 pt-3"
          showsVerticalScrollIndicator={false}
        >
          <View className="gap-2">
            <ProviderPhotoGallery />
            <View className="gap-1">
              <AppText align="right" variant="heading-3" className="font-ui-bold">
                {branch.name}
              </AppText>
              <View className="flex-row-reverse items-center gap-1.5">
                <AppIcon
                  name={{ ios: 'mappin', android: 'place', web: 'place' }}
                  tone="secondary"
                  size={16}
                />
                <AppText variant="label" className="text-content-secondary">
                  {branch.area} · حلب
                </AppText>
              </View>
              <AppText align="right" variant="caption" className="text-content-secondary">
                {branch.singleListedDoctor
                  ? 'طبيب واحد مسجّل بهذا الفرع ضمن البيانات الحالية'
                  : `${branch.doctors.length} أطباء مسجلون في هذا الفرع`}
              </AppText>
            </View>
          </View>

          <View className="flex-row-reverse gap-2">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`عرض ${branch.name} على الخريطة`}
              className="min-h-[59px] min-w-0 flex-1 items-center justify-center gap-1 rounded-[12px] border border-border-subtle bg-surface-default px-2"
              onPress={() => void openBranchOnMap()}
            >
              <AppIcon name={{ ios: 'map', android: 'map', web: 'map' }} tone="action" size={20} />
              <AppText variant="caption" className="font-ui-semibold">
                الموقع
              </AppText>
            </Pressable>
            <View className="min-h-[59px] min-w-0 flex-1 items-center justify-center gap-1 rounded-[12px] border border-border-subtle bg-surface-default px-2">
              <AppIcon
                name={{ ios: 'clock', android: 'schedule', web: 'schedule' }}
                tone="secondary"
                size={20}
              />
              <AppText variant="caption" className="text-content-secondary">
                الدوام غير متاح
              </AppText>
            </View>
            <View className="min-h-[59px] min-w-0 flex-1 items-center justify-center gap-1 rounded-[12px] border border-border-subtle bg-surface-default px-2">
              <AppIcon
                name={{ ios: 'phone', android: 'call', web: 'call' }}
                tone="secondary"
                size={20}
              />
              <AppText variant="caption" className="text-content-secondary">
                الرقم غير متاح
              </AppText>
            </View>
          </View>

          <View className="gap-2">
            <AppText align="right" variant="heading-4" className="font-ui-bold">
              عن الفرع
            </AppText>
            <AppText align="right" variant="label" className="text-content-secondary">
              {branch.name} في منطقة {branch.area}. يمكنك استعراض الخدمات والأطباء المسجلين ضمن
              بيانات النموذج، وتأكيد تفاصيل المكان والتجهيزات عند التواصل مع الفرع.
            </AppText>
          </View>

          <View className="gap-2 rounded-[13px] bg-surface-subtle p-3">
            <View className="flex-row-reverse items-start gap-2">
              <AppIcon
                name={{ ios: 'info.circle', android: 'info_outline', web: 'info_outline' }}
                size={17}
                tone="secondary"
              />
              <View className="min-w-0 flex-1 gap-1">
                <AppText align="right" variant="label" className="font-ui-semibold">
                  حالة بيانات الفرع
                </AppText>
                <AppText align="right" variant="caption" className="text-content-secondary">
                  تاريخ آخر تحقق معتمد: غير متاح. الصور والتجهيزات الظاهرة أمثلة وليست توثيقاً لفرع
                  فعلي.
                </AppText>
                <AppText align="right" variant="caption" className="text-content-secondary">
                  تعليمات الوصول وتجهيزات الإتاحة وساعات الدوام الموثقة بانتظار بيانات العيادة.
                </AppText>
                {serviceCode ? (
                  <AppText align="right" variant="caption" className="text-content-secondary">
                    توفر الخدمة في هذا الفرع معروض للتجربة فقط؛ يُعاد التحقق من أهلية الفرع عند
                    الحجز.
                  </AppText>
                ) : null}
              </View>
            </View>
          </View>

          <ProviderBranchServices branch={branch} />
          {serviceCode ? <ProviderBranchEquipment serviceCode={serviceCode} /> : null}

          <View className="gap-2">
            <AppText align="right" variant="heading-4" className="font-ui-bold">
              {branch.singleListedDoctor ? 'الطبيب في هذا الفرع' : 'الأطباء في هذا الفرع'}
            </AppText>
            {branch.singleListedDoctor ? (
              <ScreenCard className="gap-2 rounded-[15px] p-3">
                <View className="flex-row-reverse items-center gap-3">
                  <ProviderAvatar providerId={branch.doctors[0]!.id} size={56} />
                  <View className="min-w-0 flex-1 items-end gap-1">
                    <AppText align="right" variant="label" className="w-full font-ui-bold">
                      {branch.doctors[0]!.name}
                    </AppText>
                    <AppText
                      align="right"
                      variant="caption"
                      className="w-full text-content-secondary"
                    >
                      {branch.doctors[0]!.specialty}
                    </AppText>
                    <AppText
                      align="right"
                      variant="caption"
                      className="w-full text-content-secondary"
                    >
                      الطبيب المدرج في هذا الفرع
                    </AppText>
                  </View>
                </View>
              </ScreenCard>
            ) : (
              <View className="gap-2">
                {branch.doctors.map((item) => {
                  const itemService =
                    serviceCode && item.serviceCodes.includes(serviceCode) ? serviceCode : null;
                  return (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`عرض ملف ${item.name}`}
                      onPress={() => openDoctor(item.id, itemService)}
                      key={item.id}
                      className="min-h-[83px] flex-row-reverse items-center gap-3 rounded-[14px] border border-border-subtle bg-surface-default p-3"
                    >
                      <ProviderAvatar providerId={item.id} size={55} />
                      <View className="min-w-0 flex-1 items-end gap-1">
                        <AppText align="right" variant="label" className="w-full font-ui-bold">
                          {item.name}
                        </AppText>
                        <AppText
                          align="right"
                          variant="caption"
                          className="w-full text-content-secondary"
                        >
                          {item.specialty}
                        </AppText>
                      </View>
                      <AppIcon
                        name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }}
                        tone="secondary"
                        size={17}
                      />
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>

          <View className="gap-2">
            <AppText align="right" variant="heading-4" className="font-ui-bold">
              الموقع والعنوان
            </AppText>
            <ScreenCard className="gap-2 rounded-[15px] p-3">
              <View className="flex-row-reverse items-start gap-2">
                <View className="h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-action-subtle">
                  <AppIcon
                    name={{ ios: 'mappin.and.ellipse', android: 'place', web: 'place' }}
                    tone="action"
                    size={21}
                  />
                </View>
                <View className="min-w-0 flex-1 items-end gap-1">
                  <AppText align="right" variant="label" className="font-ui-semibold">
                    {branch.area} · حلب
                  </AppText>
                  <AppText align="right" variant="caption" className="text-content-secondary">
                    العنوان التفصيلي والإحداثيات غير متوفرة حالياً.
                  </AppText>
                </View>
              </View>
              <Button
                label="البحث عن الفرع على الخريطة"
                variant="outline"
                size="compact"
                onPress={() => void openBranchOnMap()}
              />
              <AppText align="right" variant="caption" className="text-content-secondary">
                تُفتح نتائج بحث حسب اسم الفرع والمنطقة، وليس دبوس موقع مؤكد.
              </AppText>
              {mapError ? (
                <AppText align="right" variant="caption" className="text-tone-danger-text">
                  تعذّر فتح الخريطة، تأكد من الاتصال وجرّب مرة ثانية.
                </AppText>
              ) : null}
            </ScreenCard>
          </View>
        </ScrollView>

        <View className="border-t border-border-subtle bg-surface-default px-4 pb-3 pt-3">
          <View className="mx-auto w-full max-w-[398px] gap-1">
            <Button
              label={serviceCode ? `احجز مع ${selectedDoctorName}` : 'اختر خدمة للحجز'}
              endIcon={{ ios: 'calendar', android: 'event', web: 'event' }}
              className="min-h-[50px] rounded-[12px]"
              onPress={() =>
                router.push({
                  pathname: serviceCode ? '/booking/slots' : '/discover/provider/[providerId]',
                  params: {
                    providerId: doctor.id,
                    ...(serviceCode ? { serviceCode } : {}),
                    ...(patientId ? { patientId } : {}),
                    ...(origin === 'assessment' ? { origin, assessmentDraftId } : {}),
                  },
                })
              }
              variant="primary"
            />
            {!branch.singleListedDoctor ? (
              <AppText align="center" variant="caption" className="text-content-secondary">
                الحجز مع الطبيب المختار، وليس مع جميع أطباء الفرع.
              </AppText>
            ) : null}
          </View>
        </View>
      </View>
    </Screen>
  );
}
