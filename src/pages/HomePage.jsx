import { Link } from 'react-router-dom';
import Seo from '../components/Seo.jsx';
import { PAGE_SEO } from '../seo/pageMeta.js';
import { getHomeJsonLd } from '../seo/homeJsonLd.js';
import ConsultationBand from '../components/ConsultationBand.jsx';
import ClientTestimonials from '../components/ClientTestimonials.jsx';
import IntroVideo from '../components/IntroVideo.jsx';

export default function HomePage(){return <>
 <Seo {...PAGE_SEO.home} jsonLd={[getHomeJsonLd()]}/>
 <section className="home-hero"><div className="container hero-grid"><div className="hero-copy"><p className="eyebrow">Hypnoterapi & coaching · Stockholm & online</p><h1>Du vet redan vad<br/>du borde göra.</h1><p className="hero-lead">Du har bestämt dig hundra gånger. Nästa gång ska du reagera annorlunda, våga mer eller bryta det där mönstret.</p><p className="hero-last">Och ändå hamnar du där igen.</p><Link className="button" to="/sa-gar-en-session-till">Så går det till</Link></div><figure className="hero-portrait"><img src="/images/johannes-main.jpg" alt="Johannes Stenmarck, hypnoterapeut och coach" width="1024" height="1539" fetchpriority="high"/></figure></div></section>
 <section className="home-reflection"><div className="container"><div className="reflection-copy"><p>Du kanske till och med kan förklara exakt för en vän varför du gör som du gör. Men det förändrar inte alltid hur du känner eller reagerar.</p><p>Då är det sällan mer information som saknas.</p><span className="signature">Johannes</span></div></div></section>
 <section className="home-services"><div className="container"><h2>Det här erbjuder jag.</h2><div className="service-list">
  <article className="service-row"><div><h3>Gratis konsultation</h3><p>Ca 30 minuter, gratis och förutsättningslöst. Vi pratar om vad du vill ha hjälp med och du får känna efter om jag är rätt person för dig.</p></div><Link className="text-link" to="/hypnoterapi-online#forsta-samtalet">Läs mer</Link></article>
  <article className="service-row"><div><h3>Hypnoterapi</h3><p>Samtal och hypnos där vi utforskar invanda mönster och nya perspektiv. Enskilda sessioner eller ett sammanhängande upplägg, med inspelningar mellan mötena.</p></div><Link className="text-link" to="/om-hypnos">Läs mer</Link></article>
  <article className="service-row"><div><h3>Coaching & mental träning</h3><p>Utrymme att förstå vad du vill och öva på nya sätt att känna, tänka och agera. Det vi utforskar får följa med ut i vardagen.</p></div><Link className="text-link" to="/coaching">Läs mer</Link></article>
 </div></div></section>
 <ConsultationBand/>
 <section className="home-about"><div className="container about-grid"><figure><img src="/images/johannes-forest.jpg" alt="Johannes i skogen" width="2395" height="3594" loading="lazy"/></figure><div><p className="eyebrow">Om mig</p><h2>Du behöver inte ha<br/>alla ord på plats.</h2><p>Hos mig får det finnas plats för både det du kan sätta ord på och det som behöver lite mer tid. Vi börjar där du är.</p><p>Jag har varit skådespelare i över 20 år och länge fascinerats av människans inre. Min egen erfarenhet av hypnos blev en vändpunkt och början på vägen till det här arbetet.</p><p>Jag lyssnar, ställer frågor och anpassar guidningen efter dig. Du får känna efter, säga nej och påverka det vi gör tillsammans.</p><Link className="button button-outline" to="/om-mig">Mer om Johannes</Link></div></div></section>
 <section className="page-content home-testimonials" id="omdomen"><div className="container"><div className="reading-width"><ClientTestimonials/></div></div></section>
 <IntroVideo/>
 </>;}
