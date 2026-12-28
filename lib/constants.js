// lib/constants.js

export const SITE_NAME = 'CareerBridge';
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://career-bridge-nine-sooty.vercel.app';
export const SITE_DOMAIN = SITE_URL.replace(/^https?:\/\//, '').split('/')[0];
export const SITE_TAGLINE = 'Latest Job Openings from Top Companies';
export const SITE_DESCRIPTION =
  'Search jobs in India by role, employer and city. Explore fresher openings, save jobs and track applications in your browser.';
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'contact@careerbridge.com';

// Map URL-friendly category slugs to DB values
export const CATEGORY_SLUG_MAP = {
  'government-jobs': { db: 'GOVT', label: 'Government Jobs' },
  'walk-ins': { db: 'WALKIN', label: 'Walk-in Interviews' },
  'it-jobs': { db: 'IT', label: 'IT Jobs' },
  'bpo-jobs': { db: 'BPO', label: 'BPO Jobs' },
  'bfsi-jobs': { db: 'BFSI', label: 'Banking & Finance Jobs' },
  'core-jobs': { db: 'CORE', label: 'Core Engineering Jobs' },
};

// Homepage filter chips
export const CATEGORIES_UI = ['All', 'IT Jobs', 'BPO Jobs', 'Fresher', 'Internships', 'Walk-ins', 'Government', 'Closing soon', 'Past 24 hours'];

// Reserved top-level paths — [slug].js must NOT match these.
// If you ever add a new top-level page, add its slug here.
export const RESERVED_SLUGS = new Set([
  'about', 'privacy', 'disclaimer', 'terms', 'contact',
  'saved-jobs', 'openings.xml', 'blog', 'admin', 'api',
  'fresher-jobs',
  'category', 'company',
  '404', '500',
  'sitemap.xml', 'robots.txt', 'ads.txt', 'favicon.ico',
  '_next', '_app', '_document',
]);