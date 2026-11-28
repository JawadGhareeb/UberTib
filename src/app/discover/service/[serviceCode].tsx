import { ServiceIcon } from '@/shared/components/discovery/service-icon';
import { useAppDirection } from '@/shared/utils/app-direction';
import type { AppIconName } from '@/shared/components/ui/app-icon';
import { cn } from '@/shared/utils/cn';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button as HeroButton, Card as HeroCard } from 'heroui-native';
import { ScrollView, View } from 'react-native';

import { DiscoveryHeader } from '@/shared/components/discovery/pen-discovery-ui';

import { AssessmentEntryCard } from '@/shared/components/assessment/assessment-entry-card';
import { AppIcon, AppText, Screen, StateView } from '@/shared/components/ui';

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
