'use client';

import { useRef, useSyncExternalStore } from 'react';
import { motion } from 'framer-motion';
import Greet from '@/components/ui/greet';
import StartLoader from '@/components/ui/start-loader';
import { INTRO_COPY } from '@/data/intro';
import { useIntroState } from './use-intro-state';
import { useSettleOffset } from './use-settle-offset';

const emptySubscribe = () => () => { };

const BACKDROP_GRADIENT = [
  'radial-gradient(60% 50% at 75% 20%, var(--color-glow-primary), transparent 70%)',
  'radial-gradient(50% 45% at 25% 80%, var(--color-glow-secondary), transparent 70%)',
].join(', ');

function StaticSettledFallback() {
  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-paper"
      style={{ backgroundImage: BACKDROP_GRADIENT }}
    >
      <div className="mx-auto flex h-[70dvh] w-full max-w-5xl flex-col px-6 py-8 sm:px-10 sm:py-10">
        <div className="flex w-full justify-end">
          <h1 className="text-greeting text-2xl font-semibold tracking-tight sm:text-3xl md:text-4xl">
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
        className="pointer-events-none absolute inset-0 z-10 bg-paper"
        style={{ backgroundImage: BACKDROP_GRADIENT }}
        initial={{ opacity: 0 }}
        animate={{ opacity: showBackdrop ? 1 : 0 }}
        transition={{ duration: timing.backdrop / 1000, ease: 'easeOut' }}
      />

      <section
        ref={heroRef}
        aria-label="Hero"
        className="relative z-20 mx-auto flex h-[70dvh] w-full max-w-5xl flex-col px-6 py-8 sm:px-10 sm:py-10"
      >
        {showGreeting ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-6 sm:px-10">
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
                className="text-greeting text-2xl font-semibold tracking-tight sm:text-3xl md:text-4xl"
                onComplete={onRevealComplete}
              />
            </motion.div>
          </div>
        ) : null}

        {/* [SLOT: hero-title] */}
        <div data-slot="hero-title" className="mt-16 w-full flex-1" />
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
