'use client';

import { useCallback, useLayoutEffect, useState, type RefObject } from 'react';

export interface SettleOffset {
  x: number;
  y: number;
}

export function useSettleOffset(
  containerRef: RefObject<HTMLElement | null>,
  targetRef: RefObject<HTMLElement | null>,
  enabled: boolean
): SettleOffset {
  const [offset, setOffset] = useState<SettleOffset>({ x: 0, y: 0 });

  const measure = useCallback(() => {
    const container = containerRef.current;
    const target = targetRef.current;
    if (!container || !target) return;

    const styles = getComputedStyle(container);
    const padTop = parseFloat(styles.paddingTop) || 0;
    const padRight = parseFloat(styles.paddingRight) || 0;

    // offsetLeft/offsetTop are relative to the positioned container and
    // unaffected by CSS transforms, so remeasuring never accumulates drift.
    const x = container.clientWidth - padRight - (target.offsetLeft + target.offsetWidth);
    const y = padTop - target.offsetTop;

    setOffset((prev) => (prev.x === x && prev.y === y ? prev : { x, y }));
  }, [containerRef, targetRef]);

  useLayoutEffect(() => {
    if (!enabled) return;

    measure();

    const container = containerRef.current;
    const target = targetRef.current;
    if (!container || !target) return;

    const observer = new ResizeObserver(measure);
    observer.observe(container);
    observer.observe(target);

    window.addEventListener('resize', measure);

    let active = true;
    document.fonts?.ready.then(() => {
      if (active) measure();
    });

    return () => {
      active = false;
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [enabled, measure, containerRef, targetRef]);

  return offset;
}
