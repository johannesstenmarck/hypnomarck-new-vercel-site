import { Link } from 'react-router-dom';
import Seo from '../components/Seo.jsx';
import { PAGE_SEO } from '../seo/pageMeta.js';
import { getHomeJsonLd } from '../seo/homeJsonLd.js';
import ConsultationBand from '../components/ConsultationBand.jsx';
import ClientTestimonials from '../components/ClientTestimonials.jsx';
import IntroVideo from '../components/IntroVideo.jsx';

export default function HomePage(){return <>
 <Seo {...PAGE_SEO.home} jsonLd={[getHomeJsonLd()]}/>
 <section className="home-hero"><div className="container hero-grid"><div className="hero-copy"><p className="eyebrow">Hypnoterapi & coaching � Stockholm & online</p><h1>Du vet redan vad<br/>du borde g�ra.</h1><p className="hero-lead">Du har best�mt dig hundra g�nger. N�sta g�ng ska du reagera annorlunda, v�ga mer eller bryta det d�r m�nstret.</p><p className="hero-last">Och �nd� hamnar du d�r igen.</p><Link className="button" to="/sa-gar-en-session-till">S� g�r det till</Link></div><figure className="hero-portrait"><img src="/images/johannes-main.jpg" alt="Johannes Stenmarck, hypnoterapeut och coach" width="1024" height="1539" fetchpriority="high"/></figure></div></section>
 <section className="home-reflection"><div className="container"><div className="reflection-copy"><p>Du kanske till och med kan f�rklara exakt f�r en v�n varf�r du g�r som du g�r. Men det f�r�ndrar inte alltid hur du k�nner eller reagerar.</p><p>D� �r det s�llan mer information som saknas.</p><span className="signature">Johannes</span></div></div></section>
 <section className="home-services"><div className="container"><h2>Det h�r erbjuder jag.</h2><div className="service-list">
  <article className="service-row"><div><h3>Gratis konsultation</h3><p>Ca 30 minuter, gratis och f�ruts�ttningsl�st. Vi pratar om vad du vill ha hj�lp med och du f�r k�nna efter om jag �r r�tt person f�r dig.</p></div><Link className="text-link" to="/hypnoterapi-online#forsta-samtalet">L�s mer</Link></article>
  <article className="service-row"><div><h3>Hypnoterapi</h3><p>Samtal och hypnos d�r vi utforskar invanda m�nster och nya perspektiv. Enskilda sessioner eller ett sammanh�ngande uppl�gg, med inspelningar mellan m�tena.</p></div><Link className="text-link" to="/om-hypnos">L�s mer</Link></article>
  <article className="service-row"><div><h3>Coaching & mental tr�ning</h3><p>Utrymme att f�rst� vad du vill och �va p� nya s�tt att k�nna, t�nka och agera. Det vi utforskar f�r f�lja med ut i vardagen.</p></div><Link className="text-link" to="/coaching">L�s mer</Link></article>
 </div></div></section>
 <ConsultationBand/>
 <section className="home-about"><div className="container about-grid"><figure><img src="/images/johannes-forest.jpg" alt="Johannes i skogen" width="2395" height="3594" loading="lazy"/></figure><div><p className="eyebrow">Om mig</p><h2>Du beh�ver inte ha<br/>alla ord p� plats.</h2><p>Hos mig f�r det finnas plats f�r b�de det du kan s�tta ord p� och det som beh�ver lite mer tid. Vi b�rjar d�r du �r.</p><p>Jag har varit sk�despelare i �ver 20 �r och l�nge fascinerats av m�nniskans inre. Min egen erfarenhet av hypnos blev en v�ndpunkt och b�rjan p� v�gen till det h�r arbetet.</p><p>Jag lyssnar, st�ller fr�gor och anpassar guidningen efter dig. Du f�r k�nna efter, s�ga nej och p�verka det vi g�r tillsammans.</p><Link className="button button-outline" to="/om-mig">Mer om Johannes</Link></div></div></section>
 <section className="page-content home-testimonials" id="omdomen"><div className="container"><div className="reading-width"><ClientTestimonials/></div></div></section>
 <IntroVideo/>
 </>;}
