'use client';

import React, { useMemo, useRef } from 'react';
import { motion, useInView, useReducedMotion, type Variants } from 'framer-motion';

export type SplitType = 'chars' | 'words';
export type SplitEffect = 'rise' | 'fade' | 'blur';
export type StaggerFrom = 'start' | 'center' | 'end';

export interface GreetProps {
  text: string;
  className?: string;
  delay?: number; // ms between each character/word (default: 50)
  duration?: number; // seconds per item animation (default: 0.6)
  effect?: SplitEffect;
  splitType?: SplitType;
  staggerFrom?: StaggerFrom;
  textAlign?: React.CSSProperties['textAlign'];
  tag?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span' | 'div';
  trigger?: 'mount' | 'view';
  threshold?: number;
  rootMargin?: string;
  color?: string;
  onComplete?: () => void;
  onLetterAnimationComplete?: () => void;
}

export type SplitTextProps = GreetProps;

export default function Greet({
  text,
  className = '',
  delay = 50,
  duration = 0.6,
  effect = 'rise',
  splitType = 'chars',
  staggerFrom = 'start',
  textAlign = 'center',
  tag: Tag = 'p',
  trigger = 'mount',
  threshold = 0.1,
  rootMargin = '-50px',
  color,
  onComplete,
  onLetterAnimationComplete,
}: GreetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const hasCompletedRef = useRef(false);
  const prefersReducedMotion = useReducedMotion();
  const isInView = useInView(containerRef, {
    once: true,
    amount: threshold,
    margin: rootMargin as `${number}px`,
  });

  const shouldAnimate = trigger === 'mount' ? true : isInView;

  const items = useMemo(() => {
    if (splitType === 'words') {
      return text.split(' ').map((word, idx, arr) =>
        idx < arr.length - 1 ? `${word}\u00A0` : word
      );
    }
    return text.split('');
  }, [text, splitType]);

  const staggerSec = delay / 1000;

  const containerVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: prefersReducedMotion ? 0 : staggerSec,
        staggerDirection: staggerFrom === 'end' ? -1 : 1,
      },
    },
  };

  const getItemVariants = (): Variants => {
    if (prefersReducedMotion) {
      return {
        hidden: { opacity: 1, y: 0, filter: 'blur(0px)' },
        visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0 } },
      };
    }

    switch (effect) {
      case 'fade':
        return {
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: { duration, ease: [0.22, 1, 0.36, 1] },
          },
        };
      case 'blur':
        return {
          hidden: { opacity: 0, filter: 'blur(8px)', y: 8 },
          visible: {
            opacity: 1,
            filter: 'blur(0px)',
            y: 0,
            transition: { duration, ease: [0.22, 1, 0.36, 1] },
          },
        };
      case 'rise':
      default:
        return {
          hidden: { opacity: 0, y: '100%' },
          visible: {
            opacity: 1,
            y: '0%',
            transition: { duration, ease: [0.22, 1, 0.36, 1] },
          },
        };
    }
  };

  const itemVariants = getItemVariants();

  return (
    <div ref={containerRef} style={{ textAlign }}>
      <Tag
        className={`inline-block whitespace-normal ${effect === 'rise' ? 'overflow-hidden' : 'overflow-visible'} ${className}`}
        style={{ textAlign, wordWrap: 'break-word', color }}
        aria-label={text}
      >
        <motion.span
          aria-hidden="true"
          className="inline-block"
          variants={containerVariants}
          initial="hidden"
          animate={shouldAnimate ? 'visible' : 'hidden'}
          onAnimationComplete={(definition) => {
            if (definition === 'visible' && !hasCompletedRef.current) {
              hasCompletedRef.current = true;
              onComplete?.();
              onLetterAnimationComplete?.();
            }
          }}
        >
          {items.map((item, idx) => (
            <motion.span
              key={`${item}-${idx}`}
              variants={itemVariants}
              className="inline-block will-change-transform"
              style={{ whiteSpace: item === ' ' ? 'pre' : 'normal' }}
            >
              {item === ' ' ? '\u00A0' : item}
            </motion.span>
          ))}
        </motion.span>
      </Tag>
    </div>
  );
}
