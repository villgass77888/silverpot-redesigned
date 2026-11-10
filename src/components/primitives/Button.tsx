import type { ComponentProps, ReactNode } from 'react';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/cn';
import { LogoStar } from '@/components/brand/Logo';
import { IconWhatsApp } from '@/components/icons';

export type ButtonVariant = 'primary' | 'secondary' | 'yellow' | 'blue' | 'pink' | 'ghost' | 'whatsapp';
export type ButtonSize = 'sm' | 'md' | 'lg';
/** `ticket` = bitten-corner admission ticket with dotted rows (hero CTAs). */
export type ButtonShape = 'slab' | 'ticket';

type Common = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  shape?: ButtonShape;
  icon?: ReactNode;
  iconEnd?: ReactNode;
  loading?: boolean;
  /** Deeper slab at rest (hero CTAs). */
  raised?: boolean;
  full?: boolean;
  className?: string;
  children?: ReactNode;
};

type AsButton = Common & Omit<ComponentProps<'button'>, keyof Common> & { href?: undefined };
type AsLink = Common &
  Omit<ComponentProps<'a'>, keyof Common | 'href'> & {
    href: string;
    /** analytics: data-track event name, picked up by the global click listener */
    track?: string;
    trackLocation?: string;
    /** false = don't prefetch the route while the link is in view (heavy form pages) */
    prefetch?: boolean;
  };

export type ButtonProps = AsButton | AsLink;

const EXTERNAL = /^(https?:|tel:|mailto:)/;

/** Flat colour, 3px ink outline, hard slab, stamp press (src/app/pop/cards.css). */
export function buttonClasses({
  variant = 'primary',
  size = 'md',
  shape = 'slab',
  raised,
  full,
  className,
}: Pick<Common, 'variant' | 'size' | 'shape' | 'raised' | 'full' | 'className'>) {
  return cn(
    'pop-btn',
    `pop-btn--${variant}`,
    `pop-btn--${size}`,
    raised && variant !== 'ghost' && 'pop-btn--raised',
    shape === 'ticket' && variant !== 'ghost' && 'pop-ticket',
    full && 'w-full',
    className,
  );
}

function Inner({ icon, iconEnd, loading, children, variant }: Common) {
  const lead = icon ?? (variant === 'whatsapp' ? <IconWhatsApp size={20} /> : null);
  return (
    <>
      <span className={cn('relative inline-flex items-center gap-[inherit]', loading && 'invisible')}>
        {lead}
        {children}
        {iconEnd}
      </span>
      {loading && (
        <span className="absolute inset-0 grid place-items-center">
          <LogoStar className="size-6" spin />
        </span>
      )}
    </>
  );
}

/**
 * Button. Labels say exactly what happens, sentence case, no trailing arrows.
 * Pass `href` to render a link (internal → locale-aware Link; tel:/mailto:/https → <a>).
 */
export function Button(props: ButtonProps) {
  const {
    variant = 'primary',
    size = 'md',
    shape,
    icon,
    iconEnd,
    loading,
    raised,
    full,
    className,
    children,
  } = props;
  const cls = buttonClasses({ variant, size, shape, raised, full, className });
  const inner = (
    <Inner icon={icon} iconEnd={iconEnd} loading={loading} variant={variant}>
      {children}
    </Inner>
  );

  if (props.href !== undefined) {
    const {
      href,
      track,
      trackLocation,
      prefetch,
      variant: _v,
      size: _s,
      shape: _sh,
      icon: _i,
      iconEnd: _ie,
      loading: _l,
      raised: _r,
      full: _f,
      className: _c,
      children: _ch,
      ...rest
    } = props as AsLink;
    const data = track ? { 'data-track': track, 'data-track-location': trackLocation ?? '' } : {};
    if (EXTERNAL.test(href)) {
      const newTab = href.startsWith('http');
      return (
        <a
          href={href}
          className={cls}
          {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          {...data}
          {...rest}
        >
          {inner}
        </a>
      );
    }
    return (
      <Link href={href} className={cls} prefetch={prefetch} {...data} {...(rest as object)}>
        {inner}
      </Link>
    );
  }

  const {
    variant: _v,
    size: _s,
    shape: _sh,
    icon: _i,
    iconEnd: _ie,
    loading: _l,
    raised: _r,
    full: _f,
    className: _c,
    children: _ch,
    type = 'button',
    ...rest
  } = props as AsButton;
  return (
    <button type={type} className={cls} aria-busy={loading || undefined} {...rest}>
      {inner}
    </button>
  );
}
