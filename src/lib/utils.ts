export function formatCurrency(cents: number): string {
  const dollars = cents / 100;
  if (dollars >= 1000000) {
    return `$${(dollars / 1000000).toFixed(1)}M`;
  }
  return `$${dollars.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
}

export function formatNumber(num: number): string {
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  return num.toString();
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const hours = Math.floor(mins / 60);
  if (hours > 0) {
    return `${hours}h ${mins % 60}m`;
  }
  return `${mins}m`;
}

export function formatCountdown(endsAt: number): string {
  const now = Date.now();
  const diff = endsAt - now;
  if (diff <= 0) return 'Ended';

  const hours = Math.floor(diff / (1000 * 60 * 60));
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

  if (hours > 24) {
    return `${Math.floor(hours / 24)}d ${hours % 24}h`;
  }
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

export function logPerformance(tag: string, startTime: number): number {
  const duration = Math.round(performance.now() - startTime);
  console.log(`[Performance] ${tag} took ${duration}ms`);
  return duration;
}

export function triggerHaptic(pattern: number | number[] = 15): void {
  if (typeof window !== 'undefined' && 'vibrate' in window.navigator) {
    try {
      window.navigator.vibrate(pattern);
    } catch {
      // ignore vibration failures
    }
  }
}
