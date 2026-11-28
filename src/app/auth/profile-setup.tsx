import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Avatar, Button, Dialog, FieldError, Input, Label, RadioGroup, TextField, Typography, Button as MediaHeroButton, Button as NavigationHeroButton } from 'heroui-native';
import { useState, useRef, useEffect } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, View , Image} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { KeyboardResponsiveScrollView } from '@/shared/components/ui/keyboard-responsive-scroll-view';

import { useProfilePhoto } from '@/shared/state/profile-photo-store';


import { resolveSafeReturnTo } from '@/shared/navigation/auth-intent';
import { usePreferredLocation } from '@/shared/state/preferred-location-provider';


import { useAppTheme } from '@/shared/theme/use-app-theme';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import Svg, { Circle, Path, Rect } from 'react-native-svg';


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


interface EditableProfileAvatarProps {
  value: SelectedMediaFile | null;
  onChange: (value: SelectedMediaFile | null) => void;
  disabled?: boolean;
  beforeEdit?: () => boolean;
}

function EditableProfileAvatar({
  value,
  onChange,
  disabled = false,
  beforeEdit,
}: EditableProfileAvatarProps) {
  const { colors } = useAppTheme();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current !== null) clearTimeout(timer.current);
    },
    [],
  );

  const selectSource = (source: MediaSource) => {
    if (busy) return;
    setOpen(false);
    setError(undefined);
    setBusy(true);
    // Dismiss the HeroUI portal before presenting an OS camera/gallery picker.
    timer.current = setTimeout(() => {
      timer.current = null;
      void (async () => {
        try {
          const files = await pickMediaFromDevice(source, { squareCrop: true });
          if (files?.[0]) onChange(files[0]);
        } catch (cause) {
          setError(cause instanceof Error ? cause.message : 'تعذّر اختيار الصورة. حاول مرة ثانية.');
        } finally {
          setBusy(false);
        }
      })();
    }, 400);
  };

  return (
    <View className="items-center gap-1">
      <Pressable
        accessible
        accessibilityRole="button"
        accessibilityLabel={value ? 'تغيير الصورة الشخصية' : 'إضافة صورة شخصية'}
        accessibilityHint="اختيار صورة من المعرض أو الكاميرا"
        accessibilityState={{ disabled: busy || disabled }}
        disabled={busy || disabled}
        onPress={() => {
          if (beforeEdit && !beforeEdit()) return;
          setOpen(true);
        }}
        className="relative items-center justify-center"
      >
        <Avatar size="lg" color="accent" variant="soft">
          {value ? <Avatar.Image source={{ uri: value.uri }} /> : null}
          <Avatar.Fallback />
        </Avatar>
        <View
          pointerEvents="none"
          className="absolute -bottom-1 -right-2 h-8 w-8 items-center justify-center rounded-full border-2 border-surface-default bg-action-primary"
        >
          <OutlineIcon name="camera" size={17} color={colors.surface.inverse} />
        </View>
      </Pressable>
      {busy ? (
        <MediaHeroButton variant="ghost" size="sm" isDisabled>
          <MediaHeroButton.Label>جاري الاختيار...</MediaHeroButton.Label>
        </MediaHeroButton>
      ) : null}
      {value && !busy ? (
        <MediaHeroButton
          variant="ghost"
          size="sm"
          className="rounded-form-field"
          onPress={() => {
            if (beforeEdit && !beforeEdit()) return;
            onChange(null);
            setError(undefined);
          }}
        >
          <MediaHeroButton.Label className="text-text-secondary">إزالة الصورة</MediaHeroButton.Label>
        </MediaHeroButton>
      ) : null}
      <FieldError isInvalid={Boolean(error)}>{error}</FieldError>
      <MediaSourceDialog
        visible={open}
        onClose={() => setOpen(false)}
        onSelect={selectSource}
        allowFiles={false}
        busy={busy}
        title="الصورة الشخصية"
        description="التقط صورة جديدة أو اختر صورة من المعرض"
      />
    </View>
  );
}

type SelectedMediaFile = {
  uri: string;
  fileName: string;
  mimeType?: string;
  size?: number;
  width?: number;
  height?: number;
  source: MediaSource;
};

type MediaPickerOptions = {
  allowMultiple?: boolean;
  squareCrop?: boolean;
  quality?: number;
};

async function pickMediaFromDevice(
  source: MediaSource,
  { allowMultiple = false, squareCrop = false, quality = 0.85 }: MediaPickerOptions = {},
): Promise<SelectedMediaFile[] | null> {
  if (source === 'files') {
    const result = await DocumentPicker.getDocumentAsync({
      type: '*/*',
      multiple: allowMultiple,
      copyToCacheDirectory: true,
    });
    if (result.canceled) return null;
    return result.assets.map((asset) => ({
      uri: asset.uri,
      fileName: asset.name,
      mimeType: asset.mimeType,
      size: asset.size,
      source,
    }));
  }

  if (source === 'camera') {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      throw new Error('يحتاج التطبيق إذن الكاميرا لالتقاط صورة. فعّل الإذن من إعدادات الجهاز.');
    }
  }

  const config: ImagePicker.ImagePickerOptions = {
    mediaTypes: ['images'],
    quality,
    allowsEditing: squareCrop,
    ...(squareCrop ? { aspect: [1, 1] as [number, number] } : {}),
    allowsMultipleSelection: source === 'gallery' && allowMultiple && !squareCrop,
  };
  const result =
    source === 'camera'
      ? await ImagePicker.launchCameraAsync(config)
      : await ImagePicker.launchImageLibraryAsync(config);
  if (result.canceled) return null;

  return result.assets.map((asset) => ({
    uri: asset.uri,
    fileName: asset.fileName ?? (source === 'camera' ? 'camera.jpg' : 'image.jpg'),
    mimeType: asset.mimeType ?? 'image/jpeg',
    size: asset.fileSize,
    width: asset.width,
    height: asset.height,
    source,
  }));
}

type MediaSource = 'camera' | 'gallery' | 'files';

type MediaSourceDialogProps = {
  visible: boolean;
  onClose: () => void;
  onSelect: (source: MediaSource) => void;
  allowFiles?: boolean;
  allowedSources?: readonly MediaSource[];
  videoMode?: boolean;
  title?: string;
  description?: string;
  busy?: boolean;
};

const mediaSourceOptions: { key: MediaSource; label: string; details: string; icon: OutlineIconName }[] = [
  {
    key: 'camera',
    label: 'التقاط صورة',
    details: 'التقط صورة جديدة باستخدام الكاميرا',
    icon: 'camera',
  },
  { key: 'gallery', label: 'اختيار من المعرض', details: 'اختر صورة من صور الجهاز', icon: 'images' },
  {
    key: 'files',
    label: 'اختيار ملف',
    details: 'صور الأشعة، PDF أو ملف محفوظ على الجهاز',
    icon: 'file',
  },
];

function MediaSourceDialog({
  visible,
  onClose,
  onSelect,
  allowFiles = true,
  allowedSources,
  videoMode = false,
  title = 'إضافة صورة أو ملف',
  description = 'اختر المصدر الذي يناسبك',
  busy = false,
}: MediaSourceDialogProps) {
  const { colors } = useAppTheme();

  return (
    <Dialog
      isOpen={visible}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay />
        <Dialog.Content className="mx-5 rounded-form-field bg-surface-default p-5">
          <View
            className="w-full flex-row items-start justify-between gap-3"
            style={{ direction: 'ltr' }}
          >
            <Dialog.Close variant="ghost" />
            <View className="min-w-0 flex-1 items-end gap-1">
              <Dialog.Title
                className="w-full font-ui-bold text-text-primary"
                style={{
                  textAlign: 'right',
                  writingDirection: 'rtl',
                  lineHeight: 30,
                  paddingTop: 3,
                }}
              >
                {title}
              </Dialog.Title>
              <Dialog.Description
                className="w-full font-ui-regular text-text-secondary"
                style={{ textAlign: 'right', writingDirection: 'rtl', lineHeight: 24 }}
              >
                {description}
              </Dialog.Description>
            </View>
          </View>
          <View className="mt-5 gap-2">
            {mediaSourceOptions
              .filter(
                (option) =>
                  (allowFiles || option.key !== 'files') &&
                  (!allowedSources || allowedSources.includes(option.key)),
              )
              .map((option) => (
                <MediaHeroButton
                  key={option.key}
                  variant="outline"
                  size="lg"
                  isDisabled={busy}
                  className="min-h-[72px] rounded-form-field border-border-subtle bg-surface-default"
                  onPress={() => onSelect(option.key)}
                  accessibilityLabel={
                    videoMode && option.key === 'camera' ? 'تسجيل فيديو' : option.label
                  }
                >
                  <View className="w-full flex-row items-center gap-3 px-1">
                    <View className="h-11 w-11 items-center justify-center rounded-form-field bg-action-subtle">
                      <OutlineIcon name={option.icon} size={23} color={colors.text.primary} />
                    </View>
                    <View className="min-w-0 flex-1 items-end gap-0.5">
                      <Typography.Paragraph
                        className="font-ui-semibold text-text-primary"
                        style={{ textAlign: 'right' }}
                      >
                        {option.label}
                      </Typography.Paragraph>
                      <Typography.Paragraph
                        type="body-sm"
                        className="font-ui-regular text-text-secondary"
                        style={{ textAlign: 'right' }}
                      >
                        {option.details}
                      </Typography.Paragraph>
                    </View>
                  </View>
                </MediaHeroButton>
              ))}
          </View>
          <MediaHeroButton
            variant="ghost"
            size="lg"
            className="mt-3 rounded-form-field"
            onPress={onClose}
            isDisabled={busy}
          >
            <MediaHeroButton.Label className="font-ui-semibold">إلغاء</MediaHeroButton.Label>
          </MediaHeroButton>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog>
  );
}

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


type Gender = 'female' | 'male';

function formatDate(date: Date): string {
  return [
    String(date.getDate()).padStart(2, '0'),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getFullYear()),
  ].join(' / ');
}

const MIN_DATE = new Date(1900, 0, 1);

type BrandedDateFieldProps = {
  value: Date;
  displayValue?: string;
  error?: string;
  onChange: (date: Date) => void;
};

/**
 * The visible trigger is HeroUI Input (read-only) for consistency with the
 * profile name field. The native datepicker is the platform date selection UI.
 */
function BrandedDateField({ value, displayValue, error, onChange }: BrandedDateFieldProps) {
  const [visible, setVisible] = useState(false);
  const [draft, setDraft] = useState(value);
  const { colors } = useAppTheme();
  const today = new Date();

  const open = () => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value,
        mode: 'date',
        minimumDate: MIN_DATE,
        maximumDate: today,
        onValueChange: (_event, selectedDate) => {
          onChange(selectedDate);
        },
      });
    } else {
      setDraft(value);
      setVisible(true);
    }
  };

  return (
    <TextField className="gap-2.5" isInvalid={Boolean(error)}>
      <Label className="self-end font-ui-semibold text-text-primary">تاريخ الميلاد</Label>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={displayValue ? 'تاريخ الميلاد ' + displayValue : 'اختر تاريخ الميلاد'}
        accessibilityHint="يفتح التقويم لاختيار اليوم والشهر والسنة"
        onPress={open}
        className="relative justify-center"
      >
        <Input
          editable={false}
          pointerEvents="none"
          variant="secondary"
          value={displayValue ?? ''}
          placeholder="اختر تاريخ الميلاد"
          className="h-14 rounded-form-field border border-border-default bg-surface-default pl-12 pr-4 font-ui-medium text-text-primary"
          placeholderColorClassName="text-text-placeholder"
          style={{ textAlign: 'right', writingDirection: displayValue ? 'ltr' : 'rtl' }}
        />
        <View pointerEvents="none" className="absolute left-4 h-8 w-8 items-center justify-center">
          <OutlineIcon
            name="calendar-days"
            size={21}
            color={colors.text.secondary}
            strokeWidth={1.9}
          />
        </View>
      </Pressable>
      <FieldError isInvalid={Boolean(error)}>{error}</FieldError>

      {Platform.OS === 'ios' ? (
        <Dialog isOpen={visible} onOpenChange={setVisible}>
          <Dialog.Portal>
            <Dialog.Overlay />
            <Dialog.Content className="mx-5 rounded-form-field p-5">
              <Dialog.Close variant="ghost" />
              <View className="mt-2 w-full items-end gap-1">
                <Dialog.Title
                  className="w-full font-ui-bold text-text-primary"
                  style={{ textAlign: 'right', writingDirection: 'rtl' }}
                >
                  تاريخ الميلاد
                </Dialog.Title>
                <Dialog.Description
                  className="w-full font-ui-regular text-text-secondary"
                  style={{ textAlign: 'right', writingDirection: 'rtl' }}
                >
                  اختر اليوم والشهر والسنة
                </Dialog.Description>
              </View>
              <DateTimePicker
                value={draft}
                mode="date"
                display="spinner"
                locale="ar_SY"
                minimumDate={MIN_DATE}
                maximumDate={today}
                onValueChange={(_event, selectedDate) => {
                  setDraft(selectedDate);
                }}
                style={{ height: 190, width: '100%' }}
              />
              <View className="mt-3 flex-row gap-3" style={{ direction: 'rtl' }}>
                <Button
                  variant="primary"
                  className="min-h-[48px] flex-1 rounded-form-field bg-action-primary"
                  onPress={() => {
                    onChange(draft);
                    setVisible(false);
                  }}
                >
                  <Button.Label className="font-ui-semibold text-text-on-action">
                    تأكيد
                  </Button.Label>
                </Button>
                <Button
                  variant="outline"
                  className="min-h-[48px] flex-1 rounded-form-field"
                  onPress={() => setVisible(false)}
                >
                  <Button.Label className="font-ui-semibold">إلغاء</Button.Label>
                </Button>
              </View>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog>
      ) : null}
      <Typography.Paragraph
        type="body-sm"
        className="font-ui-regular text-text-secondary"
        style={{ textAlign: 'right', writingDirection: 'rtl' }}
      >
        تاريخ الميلاد يساعدنا على تجهيز ملفك الطبي.
      </Typography.Paragraph>
    </TextField>
  );
}

export default function ProfileSetupScreen() {
  const router = useRouter();
  const { returnTo } = useLocalSearchParams<{ returnTo?: string }>();
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [gender, setGender] = useState<Gender>('male');
  const [selectedDate, setSelectedDate] = useState(new Date(1994, 7, 12));
  const [submitting, setSubmitting] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const { location } = usePreferredLocation();
  const { colors } = useAppTheme();
  const { photo, setPhoto } = useProfilePhoto();

  const area = location?.label ?? '';
  const valid =
    name.trim().length >= 2 && Boolean(birthDate) && Boolean(gender) && area.trim().length >= 2;

  const save = async () => {
    if (submitting) return;
    setAttempted(true);
    if (!valid) return;

    setSubmitting(true);
    try {
      // Mock-first screen: profile persistence will be attached to the approved API.
      await Promise.resolve();
      router.replace(resolveSafeReturnTo(returnTo));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-surface-canvas" style={{ flex: 1 }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding" enabled={Platform.OS === 'ios'}>
        <KeyboardResponsiveScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="mx-auto w-full max-w-[430px] px-6 pb-8 pt-6" style={{ flexGrow: 1 }}>
            <View className="flex-row items-center justify-between" style={{ direction: 'ltr' }}>
              <BrandLogo size={32} />
              <AuthBackButton
                onPress={() => {
                  if (router.canGoBack()) router.back();
                  else router.replace({ pathname: '/auth/phone', params: { mode: 'register' } });
                }}
              />
            </View>

            <View className="mt-10 gap-3">
              <Typography.Heading
                type="h1"
                className="font-ui-bold text-text-primary"
                style={{
                  textAlign: 'right',
                  writingDirection: 'rtl',
                  lineHeight: 55,
                  paddingTop: 11,
                  paddingBottom: 7,
                  includeFontPadding: true,
                }}
              >
                أكمل ملفك الأساسي
              </Typography.Heading>
              <Typography.Paragraph
                className="font-ui-regular text-text-secondary"
                style={{
                  textAlign: 'right',
                  writingDirection: 'rtl',
                  lineHeight: 30,
                  paddingTop: 5,
                  paddingBottom: 2,
                  includeFontPadding: true,
                }}
              >
                هالمعلومات الأساسية بتساعدنا نجهّز حجوزاتك ونخصّص تجربتك.
              </Typography.Paragraph>
            </View>

            <View
              className="mt-7 flex-row items-center justify-end gap-3"
              style={{ direction: 'ltr' }}
            >
              <View className="flex-1 items-end gap-1">
                <Typography.Paragraph
                  className="font-ui-semibold text-text-primary"
                  style={{ textAlign: 'right', writingDirection: 'rtl' }}
                >
                  صورة شخصية (اختيارية)
                </Typography.Paragraph>
                <Typography.Paragraph
                  type="body-sm"
                  className="font-ui-regular text-text-secondary"
                  style={{ textAlign: 'right', writingDirection: 'rtl' }}
                >
                  بتقدر تضيفها لاحقاً من حسابك.
                </Typography.Paragraph>
              </View>
              <EditableProfileAvatar value={photo} onChange={setPhoto} />
            </View>

            <View className="mt-8 gap-6">
              <TextField isRequired isInvalid={attempted && name.trim().length < 2}>
                <Label className="mb-2 self-end font-ui-semibold text-text-primary">
                  الاسم الكامل
                </Label>
                <Input
                  value={name}
                  onChangeText={setName}
                  placeholder="الاسم الكامل"
                  autoComplete="name"
                  returnKeyType="done"
                  variant="secondary"
                  className="h-14 rounded-form-field border border-border-default bg-surface-default px-4 font-ui-medium text-text-primary focus:border-action-primary"
                  placeholderColorClassName="text-text-placeholder"
                  style={{ textAlign: 'right', writingDirection: 'rtl' }}
                />
                <FieldError>أدخل الاسم الكامل، حرفين على الأقل.</FieldError>
              </TextField>

              <BrandedDateField
                value={selectedDate}
                displayValue={birthDate}
                error={attempted && !birthDate ? 'اختر تاريخ الميلاد.' : undefined}
                onChange={(date) => {
                  setSelectedDate(date);
                  setBirthDate(formatDate(date));
                }}
              />

              <View className="gap-3">
                <Label className="self-end font-ui-semibold text-text-primary">الجنس</Label>
                <RadioGroup
                  value={gender}
                  onValueChange={(next) => {
                    if (next === 'male' || next === 'female') setGender(next);
                  }}
                  className="flex-row gap-3"
                  style={{ direction: 'rtl' }}
                >
                  {(
                    [
                      { value: 'male', label: 'ذكر', icon: 'mars' },
                      { value: 'female', label: 'أنثى', icon: 'venus' },
                    ] as const
                  ).map(({ value, label, icon }) => {
                    const selected = gender === value;
                    return (
                      <RadioGroup.Item
                        key={value}
                        value={value}
                        className={
                          'min-h-[124px] flex-1 items-center justify-center rounded-form-field border px-3 py-3 ' +
                          (selected
                            ? 'border-action-primary bg-action-subtle'
                            : 'border-border-default bg-surface-default')
                        }
                      >
                        <View className="items-center justify-center gap-2.5">
                          <View className="relative">
                            <Avatar
                              size="lg"
                              variant="soft"
                              color={selected ? 'accent' : 'default'}
                            >
                              <Avatar.Fallback>
                                <OutlineIcon
                                  name="user-round"
                                  size={26}
                                  color={colors.text.primary}
                                  strokeWidth={1.8}
                                />
                              </Avatar.Fallback>
                            </Avatar>
                            <View className="absolute -bottom-1 -right-2 h-7 w-7 items-center justify-center rounded-full border border-border-subtle bg-surface-default">
                              <OutlineIcon
                                name={icon}
                                size={16}
                                color={selected ? colors.text.primary : colors.text.secondary}
                                strokeWidth={2}
                              />
                            </View>
                          </View>
                          <Typography.Paragraph
                            className={
                              selected
                                ? 'font-ui-semibold text-text-primary'
                                : 'font-ui-medium text-text-secondary'
                            }
                            style={{ textAlign: 'center', writingDirection: 'rtl' }}
                          >
                            {label}
                          </Typography.Paragraph>
                        </View>
                      </RadioGroup.Item>
                    );
                  })}
                </RadioGroup>
              </View>

              <View className="gap-2.5">
                <Label className="self-end font-ui-semibold text-text-primary">المنطقة</Label>
                <TextField>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={area ? 'تغيير المنطقة: ' + area : 'اختر مدينتك أو منطقتك'}
                    accessibilityHint="يفتح صفحة البحث عن المدن والمناطق"
                    className="relative justify-center"
                    onPress={() => router.push('/location-picker')}
                  >
                    <Input
                      editable={false}
                      pointerEvents="none"
                      variant="secondary"
                      value={area}
                      placeholder="اختر مدينتك أو منطقتك"
                      className="h-14 rounded-form-field border border-border-default bg-surface-default pl-12 pr-4 font-ui-medium text-text-primary"
                      placeholderColorClassName="text-text-placeholder"
                      style={{ textAlign: 'right', writingDirection: 'rtl' }}
                    />
                    <View
                      pointerEvents="none"
                      className="absolute left-4 h-8 w-8 items-center justify-center"
                    >
                      <OutlineIcon name="map-pin" size={20} color={colors.action.primary} />
                    </View>
                  </Pressable>
                </TextField>
                <FieldError isInvalid={attempted && area.trim().length < 2}>
                  حدد منطقتك للمتابعة.
                </FieldError>
                <Typography.Paragraph
                  type="body-sm"
                  className="font-ui-regular text-text-secondary"
                  style={{ textAlign: 'right', writingDirection: 'rtl' }}
                >
                  بتقدر تغيّر منطقتك بأي وقت من الحساب.
                </Typography.Paragraph>
              </View>
            </View>

            <View className="mt-auto min-h-8" />

            <View className="mt-8 gap-3">
              <Button
                variant="primary"
                size="lg"
                isDisabled={submitting}
                className="min-h-[52px] rounded-form-field bg-action-primary"
                onPress={() => void save()}
              >
                <Button.Label className="font-ui-semibold text-text-on-action">
                  {submitting ? 'جاري الحفظ...' : 'حفظ والمتابعة'}
                </Button.Label>
              </Button>
              <Typography.Paragraph
                type="body-sm"
                className="font-ui-regular text-text-secondary"
                style={{ textAlign: 'center', writingDirection: 'rtl' }}
              >
                بتقدر تكمل بقية معلوماتك لاحقاً من ملفك الشخصي.
              </Typography.Paragraph>
            </View>
          </View>
        </KeyboardResponsiveScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
