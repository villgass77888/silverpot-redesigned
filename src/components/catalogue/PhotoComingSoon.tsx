import { useTranslations } from 'next-intl';
import type { CategorySlug } from '@/data/types';
import { BiryaniTray, FoilRollIll, KunafaTray } from '../illustrations/objects';
import { PopArt } from '../pop/Art';
import { Sticker } from '../primitives/Sticker';
import { cn } from '@/lib/cn';

const ART: Record<CategorySlug, (p: { className?: string }) => React.ReactElement> = {
  containers: BiryaniTray,
  platters: KunafaTray,
  foil: FoilRollIll,
};

/** No photo yet: Aloom is thinking about it, and the sticker says so. */
export function PhotoComingSoon({
  className,
  compact,
}: {
  category: CategorySlug;
  className?: string;
  compact?: boolean;
}) {
  const t = useTranslations('common');
  return (
    <div className={cn('absolute inset-0 grid place-items-center', className)}>
      <PopArt
        name="aloom/think"
        ratio={0.62}
        sizes={compact ? '140px' : '320px'}
        style={{ width: compact ? '36%' : '44%' }}
      />
      <Sticker
        shape="ticket"
        tone="yellow"
        rotate={-5}
        className={cn('absolute max-w-[92%]', compact ? 'bottom-[4%] text-[0.75rem]' : 'bottom-[10%] text-lg')}
      >
        {t('photoComingSoon')}
      </Sticker>
    </div>
  );
}

export function ProductThumbFallback({ category }: { category: CategorySlug }) {
  const Art = ART[category];
  return (
    <span className="absolute inset-[14%]">
      <Art />
    </span>
  );
}
