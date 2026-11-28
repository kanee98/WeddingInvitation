import { useEffect, useState } from 'react';

export interface CountdownState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  status: 'upcoming' | 'today' | 'passed';
}

function computeCountdown(targetISO: string): CountdownState {
  const target = new Date(targetISO).getTime();
  if (Number.isNaN(target)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, status: 'upcoming' };
  }

  const now = Date.now();
  const diff = target - now;

  if (diff <= 0) {
    const hoursPassed = Math.abs(diff) / (1000 * 60 * 60);
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      status: hoursPassed < 18 ? 'today' : 'passed',
    };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return { days, hours, minutes, seconds, status: 'upcoming' };
}

export function useCountdown(targetISO: string): CountdownState {
  const [state, setState] = useState<CountdownState>(() => computeCountdown(targetISO));

  useEffect(() => {
    setState(computeCountdown(targetISO));
    const timer = window.setInterval(() => {
      setState(computeCountdown(targetISO));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [targetISO]);

  return state;
}

