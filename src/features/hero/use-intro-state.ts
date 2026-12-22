'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { INTRO_TIMING, type IntroState, type IntroTiming } from '@/data/intro';

interface IntroMachine {
  state: IntroState;
  reducedMotion: boolean;
  timing: IntroTiming;
}

export function useIntroState() {
  const [machine, setMachine] = useState<IntroMachine>({
    state: 'idle-black',
    reducedMotion: false,
    timing: INTRO_TIMING.full,
  });

  const revealHandledRef = useRef(false);
  const revealTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startSettle = useCallback(() => {
    if (revealHandledRef.current) return;
    revealHandledRef.current = true;

    if (revealTimerRef.current) {
      clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }

    setMachine((prev) => {
      if (prev.reducedMotion) {
        return { ...prev, state: 'settled' };
      }

      settleTimerRef.current = setTimeout(() => {
        setMachine((curr) => ({ ...curr, state: 'settled' }));
      }, prev.timing.pause + prev.timing.settle);

      return { ...prev, state: 'greeting-settle' };
    });
  }, []);

  useEffect(() => {
    const isReduced =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
    const activeTiming = isReduced ? INTRO_TIMING.reduced : INTRO_TIMING.full;

    const timers: ReturnType<typeof setTimeout>[] = [];

    timers.push(
      setTimeout(() => {
        setMachine({ state: 'loading-visible', reducedMotion: isReduced, timing: activeTiming });
      }, activeTiming.delay)
    );

    timers.push(
      setTimeout(() => {
        setMachine({ state: 'done-hold', reducedMotion: isReduced, timing: activeTiming });
      }, activeTiming.delay + activeTiming.run)
    );

    const afterHoldAt = activeTiming.delay + activeTiming.run + activeTiming.hold;

    if (isReduced) {
      timers.push(
        setTimeout(() => {
          revealHandledRef.current = true;
          setMachine({ state: 'settled', reducedMotion: true, timing: activeTiming });
        }, afterHoldAt)
      );
    } else {
      timers.push(
        setTimeout(() => {
          setMachine({ state: 'transition-light', reducedMotion: false, timing: activeTiming });
        }, afterHoldAt)
      );

      const revealAt = afterHoldAt + activeTiming.backdrop;
      timers.push(
        setTimeout(() => {
          setMachine({ state: 'greeting-reveal', reducedMotion: false, timing: activeTiming });
          revealTimerRef.current = setTimeout(() => {
            startSettle();
          }, activeTiming.revealTimeout);
        }, revealAt)
      );
    }

    return () => {
      for (const timer of timers) {
        clearTimeout(timer);
      }
      if (revealTimerRef.current) {
        clearTimeout(revealTimerRef.current);
        revealTimerRef.current = null;
      }
      if (settleTimerRef.current) {
        clearTimeout(settleTimerRef.current);
        settleTimerRef.current = null;
      }
    };
  }, [startSettle]);

  return {
    state: machine.state,
    reducedMotion: machine.reducedMotion,
    timing: machine.timing,
    onRevealComplete: startSettle,
  };
}
