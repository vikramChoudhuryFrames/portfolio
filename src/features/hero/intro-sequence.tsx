'use client';

import { useRef, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import Greet from '@/components/ui/greet';
import StartLoader from '@/components/ui/start-loader';
import { INTRO_COPY } from '@/data/intro';
import { useIntroState } from './use-intro-state';
import { useSettleOffset } from './use-settle-offset';

const emptySubscribe = () => () => { };

function HeroRightVisual() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 right-0 z-0 flex w-[45vw] max-w-[45vw] select-none items-center justify-end overflow-hidden"
    >
      <div className="relative h-[80dvh] w-full">
        <Image
          src="/background01.png"
          alt=""
          fill
          priority
          sizes="45vw"
          className="object-contain object-right"
        />
      </div>
    </div>
  );
}

function StaticSettledFallback() {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center overflow-hidden bg-paper">
      <HeroRightVisual />
      <div className="relative z-10 mx-auto flex h-[70dvh] w-full max-w-5xl flex-col px-6 py-8 sm:px-10 sm:py-10">
        <div className="flex w-full justify-start">
          <h1 className="text-greeting text-4xl font-semibold tracking-tight sm:text-5xl md:text-6xl">
            {INTRO_COPY.greeting}
          </h1>
        </div>
        <div data-slot="hero-title" className="mt-16 w-full flex-1" />
      </div>
    </div>
  );
}

export default function IntroSequence() {
  const { state, reducedMotion, timing, onRevealComplete } = useIntroState();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const heroRef = useRef<HTMLElement>(null);
  const greetingRef = useRef<HTMLDivElement>(null);

  const showLoader =
    state === 'loading-visible' || state === 'done-hold' || state === 'transition-light';
  const showBackdrop =
    state === 'transition-light' ||
    state === 'greeting-reveal' ||
    state === 'greeting-settle' ||
    state === 'settled';
  const showGreeting =
    state === 'greeting-reveal' || state === 'greeting-settle' || state === 'settled';
  const shouldSettle = state === 'greeting-settle' || state === 'settled';
  const showHeroImage = state === 'settled';

  const offset = useSettleOffset(heroRef, greetingRef, showGreeting);

  return (
    <main className="relative flex h-dvh w-full items-center justify-center overflow-hidden bg-void">
      {showLoader ? (
        <motion.div
          className="absolute inset-0 z-0 grid place-items-center px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: timing.fade / 1000, ease: 'easeOut' }}
        >
          <StartLoader
            icon="terminal"
            color="var(--color-ink)"
            surfaceColor="var(--color-chip-surface)"
            progressColor="var(--color-chip-progress)"
            doneColor="var(--color-chip-done)"
            errorColor="var(--color-chip-error)"
            size={48}
            radius={10}
            progressOpacity={0.08}
            expectedMs={timing.run}
            washOpacity={0.14}
            shake={reducedMotion ? 0 : 6}
            showTimer={true}
            status={state === 'loading-visible' ? 'running' : 'done'}
            name={INTRO_COPY.loaderName}
            argument={INTRO_COPY.loaderArgument}
          />
        </motion.div>
      ) : null}

      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden bg-paper"
        initial={{ opacity: 0 }}
        animate={{ opacity: showBackdrop ? 1 : 0 }}
        transition={{ duration: timing.backdrop / 1000, ease: 'easeOut' }}
      >
        <motion.div
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: showHeroImage ? 1 : 0 }}
          transition={
            reducedMotion
              ? { duration: 0 }
              : { duration: timing.backdrop / 1000, ease: 'easeOut' }
          }
        >
          <HeroRightVisual />
        </motion.div>
      </motion.div>

      <section
        ref={heroRef}
        aria-label="Hero"
        className="relative z-20 mx-auto flex h-[70dvh] w-full max-w-5xl flex-col px-6 py-8 sm:px-10 sm:py-10"
      >
        {showGreeting ? (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-6 sm:px-10">
            <motion.div
              ref={greetingRef}
              className="pointer-events-auto max-w-full"
              initial={reducedMotion ? false : { x: 0, y: 0 }}
              animate={shouldSettle ? { x: offset.x, y: offset.y } : { x: 0, y: 0 }}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : state === 'greeting-settle'
                    ? {
                      delay: timing.pause / 1000,
                      duration: timing.settle / 1000,
                      ease: [0.22, 1, 0.36, 1],
                    }
                    : { duration: 0.2, ease: [0.22, 1, 0.36, 1] }
              }
            >
              <Greet
                text={INTRO_COPY.greeting}
                tag="h1"
                textAlign="left"
                className="text-greeting text-4xl font-semibold tracking-tight sm:text-5xl md:text-6xl"
                onComplete={onRevealComplete}
              />
            </motion.div>
          </div>
        ) : null}

        {/* [SLOT: hero-title] */}
        <div data-slot="hero-title" className="relative z-10 mt-16 w-full flex-1" />
      </section>

      {!mounted ? (
        <div className="intro-css-fallback pointer-events-none">
          <StaticSettledFallback />
        </div>
      ) : null}

      <noscript>
        <StaticSettledFallback />
      </noscript>
    </main>
  );
}
