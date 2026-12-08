export function toDate(value) {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value === 'object' && typeof value.toDate === 'function') return value.toDate();
  return new Date(value);
}

export function formatDate(value, options) {
  const date = toDate(value);
  if (!date || Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', options || { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatDateTime(value) {
  const date = toDate(value);
  if (!date || Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export function daysUntil(value) {
  const date = toDate(value);
  if (!date) return null;
  const diffMs = date.setHours(23, 59, 59, 999) - Date.now();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function isDeadlineExpired(value) {
  const d = daysUntil(value);
  return d !== null && d < 0;
}

export function isDeadlineSoon(value, thresholdDays = 3) {
  const d = daysUntil(value);
  return d !== null && d >= 0 && d <= thresholdDays;
}

export function deadlineLabel(value) {
  const d = daysUntil(value);
  if (d === null) return '—';
  if (d < 0) return 'Deadline passed';
  if (d === 0) return 'Closes today';
  if (d === 1) return '1 day left';
  return `${d} days left`;
}

export function timeAgo(value) {
  const date = toDate(value);
  if (!date) return '—';
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(date);
}

export function formatStipend(value) {
  if (!value && value !== 0) return 'Unpaid';
  if (value === 0) return 'Unpaid';
  return `₹${Number(value).toLocaleString('en-IN')}/month`;
}
