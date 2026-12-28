// pages/index.js — Home page (ISR, SERVER-paginated, filter-persistent)

import React from 'react';
import Head from 'next/head';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { getJobsPaginated } from '../lib/supabase';
import { SITE_NAME, SITE_URL, SITE_DESCRIPTION, CATEGORIES_UI } from '../lib/constants';
import Layout from '../components/Layout';
import Navbar from '../components/Navbar';
import JobCard from '../components/JobCard';
import AdBanner from '../components/AdBanner';
import Footer from '../components/Footer';
import Spinner from '../components/Spinner';
import styles from '../styles/Home.module.css';

const RecentlyViewedJobs = dynamic(
  () => import('../components/RecentlyViewedJobs'),
  { ssr: false, loading: () => null }
);

const PAGE_SIZE = 9;
const FETCH_TIMEOUT_MS = 15000;

export default function Home({ initialJobs, totalJobs, companyCount }) {
  const [filter,setFilter] = React.useState('All');
  const [terms,setTerms] = React.useState({q:'', city:''});
  const [page,setPage] = React.useState(1);
  const [attempt,retryCurrentPage] = React.useReducer(n=>n+1,0);
  const [result,setResult] = React.useState(null);
  const listTopRef = React.useRef(null);
  const search = [terms.q,terms.city].filter(Boolean).join(' in ');
  const key = new URLSearchParams({...terms,page:String(page),track:filter,category:filter==='Government'?'GOVT':filter==='IT Jobs'?'IT':filter==='BPO Jobs'?'BPO':'',fresher:String(filter==='Fresher'),mode:'browse'}).toString();
  const initial = !search && filter==='All' && page===1 && totalJobs>0;
  const data = initial ? {jobs:initialJobs,total:totalJobs} : result?.key===key ? result : null;
  const isLoading = !data;
  const loadError = data?.error;
  const currentPageJobs = data?.jobs || [];
  const activeTotalPages = Math.ceil((data?.total || 0)/PAGE_SIZE);
  React.useEffect(()=>{
    if(initial) return;
    const controller = new AbortController();
    const timer = setTimeout(()=>controller.abort(), FETCH_TIMEOUT_MS);
    let active=true;
    fetch('/api/jobs?'+key,{signal:controller.signal})
      .then(r=>{if(!r.ok) throw Error(); return r.json();})
      .then(payload=>{if(active) setResult({...payload,key});})
      .catch(()=>{if(active) setResult({key,error:'Could not load jobs. Please try again.'});})
      .finally(()=>clearTimeout(timer));
    return ()=>{ active=false; clearTimeout(timer); controller.abort(); };
  },[key,initial,attempt]);
  function goToPage(n){
    setPage(n);
    listTopRef.current?.scrollIntoView({block:'start'});
  }
  return (
    <Layout>
      <Head>
        <title>Jobs in India for Freshers and Experienced Candidates | {SITE_NAME}</title>
        <meta name="description" content={SITE_DESCRIPTION} />
        <meta property="og:title" content="Find jobs in India | CareerBridge" />
        <meta property="og:description" content={SITE_DESCRIPTION} />
        <meta property="og:type" content="website" />
        <link rel="canonical" href={SITE_URL} />
      </Head>
      <Navbar />
      <section className={styles.discovery}>
        <h1>Find your next role in India</h1>
        <p>Search openings, save your shortlist and apply on the employer’s website.</p>
        <form role="search" onSubmit={e=>{
          e.preventDefault();
          const values=new FormData(e.currentTarget);
          setTerms({q:values.get('q').trim(), city:values.get('city').trim()});
          goToPage(1);
        }} onReset={()=>{setTerms({q:'',city:''});setFilter('All');setPage(1);}}>
          <label>Role, company or skill<input name="q" maxLength={80} placeholder="Data analyst, Wipro, SQL" /></label>
          <label>Location<input name="city" maxLength={60} placeholder="Bengaluru" /></label>
          <button type="submit">Search jobs</button>
          <button type="reset">Clear</button>
        </form>
        <div className={styles.shortcuts}>
          <Link href="/category/government-jobs">Government jobs →</Link>
          <Link href="/category/walk-ins">Walk-in interviews →</Link>
          <Link href="/fresher-jobs">Fresher jobs →</Link>
          <Link href="/saved-jobs">Track applications →</Link>
          <Link href="/blog">Career guides →</Link>
        </div>
      </section>
      <main className={styles.main}>


        <div ref={listTopRef} className={styles.sectionTop}>
          <h2 className={styles.sectionTitle}>
            {search 
              ? `${(data?.total || 0)} result${(data?.total || 0) === 1 ? '' : 's'} for "${search}"`
              : filter==='All' ? 'Latest job openings' : filter
            }
          </h2>
          <div className={styles.filters}>
            {CATEGORIES_UI.map((c) => (
              <button
                key={c}
                className={`${styles.filterBtn} ${filter === c ? styles.filterActive : ''}`}
                aria-pressed={filter===c} onClick={() => {setFilter(c);setPage(1);}}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {filter !== 'All' && <p style={{marginBottom:18}} aria-live="polite">
          {isLoading ? 'Updating…' : loadError ? '' : (data?.total || 0)+' matching jobs'}
          {' · '}<button className={styles.filterBtn} onClick={()=>{setFilter('All'); setPage(1);}}>Clear category</button>
        </p>}
        {isLoading ? (
          <Spinner size="large" label={search ? 'Searching...' : filter !== 'All' ? `Loading ${filter}...` : `Loading page ${page}…`} />
        ) : loadError ? (
          <div className={styles.empty}>
            <p style={{ marginBottom: 12 }}>{loadError}</p>
            <button
              type="button"
              onClick={()=>{setResult(null);retryCurrentPage();}}
              className={styles.filterBtn}
              style={{ padding: '8px 18px' }}
            >
              Try again
            </button>
          </div>
        ) : currentPageJobs.length === 0 ? (
          <div className={styles.empty}>
            {search
              ? `No jobs found for "${search}". Try different keywords.`
              : filter !== 'All'
              ? `No ${filter} available right now.`
              : 'No jobs found.'}
          </div>
        ) : (
          <>
            <div className={styles.grid}>
              {currentPageJobs.slice(0, 3).map((j) => <JobCard key={j.id} job={j} />)}
            </div>
            <div className={styles.adMid}><AdBanner slot="large" /></div>
            <div className={styles.grid}>
              {currentPageJobs.slice(3).map((j) => <JobCard key={j.id} job={j} />)}
            </div>
          </>
        )}

        {!isLoading && activeTotalPages > 1 && (
          <>
            <nav className={styles.pagination} aria-label="Pagination">
              <button
                className={styles.pageBtn}
                onClick={() => goToPage(page - 1)}
                disabled={page === 1}
              >
                ← Prev
              </button>
              {Array.from({ length: activeTotalPages }, (_, i) => i + 1)
                .filter((p) => p === 1 || p === activeTotalPages || Math.abs(p - page) <= 1)
                .map((p, i, arr) => (
                  <React.Fragment key={p}>
                    {i > 0 && arr[i - 1] !== p - 1 && <span style={{ color: 'var(--text-faint)' }}>…</span>}
                    <button
                      className={`${styles.pageBtn} ${p === page ? styles.pageBtnActive : ''}`}
                      onClick={() => goToPage(p)}
                      aria-current={p === page ? 'page' : undefined}
                    >
                      {p}
                    </button>
                  </React.Fragment>
                ))}
              <button
                className={styles.pageBtn}
                onClick={() => goToPage(page + 1)}
                disabled={page === activeTotalPages}
              >
                Next →
              </button>
            </nav>

            <div className={styles.pageStatus} aria-live="polite">
              Page {page} of {activeTotalPages} · Showing {currentPageJobs.length} jobs
            </div>
          </>
        )}

        <div className={styles.adBottom}><AdBanner slot="rectangle" /></div>
        <RecentlyViewedJobs />
      </main>

      {process.env.NEXT_PUBLIC_WHATSAPP_CHANNEL_URL && <section className={styles.waCta}>
        <div className={styles.waCtaInner}>
          <div>
            <h3 className={styles.waTitle}>📲 Get Job Alerts on WhatsApp</h3>
            <p className={styles.waSub}>Join our channel — get notified instantly when new jobs are posted.</p>
          </div>
          <a href={process.env.NEXT_PUBLIC_WHATSAPP_CHANNEL_URL || '#'} className={styles.waBtn} target="_blank" rel="noopener noreferrer">
            Join WhatsApp Channel →
          </a>
        </div>
      </section>}

      <Footer />
    </Layout>
  );
}

export async function getStaticProps() {
  try {
    const { getAllCompanies } = await import('../lib/supabase');

    const [{ jobs, total }, companies] = await Promise.all([
      getJobsPaginated(1, PAGE_SIZE),
      getAllCompanies(),
    ]);

    return {
      props: {
        initialJobs: jobs,
        totalJobs: total,
        companyCount: Array.isArray(companies) ? companies.length : 0,
      },
      revalidate: 60,
    };
  } catch (err) {
    return {
      props: { initialJobs: [], totalJobs: 0, companyCount: 0 },
      revalidate: 30,
    };
  }
}