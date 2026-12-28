export function openWindow(now = Date.now()) {
  return 'valid_through.is.null,valid_through.gt.' + new Date(now).toISOString();
}

export function deadline(value) {
  if (!value) return null;
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? value+'T23:59:59.999+05:30' : value);
  return Number.isFinite(date.getTime()) ? date.toISOString() : null;
}

export function statusOf(job, now = Date.now()) {
  if (job.is_active === false) return 'Inactive';
  if (!job.valid_through) return 'Undated';
  const remaining = Date.parse(job.valid_through) - now;
  if (remaining <= 0) return 'Expired';
  return remaining <= 7 * 86400000 ? 'Closing soon' : 'Open';
}
