'use client';

import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

interface CountdownTimerProps {
  endsAt: string;
  serverNow?: string;
  compact?: boolean;
  onExpire?: () => void;
}

interface TimeParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

function computeRemaining(targetMs: number, clockOffsetMs: number): TimeParts {
  const nowAdjusted = Date.now() + clockOffsetMs;
  const diff = targetMs - nowAdjusted;
  if (Number.isNaN(diff) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, expired: false };
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({
  endsAt,
  serverNow,
  compact = false,
  onExpire,
}) => {
  const targetMs = new Date(endsAt).getTime();
  const offsetMs = serverNow ? new Date(serverNow).getTime() - Date.now() : 0;

  const [remaining, setRemaining] = useState<TimeParts>(() => computeRemaining(targetMs, offsetMs));

  useEffect(() => {
    const update = () => {
      const next = computeRemaining(targetMs, offsetMs);
      setRemaining(next);
      if (next.expired && onExpire) {
        onExpire();
      }
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [targetMs, offsetMs, onExpire]);

  if (remaining.expired) {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-600">
        <Clock className="w-3 h-3" />
        <span>Ended</span>
      </span>
    );
  }

  const pad = (n: number) => String(n).padStart(2, '0');

  if (compact) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-black/25 text-white text-[11px] font-bold tracking-tight tabular-nums">
        <Clock className="w-3 h-3 text-[#9CCC65]" />
        <span>
          {remaining.days > 0 ? `${remaining.days}d ` : ''}
          {pad(remaining.hours)}:{pad(remaining.minutes)}:{pad(remaining.seconds)}
        </span>
      </span>
    );
  }

  return (
    <div className="inline-flex items-center gap-1.5 tabular-nums">
      {[
        { label: 'D', value: remaining.days },
        { label: 'H', value: remaining.hours },
        { label: 'M', value: remaining.minutes },
        { label: 'S', value: remaining.seconds },
      ].map((unit) => (
        <span
          key={unit.label}
          className="inline-flex items-baseline gap-0.5 px-2 py-1 rounded bg-[#091F44] text-white text-xs font-extrabold"
        >
          <span>{pad(unit.value)}</span>
          <span className="text-[10px] font-medium text-blue-200">{unit.label}</span>
        </span>
      ))}
    </div>
  );
};

