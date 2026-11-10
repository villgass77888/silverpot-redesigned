import { Button } from '../primitives/Button';
import { PopArt } from '../pop/Art';
import { waHref } from '@/lib/whatsapp';

/** Catalogue footer band: "Can't find your size? Tell us what you need." Aloom is on the phone already. */
export function FooterBand({ label, cta }: { label: string; cta: string }) {
  return (
    <section className="on-blue relative overflow-x-clip bg-blue text-white">
      <div className="shell grid items-end gap-x-10 md:grid-cols-[1fr_auto]">
        <div className="self-center pt-14 pb-6 md:py-24">
          <p className="pd-band-title max-w-[18ch] text-yellow">{label}</p>
          <div className="mt-7">
            <Button
              href={waHref()}
              variant="yellow"
              shape="ticket"
              track="whatsapp_click"
              trackLocation="catalogue-band"
            >
              {cta}
            </Button>
          </div>
        </div>
        <div className="mx-auto w-32 md:w-40 lg:w-48">
          <PopArt name="aloom/phone" ratio={0.8} sizes="192px" />
        </div>
      </div>
    </section>
  );
}
