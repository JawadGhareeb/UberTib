import type { Href } from 'expo-router';
import type { MockScenarioDefinition } from '@/shared/state/scenario-store';
import { useAppDirection } from '@/shared/utils/app-direction';
import type { AppIconName } from '@/shared/components/ui/app-icon';
import type { StatusTone } from '@/shared/components/ui/status-indicator';
import { cn } from '@/shared/utils/cn';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';


import { AppHeader } from '@/shared/components/navigation';
import { AppIcon, AppText, ReadStateBoundary, Screen } from '@/shared/components/ui';
import { useMockScenario } from '@/shared/state/scenario-store';

// Local notification and attention training fixtures.
interface MockAttentionItem {
  id: string;
  title: string;
  detail: string;
  actionLabel: string;
  href: Href;
  tone: 'info' | 'warning';
}

const mockNeedsAttention: MockAttentionItem[] = [
  {
    id: 'attention-booking',
    title: 'موعد فحص مؤكد',
    detail: 'فحص الأسنان · السبت 24 تشرين الأول · 10:30 ص',
    actionLabel: 'عرض الحجز',
    href: '/booking/booking-001' as const,
    tone: 'info' as const,
  },
  {
    id: 'attention-follow-up',
    title: 'متابعة علاج مستحقة',
    detail: 'راجع تعليمات الجلسة القادمة ضمن حالة علاج العصب.',
    actionLabel: 'فتح الحالة',
    href: '/care/case-001/follow-ups' as const,
    tone: 'warning' as const,
  },
  {
    id: 'attention-submission',
    title: 'طلب تمثيل قيد المراجعة',
    detail: 'لا تحتاج لإعادة الإرسال. النتيجة ستظهر عند اكتمال المراجعة.',
    actionLabel: 'عرض الطلب',
    href: '/profile/family' as const,
    tone: 'info' as const,
  },
];

function getMockNeedsAttentionForScenario(scenario: MockScenarioDefinition) {
  const items = [...mockNeedsAttention];

  if (scenario.flags?.emptyNewPatient) return [];

  if (scenario.flags?.bookingAlternative) {
    items.unshift({
      id: 'attention-booking-alternative',
      title: 'موعد بديل بانتظار قرارك',
      detail: 'الحجز غير مؤكد، والاقتراح ينتهي اليوم · 8:00 م.',
      actionLabel: 'مراجعة البديل',
      href: '/booking/booking-001/alternative' as const,
      tone: 'warning' as const,
    });
  }

  if (scenario.flags?.providerEligibilityUnavailable) {
    items.unshift({
      id: 'attention-provider-unavailable',
      title: 'خيار الطبيب لم يعد متاحاً',
      detail: 'تغيرت الأهلية لهذا الطبيب والخدمة والفرع. اختَر خياراً آخر قبل الحجز.',
      actionLabel: 'عرض الخيارات',
      href: '/discover/providers/results' as const,
      tone: 'warning' as const,
    });
  }

  if (scenario.flags?.carePlanAmended) {
    items.unshift({
      id: 'attention-plan-amendment',
      title: 'تعديل على الخطة يحتاج موافقتك',
      detail: 'راجع ما تغير وفرق السعر قبل قبول النسخة الجديدة.',
      actionLabel: 'مراجعة التعديل',
      href: '/care/case-001/plan' as const,
      tone: 'warning' as const,
    });
  }

  if (scenario.flags?.followUpDue || scenario.flags?.followUpOverdue) {
    items.unshift({
      id: 'attention-follow-up-due',
      title: scenario.flags?.followUpOverdue ? 'متابعة علاج متأخرة' : 'متابعة علاج مستحقة اليوم',
      detail: scenario.flags?.followUpOverdue
        ? 'مر موعد المتابعة وما زالت بحاجة لإجراء.'
        : 'المتابعة مستحقة حتى لو ما وصلك إشعار خارجي.',
      actionLabel: 'عرض المتابعة',
      href: '/care/case-001/follow-ups' as const,
      tone: 'warning' as const,
    });
  }

  if (scenario.flags?.financeLifecycle) {
    items.unshift({
      id: 'attention-financial-response',
      title: 'حدث مالي يحتاج ردك',
      detail: 'يوجد حدث مالي مُبلّغ عنه ولم يتحول إلى حقيقة مستقرة قبل تأكيدك أو اعتراضك.',
      actionLabel: 'مراجعة الحدث المالي',
      href: '/care/case-001/financial/timeline' as const,
      tone: 'warning' as const,
    });
  }

  if (scenario.flags?.claimAppealEligible) {
    items.unshift({
      id: 'attention-claim-appeal',
      title: 'مهلة استئناف مطالبة مفتوحة',
      detail: 'الاستئناف متاح حتى 28 سبتمبر.',
      actionLabel: 'مراجعة القرار',
      href: '/care/case-001/claims/claim-001' as const,
      tone: 'warning' as const,
    });
  }

  if (scenario.flags?.reviewAppealEligible) {
    items.unshift({
      id: 'attention-review-appeal',
      title: 'قرار تقييم قابل للاستئناف',
      detail: 'راجع سبب القرار والمهلة قبل إرسال الاستئناف.',
      actionLabel: 'عرض التقييم',
      href: '/care/case-001/reviews/review-001' as const,
      tone: 'warning' as const,
    });
  }

  return items;
}


interface AttentionItemProps {
  title: string;
  detail: string;
  tone?: StatusTone;
  actionLabel?: string;
  divider?: boolean;
  onPress: () => void;
}

const toneIcons: Record<StatusTone, AppIconName> = {
  neutral: 'circle.fill',
  info: 'info.circle.fill',
  success: 'checkmark.circle.fill',
  warning: 'exclamationmark.triangle.fill',
  danger: 'xmark.octagon.fill',
  restricted: 'lock.fill',
};

function AttentionItem({
  title,
  detail,
  tone = 'neutral',
  actionLabel,
  divider = false,
  onPress,
}: AttentionItemProps) {
  const { rowClassName } = useAppDirection();

  return (
    <Pressable
      accessibilityLabel={[title, detail, actionLabel].filter(Boolean).join('. ')}
      accessibilityRole="button"
      className={cn(
        'min-h-target-comfortable px-4 py-3.5 active:bg-action-subtle',
        divider && 'border-t border-border-subtle',
      )}
      onPress={onPress}
    >
      <View className={cn('items-start gap-3', rowClassName)}>
        <View className="h-9 w-9 shrink-0 items-center justify-center rounded-full bg-action-primary">
          <AppIcon name={toneIcons[tone]} size={18} tone="onAction" />
        </View>

        <View className="min-w-0 flex-1">
          <AppText variant="body-strong">{title}</AppText>
          <AppText className="mt-0.5 text-content-secondary" variant="caption">
            {detail}
          </AppText>
          {actionLabel ? (
            <AppText className="mt-2 text-content-link" variant="label">
              {actionLabel}
            </AppText>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

export default function NeedsAttentionScreen() {
  const router = useRouter();
  const getSurfaceState = useMockScenario((state) => state.getSurfaceState);
  const scenario = useMockScenario((state) => state.scenario);
  const readState = getSurfaceState('attention');
  const attentionItems = getMockNeedsAttentionForScenario(scenario);

  return (
    <Screen contentClassName="px-0 py-0">
      <AppHeader backLabel="الرئيسية" showBack title="يحتاج انتباهك" />
      <ScrollView
        contentContainerClassName="mx-auto w-full max-w-[430px] px-4 pb-8 pt-5"
        showsVerticalScrollIndicator={false}
      >
        <AppText className="text-content-secondary">
          الأمور التي فيها موعد قريب أو خطوة واضحة تظهر هون أولاً.
        </AppText>

        <ReadStateBoundary
          emptyDescription="ما في مواعيد قريبة أو خطوات مطلوبة منك حالياً."
          emptyTitle="ما في شي يحتاج انتباهك"
          state={readState}
          staleAtLabel="آخر تحديث محفوظ"
        >
          <View className="mt-5 overflow-hidden rounded-surface border border-border-subtle bg-surface-default">
            {attentionItems.map((item, index) => (
              <AttentionItem
                actionLabel={item.actionLabel}
                detail={item.detail}
                divider={index > 0}
                key={item.id}
                onPress={() => router.push(item.href)}
                title={item.title}
                tone={item.tone}
              />
            ))}
          </View>
        </ReadStateBoundary>
      </ScrollView>
    </Screen>
  );
}
