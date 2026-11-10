import './globals.css';
import Link from 'next/link';
import { Logo } from '@/components/brand/Logo';
import { SvgSprite } from '@/components/brand/SvgSprite';
import { PosterTitle } from '@/components/pages/Poster';
import { PopArt } from '@/components/pop/Art';
import { Kapow, Ticket } from '@/components/pop/Shapes';
import { fontVariables } from '@/lib/fonts';

// Fallback for requests outside the locale matcher. Locale-aware 404 is [locale]/not-found.tsx.
export default function RootNotFound() {
  return (
    <html lang="en" className={fontVariables('en')}>
      <body className="min-h-svh bg-yellow text-ink">
        <SvgSprite />
        <main className="on-yellow relative flex min-h-svh flex-col overflow-hidden bg-yellow text-center">
          <div aria-hidden className="sunrays absolute inset-0 [--ray-b:rgb(255_255_255/0.5)] [--ray-x:50%] [--ray-y:86%]" />
          <div className="relative z-[2] shell my-auto pt-10">
            <Logo sticker className="mx-auto h-auto w-44" />
            <PosterTitle
              text="This page got thrown out."
              mark="thrown out."
              markClassName="text-red"
              className="mx-auto mt-10 max-w-[11ch]"
            />
            <p className="mx-auto mt-7 max-w-[40ch] text-lg leading-snug font-semibold md:text-xl">
              It’s probably being recycled into something useful. Meanwhile, try one of these:
            </p>
            <Link href="/" className="pop-shape-link mt-8 inline-block">
              <Ticket size="lg" fill="red" ink="white" tilt={-3}>
                Go to homepage
              </Ticket>
            </Link>
          </div>
          <div className="relative mt-12">
            <div aria-hidden className="floor-404 checker" />
            <div className="relative mx-auto w-[min(86%,620px)]" aria-hidden>
              <PopArt name="aloom/flat" ratio={1.6} sizes="(min-width:768px) 620px, 86vw" className="mx-auto" />
              <span className="absolute -end-[4%] -top-[34%] text-[clamp(0.875rem,2.24vw,1.75rem)] lg:-end-[24%] lg:-top-[14%]">
                <Kapow fill="red" ink="white" tilt={9}>
                  <span className="font-retro">404</span>
                </Kapow>
              </span>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
