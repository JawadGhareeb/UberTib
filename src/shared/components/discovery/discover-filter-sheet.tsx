import { Accordion, Chip, LayoutDirectionScope, Slider, BottomSheet, Button as HeroButton } from 'heroui-native';
import { Pressable, View, ScrollView, useWindowDimensions } from 'react-native';
import { ServiceIcon } from '@/shared/components/discovery/service-icon';

import { AppIcon, AppText, type AppIconName } from '@/shared/components/ui';
import { discoverAreas, type PriceRange, priceLimitsForSelection, selectedDiscoveryAreas, withSelectedDiscoveryAreas, type DiscoveryFilterSelection } from '@/shared/utils/discovery/discover-filters';
import { providerSortChoices, type ProviderResultSort } from '@/shared/utils/discovery/provider-sort';
import { useEffect, useState } from 'react';
import { DiscoverAppliedFilterChips } from '@/shared/components/discovery/discover-applied-filter-chips';
import { ProviderAdvancedFilterOptions } from '@/shared/components/discovery/provider-advanced-filter-options';
import { defaultProviderFilters, type ProviderFilterFlags } from '@/shared/utils/discovery/provider-filters';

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


const groupIcons = {
  G01: 'implant',
  G02: 'crowns',
  G03: 'root-canal',
  G04: 'dental-checkup',
} as const;

function FilterNavigationRow({
  title,
  detail,
  icon,
  onPress,
}: {
  title: string;
  detail: string;
  icon: AppIconName;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title + '، ' + detail}
      className="min-h-[62px] flex-row-reverse items-center gap-3 rounded-[14px] bg-surface-subtle px-3 py-2.5"
      onPress={onPress}
    >
      <View className="h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-action-subtle">
        <AppIcon name={icon} size={20} tone="action" />
      </View>
      <View className="min-w-0 flex-1 items-end gap-1">
        <AppText align="right" variant="label" className="font-ui-semibold">
          {title}
        </AppText>
        <AppText
          align="right"
          variant="caption"
          className="text-content-secondary"
          numberOfLines={2}
        >
          {detail}
        </AppText>
      </View>
      <AppIcon
        name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }}
        size={17}
        tone="secondary"
      />
    </Pressable>
  );
}

function FilterAreaChoices({
  values,
  onChange,
}: {
  values: string[];
  onChange: (areas: string[]) => void;
}) {
  return (
    <View className="gap-3">
      <AppText align="right" variant="caption" className="text-content-secondary">
        فيك تختار أكتر من منطقة
      </AppText>
      <View className="flex-row-reverse flex-wrap gap-2">
        {discoverAreas.map((area) => {
          const isAll = area === 'كل المناطق';
          const selected = isAll ? values.length === 0 : values.includes(area);
          return (
            <Chip
              key={area}
              variant={selected ? 'primary' : 'soft'}
              color={selected ? 'accent' : 'default'}
              size="lg"
              accessibilityRole="checkbox"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={isAll ? 'كل مناطق حلب' : area}
              className="min-h-[44px]"
              onPress={() =>
                onChange(
                  isAll
                    ? []
                    : selected
                      ? values.filter((item) => item !== area)
                      : [...values, area],
                )
              }
            >
              <Chip.Label>{isAll ? 'كل مناطق حلب' : area}</Chip.Label>
            </Chip>
          );
        })}
      </View>
    </View>
  );
}

/**
 * Groups expand in place; service selection is no longer a second modal screen.
 * The group icon sits directly beside its Arabic label in the accordion header.
 */
function FilterGroupChoices({
  groups,
  selected,
  selectedFamily,
  onSelect,
  onAll,
}: {
  groups: readonly PenServiceGroup[];
  selected: string | null;
  selectedFamily: string | null;
  onSelect: (groupCode: string, serviceCode: string | null) => void;
  onAll: () => void;
}) {
  return (
    <View className="gap-3">
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: selected === null }}
        onPress={onAll}
        className={
          'min-h-[48px] flex-row-reverse items-center justify-between rounded-[12px] border px-3 ' +
          (selected === null
            ? 'border-state-selected-border bg-action-subtle'
            : 'border-border-subtle bg-surface-subtle')
        }
      >
        <AppText variant="label" className="font-ui-medium">
          جميع الخدمات
        </AppText>
        {selected === null ? (
          <AppIcon
            name={{ ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }}
            size={19}
            tone="action"
          />
        ) : null}
      </Pressable>
      <Accordion
        selectionMode="single"
        isCollapsible
        defaultValue={selected ?? undefined}
        variant="default"
        className="overflow-hidden rounded-[14px] border border-border-subtle bg-surface-default"
      >
        {groups.map((group) => (
          <Accordion.Item key={group.code} value={group.code}>
            <Accordion.Trigger className="min-h-[67px] flex-row-reverse items-center gap-2.5 px-3 py-2.5">
              <View className="h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-action-subtle">
                <ServiceIcon serviceId={groupIcons[group.code]} size={27} />
              </View>
              <View className="min-w-0 flex-1 items-end gap-0.5">
                <AppText
                  align="right"
                  variant="label"
                  className="w-full font-ui-semibold"
                  numberOfLines={2}
                >
                  {group.title}
                </AppText>
                <AppText align="right" variant="caption" className="text-content-secondary">
                  {group.families.length} خدمات
                </AppText>
              </View>
              {selected === group.code ? (
                <AppIcon
                  name={{
                    ios: 'checkmark.circle.fill',
                    android: 'check_circle',
                    web: 'check_circle',
                  }}
                  size={18}
                  tone="action"
                />
              ) : null}
              <Accordion.Indicator />
            </Accordion.Trigger>
            <Accordion.Content className="px-2 pb-3">
              <FilterFamilyChoices
                groupTitle={group.title}
                families={group.families}
                selected={selected === group.code ? selectedFamily : null}
                onSelect={(serviceCode) => onSelect(group.code, serviceCode)}
              />
            </Accordion.Content>
          </Accordion.Item>
        ))}
      </Accordion>
    </View>
  );
}

function FilterFamilyChoices({
  families,
  selected,
  groupTitle,
  onSelect,
}: {
  families: readonly PenServiceFamily[];
  selected: string | null;
  groupTitle: string;
  onSelect: (code: string | null) => void;
}) {
  return (
    <View className="gap-0.5">
      <FamilyLine
        title={'جميع أقسام ' + groupTitle}
        selected={selected === null}
        onPress={() => onSelect(null)}
      />
      {families.map((family) => (
        <FamilyLine
          key={family.id}
          title={family.title}
          selected={family.id === selected}
          onPress={() => onSelect(family.id)}
        />
      ))}
    </View>
  );
}

function FamilyLine({
  title,
  selected,
  onPress,
}: {
  title: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      className={
        'min-h-[52px] flex-row-reverse items-center justify-between gap-3 rounded-[10px] px-3 py-2 ' +
        (selected ? 'bg-action-subtle' : '')
      }
    >
      <AppText align="right" variant="label" className="min-w-0 flex-1 font-ui-medium">
        {title}
      </AppText>
      <AppIcon
        name={
          selected
            ? {
                ios: 'largecircle.fill.circle',
                android: 'radio_button_checked',
                web: 'radio_button_checked',
              }
            : { ios: 'circle', android: 'radio_button_unchecked', web: 'radio_button_unchecked' }
        }
        tone={selected ? 'action' : 'secondary'}
        size={20}
      />
    </Pressable>
  );
}

function DiscoverInlinePriceRange({
  limits,
  value,
  onChange,
  usingCatalogLimits = false,
}: {
  limits: PriceRange | null;
  value: PriceRange | null;
  onChange: (range: PriceRange | null) => void;
  usingCatalogLimits?: boolean;
}) {
  if (!limits) return null;

  return (
    <View className="gap-3 pt-1">
      <View className="flex-row-reverse items-center justify-between gap-2">
        <AppText align="right" variant="body-strong">
          نطاق السعر
        </AppText>
        {value ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="إلغاء فلتر السعر"
            onPress={() => onChange(null)}
            className="min-h-[36px] justify-center px-2"
          >
            <AppText variant="caption" className="text-content-link">
              إلغاء التحديد
            </AppText>
          </Pressable>
        ) : null}
      </View>
      <View className="flex-row-reverse items-center justify-between gap-2">
        <AppText variant="label" className="font-ui-medium">
          {(value?.[1] ?? limits[1]).toLocaleString('en-US')} ل.س
        </AppText>
        <AppText variant="label" className="font-ui-medium">
          {(value?.[0] ?? limits[0]).toLocaleString('en-US')} ل.س
        </AppText>
      </View>

      {/*
        App's native Yoga direction is physically LTR although HeroUI config
        is RTL for Arabic. Slider reads HeroUI's RTL JS context for gesture
        inversion, so its tap/pan direction disagrees with the actual track.
        Scope only the slider to LTR (both Yoga and JS), leaving Arabic text
        and the rest of the bottom sheet RTL.
      */}
      <LayoutDirectionScope isRTL={false}>
        <View style={{ direction: 'ltr', width: '100%' }}>
          <Slider
            aria-label="تحديد الحد الأدنى والأعلى للسعر"
            value={value ?? limits}
            minValue={limits[0]}
            maxValue={limits[1]}
            step={50}
            style={{ direction: 'ltr', minHeight: 44, justifyContent: 'center' }}
            onChange={(next) => {
              if (Array.isArray(next) && next.length === 2) {
                onChange([next[0] ?? limits[0], next[1] ?? limits[1]]);
              }
            }}
          >
            <Slider.Track className="h-5" style={{ direction: 'ltr' }} hitSlop={16}>
              {({ state }) => (
                <>
                  <Slider.Fill />
                  {state.values.map((_, index) => (
                    <Slider.Thumb key={index} index={index} hitSlop={20} />
                  ))}
                </>
              )}
            </Slider.Track>
          </Slider>
        </View>
      </LayoutDirectionScope>

      <AppText align="right" variant="caption" className="text-content-secondary">
        اسحب الطرف اليساري للحد الأدنى، واليميني للحد الأعلى.
      </AppText>
      <AppText align="right" variant="caption" className="text-content-secondary">
        {usingCatalogLimits
          ? 'هالنطاق عام من أسعار المنصة، لأن الخدمة المختارة ما إلها سعر رقمي معلن.'
          : 'الأسعار تقريبية حسب الخدمات؛ السعر اللي بيتحدد بعد الفحص ما إله رقم للمقارنة.'}
      </AppText>
    </View>
  );
}

/** Same HeroUI Chip choice pattern as the Discover and My Care filter sheets. */
function ProviderSortOptions({
  value,
  onChange,
}: {
  value: ProviderResultSort;
  onChange: (value: ProviderResultSort) => void;
}) {
  return (
    <View className="gap-2">
      <AppText align="right" variant="heading-4" className="font-ui-semibold">
        الترتيب حسب
      </AppText>
      <View className="flex-row-reverse flex-wrap gap-2">
        {providerSortChoices.map((choice) => {
          const selected = value === choice.value;
          return (
            <Chip
              key={choice.value}
              color={selected ? 'accent' : 'default'}
              variant={selected ? 'primary' : 'soft'}
              size="lg"
              accessibilityRole="radio"
              accessibilityLabel={choice.label}
              accessibilityState={{ checked: selected }}
              className="min-h-[44px]"
              onPress={() => onChange(choice.value)}
            >
              <Chip.Label>{choice.label}</Chip.Label>
            </Chip>
          );
        })}
      </View>
      <AppText align="right" variant="caption" className="text-content-secondary">
        ترتيب السعر يعتمد على الأسعار المعروضة للخدمة، والخدمات التي تحتاج تسعيراً بعد الفحص تظهر
        أخيراً.
      </AppText>
    </View>
  );
}

type FilterStep = 'main' | 'area' | 'groups';

/**
 * A single shared HeroUI Native sheet for Discover and provider results.
 * Only region and service selection navigate within the sheet; the range slider
 * is directly accessible in the main step and is scoped to a concrete service.
 */
export function DiscoverFilterSheet({
  open,
  onOpenChange,
  selection,
  onApply,
  limits: resultPriceLimits,
  serviceSelectionEnabled = false,
  providerFilters,
  providerSort,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selection: DiscoveryFilterSelection;
  onApply: (
    selection: DiscoveryFilterSelection,
    providerFilters?: ProviderFilterFlags,
    sort?: ProviderResultSort,
  ) => void;
  limits?: PriceRange | null;
  serviceSelectionEnabled?: boolean;
  /** Provider results only; ordinary Discover search keeps its existing sheet. */
  providerFilters?: ProviderFilterFlags;
  providerSort?: ProviderResultSort;
}) {
  const { height } = useWindowDimensions();
  const [step, setStep] = useState<FilterStep>('main');
  const [draft, setDraft] = useState<DiscoveryFilterSelection>(selection);
  const [draftProviderFilters, setDraftProviderFilters] = useState<ProviderFilterFlags>(
    providerFilters ?? defaultProviderFilters,
  );
  const [draftSort, setDraftSort] = useState<ProviderResultSort>(providerSort ?? 'default');

  // The sheet stays mounted even when closed so HeroUI's closed -> open animation
  // works. Synchronize draft with changes made to the applied chips while closed.
  useEffect(() => {
    if (!open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDraft(selection);
      setDraftProviderFilters(providerFilters ?? defaultProviderFilters);
      setDraftSort(providerSort ?? 'default');
    }
  }, [open, selection, providerFilters, providerSort]);

  const group = findPenGroup(draft.groupCode ?? undefined);
  const family = findPenFamily(draft.serviceCode ?? undefined);
  const scopedLimits = serviceSelectionEnabled ? priceLimitsForSelection(draft) : resultPriceLimits;
  // Keep the control visible even when a chosen service is only priced after
  // examination; use the catalog range as an explicitly labeled fallback.
  const limits =
    providerFilters && !serviceSelectionEnabled
      ? (resultPriceLimits ?? null)
      : (scopedLimits ??
        priceLimitsForSelection({
          area: 'كل المناطق',
          priceRange: null,
        }));
  const selectedAreas = selectedDiscoveryAreas(draft);
  const range = limits ? draft.priceRange : null;

  const changeDraft = (next: DiscoveryFilterSelection) => setDraft(next);
  const chooseService = (groupCode: string, serviceCode: string | null) => {
    setDraft((current) => ({ ...current, groupCode, serviceCode, priceRange: null }));
  };
  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) setStep('main');
    onOpenChange(nextOpen);
  };
  const apply = () => {
    onApply(
      {
        ...draft,
        priceRange: range,
        ...(serviceSelectionEnabled
          ? {}
          : { groupCode: selection.groupCode, serviceCode: selection.serviceCode }),
      },
      providerFilters ? draftProviderFilters : undefined,
      providerFilters ? draftSort : undefined,
    );
    handleOpenChange(false);
  };
  const reset = () => {
    setDraft({
      area: 'كل المناطق',
      areas: [],
      priceRange: null,
      ...(serviceSelectionEnabled ? { groupCode: null, serviceCode: null } : {}),
    });
    setDraftProviderFilters({ ...defaultProviderFilters });
    setDraftSort('default');
    setStep('main');
  };

  return (
    <BottomSheet isOpen={open} onOpenChange={handleOpenChange}>
      <BottomSheet.Portal>
        <BottomSheet.Overlay />
        <BottomSheet.Content contentContainerClassName="gap-3 bg-surface-default px-4 pb-7 pt-3">
          <View className="gap-2.5">
            <View className="min-h-[44px] flex-row-reverse items-center justify-between gap-2">
              <View className="min-w-0 flex-1 flex-row-reverse items-center gap-2">
                {step !== 'main' ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="رجوع داخل الفلاتر"
                    className="h-10 w-10 items-center justify-center rounded-full bg-action-subtle"
                    onPress={() => setStep('main')}
                  >
                    <AppIcon
                      name={{
                        ios: 'chevron.right',
                        android: 'chevron_right',
                        web: 'chevron_right',
                      }}
                      size={20}
                      tone="action"
                    />
                  </Pressable>
                ) : null}
                <BottomSheet.Title className="font-ui-semibold text-content-primary">
                  {providerFilters ? 'تصفية الأطباء' : 'تصفية البحث'}
                </BottomSheet.Title>
              </View>
              <BottomSheet.Close />
            </View>
            <DiscoverAppliedFilterChips selection={draft} onChange={changeDraft} />
          </View>

          <ScrollView
            nestedScrollEnabled
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            style={{ maxHeight: Math.max(220, height * 0.55) }}
            contentContainerStyle={{ gap: 12, paddingBottom: 6 }}
          >
            {step === 'main' ? (
              <View className="gap-3">
                {providerFilters ? (
                  <ProviderSortOptions value={draftSort} onChange={setDraftSort} />
                ) : null}
                <FilterNavigationRow
                  icon={{ ios: 'mappin.and.ellipse', android: 'place', web: 'place' }}
                  title="الموقع"
                  detail={
                    selectedAreas.length === 0
                      ? 'كل مناطق حلب'
                      : selectedAreas.length === 1
                        ? (selectedAreas[0] ?? 'كل مناطق حلب')
                        : selectedAreas.length + ' مناطق مختارة'
                  }
                  onPress={() => setStep('area')}
                />
                {serviceSelectionEnabled ? (
                  <FilterNavigationRow
                    icon={{
                      ios: 'stethoscope',
                      android: 'medical_services',
                      web: 'medical_services',
                    }}
                    title="الخدمات"
                    detail={family?.title ?? group?.title ?? 'كل الخدمات'}
                    onPress={() => setStep('groups')}
                  />
                ) : null}
                <View className="mt-1 border-t border-border-subtle pt-3">
                  {limits ? (
                    <DiscoverInlinePriceRange
                      limits={limits}
                      value={range}
                      usingCatalogLimits={scopedLimits === null || scopedLimits === undefined}
                      onChange={(priceRange) => setDraft((current) => ({ ...current, priceRange }))}
                    />
                  ) : (
                    <AppText align="right" variant="caption" className="text-content-secondary">
                      ما في نطاق سعر رقمي معلن لهالخدمة حالياً.
                    </AppText>
                  )}
                </View>
                {providerFilters ? (
                  <ProviderAdvancedFilterOptions
                    value={draftProviderFilters}
                    onChange={setDraftProviderFilters}
                  />
                ) : null}
              </View>
            ) : null}

            {step === 'area' ? (
              <View className="gap-3">
                <AppText align="right" variant="body-strong">
                  اختار المنطقة
                </AppText>
                <FilterAreaChoices
                  values={selectedAreas}
                  onChange={(areas) => {
                    setDraft((current) => withSelectedDiscoveryAreas(current, areas));
                  }}
                />
              </View>
            ) : null}

            {step === 'groups' ? (
              <View className="gap-3">
                <AppText align="right" variant="body-strong">
                  استكشف مجالات الأسنان
                </AppText>
                <FilterGroupChoices
                  groups={penServiceGroups}
                  selected={draft.groupCode ?? null}
                  selectedFamily={draft.serviceCode ?? null}
                  onSelect={chooseService}
                  onAll={() => {
                    setDraft((current) => ({
                      ...current,
                      groupCode: null,
                      serviceCode: null,
                      priceRange: null,
                    }));
                    setStep('main');
                  }}
                />
              </View>
            ) : null}
          </ScrollView>

          <View className="flex-row-reverse gap-2 pt-2">
            <HeroButton
              variant="primary"
              className="min-h-[48px] flex-1 rounded-[12px] bg-action-primary"
              onPress={apply}
            >
              <HeroButton.Label
                className="w-full font-ui-semibold text-content-on-action"
                style={{ textAlign: 'center', writingDirection: 'rtl' }}
              >
                عرض النتائج
              </HeroButton.Label>
            </HeroButton>
            <HeroButton
              variant="outline"
              className="min-h-[48px] flex-1 rounded-[12px]"
              onPress={reset}
            >
              <HeroButton.Label
                className="w-full"
                style={{ textAlign: 'center', writingDirection: 'rtl' }}
              >
                إعادة تعيين
              </HeroButton.Label>
            </HeroButton>
          </View>
        </BottomSheet.Content>
      </BottomSheet.Portal>
    </BottomSheet>
  );
}
