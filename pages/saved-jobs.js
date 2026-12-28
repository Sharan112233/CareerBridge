import Head from 'next/head';
import Link from 'next/link';
import { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useSavedJobs, toggleSaved, setApplied, filterJobs } from '../lib/savedJobs';
import styles from '../styles/JobCard.module.css';

export default function SavedJobs() {
  const jobs = useSavedJobs();
  const [error, setError] = useState(false);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const results = filterJobs(jobs || [], query, status);
  return <>
    <Head><title>Saved jobs | CareerBridge</title><meta name="robots" content="noindex" /></Head>
    <Navbar />
    <main style={{maxWidth: 800, margin: '0 auto', padding: '48px 20px', minHeight: '65vh'}}>
      <h1>Saved jobs</h1>
      <p style={{margin: '10px 0 24px'}}>Saved in this browser only. Open a listing to check if applications are still open.</p>
      {error && <p role="alert">Couldn’t update your list. Check browser storage.</p>}
      {!jobs ? <p>Loading…</p> : jobs.length === 0 ?
        <p>Choose Save on a job card to find it here later.</p> :
        <>
        <div className={styles.filters}>
          <input type="search" aria-label="Search saved jobs by role or company" placeholder="Search role or company"
            value={query} onChange={event => setQuery(event.target.value)} />
          <select value={status} aria-label="Application status" onChange={event => setStatus(event.target.value)}>
            <option value="all">All saved jobs</option>
            <option value="pending">To apply</option>
            <option value="applied">Applied</option>
          </select>
        </div>
        <p role="status" style={{marginBottom:16}}>{results.length} of {jobs.length} saved jobs</p>
        {!results.length && <button className={styles.save} onClick={() => { setStatus('all'); setQuery(''); }}>Clear filters</button>}
        {results.map(job => <article key={job.slug} className={styles.card}
          style={{display:'flex', alignItems:'center', flexWrap:'wrap', gap:12, marginBottom:12}}>
          <Link href={'/' + job.slug} style={{overflowWrap:'anywhere', flex:'1 1 220px'}}>
            <div className={styles.company}>{job.company}</div>
            <h2 className={styles.title}>{job.title}</h2>
          </Link>
          <label className={styles.applied}>
            <input type="checkbox" checked={job.applied === true}
              aria-label={'Applied to ' + job.title + ' at ' + job.company}
              onChange={event => setError(!setApplied(job.slug, event.target.checked))} />
            Applied
          </label>
          <button className={styles.save} aria-label={'Remove ' + job.title}
            onClick={() => setError(!toggleSaved(job))}>Remove</button>
        </article>)}
        </>}
      <Link href="/" style={{display:'inline-block', marginTop:24, color:'var(--accent)'}}>Browse jobs →</Link>
    </main>
    <Footer />
  </>;
}
