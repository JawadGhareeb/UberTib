import { useMemo, useState, useCallback, useRef } from 'react';
import { useRouter } from 'expo-router';
import { FlatList, Pressable, ScrollView, View } from 'react-native';
import { FamilyCard } from '@/shared/components/discovery/service-family-card';

import { AppHeader } from '@/shared/components/navigation';
import { PATIENT_TAB_BAR_HEIGHT } from '@/shared/components/navigation/patient-tab-metrics';
import { AppText, EmptyState, Screen, SearchField } from '@/shared/components/ui';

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



type ServiceListEntry = (typeof penServiceGroups)[number]['families'][number] & {
  groupTitle: string;
};

export default function ServiceCatalogTabScreen() {
  const router = useRouter();
  const [groupCode, setGroupCode] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const groupScrollRef = useRef<ScrollView>(null);
  const initialGroupScrollDone = useRef(false);
  const families = useMemo(
    () =>
      penServiceGroups
        .filter((group) => !groupCode || group.code === groupCode)
        .flatMap((group) =>
          group.families.map((family) => ({ ...family, groupTitle: group.title })),
        )
        .filter(
          (family) =>
            !query.trim() ||
            [family.title, family.description, family.groupTitle].some((value) =>
              value.includes(query.trim()),
            ),
        ),
    [groupCode, query],
  );

  const renderService = useCallback(
    ({ item: family }: { item: ServiceListEntry }) => (
      <FamilyCard
        family={family}
        layout="grid"
        onPress={() =>
          router.push({
            pathname: '/discover/service/[serviceCode]',
            params: { serviceCode: family.id },
          })
        }
      />
    ),
    [router],
  );

  return (
    <Screen contentClassName="px-0 py-0" header={<AppHeader variant="primary" title="الخدمات" />}>
      <FlatList
        className="min-h-0 flex-1"
        data={families}
        numColumns={2}
        columnWrapperStyle={{ flexDirection: 'row-reverse', justifyContent: 'space-between' }}
        keyExtractor={(family) => family.id}
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={5}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="mx-auto w-full max-w-[430px] gap-3 px-4 pt-4"
        contentContainerStyle={{ paddingBottom: PATIENT_TAB_BAR_HEIGHT + 56 }}
        ListHeaderComponent={
          <View className="gap-4 pb-1">
            <View className="items-end gap-1">
              <AppText align="right" variant="heading-2">
                خدمات الأسنان
              </AppText>
              <AppText align="right" variant="label" className="text-content-secondary">
                تصفح جميع الخدمات حسب العائلة، ثم شاهد الأطباء المؤهلين لكل خدمة.
              </AppText>
            </View>
            <SearchField
              value={query}
              onChangeText={setQuery}
              placeholder="ابحث عن خدمة..."
              accessibilityLabel="البحث في الخدمات"
            />
            <ScrollView
              ref={groupScrollRef}
              onContentSizeChange={() => {
                if (initialGroupScrollDone.current) return;
                groupScrollRef.current?.scrollToEnd({ animated: false });
                initialGroupScrollDone.current = true;
              }}
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ flexGrow: 0 }}
              contentContainerStyle={{ flexDirection: 'row-reverse', gap: 8, paddingVertical: 3 }}
            >
              {[{ code: null, title: 'كل الخدمات' }, ...penServiceGroups].map((group) => (
                <Pressable
                  key={group.code ?? 'all'}
                  accessibilityRole="button"
                  accessibilityState={{ selected: groupCode === group.code }}
                  onPress={() => setGroupCode(group.code)}
                  className={
                    'min-h-[42px] justify-center rounded-full border px-4 ' +
                    (groupCode === group.code
                      ? 'border-action-primary bg-action-primary'
                      : 'border-border-subtle bg-surface-default')
                  }
                >
                  <AppText
                    className={
                      groupCode === group.code
                        ? 'font-ui-semibold text-content-on-action'
                        : 'font-ui-medium'
                    }
                  >
                    {group.title}
                  </AppText>
                </Pressable>
              ))}
            </ScrollView>
            <AppText align="right" variant="label" className="font-ui-semibold">
              الخدمات ({families.length})
            </AppText>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            title="ما لقينا خدمات مطابقة"
            description="جرّب كلمة بحث ثانية أو اختر كل مجموعات الخدمات."
            actionLabel="عرض كل الخدمات"
            onAction={() => {
              setQuery('');
              setGroupCode(null);
            }}
            icon={{ ios: 'magnifyingglass', android: 'search', web: 'search' }}
          />
        }
        renderItem={renderService}
      />
    </Screen>
  );
}
