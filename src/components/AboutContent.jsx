import { Link } from 'react-router-dom';
import IntroVideo from './IntroVideo.jsx';

export default function AboutContent({ openBooking, headingLevel = 'h1' }) {
  const Heading = headingLevel;
  return <>
    <section className="page-content"><div className="container about-grid">
      <figure><img src="/images/johannes-main.jpg" alt="Johannes Stenmarck, hypnoterapeut och coach" loading="lazy" /></figure>
      <div>
        <p className="eyebrow">Om mig</p>
        <Heading>Jag heter Johannes Stenmarck.</Heading>
        <p>Jag har varit skådespelare i över 20 år och länge fascinerats av människans inre. Min egen erfarenhet av hypnos blev en vändpunkt och början på vägen till det här arbetet.</p>
        <p>Jag lyssnar, ställer frågor och anpassar guidningen efter dig. Du väljer hur mycket du vill berätta. Frågor, tvekan och ofärdiga tankar får finnas med.</p>
        <p>Utbildad i Trancemorf Hypnoterapi via Dan och Sara Ahtola på Ahtola Vision.</p>
        <Link className="text-link" to="/om-mig">Mer om Johannes</Link>
      </div>
    </div></section>
    <IntroVideo />
    <section className="consultation-band"><div className="container"><h2>Vi börjar med ett samtal.<br/>Du får känna efter i lugn och ro.</h2><button className="button" type="button" onClick={openBooking}>Boka gratis konsultation</button></div></section>
  </>;
}
