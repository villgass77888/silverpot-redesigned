import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { PopFilm } from '../pop/Art';
import { OrderSlip } from './OrderSlip';

/** H13 Bulk CTA: a headline you fill in yourself, on an order slip, and someone in a hurry. */
export async function BulkCta() {
  const { common, home } = await getMessages();
  return (
    <section className="hm-bulk lt on-light relative overflow-clip bg-orange text-ink">
      <div className="shell hm-narrow hm-bulk-in">
        {/* Only this section's strings go to the client, not the whole home namespace. */}
        <NextIntlClientProvider messages={{ common, home: { bulk: home.bulk } }}>
          <OrderSlip film={<PopFilm name="bulk/stride" ratio={16 / 9} />} />
        </NextIntlClientProvider>
      </div>
    </section>
  );
}
