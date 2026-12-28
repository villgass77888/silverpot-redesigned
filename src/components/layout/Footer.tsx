import type { ReactNode } from 'react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { Marker, YearTab } from '../pop/Shapes';
import { FooterColumn } from './FooterColumn';
import { HeaderLogo } from './HeaderLogo';
import { LanguageToggle } from './LanguageToggle';
import { Pending, Placeholder, richTags } from '../primitives/Pending';
import {
  IconEmail,
  IconFacebook,
  IconInstagram,
  IconPhone,
  IconPinterest,
  IconWhatsApp,
  IconYoutube,
  IconPin,
} from '../icons';
import { mailHref, site, telHref } from '@/data/site';
import { waHref } from '@/lib/whatsapp';
import { SHOW_UNCONFIRMED } from '@/lib/review-mode';

const SOCIAL_ICONS = {
  instagram: IconInstagram,
  facebook: IconFacebook,
  pinterest: IconPinterest,
  youtube: IconYoutube,
} as const;
const SOCIAL_NAMES = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  pinterest: 'Pinterest',
  youtube: 'YouTube',
} as const;

export async function Footer() {
  const t = await getTranslations('footer');
  const nav = await getTranslations('nav');
  const year = new Date().getFullYear();
  const socials = (Object.keys(site.socials) as (keyof typeof site.socials)[]).filter((k) => site.socials[k]);
  const showFollow = socials.length > 0 || SHOW_UNCONFIRMED;
  const link = 'foot-link';
  const hero = await getTranslations('home.hero');

  return (
    <footer className="pop-foot on-blue bg-night text-white cv-auto">
      {/* Label-style header: mark, sign-off, year tab, all on one ruled line */}
      <div className="shell foot-top">
        <HeaderLogo className="foot-logo h-auto" edge={18} />
        <p className="foot-sign">{t.rich('signoff', { m: (c: ReactNode) => <Marker className="text-yellow">{c}</Marker> })}</p>
        <div className="foot-tab">
          <YearTab top={hero('since')} year="1997" color="yellow" />
          <p>{t.rich('signoffA', { b: (c: ReactNode) => <strong className="font-extrabold">{c}</strong> })}</p>
        </div>
      </div>

      <div
        className={`relative z-[2] shell grid gap-x-10 pt-6 pb-8 md:grid-cols-2 md:gap-y-10 md:pt-12 md:pb-14 ${showFollow ? 'lg:grid-cols-4' : 'lg:grid-cols-[1fr_1fr_1.6fr]'}`}
      >
        <FooterColumn title={t('products')}>
          <ul>
            <li>
              <Link className={link} href="/products/containers">
                {t('containers')}
              </Link>
            </li>
            <li>
              <Link className={link} href="/products/platters">
                {t('platters')}
              </Link>
            </li>
            <li>
              <Link className={link} href="/products/foil">
                {t('foil')}
              </Link>
            </li>
            <li>
              <Link className={link} href="/products">
                {t('allProducts')}
              </Link>
            </li>
            <li>
              <Link className={link} href="/size-finder">
                {t('sizeFinder')}
              </Link>
            </li>
          </ul>
        </FooterColumn>
        <FooterColumn title={t('company')}>
          <ul>
            <li>
              <Link className={link} href="/about">
                {nav('about')}
              </Link>
            </li>
            <li>
              <Link className={link} href="/wholesale">
                {nav('wholesale')}
              </Link>
            </li>
            <li>
              <Link className={link} href="/sustainability">
                {nav('sustainability')}
              </Link>
            </li>
            <li>
              <Link className={link} href="/faq">
                {nav('faq')}
              </Link>
            </li>
            <li>
              <Link className={link} href="/contact">
                {nav('contact')}
              </Link>
            </li>
          </ul>
        </FooterColumn>
        <FooterColumn title={t('contact')}>
          <ul className="space-y-0.5">
            <li>
              <a
                className={`${link} gap-2`}
                href={telHref(site.phones.landline.e164)}
                data-track="call_click"
                data-track-location="footer"
              >
                <IconPhone size={18} />
                <bdi dir="ltr">{site.phones.landline.display}</bdi>
              </a>
            </li>
            <li>
              <a
                className={`${link} gap-2`}
                href={waHref()}
                target="_blank"
                rel="noopener noreferrer"
                data-track="whatsapp_click"
                data-track-location="footer"
              >
                <IconWhatsApp size={18} />
                <span>
                  <Placeholder note="WhatsApp number">
                    <bdi dir="ltr">{site.phones.mobile.display}</bdi>
                  </Placeholder>{' '}
                  {t('whatsappSuffix')}
                </span>
              </a>
            </li>
            <li>
              <a
                className={`${link} gap-2`}
                href={mailHref()}
                data-track="email_click"
                data-track-location="footer"
              >
                <IconEmail size={18} />
                {site.email}
              </a>
            </li>
            <li className="flex min-h-11 items-start gap-2 pt-2.5">
              <IconPin size={18} className="mt-0.5 shrink-0" />
              <span>
                {t('location')}
                {site.address.street ? (
                  <span className="block">{site.address.street}</span>
                ) : (
                  <span className="mt-1 block">
                    <Pending note={t('street')} />
                  </span>
                )}
                {!site.hours && <span className="mt-1 block">{t.rich('hoursTemp', richTags())}</span>}
              </span>
            </li>
          </ul>
        </FooterColumn>
        {showFollow && (
          <FooterColumn title={t('follow')}>
            <ul className="flex flex-wrap gap-2 pt-1">
              {(Object.keys(site.socials) as (keyof typeof site.socials)[]).map((k) => {
                const url = site.socials[k];
                const Icon = SOCIAL_ICONS[k];
                if (url)
                  return (
                    <li key={k}>
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="grid size-12 place-items-center rounded-full border-[3px] border-ink bg-yellow text-ink transition-[scale] hover:scale-110"
                        aria-label={SOCIAL_NAMES[k]}
                      >
                        <Icon size={22} />
                      </a>
                    </li>
                  );
                return (
                  <li key={k} className="w-full">
                    <Pending note={t('social', { network: SOCIAL_NAMES[k] })} />
                  </li>
                );
              })}
            </ul>
          </FooterColumn>
        )}
      </div>

      <div className="relative z-[2] border-t-[3px] border-ink bg-blue text-white">
        <div className="shell flex flex-col gap-3 py-5 type-small md:flex-row md:items-center md:justify-between">
          <p>
            {t('copyright', { year })} {t.rich('tradingName', richTags())}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <Link className={link} href="/privacy">
              {t('privacy')}
            </Link>
            <Link className={link} href="/terms">
              {t('terms')}
            </Link>
            <LanguageToggle tone="dark" />
          </div>
        </div>
      </div>
    </footer>
  );
}
