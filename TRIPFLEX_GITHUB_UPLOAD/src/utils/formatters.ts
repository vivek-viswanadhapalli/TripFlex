export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatShortDate(dateStr: string): string {
  if (!dateStr) return 'TBD';
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateRange(start: string, end: string): string {
  if (!start || !end) return 'Flexible Dates';
  const s = new Date(start);
  const e = new Date(end);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) {
    return `${start} – ${end}`;
  }
  const sameMonth = s.getMonth() === e.getMonth() && s.getFullYear() === e.getFullYear();
  if (sameMonth) {
    return `${s.getDate()}–${e.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })}`;
  }
  return `${s.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} – ${e.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })}`;
}

export function getCountdownText(unlockDate: string): { isDateReached: boolean; label: string } {
  const now = new Date();
  const target = new Date(unlockDate);
  if (Number.isNaN(target.getTime())) {
    return { isDateReached: false, label: 'Scheduled' };
  }
  const diffMs = target.getTime() - now.getTime();
  if (diffMs <= 0) {
    return { isDateReached: true, label: 'Ready to unlock' };
  }
  const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  if (days > 365) {
    const years = Math.floor(days / 365);
    const remDays = days % 365;
    return {
      isDateReached: false,
      label: `${years}y ${remDays}d remaining`,
    };
  }
  return {
    isDateReached: false,
    label: `${days} day${days === 1 ? '' : 's'} remaining`,
  };
}

export function generateInviteCode(destinationSlug: string): string {
  const prefix = (destinationSlug || 'trp').slice(0, 3).toUpperCase();
  const num = Math.floor(1000 + Math.random() * 9000);
  return `TF-${prefix}-${num}`;
}
