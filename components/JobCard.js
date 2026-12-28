// components/JobCard.js
import { useSavedJobs, toggleSaved } from '../lib/savedJobs';
import React from 'react';
import Link from 'next/link';
import styles from '../styles/JobCard.module.css';
import CompanyLogo from './CompanyLogo';

// "NEW" badge only shown for jobs posted within this many days.
const NEW_BADGE_DAYS = 3;

function daysSince(dateStr) {
  if (!dateStr) return null;
  const diff = Math.floor((Date.now() - new Date(dateStr)) / 86400000);
  if (Number.isNaN(diff)) return null;
  return diff;
}

function daysAgoLabel(dateStr) {
  const diff = daysSince(dateStr);
  if (diff === null) return '';
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  return `${diff} days ago`;
}

function JobCard({ job }) {
  const saved = useSavedJobs()?.some(item => item.slug === job?.slug);
  const [error, setError] = React.useState(false);
  if (!job || !job.slug) return null;

  const company = job.company || 'Company';
  const ageDays = daysSince(job.created_at);
  const isNew = ageDays !== null && ageDays <= NEW_BADGE_DAYS;

  return (
    <article className={styles.card}>
      <div className={styles.top}>
        {/* Logo: real SVG if we have one, colored letter box if not.
            48px matches the existing .logo class size. */}
        <CompanyLogo
          company={company}
          size={48}
          borderRadius={10}
          fallbackColor={job.logo_color}
        />
        <div className={styles.meta}>
          <div className={styles.company}>{company}</div>
          <div className={styles.title}>{job.title || ''}</div>
        </div>
        {isNew && <span className={styles.newBadge}>NEW</span>}
      </div>

      <div className={styles.info}>
        {job.location && (
          <span className={styles.infoItem}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
            </svg>
            {job.location}
          </span>
        )}
        {job.job_type && (
          <span className={styles.infoItem}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/>
            </svg>
            {job.job_type}
          </span>
        )}
        {job.experience && (
          <span className={styles.infoItem}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
            </svg>
            {job.experience}
          </span>
        )}
      </div>

      {job.salary && <div className={styles.salary}>{job.salary}</div>}

      {Array.isArray(job.tags) && job.tags.length > 0 && (
        <div className={styles.tags}>
          {job.tags.slice(0, 3).map((t) => (
            <span key={t} className={styles.tag}>{t}</span>
          ))}
        </div>
      )}

      {job.valid_through && Number.isFinite(Date.parse(job.valid_through)) &&
        <p style={{fontSize:13,marginBottom:10,color:'var(--text-soft)'}}>Apply by {new Date(job.valid_through).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kolkata'})}</p>}
      <div className={styles.footer}>
        <span className={styles.posted}>🕐 {daysAgoLabel(job.created_at)}</span>
        <button type="button" className={styles.save} aria-pressed={!!saved}
          aria-label={'Save ' + job.title + ' at ' + company}
          onClick={() => setError(!toggleSaved(job))}>
          <svg aria-hidden="true" width="15" height="17" viewBox="0 0 16 18" fill={saved ? 'currentColor' : 'none'}>
            <path d="M2 1h12v15L8 12l-6 4Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
          </svg>
          {saved ? 'Saved' : 'Save'}
        </button>
        <Link href={`/${job.slug}`} className={styles.viewBtn} aria-label={'View ' + job.title + ' at ' + company}>View &amp; Apply →</Link>
      </div>
      {error && <p role="alert">Couldn’t update saved jobs. Check browser storage.</p>}
    </article>
  );
}

export default React.memo(JobCard);
