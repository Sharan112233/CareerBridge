import { useSyncExternalStore } from 'react';

const key = 'careerbridge:saved:v1';
const listeners = new Set();
const empty = [];
let previous;
let snapshot = empty;

function read() {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === previous) return snapshot;
    const list = JSON.parse(raw || '[]');
    snapshot = Array.isArray(list) ? list.filter(j =>
      typeof j?.slug === 'string' && /^[a-z0-9_-]+$/i.test(j.slug) &&
      typeof j.title === 'string' && typeof j.company === 'string'
    ) : empty;
    previous = raw;
    return snapshot;
  } catch {
    return empty;
  }
}

function notify() {
  listeners.forEach(fn => fn());
}

function subscribe(fn) {
  if (!listeners.size) window.addEventListener('storage', notify);
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
    if (!listeners.size) window.removeEventListener('storage', notify);
  };
}

export function useSavedJobs() {
  return useSyncExternalStore(subscribe, read, () => null);
}

export function toggleSaved({ slug, title, company }) {
  if (!/^[a-z0-9_-]+$/i.test(slug)) return false;
  const jobs = read();
  const next = jobs.some(j => j.slug === slug)
    ? jobs.filter(j => j.slug !== slug)
    : [{ slug, title: title || slug, company: company || 'Company' }, ...jobs];
  return persist(next);
}

export function setApplied(slug, applied) {
  const jobs = read();
  if (!jobs.some(job => job.slug === slug)) return false;
  return persist(jobs.map(job => job.slug === slug ? { ...job, applied } : job));
}

export function filterJobs(jobs, query, status) {
  const term = query.trim().toLowerCase();
  return jobs.filter(job =>
    (status === 'all' || (job.applied === true ? 'applied' : 'pending') === status) &&
    (job.title + ' ' + job.company).toLowerCase().includes(term)
  );
}

function persist(next) {
  try {
    window.localStorage.setItem(key, JSON.stringify(next));
  } catch {
    return false;
  }
  notify();
  return true;
}
