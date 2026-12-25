'use client';

import type { RefObject } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ABOUT_COPY } from '@/data/about';

interface AboutSectionProps {
  reducedMotion?: boolean;
  sentinelRef?: RefObject<HTMLDivElement | null>;
}

export function AboutSection({ reducedMotion, sentinelRef }: AboutSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const shouldReduceMotion = reducedMotion ?? Boolean(prefersReducedMotion);

  return (
    <section
      id="about"
      aria-label={ABOUT_COPY.title}
      className="relative z-20 flex min-h-[100dvh] w-full flex-col justify-center"
    >
      <div
        ref={sentinelRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-[60%] h-px w-px"
      />
      <div className="mx-auto w-full max-w-5xl px-6 py-8 sm:px-10 sm:py-10">
        <motion.div
          className="max-w-2xl"
          initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
          }
        >
          <h2 className="text-3xl font-semibold tracking-tight text-neutral-950 sm:text-4xl">
            {ABOUT_COPY.title}
          </h2>

          <p className="mt-8 text-lg leading-relaxed text-neutral-900 sm:text-[19px]">
            {ABOUT_COPY.lead}
          </p>

          <p className="mt-8 text-lg leading-relaxed text-neutral-900 sm:text-[19px]">
            {ABOUT_COPY.paragraphs.childhood}
          </p>

          <p className="mt-4 text-lg leading-relaxed text-neutral-900 sm:text-[19px]">
            {ABOUT_COPY.paragraphs.designBeforeQuote}
            <em>&ldquo;{ABOUT_COPY.paragraphs.designQuote}&rdquo;</em>
            {ABOUT_COPY.paragraphs.designAfterQuote}
          </p>

          <p className="mt-4 text-lg leading-relaxed text-neutral-900 sm:text-[19px]">
            {ABOUT_COPY.paragraphs.engineering}
          </p>

          <p className="mt-4 text-lg leading-relaxed text-neutral-900 sm:text-[19px]">
            {ABOUT_COPY.paragraphs.closing}
          </p>
        </motion.div>
      </div>
    </section>
  );
}
