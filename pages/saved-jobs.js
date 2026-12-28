import Head from 'next/head';
import Link from 'next/link';
import { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useSavedJobs, toggleSaved } from '../lib/savedJobs';
import styles from '../styles/JobCard.module.css';

export default function SavedJobs() {
  const jobs = useSavedJobs();
  const [error, setError] = useState(false);
  return <>
    <Head><title>Saved jobs | CareerBridge</title><meta name="robots" content="noindex" /></Head>
    <Navbar />
    <main style={{maxWidth: 800, margin: '0 auto', padding: '48px 20px', minHeight: '65vh'}}>
      <h1>Saved jobs</h1>
      <p style={{margin: '10px 0 24px'}}>Saved in this browser only. Open a listing to check if applications are still open.</p>
      {error && <p role="alert">Couldn’t remove this job. Check browser storage.</p>}
      {!jobs ? <p>Loading…</p> : jobs.length === 0 ?
        <p>Choose Save on a job card to find it here later.</p> :
        jobs.map(job => <article key={job.slug} className={styles.card}
          style={{display:'flex', alignItems:'center', gap:12, marginBottom:12}}>
          <Link href={'/' + job.slug} style={{overflowWrap:'anywhere'}}>
            <div className={styles.company}>{job.company}</div>
            <h2 className={styles.title}>{job.title}</h2>
          </Link>
          <button className={styles.save} aria-label={'Remove ' + job.title}
            onClick={() => setError(!toggleSaved(job))}>Remove</button>
        </article>)}
      <Link href="/" style={{display:'inline-block', marginTop:24, color:'var(--accent)'}}>Browse jobs →</Link>
    </main>
    <Footer />
  </>;
}
