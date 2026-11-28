import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { ProfileScreenShell } from '@/shared/components/profile/profile-screen-shell';
import { AppText } from '@/shared/components/ui';

import { useAppDirection } from '@/shared/utils/app-direction';
import { cn } from '@/shared/utils/cn';

interface SettingsToggleRowProps {
  title: string;
  description: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}

function SettingsToggleRow({
  title,
  description,
  value,
  onValueChange,
}: SettingsToggleRowProps) {
  const { rowClassName } = useAppDirection();

  return (
    <Pressable
      accessibilityLabel={title}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      className="px-4 py-3.5 active:bg-surface-subtle"
      onPress={() => onValueChange(!value)}
    >
      <View className={cn('items-center gap-4', rowClassName)}>
        <View className="min-w-0 flex-1">
          <AppText variant="body-strong">{title}</AppText>
          <AppText className="mt-0.5 text-content-secondary" variant="caption">
            {description}
          </AppText>
        </View>

        <View
          className={cn(
            'h-7 w-12 justify-center rounded-full p-0.5',
            value
              ? 'items-end bg-action-primary'
              : 'items-start border border-border-default bg-surface-subtle',
          )}
        >
          <View className="h-6 w-6 rounded-full border border-border-subtle bg-surface-default" />
        </View>
      </View>
    </Pressable>
  );
}

export default function SettingsScreen() {
  const [reminders, setReminders] = useState(true);
  const [careUpdates, setCareUpdates] = useState(true);
  const [accountUpdates, setAccountUpdates] = useState(false);

  return (
    <ProfileScreenShell
      eyebrow="حسابي"
      title="التفضيلات والإشعارات"
      description="اختار التنبيهات اللي بتهمك."
    >
      <View className="gap-3">
        <AppText align="right" variant="heading-4">
          إشعاراتي
        </AppText>
        <View className="overflow-hidden rounded-[15px] border border-border-subtle bg-surface-default">
          <SettingsToggleRow
            title="تذكير المواعيد"
            description="تذكير قبل موعد الزيارة"
            value={reminders}
            onValueChange={setReminders}
          />
          <View className="h-px bg-border-subtle" />
          <SettingsToggleRow
            title="تحديثات العلاج"
            description="معلومات عن مراحل العلاج والمتابعة"
            value={careUpdates}
            onValueChange={setCareUpdates}
          />
          <View className="h-px bg-border-subtle" />
          <SettingsToggleRow
            title="تحديثات الحساب"
            description="تنبيهات الحساب والتفويضات"
            value={accountUpdates}
            onValueChange={setAccountUpdates}
          />
        </View>
        <AppText align="right" variant="caption" className="text-content-secondary">
          تفضيلات العرض قابلة للتعديل من هون، والتنبيهات بتعتمد على إعدادات النظام والموافقة على
          الإشعارات.
        </AppText>
      </View>
    </ProfileScreenShell>
  );
}
