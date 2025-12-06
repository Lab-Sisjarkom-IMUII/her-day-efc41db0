import { PeriodEntry } from './storage';

export function predictNextPeriod(periods: PeriodEntry[]): Date | null {
  if (periods.length === 0) return null;

  // Sort periods by start date
  const sorted = [...periods].sort((a, b) => 
    new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
  );

  if (sorted.length < 2) {
    // If only one period, predict 28 days from last period
    const lastPeriod = new Date(sorted[0].startDate);
    lastPeriod.setDate(lastPeriod.getDate() + 28);
    return lastPeriod;
  }

  // Calculate average cycle length
  let totalDays = 0;
  let count = 0;

  for (let i = 0; i < sorted.length - 1; i++) {
    const current = new Date(sorted[i].startDate);
    const next = new Date(sorted[i + 1].startDate);
    const diff = Math.abs(current.getTime() - next.getTime());
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    totalDays += days;
    count++;
  }

  const avgCycle = Math.round(totalDays / count);
  const lastPeriod = new Date(sorted[0].startDate);
  lastPeriod.setDate(lastPeriod.getDate() + avgCycle);
  
  return lastPeriod;
}

export function getAverageCycleLength(periods: PeriodEntry[]): number {
  if (periods.length < 2) return 28;

  const sorted = [...periods].sort((a, b) => 
    new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
  );

  let totalDays = 0;
  let count = 0;

  for (let i = 0; i < sorted.length - 1; i++) {
    const current = new Date(sorted[i].startDate);
    const next = new Date(sorted[i + 1].startDate);
    const diff = Math.abs(current.getTime() - next.getTime());
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    totalDays += days;
    count++;
  }

  return Math.round(totalDays / count);
}
