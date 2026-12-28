import { supabase } from '../lib/supabase';
import { openWindow } from '../lib/deadlines';
import { RESERVED_SLUGS, SITE_URL } from '../lib/constants';

export async function getServerSideProps({res}) {
  const urls = [];
  const active = openWindow();
  for(let start=0;start<50000;start+=500) {
    const {data,error} = await supabase.from('jobs').select('slug')
      .eq('is_active',true).or(active).order('slug').range(start,start+499);
    if(error) {
      res.statusCode=503;
      res.end();
      return {props:{}};
    }
    for (const {slug} of data) {
      if (slug && !RESERVED_SLUGS.has(slug)) {
        urls.push('<url><loc>'+SITE_URL.split('/').slice(0,3).join('/')+'/'+encodeURIComponent(slug)+'</loc></url>');
      }
    }
    if(data.length<500) break;
  }
  res.setHeader('Content-Type','application/xml; charset=utf-8');
  res.setHeader('Cache-Control','public, s-maxage=60, stale-while-revalidate=120');
  res.end('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.join('')+'</urlset>');
  return {props:{}};
}

export default function OpeningsMap(){return null;}
