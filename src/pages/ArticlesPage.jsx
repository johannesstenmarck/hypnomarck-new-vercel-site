import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import Seo from '../components/Seo.jsx';
import { articles } from '../content/articles.js';
import { getBreadcrumbJsonLd } from '../seo/homeJsonLd.js';
import { SITE_URL } from '../seo/siteConfig.js';
import { getFaqJsonLd, getArticleFaqPairs } from '../seo/faqJsonLd.js';
import '../articles.css';

const formatDate=date=>new Intl.DateTimeFormat('sv-SE',{day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Stockholm'}).format(new Date(date+'T12:00:00Z'));
const headingId=text=>text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

function InlineText({text}) {
 const parts=[];let cursor=0;
 for(const match of text.matchAll(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g)){
  parts.push(text.slice(cursor,match.index));
  const url=new URL(match[2]);
  parts.push(url.origin===SITE_URL?<Link key={match.index} to={url.pathname+url.hash}>{match[1]}</Link>:<a key={match.index} href={url.href}>{match[1]}</a>);
  cursor=match.index+match[0].length;
 }
 parts.push(text.slice(cursor));
 return <>{parts.map((p,i)=><Fragment key={i}>{p}</Fragment>)}</>;
}

export function ArticleCards({items=articles}) {
 return <div className="article-grid">{items.map(a=><article className="article-card" key={a.id}><Link to={a.path} className="article-card-link"><div className="article-card-copy"><p className="article-category">{a.category}</p><h2>{a.title}</h2><p>{a.description}</p><span className="article-read">Läs artikeln <span className="article-read-time">· {a.readingMinutes} min läsning</span></span></div></Link></article>)}</div>;
}

export function ArticlesPage(){
 const collection={ '@context':'https://schema.org','@type':'CollectionPage',url:`${SITE_URL}/artiklar`,name:'Artiklar om känslor, relationer och personlig utveckling',inLanguage:'sv-SE',mainEntity:{'@type':'ItemList',itemListElement:articles.map((a,i)=>({'@type':'ListItem',position:i+1,url:SITE_URL+a.path,name:a.title}))}};
 return <><Seo title="Artiklar om känslor och personlig utveckling | Hypnomarck" description="Om ilska i relationer, prestationsångest och självtvivel. Läs Johannes Stenmarcks artiklar om återkommande reaktioner och personlig utveckling." path="/artiklar" jsonLd={[collection,getBreadcrumbJsonLd([{name:'Hem',path:'/'},{name:'Artiklar',path:'/artiklar'}])]}/><h1 className="sr-only">Artiklar</h1><section className="articles-overview container" aria-label="Alla artiklar"><ArticleCards/></section></>;
}

export function ArticlePage({article:a}) {
 const blocks=a.body.split('\n\n');
 const headings=blocks.filter(b=>b.startsWith('## ')).map(b=>b.slice(3));
 const data={'@context':'https://schema.org','@type':'Article','@id':`${SITE_URL}${a.path}#article`,headline:a.title,description:a.description,inLanguage:'sv-SE',mainEntityOfPage:SITE_URL+a.path,datePublished:a.datePublished,dateModified:a.dateModified,author:{'@type':'Person',name:'Johannes Stenmarck',url:SITE_URL+'/om-mig',jobTitle:'Hypnoterapeut och coach'},publisher:{'@type':'Organization',name:'Hypnomarck',url:SITE_URL},articleSection:a.category};
 return <><Seo title={a.seoTitle} description={a.description} path={a.path} ogType="article" publishedTime={a.datePublished} modifiedTime={a.dateModified} jsonLd={[data,...(a.faq?[getFaqJsonLd(a.path,getArticleFaqPairs(a.body))]:[]),getBreadcrumbJsonLd([{name:'Hem',path:'/'},{name:'Artiklar',path:'/artiklar'},{name:a.title,path:a.path}])]}/><article className="article-detail"><header className="article-header container"><nav className="article-breadcrumb" aria-label="Brödsmulor"><Link to="/">Hem</Link><span aria-hidden="true">/</span><Link to="/artiklar">Artiklar</Link><span aria-hidden="true">/</span><span>{a.category}</span></nav><p className="eyebrow">{a.category}</p><h1>{a.title}</h1><div className="article-byline"><p>Av <Link to="/om-mig">Johannes Stenmarck</Link><br/><span>Hypnoterapeut & Coach</span></p><p><time dateTime={a.datePublished}>{formatDate(a.datePublished)}</time><br/><span>{a.readingMinutes} min läsning</span></p></div></header><div className="container"><div className="reading-width article-reading"><p className="article-lead"><InlineText text={blocks[0]}/></p><details className="article-contents"><summary>I den här artikeln</summary><ul>{headings.map(h=><li key={h}><a href={'#'+headingId(h)}>{h}</a></li>)}</ul></details>{blocks.slice(1).map((b,i)=>b.startsWith('## ')?<h2 key={i} id={headingId(b.slice(3))}>{b.slice(3)}</h2>:b.startsWith('- ')?<ul key={i} className="article-list">{b.split('\n').map(l=><li key={l}><InlineText text={l.replace(/^- /,'')}/></li>)}</ul>:<p key={i} className={b.startsWith("Källa och fördjupning:") ? "article-source" : undefined}><InlineText text={b}/></p>)}<Link className="text-link" to="/artiklar">Alla artiklar</Link></div></div></article>{articles.some(x=>x.id!==a.id)&&<section className="article-related container" aria-labelledby="related-heading"><p className="eyebrow">Läs vidare i din egen takt</p><h2 id="related-heading">Du kanske också känner igen dig här.</h2><ArticleCards items={articles.filter(x=>x.id!==a.id).slice(0,2)}/></section>}</>;
}
