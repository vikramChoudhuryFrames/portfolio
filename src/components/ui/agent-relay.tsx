'use client';

import type { CSSProperties, KeyboardEvent, PointerEvent, ReactNode } from 'react';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Compass, GitBranch, Palette, Search, Terminal } from 'lucide-react';

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export interface RelayAgent {
  id: string;
  name: string;
  task?: string;
  icon?: ReactNode;
  color?: string;
  disabled?: boolean;
}

export interface AgentRelayProps {
  agents?: RelayAgent[];
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  label?: string;
  width?: number;
  spacing?: number;
  duration?: number;
  showTasks?: boolean;
  showRouter?: boolean;
  colored?: boolean;
  disabled?: boolean;
  className?: string;
  /** Degrees between neighboring items along the arc. */
  tilt?: number;
  /** Horizontal inward curve multiplier (0 = straight vertical stack). */
  curve?: number;
  /** Opacity drop per step away from the active item. */
  fade?: number;
  /** Minimum opacity floor for distant items so they remain readable/clickable. */
  minOpacity?: number;
  /** Blur in pixels per step away from the active item (active is always 0). */
  blur?: number;
  /** Exponential smoothing time constant in milliseconds. */
  smoothing?: number;
  /** Allow vertical pointer dragging to spin the wheel. */
  draggable?: boolean;
  /** Optional sound URL played on selection change (throttled to 70ms). */
  soundSrc?: string;
}

const DEFAULT_AGENTS: RelayAgent[] = [
  {
    id: 'scout',
    name: 'Scout',
    task: 'Scan context & surface signals',
    icon: <Compass className="h-4 w-4" aria-hidden="true" />,
    color: '#0ea5e9',
  },
  {
    id: 'research',
    name: 'Research',
    task: 'Synthesize docs & edge cases',
    icon: <Search className="h-4 w-4" aria-hidden="true" />,
    color: '#8b5cf6',
  },
  {
    id: 'studio',
    name: 'Studio',
    task: 'Shape UI architecture & flows',
    icon: <Palette className="h-4 w-4" aria-hidden="true" />,
    color: '#ec4899',
  },
  {
    id: 'engineering',
    name: 'Engineering',
    task: 'Implement & verify changes',
    icon: <Terminal className="h-4 w-4" aria-hidden="true" />,
    color: '#22c55e',
  },
];

const SOURCE_WIDTH = 76;
const CURVE_SPAN = 64;
const ROW_HEIGHT_WITH_TASK = 68;
const ROW_HEIGHT_COMPACT = 64;
const DRAG_THRESHOLD_PX = 4;
const SETTLE_EPSILON = 0.001;
const SOUND_THROTTLE_MS = 70;
const SOUND_VOLUME = 0.5;
const DEFAULT_SOUND_SRC = '/assets/sounds/click-soft.mp3';

interface ArcMetrics {
  x: number;
  y: number;
  rotateDeg: number;
  opacity: number;
  blurPx: number;
}

function computeArcMetrics(
  distance: number,
  radius: number,
  rowH: number,
  tiltRad: number,
  curve: number,
  fade: number,
  minOpacity: number,
  blur: number,
  reducedMotion: boolean
): ArcMetrics {
  const dist = Math.abs(distance);
  if (reducedMotion) {
    return {
      x: 0,
      y: distance * rowH,
      rotateDeg: 0,
      opacity: Math.max(minOpacity, 1 - dist * fade),
      blurPx: 0,
    };
  }

  const ang = clamp(distance * tiltRad, -Math.PI / 2, Math.PI / 2);
  return {
    x: -radius * (1 - Math.cos(ang)) * curve,
    y: radius * Math.sin(ang),
    rotateDeg: (ang * 180) / Math.PI,
    opacity: Math.max(minOpacity, 1 - dist * fade),
    blurPx: dist > 0.01 ? dist * blur : 0,
  };
}

function buildConnectorPath(
  startX: number,
  sourceY: number,
  endX: number,
  targetY: number,
  curveSpan: number
): string {
  const c1x = startX + curveSpan * 0.45;
  const c2x = endX - curveSpan * 0.45;
  return `M ${startX} ${sourceY} C ${c1x} ${sourceY}, ${c2x} ${targetY}, ${endX} ${targetY}`;
}

export default function AgentRelay({
  agents = DEFAULT_AGENTS,
  value,
  defaultValue,
  onChange,
  label = 'Router',
  width = 356,
  spacing = 12,
  duration = 720,
  showTasks = true,
  showRouter = true,
  colored = true,
  disabled = false,
  className = '',
  tilt = 7,
  curve = 1,
  fade = 0.25,
  minOpacity = 0.35,
  blur = 1.4,
  smoothing = 200,
  draggable = true,
  soundSrc = DEFAULT_SOUND_SRC,
}: AgentRelayProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const baseId = useId();
  const firstEnabledId = useMemo(
    () => agents.find((agent) => !agent.disabled)?.id ?? agents[0]?.id ?? '',
    [agents]
  );

  const [internalValue, setInternalValue] = useState<string>(defaultValue ?? firstEnabledId);
  const [pulseKey, setPulseKey] = useState(0);
  const isControlled = value !== undefined;
  const activeId = isControlled ? value : internalValue;

  const activeIndex = useMemo(() => {
    const idx = agents.findIndex((agent) => agent.id === activeId);
    return idx >= 0 ? idx : 0;
  }, [agents, activeId]);

  const rowHeight = showTasks ? ROW_HEIGHT_WITH_TASK : ROW_HEIGHT_COMPACT;
  const step = rowHeight + spacing;
  const listHeight =
    agents.length > 0 ? agents.length * rowHeight + (agents.length - 1) * spacing : rowHeight;
  const sourceY = listHeight / 2;
  const curveSpan = showRouter ? CURVE_SPAN : 44;
  const startX = showRouter ? SOURCE_WIDTH : 0;
  const endX = startX + curveSpan;
  const effectiveDuration = prefersReducedMotion || duration <= 0 ? 0 : duration / 1000;

  const safeTilt = Math.max(0.5, tilt);
  const tiltRad = (safeTilt * Math.PI) / 180;
  const radius = step / tiltRad;

  const listRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const pathRefs = useRef<Array<SVGPathElement | null>>([]);
  const currentPosRef = useRef<number>(activeIndex);
  const targetPosRef = useRef<number>(activeIndex);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUnavailableRef = useRef(false);
  const lastSoundTimeRef = useRef(0);
  const dragRef = useRef<{
    pointerId: number;
    startY: number;
    startPos: number;
    hasDragged: boolean;
  } | null>(null);
  const suppressClickRef = useRef(false);

  const physicsRef = useRef({
    radius,
    step,
    tiltRad,
    curve,
    fade,
    minOpacity,
    blur,
    smoothing,
    reducedMotion: prefersReducedMotion,
    startX,
    sourceY,
    endX,
    curveSpan,
    activeIndex,
    count: agents.length,
  });

  useEffect(() => {
    physicsRef.current = {
      radius,
      step,
      tiltRad,
      curve,
      fade,
      minOpacity,
      blur,
      smoothing,
      reducedMotion: prefersReducedMotion,
      startX,
      sourceY,
      endX,
      curveSpan,
      activeIndex,
      count: agents.length,
    };
  }, [
    radius,
    step,
    tiltRad,
    curve,
    fade,
    minOpacity,
    blur,
    smoothing,
    prefersReducedMotion,
    startX,
    sourceY,
    endX,
    curveSpan,
    activeIndex,
    agents.length,
  ]);

  useEffect(() => {
    audioRef.current = null;
    audioUnavailableRef.current = false;
  }, [soundSrc]);

  const playClickSound = useCallback(() => {
    if (!soundSrc || audioUnavailableRef.current || typeof Audio === 'undefined') return;
    const now = performance.now();
    if (now - lastSoundTimeRef.current < SOUND_THROTTLE_MS) return;
    lastSoundTimeRef.current = now;

    try {
      if (!audioRef.current) {
        const audio = new Audio(soundSrc);
        audio.volume = SOUND_VOLUME;
        audio.addEventListener(
          'error',
          () => {
            audioUnavailableRef.current = true;
          },
          { once: true }
        );
        audioRef.current = audio;
      }

      const audio = audioRef.current;
      audio.volume = SOUND_VOLUME;
      audio.currentTime = 0;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Safely ignore missing audio or autoplay restrictions.
        });
      }
    } catch {
      audioUnavailableRef.current = true;
    }
  }, [soundSrc]);

  const applyFrame = useCallback((pos: number) => {
    const p = physicsRef.current;
    for (let i = 0; i < p.count; i += 1) {
      const distance = i - pos;
      const metrics = computeArcMetrics(
        distance,
        p.radius,
        p.step,
        p.tiltRad,
        p.curve,
        p.fade,
        p.minOpacity,
        p.blur,
        p.reducedMotion
      );

      const el = itemRefs.current[i];
      if (el) {
        el.style.transform = `translate(${metrics.x.toFixed(2)}px, calc(${metrics.y.toFixed(2)}px - 50%)) rotate(${metrics.rotateDeg.toFixed(2)}deg)`;
        el.style.opacity = metrics.opacity.toFixed(3);
        el.style.filter = metrics.blurPx > 0 ? `blur(${metrics.blurPx.toFixed(2)}px)` : 'none';
      }

      const pathEl = pathRefs.current[i];
      if (pathEl) {
        const d = buildConnectorPath(
          p.startX,
          p.sourceY,
          p.endX + metrics.x,
          p.sourceY + metrics.y,
          p.curveSpan
        );
        pathEl.setAttribute('d', d);
        pathEl.setAttribute('stroke-opacity', (i === p.activeIndex ? 0.65 : metrics.opacity).toFixed(3));
      }
    }
  }, []);

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const startLoop = useCallback(() => {
    if (rafRef.current !== null) return;

    const tick = (now: number) => {
      const p = physicsRef.current;
      const dt = lastTimeRef.current > 0 ? Math.min(64, Math.max(0, now - lastTimeRef.current)) : 16;
      lastTimeRef.current = now;

      if (p.reducedMotion || p.smoothing <= 0) {
        currentPosRef.current = targetPosRef.current;
        applyFrame(currentPosRef.current);
        rafRef.current = null;
        lastTimeRef.current = 0;
        return;
      }

      const tau = Math.max(p.smoothing, 1) / 1000;
      const k = 1 - Math.exp(-dt / tau);
      const next = currentPosRef.current + (targetPosRef.current - currentPosRef.current) * k;

      if (Math.abs(targetPosRef.current - next) < SETTLE_EPSILON) {
        currentPosRef.current = targetPosRef.current;
        applyFrame(currentPosRef.current);
        rafRef.current = null;
        lastTimeRef.current = 0;
        return;
      }

      currentPosRef.current = next;
      applyFrame(next);
      rafRef.current = requestAnimationFrame(tick);
    };

    lastTimeRef.current = 0;
    rafRef.current = requestAnimationFrame(tick);
  }, [applyFrame]);

  const prevActiveRef = useRef<string>(activeId);
  useEffect(() => {
    if (prevActiveRef.current !== activeId) {
      prevActiveRef.current = activeId;
      setPulseKey((k) => k + 1);
      playClickSound();
    }
  }, [activeId, playClickSound]);

  useEffect(() => {
    if (dragRef.current?.hasDragged) return;
    targetPosRef.current = activeIndex;
    if (prefersReducedMotion || smoothing <= 0) {
      stopLoop();
      currentPosRef.current = activeIndex;
      applyFrame(activeIndex);
      return;
    }
    startLoop();
  }, [activeIndex, prefersReducedMotion, smoothing, applyFrame, startLoop, stopLoop]);

  useEffect(() => {
    applyFrame(currentPosRef.current);
    return () => stopLoop();
  }, [applyFrame, stopLoop]);

  const selectAgent = useCallback(
    (agent: RelayAgent) => {
      if (disabled || agent.disabled) return;
      if (!isControlled) {
        setInternalValue(agent.id);
      }
      if (agent.id === activeId) {
        setPulseKey((k) => k + 1);
      }
      onChange?.(agent.id);
    },
    [disabled, isControlled, activeId, onChange]
  );

  const findNearestEnabledIndex = useCallback(
    (pos: number) => {
      const clamped = clamp(Math.round(pos), 0, Math.max(0, agents.length - 1));
      if (!agents[clamped]?.disabled) return clamped;
      for (let offset = 1; offset < agents.length; offset += 1) {
        const down = clamped + offset;
        if (down < agents.length && !agents[down]?.disabled) return down;
        const up = clamped - offset;
        if (up >= 0 && !agents[up]?.disabled) return up;
      }
      return clamped;
    },
    [agents]
  );

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!draggable || disabled || agents.length < 2) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;

    dragRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      startPos: currentPosRef.current,
      hasDragged: false,
    };
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    const dy = event.clientY - drag.startY;
    if (!drag.hasDragged && Math.abs(dy) > DRAG_THRESHOLD_PX) {
      drag.hasDragged = true;
      suppressClickRef.current = true;
      event.currentTarget.setPointerCapture?.(event.pointerId);
    }

    if (drag.hasDragged) {
      const maxIndex = Math.max(0, agents.length - 1);
      targetPosRef.current = clamp(drag.startPos - dy / step, 0, maxIndex);
      if (prefersReducedMotion) {
        currentPosRef.current = targetPosRef.current;
        applyFrame(currentPosRef.current);
      } else {
        startLoop();
      }
    }
  };

  const finishDrag = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    if (drag.hasDragged) {
      event.currentTarget.releasePointerCapture?.(event.pointerId);
      const nearestIndex = findNearestEnabledIndex(targetPosRef.current);
      targetPosRef.current = nearestIndex;
      if (prefersReducedMotion) {
        currentPosRef.current = nearestIndex;
        applyFrame(nearestIndex);
      } else {
        startLoop();
      }

      const nextAgent = agents[nearestIndex];
      if (nextAgent && nextAgent.id !== activeId) {
        selectAgent(nextAgent);
      }

      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);
    }

    dragRef.current = null;
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled || agents.length === 0) return;

    let direction = 0;
    let jumpTo: number | null = null;

    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      direction = 1;
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      direction = -1;
    } else if (event.key === 'Home') {
      jumpTo = 0;
    } else if (event.key === 'End') {
      jumpTo = agents.length - 1;
    } else {
      return;
    }

    event.preventDefault();

    let nextIndex = activeIndex;
    if (jumpTo !== null) {
      nextIndex = findNearestEnabledIndex(jumpTo);
    } else {
      for (let i = activeIndex + direction; i >= 0 && i < agents.length; i += direction) {
        if (!agents[i]?.disabled) {
          nextIndex = i;
          break;
        }
      }
    }

    const nextAgent = agents[nextIndex];
    if (!nextAgent) return;
    selectAgent(nextAgent);
    itemRefs.current[nextIndex]?.focus();
  };

  const activePulsePath = buildConnectorPath(startX, sourceY, endX, sourceY, curveSpan);

  return (
    <div
      className={cx(
        'relative inline-flex max-w-full select-none items-center',
        disabled && 'opacity-60',
        className
      )}
      style={{ width: `${width}px` }}
      role="radiogroup"
      aria-label={label || 'Agent router'}
      onKeyDown={handleKeyDown}
    >
      <div className="relative flex w-full items-center" style={{ minHeight: `${listHeight}px` }}>
        {showRouter ? (
          <div
            className="relative z-10 flex shrink-0 flex-col items-center justify-center gap-1.5"
            style={{ width: `${SOURCE_WIDTH}px` }}
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-900 shadow-xs">
              <GitBranch className="h-4 w-4" aria-hidden="true" />
            </div>
            {label ? (
              <span className="text-[11px] font-medium tracking-tight text-neutral-500">
                {label}
              </span>
            ) : null}
          </div>
        ) : null}

        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-0 overflow-visible"
          width={endX}
          height={listHeight}
          viewBox={`0 0 ${endX} ${listHeight}`}
          fill="none"
        >
          {agents.map((agent, index) => {
            const metrics = computeArcMetrics(
              index - activeIndex,
              radius,
              step,
              tiltRad,
              curve,
              fade,
              minOpacity,
              blur,
              prefersReducedMotion
            );
            const d = buildConnectorPath(
              startX,
              sourceY,
              endX + metrics.x,
              sourceY + metrics.y,
              curveSpan
            );
            const isSelected = agent.id === activeId;
            const accent = colored && agent.color ? agent.color : '#171717';

            return (
              <g key={`${baseId}-path-${agent.id}`}>
                <path
                  ref={(el) => {
                    pathRefs.current[index] = el;
                  }}
                  d={d}
                  stroke={isSelected ? accent : '#d4d4d4'}
                  strokeOpacity={isSelected ? 0.65 : metrics.opacity}
                  strokeWidth={isSelected ? 1.75 : 1.25}
                  strokeLinecap="round"
                />
                {isSelected && effectiveDuration > 0 ? (
                  <motion.path
                    key={`${agent.id}-${pulseKey}`}
                    d={activePulsePath}
                    stroke={accent}
                    strokeWidth={2.25}
                    strokeLinecap="round"
                    initial={{ pathLength: 0.22, pathOffset: 0, opacity: 0.95 }}
                    animate={{ pathOffset: 0.78, opacity: [0.95, 1, 0] }}
                    transition={{
                      duration: effectiveDuration,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  />
                ) : null}
              </g>
            );
          })}
        </svg>

        <div
          ref={listRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          className={cx(
            'relative z-10 min-w-0 flex-1',
            draggable && !disabled && 'cursor-grab active:cursor-grabbing'
          )}
          style={{
            marginLeft: `${curveSpan}px`,
            height: `${listHeight}px`,
            touchAction: draggable && !disabled ? 'none' : undefined,
          }}
        >
          {agents.map((agent, index) => {
            const isSelected = agent.id === activeId;
            const isDisabled = disabled || Boolean(agent.disabled);
            const accent = colored && agent.color ? agent.color : '#171717';
            const metrics = computeArcMetrics(
              index - activeIndex,
              radius,
              step,
              tiltRad,
              curve,
              fade,
              minOpacity,
              blur,
              prefersReducedMotion
            );

            return (
              <button
                key={agent.id}
                ref={(el) => {
                  itemRefs.current[index] = el;
                }}
                type="button"
                role="radio"
                aria-checked={isSelected}
                tabIndex={isSelected ? 0 : -1}
                disabled={isDisabled}
                onClick={() => {
                  if (suppressClickRef.current) return;
                  selectAgent(agent);
                }}
                className={cx(
                  'group absolute inset-x-0 top-1/2 flex w-full origin-left items-center gap-3 rounded-xl border px-4 py-3 text-left backdrop-blur-sm will-change-transform transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900',
                  isSelected
                    ? 'z-20 border-neutral-900/20 bg-white text-neutral-950 shadow-xs'
                    : 'z-10 border-neutral-200/80 bg-white/70 text-neutral-700 hover:border-neutral-300 hover:bg-white/90',
                  isDisabled && 'cursor-not-allowed opacity-50'
                )}
                style={
                  {
                    height: `${rowHeight}px`,
                    transform: `translate(${metrics.x.toFixed(2)}px, calc(${metrics.y.toFixed(2)}px - 50%)) rotate(${metrics.rotateDeg.toFixed(2)}deg)`,
                    opacity: metrics.opacity,
                    filter: metrics.blurPx > 0 ? `blur(${metrics.blurPx.toFixed(2)}px)` : 'none',
                    ...(isSelected && colored && agent.color
                      ? { borderColor: `color-mix(in srgb, ${accent} 45%, transparent)` }
                      : {}),
                  } as CSSProperties
                }
              >
                <span
                  className={cx(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors duration-200',
                    isSelected
                      ? 'border-neutral-900 bg-neutral-900 text-white'
                      : 'border-neutral-200/80 bg-neutral-100/80 text-neutral-600'
                  )}
                  style={
                    isSelected && colored && agent.color
                      ? {
                          color: accent,
                          backgroundColor: `color-mix(in srgb, ${accent} 10%, transparent)`,
                          borderColor: `color-mix(in srgb, ${accent} 30%, transparent)`,
                        }
                      : undefined
                  }
                >
                  {agent.icon ?? <Terminal className="h-5 w-5" aria-hidden="true" />}
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-neutral-900 sm:text-base">
                    {agent.name}
                  </span>
                  {showTasks && agent.task ? (
                    <span className="block truncate text-xs text-neutral-500">
                      {agent.task}
                    </span>
                  ) : null}
                </span>

                <span
                  aria-hidden="true"
                  className={cx(
                    'h-2.5 w-2.5 shrink-0 rounded-full transition-transform duration-200',
                    isSelected ? 'scale-100' : 'scale-75 bg-neutral-200'
                  )}
                  style={isSelected ? { backgroundColor: accent } : undefined}
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
