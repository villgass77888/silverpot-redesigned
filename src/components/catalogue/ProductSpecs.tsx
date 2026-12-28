import { getLocale, getTranslations } from 'next-intl/server';
import type { Product } from '@/data/types';
import { categoryBySlug } from '@/data/categories';
import type { PlateRow } from '../primitives/DataPlate';
import { Pending, Placeholder } from '../primitives/Pending';
import { Button } from '../primitives/Button';
import { tx } from '@/lib/l10n';
import { waHref } from '@/lib/whatsapp';
import { SHOW_UNCONFIRMED } from '@/lib/review-mode';

/**
 * Bold ruled spec table, retro numerals. Rows in spec order, only the rows relevant to the family.
 * Values are straight-faced. Unconfirmed → hidden in production, highlighted in review.
 */
export async function ProductSpecs({ product: p }: { product: Product }) {
  const t = await getTranslations('product');
  const locale = await getLocale();
  const s = p.specs;
  const yesNo = (v: boolean | null) => (v === null ? null : v ? t('yes') : t('no'));
  const mm = (n: number | null) => (n === null ? null : t('mm', { n }));
  const rows: (PlateRow & { show: boolean })[] = [
    {
      show: !!p.modelCode,
      label: t('modelCode'),
      value: <bdi dir="ltr">{p.modelCode}</bdi>,
      confirmed: true,
    },
    {
      show: true,
      label: t('family'),
      value: (
        <span className="pd-word">
          {tx(categoryBySlug.get(p.category)!.shortName, locale)}
        </span>
      ),
      confirmed: true,
    },
    {
      show: p.category === 'containers',
      label: t('compartments'),
      value: s.compartments.value,
      confirmed: s.compartments.confirmed,
      note: s.compartments.note,
      placeholder: s.compartments.placeholder,
    },
    {
      show: p.category !== 'foil',
      label: t('lid'),
      value: s.lidIncluded.value ? (
        <span className="pd-word">{t('lidIncluded')}</span>
      ) : null,
      confirmed: s.lidIncluded.confirmed,
      note: s.lidIncluded.note,
    },
    {
      show: p.category !== 'foil',
      label: t('capacity'),
      value: s.capacityMl.value ? t('ml', { n: s.capacityMl.value }) : null,
      confirmed: s.capacityMl.confirmed,
      note: s.capacityMl.note,
    },
    {
      show: p.category !== 'foil',
      label: t('topDims'),
      value: s.topDimensionsMm.value
        ? `${s.topDimensionsMm.value.length} × ${s.topDimensionsMm.value.width} mm`
        : null,
      confirmed: s.topDimensionsMm.confirmed,
      note: s.topDimensionsMm.note,
    },
    {
      show: p.category !== 'foil',
      label: t('depth'),
      value: mm(s.depthMm.value),
      confirmed: s.depthMm.confirmed,
      note: s.depthMm.note,
    },
    {
      show: p.category === 'foil',
      label: t('rollWidth'),
      value: s.rollWidthCm.value ? <bdi dir="ltr">{t('cm', { n: s.rollWidthCm.value })}</bdi> : null,
      confirmed: s.rollWidthCm.confirmed,
    },
    {
      show: p.category === 'foil',
      label: t('rollLength'),
      value: s.rollLengths.value ? (
        <bdi dir="ltr">
          {s.rollLengths.value
            .map((l) => (l.unit === 'm' ? t('m', { n: l.value }) : t('sqft', { n: l.value })))
            .join(' / ')}
        </bdi>
      ) : null,
      confirmed: s.rollLengths.confirmed,
      placeholder: s.rollLengths.placeholder,
    },
    {
      show: true,
      label: t('piecesPerPack'),
      value: s.piecesPerPack.value,
      confirmed: s.piecesPerPack.confirmed,
      note: s.piecesPerPack.note,
    },
    {
      show: true,
      label: t('packsPerCarton'),
      value: s.packsPerCarton.value,
      confirmed: s.packsPerCarton.confirmed,
      note: s.packsPerCarton.note,
    },
    {
      show: true,
      label: t('piecesPerCarton'),
      value: s.piecesPerCarton.value,
      confirmed: s.piecesPerCarton.confirmed,
      note: s.piecesPerCarton.note,
    },
    {
      show: p.category !== 'foil',
      label: t('ovenSafe'),
      value: yesNo(s.ovenSafe.value),
      confirmed: s.ovenSafe.confirmed,
      note: s.ovenSafe.note,
    },
    {
      show: p.category !== 'foil',
      label: t('freezerSafe'),
      value: yesNo(s.freezerSafe.value),
      confirmed: s.freezerSafe.confirmed,
      note: s.freezerSafe.note,
    },
    {
      show: p.category !== 'foil' && s.microwaveSafe.value !== null,
      label: t('microwave'),
      value: (
        <span className="pd-word">
          {s.microwaveSafe.value ? t('yes') : t('notRecommended')}
        </span>
      ),
      confirmed: s.microwaveSafe.confirmed,
      note: s.microwaveSafe.note,
      placeholder: s.microwaveSafe.placeholder,
    },
    {
      show: true,
      label: t('material'),
      value: <span className="pd-word">{t('aluminium')}</span>,
      confirmed: s.material.confirmed,
    },
  ];
  const visible = rows.filter((r) => r.show);
  const hidden = visible.filter((r) => !r.confirmed && !r.placeholder).length;
  const collapsed = hidden > visible.length / 2;
  const askLabel = p.modelCode ?? tx(p.shortName, locale);

  const ask = (
    <Button
      href={waHref(t('askSpecsMsg', { code: askLabel }))}
      variant="whatsapp"
      className="!whitespace-normal py-2"
      track="whatsapp_click"
      trackLocation="pdp-specs"
    >
      {t('askAbout', { code: askLabel })}
    </Button>
  );
  const shown = SHOW_UNCONFIRMED ? visible : visible.filter((r) => r.confirmed || r.placeholder);

  return (
    <section aria-labelledby="specs-heading" className="on-light bg-cream section-pad text-ink">
      <div className="shell grid gap-x-12 gap-y-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 id="specs-heading" className="pd-specs-title">
            {t('specs')}
          </h2>
          {(collapsed || SHOW_UNCONFIRMED) && (
            <div className="mt-8 hidden lg:block">
              <p className="mb-5 max-w-[24ch] text-xl leading-tight font-semibold">{t('moreSpecs')}</p>
              {ask}
            </div>
          )}
        </div>
        <div className="lg:col-span-7">
          <dl className="pd-specs">
            {shown.map((r) => (
              <div key={r.label} className="pd-spec">
                <dt>{r.label}</dt>
                <dd>
                  {r.confirmed ? (
                    r.value
                  ) : r.placeholder ? (
                    <Placeholder note={r.note}>{r.value}</Placeholder>
                  ) : (
                    <Pending note={r.note}>{r.value ?? '—'}</Pending>
                  )}
                </dd>
              </div>
            ))}
          </dl>
          {(collapsed || SHOW_UNCONFIRMED) && (
            <div className="mt-7 lg:hidden">
              <p className="mb-4 text-lg font-semibold">{t('moreSpecs')}</p>
              {ask}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
