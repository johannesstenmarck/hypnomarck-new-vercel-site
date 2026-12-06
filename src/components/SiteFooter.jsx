import { Link } from 'react-router-dom';
export default function SiteFooter(){
 return <footer className="site-footer"><div className="container footer-grid">
  <div className="footer-intro"><Link to="/" className="footer-name">Johannes Stenmarck</Link><p>Hypnoterapeut & Coach</p><p>Samtal, hypnos och mental träning.<br/>Förändring börjar under ytan.</p><p className="footer-scope">Coaching och personlig utveckling ersätter inte medicinsk eller psykiatrisk vård.</p></div>
  <div><h2>Jag erbjuder</h2><Link to="/om-hypnos">Hypnoterapi</Link><Link to="/coaching">Coaching & mental träning</Link><Link to="/sa-gar-en-session-till">Så går en session till</Link><Link to="/priser">Sessioner och priser</Link></div>
  <div><h2>Läs mer</h2><Link to="/om-mig">Om Johannes</Link><Link to="/artiklar">Artiklar</Link><Link to="/fragor">Vanliga frågor</Link><Link to="/sa-gar-en-session-till#introduktion">Gratis introduktion</Link></div>
  <div><h2>Ta kontakt</h2><a href="mailto:info@hypnomarck.se">info@hypnomarck.se</a><Link to="/kontakt">Kontakt och tider</Link><Link to="/boka">Boka gratis konsultation</Link><a href="https://www.instagram.com/hypnomarck/" target="_blank" rel="noreferrer">Instagram</a></div>
 </div><div className="container footer-bottom"><p>© {new Date().getFullYear()} Johannes Stenmarck · Hypnomarck</p><div><Link to="/integritet">Integritetsinformation</Link><button type="button" onClick={()=>window.dispatchEvent(new Event('open-cookie-settings'))}>Cookieinställningar</button></div></div></footer>;
}
