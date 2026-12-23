'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Code2, Home, User } from 'lucide-react';
import AgentRelay, { type RelayAgent } from '@/components/ui/agent-relay';
import { GitHubButton } from '@/components/ui/github-button';
import Greet from '@/components/ui/greet';
import { InternshipBadge } from '@/components/ui/internship-badge';
import { LinkedInButton } from '@/components/ui/linkedin-button';
import StartLoader from '@/components/ui/start-loader';
import { TraitButton } from '@/components/ui/trait-button';
import { AboutSection } from '@/features/about/about-section';
import { WorkSection } from '@/features/work/work-section';
import { INTRO_COPY } from '@/data/intro';
import { useIntroState } from './use-intro-state';
import { useSettleOffset } from './use-settle-offset';

const emptySubscribe = () => () => { };

const NAV_AGENTS: RelayAgent[] = [
  {
    id: 'home',
    name: 'Home',
    icon: <Home className="h-5 w-5" aria-hidden="true" />,
  },
  {
    id: 'about',
    name: 'Me',
    icon: <User className="h-5 w-5" aria-hidden="true" />,
  },
  {
    id: 'work',
    name: 'Work',
    icon: <Code2 className="h-5 w-5" aria-hidden="true" />,
  },
];

function HeroBackgroundTexture({
  src = '/background01.jpg',
  priority = true,
}: {
  src?: string;
  priority?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 select-none overflow-hidden"
      style={{
        maskImage: 'linear-gradient(to left, black 0%, black 40%, transparent 90%)',
        WebkitMaskImage: 'linear-gradient(to left, black 0%, black 40%, transparent 90%)',
      }}
    >
      <Image
        src={src}
        alt=""
        fill
        priority={priority}
        sizes="100vw"
        className="object-cover object-center opacity-55 contrast-110"
      />
    </div>
  );
}

function SubheadlineCopy() {
  return (
    <>
      {INTRO_COPY.subheadline.map((segment, idx) =>
        segment.highlight ? (
          <span
            key={idx}
            className="font-semibold text-greeting underline decoration-chip-progress/45 decoration-2 underline-offset-4"
          >
            {segment.text}
          </span>
        ) : (
          <span key={idx}>{segment.text}</span>
        )
      )}
    </>
  );
}

function StaticSettledFallback() {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center overflow-hidden bg-paper">
      <HeroBackgroundTexture />
      <div className="relative z-10 mx-auto flex h-[70dvh] w-full max-w-5xl flex-col px-6 py-8 sm:px-10 sm:py-10">
        <div className="mt-14 flex w-full flex-col items-start">
          <h1 className="text-greeting text-4xl font-semibold tracking-tight sm:text-5xl md:text-6xl">
            {INTRO_COPY.greeting}
          </h1>
          <p className="mt-4 max-w-xl text-left text-lg leading-relaxed text-neutral-600 sm:text-xl">
            <SubheadlineCopy />
          </p>
          <div className="mt-20 flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              {INTRO_COPY.traits.slice(0, 3).map((trait) => (
                <TraitButton key={trait}>{trait}</TraitButton>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {INTRO_COPY.traits.slice(3, 6).map((trait) => (
                <TraitButton key={trait}>{trait}</TraitButton>
              ))}
            </div>
          </div>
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
  const subheadlineRef = useRef<HTMLParagraphElement>(null);
  const aboutSentinelRef = useRef<HTMLDivElement>(null);
  const [isSubheadlineAboveViewport, setIsSubheadlineAboveViewport] = useState(false);
  const [isPastAboutMid, setIsPastAboutMid] = useState(false);
  const [isNavReady, setIsNavReady] = useState(false);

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
  const showSubheadline = state === 'settled';
  const showTexture = state === 'settled';
  const showSecondBg = state === 'settled' && isSubheadlineAboveViewport;
  const showThirdBg = state === 'settled' && isPastAboutMid;
  const activeNav = showThirdBg ? 'work' : showSecondBg ? 'about' : 'home';

  const handleNavSelect = (id: string) => {
    const behavior: ScrollBehavior = reducedMotion ? 'auto' : 'smooth';
    if (id === 'home') {
      window.scrollTo({ top: 0, behavior });
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior, block: 'start' });
  };

  useEffect(() => {
    if (state !== 'settled') {
      return;
    }

    const subheadlineEl = subheadlineRef.current;
    const aboutSentinelEl = aboutSentinelRef.current;
    if (!subheadlineEl && !aboutSentinelEl) return;

    const subheadlineObserver = subheadlineEl
      ? new IntersectionObserver(
          ([entry]) => {
            if (!entry) return;
            setIsSubheadlineAboveViewport(
              !entry.isIntersecting && entry.boundingClientRect.top < 0
            );
          },
          { threshold: 0 }
        )
      : null;

    const aboutObserver = aboutSentinelEl
      ? new IntersectionObserver(
          ([entry]) => {
            if (!entry) return;
            setIsPastAboutMid(!entry.isIntersecting && entry.boundingClientRect.top < 0);
          },
          { threshold: 0 }
        )
      : null;

    if (subheadlineEl && subheadlineObserver) {
      subheadlineObserver.observe(subheadlineEl);
    }
    if (aboutSentinelEl && aboutObserver) {
      aboutObserver.observe(aboutSentinelEl);
    }

    return () => {
      subheadlineObserver?.disconnect();
      aboutObserver?.disconnect();
    };
  }, [state]);

  useEffect(() => {
    if (state !== 'settled') {
      return;
    }

    const timer = setTimeout(
      () => {
        setIsNavReady(true);
      },
      reducedMotion ? 0 : 1400
    );

    return () => clearTimeout(timer);
  }, [state, reducedMotion]);

  const offset = useSettleOffset(heroRef, greetingRef, showGreeting);

  return (
    <main
      className={`relative w-full bg-void ${
        state === 'settled' ? 'min-h-dvh' : 'h-dvh overflow-hidden'
      }`}
    >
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
        className="pointer-events-none fixed inset-0 z-10 overflow-hidden bg-paper"
        initial={{ opacity: 0 }}
        animate={{ opacity: showBackdrop ? 1 : 0 }}
        transition={{ duration: timing.backdrop / 1000, ease: 'easeOut' }}
      >
        <motion.div
          className="pointer-events-none select-none fixed inset-0 z-0 overflow-hidden"
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: showTexture ? 1 : 0 }}
          transition={
            reducedMotion
              ? { duration: 0 }
              : { duration: timing.backdrop / 1000, ease: 'easeOut' }
          }
        >
          <motion.div
            className="absolute inset-0"
            initial={false}
            animate={{ opacity: !showSecondBg && !showThirdBg ? 1 : 0 }}
            transition={
              reducedMotion
                ? { duration: 0 }
                : { duration: 0.7, ease: 'easeInOut' }
            }
          >
            <HeroBackgroundTexture src="/background01.jpg" priority />
          </motion.div>
          <motion.div
            className="absolute inset-0"
            initial={false}
            animate={{ opacity: showSecondBg && !showThirdBg ? 1 : 0 }}
            transition={
              reducedMotion
                ? { duration: 0 }
                : { duration: 0.7, ease: 'easeInOut' }
            }
          >
            <HeroBackgroundTexture src="/background02.png" priority={false} />
          </motion.div>
          <motion.div
            className="absolute inset-0"
            initial={false}
            animate={{ opacity: showThirdBg ? 1 : 0 }}
            transition={
              reducedMotion
                ? { duration: 0 }
                : { duration: 0.7, ease: 'easeInOut' }
            }
          >
            <HeroBackgroundTexture src="/background03.png" priority={false} />
          </motion.div>
        </motion.div>
      </motion.div>

      <div id="home" className="relative z-20 flex min-h-dvh w-full items-center justify-center">
        <section
          ref={heroRef}
          aria-label="Hero"
          className="relative mx-auto flex h-[70dvh] w-full max-w-5xl flex-col px-6 py-8 sm:px-10 sm:py-10"
        >
        {showGreeting ? (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-6 sm:px-10">
            <motion.div
              ref={greetingRef}
              className="pointer-events-auto relative max-w-full"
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
              <div className="absolute left-0 top-full mt-4 w-[min(36rem,calc(100vw-3rem))]">
                <motion.p
                  ref={subheadlineRef}
                  aria-hidden={!showSubheadline}
                  className={`text-left text-lg leading-relaxed text-neutral-600 sm:text-xl ${
                    showSubheadline ? 'pointer-events-auto' : 'pointer-events-none'
                  }`}
                  initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                  animate={
                    showSubheadline
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0, y: 6 }
                  }
                  transition={
                    reducedMotion
                      ? { duration: 0 }
                      : { duration: 0.5, ease: [0.22, 1, 0.36, 1] }
                  }
                >
                  <SubheadlineCopy />
                </motion.p>
                <motion.div
                  aria-hidden={!showSubheadline}
                  className={`mt-20 flex flex-col gap-2.5 ${
                    showSubheadline ? 'pointer-events-auto' : 'pointer-events-none'
                  }`}
                  initial={reducedMotion ? false : 'hidden'}
                  animate={showSubheadline ? 'visible' : 'hidden'}
                  variants={{
                    hidden: { opacity: 0 },
                    visible: {
                      opacity: 1,
                      transition: reducedMotion
                        ? { duration: 0 }
                        : { delayChildren: 0.65, staggerChildren: 0.08 },
                    },
                  }}
                >
                  {[INTRO_COPY.traits.slice(0, 3), INTRO_COPY.traits.slice(3, 6)].map(
                    (row, rowIdx) => (
                      <div
                        key={rowIdx}
                        className="flex flex-wrap items-center gap-2.5"
                      >
                        {row.map((trait) => (
                          <motion.div
                            key={trait}
                            variants={{
                              hidden: reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 },
                              visible: {
                                opacity: 1,
                                y: 0,
                                transition: reducedMotion
                                  ? { duration: 0 }
                                  : { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
                              },
                            }}
                          >
                            <TraitButton>{trait}</TraitButton>
                          </motion.div>
                        ))}
                      </div>
                    )
                  )}
                </motion.div>
              </div>
            </motion.div>
          </div>
        ) : null}

        {/* [SLOT: hero-title] */}
        <div data-slot="hero-title" className="relative z-10 mt-16 w-full flex-1" />
        </section>
      </div>

      {state === 'settled' ? (
        <>
          <AboutSection reducedMotion={reducedMotion} sentinelRef={aboutSentinelRef} />
          <WorkSection />
        </>
      ) : null}

      {!mounted ? (
        <div className="intro-css-fallback pointer-events-none">
          <StaticSettledFallback />
        </div>
      ) : null}

      <motion.div
        aria-hidden={!isNavReady}
        className={`fixed left-4 top-1/2 z-40 -translate-y-1/2 sm:left-6 ${
          isNavReady ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
        initial={{ opacity: 0, x: -12 }}
        animate={isNavReady ? { opacity: 1, x: 0 } : { opacity: 0, x: -12 }}
        transition={
          reducedMotion
            ? { duration: 0 }
            : { duration: 0.5, ease: 'easeOut' }
        }
      >
        <AgentRelay
          agents={NAV_AGENTS}
          value={activeNav}
          onChange={handleNavSelect}
          showRouter={false}
          showTasks={false}
          colored={false}
          width={196}
          spacing={14}
          duration={reducedMotion ? 0 : 720}
        />
      </motion.div>

      <motion.div
        aria-hidden={!showBackdrop}
        className={`fixed top-6 right-6 z-50 flex items-center gap-3 ${
          showBackdrop ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
        initial={reducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: showBackdrop ? 1 : 0 }}
        transition={
          reducedMotion
            ? { duration: 0 }
            : { duration: timing.backdrop / 1000, ease: 'easeOut' }
        }
      >
        <InternshipBadge />
        <GitHubButton />
        <LinkedInButton />
      </motion.div>

      <noscript>
        <StaticSettledFallback />
      </noscript>
    </main>
  );
}
