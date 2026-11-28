import { useRouter } from 'expo-router';
import { AppHeader } from '@/shared/components/navigation';
import { useAppTheme } from '@/shared/theme/use-app-theme';
import { cn } from '@/shared/utils/cn';
import { ReadStateBoundary, Screen, AppText, AppIcon, type AppIconName } from '@/shared/components/ui';
import { Pressable, ScrollView, View } from 'react-native';
import { useMockScenario } from '@/shared/state/scenario-store';
import { PATIENT_TAB_BAR_HEIGHT } from '@/shared/components/navigation/patient-tab-metrics';
import { EditableProfileAvatar } from '@/shared/components/media/editable-profile-avatar';
import { useProfilePhoto } from '@/shared/state/profile-photo-store';
import { useAccountDetails } from '@/shared/state/account-details-store';
import { useAuthSession } from '@/shared/state/auth-session-store';

/** Same fixed app header as Home, Discover and My Care. */
function ProfileAccountHeader() {
  return <AppHeader variant="primary" title="حسابي" />;
}

function Shortcut({
  label,
  icon,
  onPress,
}: {
  label: string;
  icon: AppIconName;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="min-h-[75px] min-w-0 flex-1 items-center justify-center gap-2 rounded-[14px] border border-border-subtle bg-surface-default px-2 py-3"
    >
      <AppIcon name={icon} size={22} tone="action" />
      <AppText variant="label" className="font-ui-semibold" numberOfLines={1} align="center">
        {label}
      </AppText>
    </Pressable>
  );
}
function ProfileShortcuts() {
  const router = useRouter();
  return (
    <View className="flex-row-reverse gap-2">
      <Shortcut
        label="أفراد الأسرة"
        icon={{ ios: 'person.2.fill', android: 'group', web: 'group' }}
        onPress={() => router.push('/profile/family')}
      />
      <Shortcut
        label="المفضلة"
        icon={{ ios: 'heart.fill', android: 'favorite', web: 'favorite' }}
        onPress={() => router.push('/discover/favorites')}
      />
      <Shortcut
        label="معلوماتي الصحية"
        icon={{ ios: 'heart.text.square', android: 'monitor_heart', web: 'monitor_heart' }}
        onPress={() => router.push('/profile/health')}
      />
    </View>
  );
}

function ProfileMenuCard({
  title,
  description,
  icon,
  onPress,
  danger = false,
  first = false,
}: {
  title: string;
  description?: string;
  icon: AppIconName;
  onPress: () => void;
  danger?: boolean;
  first?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      className={cn(
        'min-h-[58px] flex-row-reverse items-center gap-3 px-3 py-3',
        !first && 'border-t border-border-subtle',
      )}
      onPress={onPress}
    >
      <View
        className={cn(
          'h-9 w-9 shrink-0 items-center justify-center rounded-[11px]',
          danger ? 'bg-tone-danger-fill' : 'bg-action-subtle',
        )}
      >
        <AppIcon name={icon} size={19} tone={danger ? 'danger' : 'action'} />
      </View>
      <View className="min-w-0 flex-1 items-end gap-0.5">
        <AppText
          align="right"
          variant="label"
          className={cn('font-ui-semibold', danger && 'text-tone-danger-text')}
          numberOfLines={1}
        >
          {title}
        </AppText>
        {description ? (
          <AppText
            align="right"
            variant="caption"
            className="text-content-secondary"
            numberOfLines={2}
          >
            {description}
          </AppText>
        ) : null}
      </View>
      <AppIcon
        name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }}
        size={17}
        tone="secondary"
      />
    </Pressable>
  );
}

function ProfileAppearanceSettings() {
  const router = useRouter();
  const { scheme } = useAppTheme();
  return (
    <ProfileMenuCard
      title="المظهر"
      description={'المظهر الحالي: ' + (scheme === 'dark' ? 'داكن' : 'فاتح')}
      icon={{ ios: 'paintbrush', android: 'palette', web: 'palette' }}
      onPress={() => router.push('/profile/appearance')}
    />
  );
}

function MenuGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="gap-2.5">
      <AppText align="right" variant="heading-4">
        {title}
      </AppText>
      <View className="overflow-hidden rounded-[15px] border border-border-subtle bg-surface-default">
        {children}
      </View>
    </View>
  );
}

function ProfileMenuSection() {
  const router = useRouter();
  return (
    <View className="mt-5 gap-5">
      <MenuGroup title="الخصوصية والأمان">
        <ProfileMenuCard
          first
          title="إدارة حسابك"
          description="عرض وتعديل معلومات الملف الشخصي"
          icon={{ ios: 'person.crop.circle', android: 'manage_accounts', web: 'manage_accounts' }}
          onPress={() => router.push('/profile/info')}
        />
        <ProfileMenuCard
          title="الحساب والأمان"
          description="حماية الحساب والجلسات"
          icon={{ ios: 'shield.lefthalf.filled', android: 'security', web: 'security' }}
          onPress={() => router.push('/profile/security')}
        />
        <ProfileMenuCard
          title="الخصوصية والموافقات"
          description="التحكم في مشاركة البيانات"
          icon={{ ios: 'hand.raised.fill', android: 'privacy_tip', web: 'privacy_tip' }}
          onPress={() => router.push('/profile/privacy')}
        />
        <ProfileMenuCard
          title="بياناتي"
          description="الحصول على نسخة من بياناتك"
          icon={{ ios: 'externaldrive', android: 'storage', web: 'storage' }}
          onPress={() => router.push('/profile/data')}
        />
      </MenuGroup>

      <MenuGroup title="إعدادات التطبيق">
        <ProfileMenuCard
          first
          title="التفضيلات والإشعارات"
          description="تذكير المواعيد وتحديثات العلاج"
          icon={{ ios: 'slider.horizontal.3', android: 'tune', web: 'tune' }}
          onPress={() => router.push('/profile/settings')}
        />
        <ProfileAppearanceSettings />
      </MenuGroup>

      <MenuGroup title="المساعدة">
        <ProfileMenuCard
          first
          title="المساعدة والدعم"
          description="الأسئلة والمشكلات وطلبات الدعم"
          icon={{ ios: 'questionmark.circle', android: 'help_outline', web: 'help_outline' }}
          onPress={() => router.push('/support')}
        />
      </MenuGroup>

    </View>
  );
}

export default function ProfileScreen() {
  const getSurfaceState = useMockScenario((state) => state.getSurfaceState);
  useMockScenario((state) => state.scenarioId);
  const { photo, setPhoto } = useProfilePhoto();
  const { name } = useAccountDetails();
  const { isAuthenticated } = useAuthSession();

  return (
    <Screen contentClassName="px-0 py-0" header={<ProfileAccountHeader />}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerClassName="mx-auto w-full max-w-[430px] gap-2 px-4 pt-5"
        contentContainerStyle={{ paddingBottom: PATIENT_TAB_BAR_HEIGHT + 44 }}
        showsVerticalScrollIndicator={false}
      >
        <ReadStateBoundary
          state={getSurfaceState('profile')}
          emptyTitle="بيانات الحساب غير متاحة"
          permissionTitle="بيانات الحساب غير متاحة"
        >
          <View className="items-center gap-2 pb-3">
            <EditableProfileAvatar
              value={isAuthenticated ? photo : null}
              onChange={setPhoto}
            />
            <AppText align="center" variant="heading-4" className="font-ui-bold">
              {isAuthenticated ? name : 'حساب الزائر'}
            </AppText>
          </View>
          <ProfileShortcuts />
          <ProfileMenuSection />
        </ReadStateBoundary>
      </ScrollView>
    </Screen>
  );
}
