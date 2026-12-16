import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Brand from './Brand.jsx';

export default function SiteNav() {
  const [menu,setMenu]=useState(false);
  const menuButton=useRef(null);
  const dropdown=useRef(null);
  const location=useLocation();
  useEffect(()=>{setMenu(false);if(dropdown.current)dropdown.current.open=false;},[location.pathname,location.hash]);
  useEffect(()=>{
    const escape=event=>{if(event.key==='Escape'){setMenu(false);if(dropdown.current)dropdown.current.open=false;menuButton.current?.focus();}};
    document.addEventListener('keydown',escape);return()=>document.removeEventListener('keydown',escape);
  },[]);
  return <header className="site-header">
    <div className="header-top"><Brand/><Link className="button header-book" to="/boka">Boka gratis konsultation</Link><button ref={menuButton} className="menu-toggle" aria-label={menu?'Stäng meny':'Öppna meny'} aria-expanded={menu} aria-controls="main-navigation" onClick={()=>setMenu(!menu)}><span/><span/></button></div>
    <nav id="main-navigation" className={'main-navigation'+(menu?' is-open':'')} aria-label="Huvudmeny">
      <NavLink to="/" end>Hem</NavLink>
      <details ref={dropdown} className="nav-dropdown"><summary>Hypnoterapi<span className="chevron" aria-hidden="true"/></summary><div><NavLink to="/om-hypnos">Det vi kan arbeta med</NavLink><NavLink to="/sa-gar-en-session-till">Så går en session till</NavLink><Link to="/#introduktion">Gratis introduktion</Link></div></details>
      <NavLink to="/coaching">Coaching & mental träning</NavLink><NavLink to="/om-mig">Om mig</NavLink><NavLink to="/priser">Priser</NavLink><NavLink to="/kontakt">Kontakt</NavLink>
      <NavLink to="/artiklar">Artiklar</NavLink>
      <Link to="/boka" className="mobile-book">Boka gratis konsultation</Link>
    </nav>
  </header>;
}
