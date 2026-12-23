'use client';

import type { CSSProperties, ReactNode } from 'react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Compass, GitBranch, Palette, Search, Terminal } from 'lucide-react';

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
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
}: AgentRelayProps) {
  const prefersReducedMotion = useReducedMotion();
  const baseId = useId();
  const firstEnabledId = useMemo(
    () => agents.find((agent) => !agent.disabled)?.id ?? agents[0]?.id ?? '',
    [agents]
  );

  const [internalValue, setInternalValue] = useState<string>(defaultValue ?? firstEnabledId);
  const [pulseKey, setPulseKey] = useState(0);
  const isControlled = value !== undefined;
  const activeId = isControlled ? value : internalValue;

  const prevActiveRef = useRef<string>(activeId);
  useEffect(() => {
    if (prevActiveRef.current !== activeId) {
      prevActiveRef.current = activeId;
      setPulseKey((k) => k + 1);
    }
  }, [activeId]);

  const rowHeight = showTasks ? ROW_HEIGHT_WITH_TASK : ROW_HEIGHT_COMPACT;
  const listHeight =
    agents.length > 0 ? agents.length * rowHeight + (agents.length - 1) * spacing : rowHeight;
  const sourceY = listHeight / 2;
  const curveSpan = showRouter ? CURVE_SPAN : 44;
  const startX = showRouter ? SOURCE_WIDTH : 0;
  const endX = startX + curveSpan;
  const effectiveDuration = prefersReducedMotion || duration <= 0 ? 0 : duration / 1000;

  const handleSelect = (agent: RelayAgent) => {
    if (disabled || agent.disabled) return;
    if (!isControlled) {
      setInternalValue(agent.id);
    }
    if (agent.id === activeId) {
      setPulseKey((k) => k + 1);
    }
    onChange?.(agent.id);
  };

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
            const targetY = index * (rowHeight + spacing) + rowHeight / 2;
            const c1x = startX + curveSpan * 0.45;
            const c2x = endX - curveSpan * 0.45;
            const d = `M ${startX} ${sourceY} C ${c1x} ${sourceY}, ${c2x} ${targetY}, ${endX} ${targetY}`;
            const isSelected = agent.id === activeId;
            const accent = colored && agent.color ? agent.color : '#171717';

            return (
              <g key={`${baseId}-path-${agent.id}`}>
                <path
                  d={d}
                  stroke={isSelected ? accent : '#d4d4d4'}
                  strokeOpacity={isSelected ? 0.65 : 1}
                  strokeWidth={isSelected ? 1.75 : 1.25}
                  strokeLinecap="round"
                />
                {isSelected && effectiveDuration > 0 ? (
                  <motion.path
                    key={`${agent.id}-${pulseKey}`}
                    d={d}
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
          className="relative z-10 flex min-w-0 flex-1 flex-col"
          style={{
            marginLeft: `${curveSpan}px`,
            gap: `${spacing}px`,
          }}
        >
          {agents.map((agent) => {
            const isSelected = agent.id === activeId;
            const isDisabled = disabled || Boolean(agent.disabled);
            const accent = colored && agent.color ? agent.color : '#171717';

            return (
              <button
                key={agent.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={isDisabled}
                onClick={() => handleSelect(agent)}
                className={cx(
                  'group flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left backdrop-blur-sm transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900',
                  isSelected
                    ? 'border-neutral-900/20 bg-white text-neutral-950 shadow-xs'
                    : 'border-neutral-200/80 bg-white/70 text-neutral-700 hover:border-neutral-300 hover:bg-white/90',
                  isDisabled && 'cursor-not-allowed opacity-50'
                )}
                style={
                  {
                    height: `${rowHeight}px`,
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
