'use client';

import { forwardRef, useEffect, useState, type ComponentProps, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { IconCheck } from '../icons';
import { burstPath } from '../pop/paths';
import { cn } from '@/lib/cn';

/** Translate a schema error key ("phone", "tooLong") to a specific message. */
export function useErrorText() {
  const t = useTranslations('forms.errors');
  return (key?: string, max?: number) => (key ? t(key as 'phone', { max: max ?? 120 }) : undefined);
}

const control = 'pop-control w-full px-4 text-base text-ink outline-none';

const ERR_BURST = burstPath(100, 100, 14, 0.24, 4, 0.3);

/** Little red burst with a "!" that flags an error. */
export function ErrorBurst({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={cn('size-7 shrink-0 -rotate-6', className)}
      aria-hidden
      focusable="false"
    >
      <path d={ERR_BURST} fill="var(--color-red)" />
      <path d="M43 22h14l-3 36h-8z" fill="#fff" />
      <circle cx="50" cy="70" r="7.5" fill="#fff" />
    </svg>
  );
}

type FieldShell = {
  id: string;
  label: ReactNode;
  required?: boolean;
  optionalLabel?: string;
  help?: ReactNode;
  error?: string;
  className?: string;
  children: ReactNode;
  /** bump to replay the shake on each failed submit */
  shakeKey?: number;
};

/** Visible label, helper, Red error with icon; shakes once (6px × 2, 240ms) when an error appears (§4.4). */
export function Field({
  id,
  label,
  required,
  optionalLabel,
  help,
  error,
  className,
  children,
  shakeKey,
}: FieldShell) {
  const [shake, setShake] = useState(false);
  useEffect(() => {
    if (!error) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- replay the one-off shake
    setShake(true);
    const t = setTimeout(() => setShake(false), 260);
    return () => clearTimeout(t);
  }, [error, shakeKey]);
  return (
    <div className={cn(shake && 'shake', className)}>
      <label
        htmlFor={id}
        className="mb-2 flex items-baseline gap-1.5 text-[1.0625rem] leading-tight font-extrabold tracking-[-0.02em] text-ink"
      >
        {label}
        {required ? (
          <span aria-hidden className="text-red">
            *
          </span>
        ) : (
          optionalLabel && <span className="type-small font-medium tracking-normal text-ink/70">({optionalLabel})</span>
        )}
      </label>
      {children}
      {help && !error && (
        <p id={`${id}-help`} className="mt-2 type-small text-ink/75">
          {help}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-2 flex items-center gap-2 type-small font-bold text-red">
          <ErrorBurst />
          {error}
        </p>
      )}
    </div>
  );
}

export function describedBy(id: string, error?: string, help?: boolean) {
  return (
    [error ? `${id}-error` : null, !error && help ? `${id}-help` : null].filter(Boolean).join(' ') ||
    undefined
  );
}

export const Input = forwardRef<HTMLInputElement, ComponentProps<'input'> & { invalid?: boolean }>(
  function Input({ className, invalid, ...rest }, ref) {
    return (
      <input
        ref={ref}
        aria-invalid={invalid || undefined}
        className={cn(control, 'h-14', className)}
        {...rest}
      />
    );
  },
);

export const Textarea = forwardRef<HTMLTextAreaElement, ComponentProps<'textarea'> & { invalid?: boolean }>(
  function Textarea({ className, invalid, ...rest }, ref) {
    return (
      <textarea
        ref={ref}
        aria-invalid={invalid || undefined}
        className={cn(control, 'min-h-32 py-3 leading-relaxed', className)}
        {...rest}
      />
    );
  },
);

export const Select = forwardRef<HTMLSelectElement, ComponentProps<'select'> & { invalid?: boolean }>(
  function Select({ className, invalid, children, ...rest }, ref) {
    return (
      <select
        ref={ref}
        aria-invalid={invalid || undefined}
        className={cn(
          control,
          'h-14 appearance-none [background-image:var(--caret)] bg-[length:20px] [background-position:right_16px_center] bg-no-repeat pe-12 rtl:[background-position:left_16px_center]',
          className,
        )}
        style={{
          ['--caret' as string]: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M3 6l5 5 5-5' fill='none' stroke='%230B0B12' stroke-width='2.8' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
        }}
        {...rest}
      >
        {children}
      </select>
    );
  },
);

/** Consent / single checkbox with a big hit area. */
export const Checkbox = forwardRef<
  HTMLInputElement,
  ComponentProps<'input'> & { label: ReactNode; invalid?: boolean; errorId?: string }
>(function Checkbox({ label, invalid, errorId, className, id, ...rest }, ref) {
  return (
    <label htmlFor={id} className={cn('flex cursor-pointer items-start gap-3', className)}>
      <span className="relative grid size-8 shrink-0 place-items-center">
        <input
          ref={ref}
          id={id}
          type="checkbox"
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? errorId : undefined}
          className="peer size-8 cursor-pointer appearance-none rounded-[9px] border-[3px] border-ink bg-white checked:bg-yellow aria-[invalid=true]:border-red"
          {...rest}
        />
        <IconCheck
          size={20}
          className="pop-check pointer-events-none absolute text-ink opacity-0 peer-checked:opacity-100"
        />
      </span>
      <span className="pt-1 leading-snug font-medium text-ink">{label}</span>
    </label>
  );
});

/**
 * Honeypot: hidden from people and assistive tech, tempting to bots. Clipped in place
 * rather than pushed off-screen: a far-left offset becomes scrollable overflow in RTL.
 */
export function Honeypot({ register, label }: { register: object; label: string }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute start-0 top-0 h-px w-px overflow-hidden opacity-0 [clip-path:inset(50%)]"
    >
      <label>
        {label}
        <input type="text" tabIndex={-1} autoComplete="off" {...register} />
      </label>
    </div>
  );
}

/** Error summary at the top on submit (§12.2). Focused when shown. */
export function ErrorSummary({
  errors,
  labels,
  formError,
  focusKey,
}: {
  errors: Record<string, string | undefined>;
  labels: Record<string, string>;
  formError?: string;
  focusKey: number;
}) {
  const t = useTranslations('forms');
  const keys = Object.keys(errors).filter((k) => errors[k] && labels[k]);
  const ref = (el: HTMLDivElement | null) => {
    if (el && focusKey > 0) el.focus();
  };
  if (!keys.length && !formError) return null;
  return (
    <div
      key={focusKey}
      ref={ref}
      tabIndex={-1}
      role="alert"
      className="on-red pop-summary relative mb-9 bg-red p-5 text-white outline-none focus-visible:outline-3 focus-visible:outline-ink sm:ps-24"
    >
      <svg
        viewBox="0 0 100 100"
        className="pointer-events-none absolute -start-3 -top-7 hidden w-[92px] -rotate-12 overflow-visible sm:block"
        aria-hidden
        focusable="false"
      >
        <path d={ERR_BURST} fill="var(--color-ink)" transform="translate(4 5)" />
        <path
          d={ERR_BURST}
          fill="var(--color-yellow)"
          stroke="var(--color-ink)"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M42 24h16l-4 33h-8z" fill="var(--color-ink)" />
        <circle cx="50" cy="69" r="7.5" fill="var(--color-ink)" />
      </svg>
      {formError && <p className="text-lg leading-snug font-bold">{formError}</p>}
      {keys.length > 0 && (
        <>
          <p className="type-h4">{t('summary', { count: keys.length })}</p>
          <ul className="mt-2 list-disc ps-5">
            {keys.map((k) => (
              <li key={k}>
                <a href={`#f-${k}`} className="font-bold underline underline-offset-2">
                  {labels[k].replace(/\.$/, '')}
                </a>
                : {errors[k]}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
