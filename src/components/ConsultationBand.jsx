import { Link } from 'react-router-dom';
export default function ConsultationBand({heading}){return <section className="consultation-band"><div className="container"><h2>{heading ?? <>Det första samtalet är gratis.<br/>Du får känna efter i lugn och ro.</>}</h2><Link className="button" to="/boka">Boka gratis konsultation</Link></div></section>;}
