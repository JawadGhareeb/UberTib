

import { useRef, useState, type PropsWithChildren } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import type { AssessmentPatient } from '@/shared/state/assessment-session-provider';
import { Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { Accordion, BottomSheet, Button as NavigationHeroButton } from 'heroui-native';
import {
  useHealthNotes,
  healthNoteTypes,
  healthNoteTypeLabel,
  type HealthNote,
  type HealthNoteType,
} from '@/shared/state/health-notes-store';

import { AppIcon, AppText, Button, ReadStateBoundary, Screen, TextField } from '@/shared/components/ui';
import type { AppIconName } from '@/shared/components/ui/app-icon';
import { useMockScenario } from '@/shared/state/scenario-store';
import { useAppTheme } from '@/shared/theme/use-app-theme';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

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


// Local styling and direction utilities.
function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}


// Local display fixture.
const activePatientName = 'أحمد خالد';

/** Presentation fixtures are consistent throughout this mock assessment; they are not medical records. */
const ASSESSMENT_PATIENT_FIXTURES: Record<'self' | 'adam' | 'nour', { name: string; age: number; note: string }> = {
  self: { name: 'أحمد خالد', age: 34, note: 'أنا شخصياً' },
  adam: { name: 'سارة خالد', age: 8, note: 'ابنتي' },
  nour: { name: 'نور الخطيب', age: 17, note: 'ابنتي' },
};

function ReferenceHeader({
  title,
  icon,
  onAction,
  actionLabel,
}: {
  title: string;
  icon: AppIconName;
  onAction?: () => void;
  actionLabel?: string;
}) {
  const router = useRouter();
  return (
    <View className="h-[62px] flex-row-reverse items-center justify-between bg-surface-default px-4">
      <AuthBackButton
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/profile'))}
      />
      <AppText
        align="center"
        className="min-w-0 flex-1 px-2 font-ui-bold"
        numberOfLines={1}
        variant="heading-4"
      >
        {title}
      </AppText>
      {onAction ? (
        <Pressable
          accessibilityLabel={actionLabel ?? title}
          accessibilityRole="button"
          className="h-11 w-11 items-center justify-center rounded-full bg-action-subtle"
          hitSlop={4}
          onPress={onAction}
        >
          <AppIcon name={icon} size={21} tone="action" />
        </Pressable>
      ) : (
        <View className="h-11 w-11 items-center justify-center rounded-full bg-action-subtle">
          <AppIcon name={icon} size={21} tone="action" />
        </View>
      )}
    </View>
  );
}

function ReferenceCard({ children, className }: PropsWithChildren<{ className?: string }>) {
  return (
    <View
      className={cn('rounded-[14px] border border-border-subtle bg-surface-default p-3', className)}
    >
      {children}
    </View>
  );
}

function ReferenceIcon({
  icon,
  warm = false,
  info = false,
  size = 36,
  round = false,
  surface = false,
}: {
  icon: AppIconName;
  warm?: boolean;
  info?: boolean;
  size?: number;
  round?: boolean;
  surface?: boolean;
}) {
  return (
    <View
      className={cn(
        'shrink-0 items-center justify-center',
        round ? 'rounded-full' : 'rounded-[11px]',
        warm
          ? 'bg-tone-warning-fill'
          : info
            ? 'bg-tone-info-fill'
            : surface
              ? 'bg-surface-default'
              : 'bg-action-subtle',
      )}
      style={{ height: size, width: size }}
    >
      <AppIcon
        name={icon}
        size={Math.round(size * 0.52)}
        tone={warm ? 'warning' : info ? 'info' : 'action'}
      />
    </View>
  );
}

function HealthNoteForm({
  type, description, onTypeChange, onDescriptionChange, onSave, onCancel, isEditing = false,
}: {
  type: HealthNoteType | null;
  description: string;
  onTypeChange: (value: HealthNoteType) => void;
  onDescriptionChange: (value: string) => void;
  onSave: () => void;
  onCancel?: () => void;
  isEditing?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const { height } = useWindowDimensions();
  return (
    <View className="gap-3">
      <View className="gap-2">
        <AppText align="right" variant="label" className="font-ui-semibold">نوع المعلومة الصحية</AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="اختر نوع المعلومة الصحية"
          onPress={() => setOpen(true)}
          className="h-14 w-full flex-row-reverse items-center justify-between rounded-form-field border border-border-default bg-surface-default px-4"
        >
          <AppText align="right" className="flex-1 font-ui-medium">
            {healthNoteTypes.find((item) => item.value === type)?.label ?? 'اختر النوع (مثل: حساسية)'}
          </AppText>
          <AppIcon name={{ ios: 'chevron.down', android: 'keyboard_arrow_down', web: 'keyboard_arrow_down' }} size={19} tone="secondary" />
        </Pressable>
      </View>
      <BottomSheet isOpen={open} onOpenChange={setOpen}>
        <BottomSheet.Portal>
          <BottomSheet.Overlay />
          <BottomSheet.Content contentContainerClassName="gap-3 bg-surface-default px-4 pb-8 pt-3">
            <View className="min-h-[44px] flex-row-reverse items-center justify-between">
              <BottomSheet.Title className="font-ui-semibold text-content-primary">اختر نوع المعلومة الصحية</BottomSheet.Title>
              <BottomSheet.Close />
            </View>
            <ScrollView nestedScrollEnabled keyboardShouldPersistTaps="always" style={{ maxHeight: height * 0.54 }}>
              <View className="gap-1">
                {healthNoteTypes.map((option) => (
                  <Pressable
                    key={option.value}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: type === option.value }}
                    onPress={() => { onTypeChange(option.value); setOpen(false); }}
                    className="min-h-[50px] flex-row-reverse items-center justify-between border-b border-border-subtle px-3 py-2"
                  >
                    <AppText align="right" className="flex-1 font-ui-medium">{option.label}</AppText>
                    {type === option.value ? <AppIcon name={{ ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }} size={19} tone="action" /> : null}
                  </Pressable>
                ))}
              </View>
            </ScrollView>
          </BottomSheet.Content>
        </BottomSheet.Portal>
      </BottomSheet>
      <TextField
        label="شرح المعلومة الصحية" multiline maxLength={500}
        value={description} onChangeText={onDescriptionChange}
        placeholder="مثال: عند تناول البروفين تظهر لدي أعراض حساسية"
        helperText="اكتب المعلومة بشكل واضح ليسهل عليك مراجعتها لاحقاً."
      />
      <AppText align="right" variant="caption" className="text-content-secondary">
        تُحفظ هذه الملاحظات مؤقتاً خلال جلسة التطبيق، ولا تُرسل إلى الطبيب تلقائياً.
      </AppText>
      <Button label={isEditing ? 'حفظ التعديل' : 'إضافة المعلومة'} disabled={!type || !description.trim()} onPress={onSave} />
      {onCancel ? <Button label="إلغاء" variant="outline" onPress={onCancel} /> : null}
    </View>
  );
}

function HealthNoteList({
  notes,
  onEdit,
  onDelete,
}: {
  notes: HealthNote[];
  onEdit: (note: HealthNote) => void;
  onDelete: (id: string) => void;
}) {
  if (!notes.length) return null;
  return (
    <View className="gap-2">
      <AppText align="right" variant="label" className="font-ui-bold">
        معلومات أضفتها ({notes.length})
      </AppText>
      {notes.map((note) => (
        <View
          key={note.id}
          className="gap-2 rounded-[12px] border border-border-subtle bg-surface-default p-3"
        >
          <AppText align="right" variant="label" className="font-ui-bold text-content-link">
            {healthNoteTypeLabel(note.type)}
          </AppText>
          <AppText align="right" variant="label">
            {note.description}
          </AppText>
          <View className="flex-row-reverse items-center gap-2">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={'تعديل ' + healthNoteTypeLabel(note.type)}
              className="min-h-[39px] items-center justify-center rounded-[9px] bg-action-subtle px-4"
              onPress={() => onEdit(note)}
            >
              <AppText variant="caption" className="font-ui-semibold text-content-link">
                تعديل
              </AppText>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={'حذف ' + healthNoteTypeLabel(note.type)}
              className="min-h-[39px] items-center justify-center rounded-[9px] bg-surface-subtle px-4"
              onPress={() => onDelete(note.id)}
            >
              <AppText variant="caption">حذف</AppText>
            </Pressable>
          </View>
        </View>
      ))}
    </View>
  );
}

type HealthSection = {
  id: string;
  title: string;
  summary: string;
  facts: string[];
  icon: AppIconName;
  tone?: 'warning' | 'info' | 'primary';
};

/** Demo content is local. The backend owns the future patient/assessment health snapshots. */
const sections: HealthSection[] = [
  {
    id: 'allergy',
    title: 'الحساسيات',
    summary: 'بنسلين — طفح جلدي سابق',
    facts: ['بنسلين — طفح جلدي سابق'],
    icon: { ios: 'shield.lefthalf.filled', android: 'health_and_safety', web: 'health_and_safety' },
    tone: 'warning',
  },
  {
    id: 'medicine',
    title: 'الأدوية الحالية',
    summary: 'لا توجد أدوية يومية',
    facts: ['لا توجد أدوية يومية مسجلة'],
    icon: { ios: 'pills.fill', android: 'medication', web: 'medication' },
  },
  {
    id: 'conditions',
    title: 'الحالات الهامة والنشطة',
    summary: 'لا توجد حالات مسجلة',
    facts: ['لا توجد حالات نشطة مسجلة'],
    icon: { ios: 'waveform.path.ecg', android: 'monitor_heart', web: 'monitor_heart' },
  },
  {
    id: 'operations',
    title: 'العمليات والإجراءات السابقة',
    summary: '2018 — استئصال زائدة',
    facts: ['2018 — استئصال زائدة', 'علاج جذور سابق — 2022'],
    icon: { ios: 'cross.case.fill', android: 'medical_services', web: 'medical_services' },
  },
  {
    id: 'dental',
    title: 'التيجان والجسور والزراعات وعلاج الجذور والأطقم',
    summary: 'آخر إجراء منذ 8 أشهر',
    facts: [
      '2022 — علاج جذور للضرس سفلي أيسر',
      '2023 — تاج خزفي أمامي علوي',
      'لا جسور أو زرعات أو أطقم حسب الملف',
    ],
    icon: { ios: 'cross.circle', android: 'health_and_safety', web: 'health_and_safety' },
    tone: 'primary',
  },
  {
    id: 'injury',
    title: 'إصابات أو رضوض الأسنان',
    summary: 'لا توجد إصابات مسجلة',
    facts: ['لا توجد إصابات مسجلة'],
    icon: { ios: 'bandage.fill', android: 'healing', web: 'healing' },
  },
  {
    id: 'media',
    title: 'الصور والسجلات السابقة',
    summary: 'صورة بانورامية سابقة',
    facts: ['2022 صورة بانورامية — متوفرة للعرض'],
    icon: { ios: 'photo.on.rectangle', android: 'photo_library', web: 'photo_library' },
    tone: 'info',
  },
];

function HealthCategory({ section }: { section: HealthSection }) {
  return (
    <Accordion.Item value={section.id}>
      <Accordion.Trigger className="min-h-[66px] flex-row-reverse items-center gap-3 px-3 py-2.5">
        <ReferenceIcon icon={section.icon} warm={section.tone === 'warning'} size={37} />
        <View className="min-w-0 flex-1 items-end gap-1">
          <AppText align="right" variant="label" className="font-ui-semibold" numberOfLines={2}>
            {section.title}
          </AppText>
          <AppText
            align="right"
            variant="caption"
            className="text-content-secondary"
            numberOfLines={2}
          >
            {section.summary}
          </AppText>
        </View>
        <Accordion.Indicator />
      </Accordion.Trigger>
      <Accordion.Content className="px-4 pb-4">
        <View className="gap-2 rounded-[11px] bg-surface-subtle px-3 py-3">
          {section.facts.map((fact) => (
            <AppText key={fact} align="right" variant="label" className="text-content-secondary">
              {fact}
            </AppText>
          ))}
        </View>
      </Accordion.Content>
    </Accordion.Item>
  );
}

export default function PatientHealthInformationScreen() {
  const router = useRouter();
  const { assessmentPatient } = useLocalSearchParams<{ assessmentPatient?: string }>();
  const assessmentPerson =
    assessmentPatient === 'self' || assessmentPatient === 'adam' || assessmentPatient === 'nour'
      ? ASSESSMENT_PATIENT_FIXTURES[assessmentPatient as AssessmentPatient]
      : undefined;
  const getSurfaceState = useMockScenario((state) => state.getSurfaceState);
  useMockScenario((state) => state.scenarioId);
  const [editing, setEditing] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const [draftNote, setDraftNote] = useState('');
  const [draftType, setDraftType] = useState<HealthNoteType | null>(null);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const { getNotes, saveNote, deleteNote } = useHealthNotes();
  const activePatientId =
    assessmentPatient === 'adam' || assessmentPatient === 'nour' ? assessmentPatient : 'self';
  const notes = getNotes(activePatientId);
  const startEditing = (note?: HealthNote) => {
    setDraftType(note?.type ?? null);
    setDraftNote(note?.description ?? '');
    setEditingNoteId(note?.id ?? null);
    setEditing(true);
  };
  const saveHealthNote = () => {
    if (!draftType || !draftNote.trim()) return;
    saveNote(activePatientId, {
      ...(editingNoteId ? { id: editingNoteId } : {}),
      type: draftType,
      description: draftNote,
    });
    setEditing(false);
    setDraftType(null);
    setDraftNote('');
    setEditingNoteId(null);
  };
  const stopEditing = () => {
    setEditing(false);
    setDraftType(null);
    setDraftNote('');
    setEditingNoteId(null);
  };
  // The account mock health screen cannot impersonate another selected patient's record.
  if (assessmentPerson) {
    return (
      <Screen contentClassName="px-0 py-0">
        <ReferenceHeader
          title="معلومات المريض الصحية"
          icon={{ ios: 'heart.text.square', android: 'monitor_heart', web: 'monitor_heart' }}
        />
        <ScrollView
          contentContainerClassName="mx-auto w-full max-w-[430px] gap-3 px-4 pb-28 pt-3"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="flex-row-reverse items-center gap-3 rounded-[15px] bg-action-subtle p-3">
            <View className="h-11 w-11 items-center justify-center rounded-full bg-surface-default">
              <AppIcon
                name={{ ios: 'person.fill', android: 'person', web: 'person' }}
                tone="action"
                size={22}
              />
            </View>
            <View className="min-w-0 flex-1 items-end gap-1">
              <AppText variant="label" className="font-ui-bold">
                {assessmentPerson.name}
              </AppText>
              <AppText variant="caption" className="text-content-secondary">
                {assessmentPerson.age} سنة · المريض الذي اخترته للتقييم
              </AppText>
            </View>
          </View>
          <View className="gap-2 rounded-[15px] border border-border-subtle bg-surface-default p-4">
            <AppText align="right" variant="heading-4" className="font-ui-bold">
              معلومات المريض الصحية
            </AppText>
            <AppText align="right" variant="caption" className="text-content-secondary">
              الملاحظات التي تضيفها هنا تخص المريض المختار فقط. البيانات التجريبية ليست ملفاً طبياً
              معتمداً.
            </AppText>
          </View>
          <HealthNoteList
            notes={notes}
            onEdit={startEditing}
            onDelete={(id) => deleteNote(activePatientId, id)}
          />
          {editing ? (
            <View className="rounded-[15px] border border-border-subtle bg-surface-default p-4">
              <HealthNoteForm
                type={draftType}
                description={draftNote}
                onTypeChange={setDraftType}
                onDescriptionChange={setDraftNote}
                onSave={saveHealthNote}
                onCancel={stopEditing}
                isEditing={Boolean(editingNoteId)}
              />
            </View>
          ) : (
            <Button label="إضافة معلومة صحية" onPress={() => startEditing()} />
          )}
          <Button label="العودة لمراجعة معلومات المريض" onPress={() => router.back()} />
        </ScrollView>
      </Screen>
    );
  }

  return (
    <Screen contentClassName="px-0 py-0">
      <ReferenceHeader
        title="معلوماتي الصحية"
        icon={{ ios: 'pencil', android: 'edit', web: 'edit' }}
        onAction={() => startEditing()}
        actionLabel="تحديث ملف الصحة والأسنان"
      />
      <ScrollView
        ref={scrollRef}
        contentContainerClassName="mx-auto w-full max-w-[430px] px-4 pb-24 pt-1"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <ReadStateBoundary
          state={getSurfaceState('profile')}
          emptyTitle="لا توجد بيانات صحية"
          permissionTitle="الملف الصحي غير متاح"
        >
          <View className="min-h-[64px] flex-row-reverse items-center gap-2 rounded-[14px] bg-action-subtle px-3 py-2">
            <ReferenceIcon
              icon={{ ios: 'heart.text.square.fill', android: 'favorite', web: 'favorite' }}
              warm
              round
              size={42}
            />
            <View className="min-w-0 flex-1 items-end">
              <AppText align="right" className="font-ui-bold" variant="label">
                {activePatientName}
              </AppText>
              <AppText
                align="right"
                className="text-content-secondary"
                style={{ fontSize: 9.5, lineHeight: 16 }}
                variant="caption"
              >
                ملف الصحة والأسنان
              </AppText>
            </View>
          </View>

          <Accordion
            selectionMode="multiple"
            variant="default"
            className="mt-3 overflow-hidden rounded-[15px] border border-border-subtle bg-surface-default"
          >
            {sections.map((section) => (
              <HealthCategory key={section.id} section={section} />
            ))}
          </Accordion>

          <View className="mt-[6px] rounded-[12px] bg-tone-warning-fill px-3 py-[10px]">
            <View className="flex-row-reverse items-center gap-2">
              <AppIcon
                name={{ ios: 'square.and.arrow.up', android: 'upload_file', web: 'upload_file' }}
                size={17}
                tone="warning"
              />
              <View className="min-w-0 flex-1 items-end">
                <AppText
                  align="right"
                  className="font-ui-semibold text-tone-warning-text"
                  variant="caption"
                >
                  النسخة المستخدمة في التقييم
                </AppText>
                <AppText
                  align="right"
                  className="mt-0.5 text-tone-warning-text"
                  style={{ fontSize: 9.5, lineHeight: 16 }}
                  variant="caption"
                >
                  تختلف نسخة التقييم المحفوظة عن الملف الحالي. التعديل الجديد لا يغيّر ما استُخدم
                  سابقاً.
                </AppText>
              </View>
            </View>
          </View>

          <View className="mt-[6px] rounded-[12px] bg-action-subtle px-3 py-[10px]">
            <View className="flex-row-reverse items-center gap-[7px]">
              <AppIcon
                name={{ ios: 'lock.shield', android: 'verified_user', web: 'verified_user' }}
                size={16}
                tone="action"
              />
              <AppText
                align="right"
                className="min-w-0 flex-1 font-ui-semibold text-content-link"
                variant="caption"
              >
                نطاق المشاركة في الحجز القادم
              </AppText>
            </View>
            <View className="mt-[6px] flex-row-reverse flex-wrap gap-[5px]">
              {['الملفات المختارة', 'تاريخ الأسنان', 'حساسية البنسلين'].map((label) => (
                <View className="rounded-[7px] bg-surface-default px-[7px] py-[4px]" key={label}>
                  <AppText
                    className="text-content-link"
                    style={{ fontSize: 9, lineHeight: 14 }}
                    variant="caption"
                  >
                    {label}
                  </AppText>
                </View>
              ))}
            </View>
            <AppText
              align="right"
              className="mt-1 text-content-secondary"
              style={{ fontSize: 9.5, lineHeight: 16 }}
              variant="caption"
            >
              يمكنك مراجعة النطاق قبل كل حجز، ولا تُشارك باقي البيانات تلقائياً.
            </AppText>
          </View>

          <View className="mt-3 gap-2">
            <HealthNoteList
              notes={notes}
              onEdit={startEditing}
              onDelete={(id) => deleteNote(activePatientId, id)}
            />
          </View>
          {editing ? (
            <View
              className="mt-3"
              onLayout={() => scrollRef.current?.scrollToEnd({ animated: true })}
            >
              <ReferenceCard className="gap-3">
                <AppText align="right" className="font-ui-bold" variant="label">
                  {editingNoteId ? 'تعديل المعلومة الصحية' : 'إضافة معلومة لملف الصحة والأسنان'}
                </AppText>
                <HealthNoteForm
                  type={draftType}
                  description={draftNote}
                  onTypeChange={setDraftType}
                  onDescriptionChange={setDraftNote}
                  onSave={saveHealthNote}
                  onCancel={stopEditing}
                  isEditing={Boolean(editingNoteId)}
                />
              </ReferenceCard>
            </View>
          ) : null}
          {!editing ? (
            <Button
              className="mt-[7px] h-[48px]"
              endIcon={{ ios: 'plus', android: 'add', web: 'add' }}
              label="إضافة معلومة صحية"
              onPress={() => startEditing()}
            />
          ) : null}
        </ReadStateBoundary>
      </ScrollView>
    </Screen>
  );
}