/**
 * Titlar och beskrivningar f�r SEO. Du kan enkelt justera texter och s�kord h�r.
 * Nyckelorden �r v�gledande; skriv naturligt i beskrivningarna.
 */
import { articles } from '../content/articles.js';
export const PAGE_SEO = {
  articles: {path:'/artiklar',title:'Artiklar om k�nslor och personlig utveckling | Hypnomarck',description:'Om ilska i relationer, prestations�ngest och sj�lvtvivel. L�s Johannes Stenmarcks artiklar om �terkommande reaktioner och personlig utveckling.'},
  ...Object.fromEntries(articles.map(a => [`article_${a.id}`, {path:a.path,title:a.seoTitle,description:a.description,lastmod:a.dateModified}])),
  session: {path:'/sa-gar-en-session-till',title:'S� g�r en hypnoterapisession till | Hypnomarck',description:'S� g�r en session med Johannes Stenmarck till. L�s om sessionens fyra delar och paketets fyra sessioner, med ett gemensamt m�l och uppf�ljning.'},
  coaching: {path:'/coaching',title:'Coaching och mental tr�ning | Johannes Stenmarck',description:'Utforska invanda m�nster och det du vill ge mer plats �t. Coaching och mental tr�ning med Johannes Stenmarck.'},
  prices: {path:'/priser',title:'Sessioner och priser | Hypnomarck',description:'Kostnadsfri konsultation p� ca 30 minuter. Enskild session 2 500 kr eller Transformationsprogram 10 000 kr, inklusive moms. Se inneh�ll och uppf�ljning.'},
  questions: {path:'/fragor',title:'Vanliga fr�gor om v�ra m�ten | Hypnomarck',description:'Svar om hypnos, konsultation, egna val och m�ten online med Johannes Stenmarck.'},
  contact: {path:'/kontakt',title:'Kontakt och gratis konsultation | Hypnomarck',description:'Kontakta Johannes Stenmarck. Kostnadsfri konsultation, e-post och tider. Hypnoterapi och coaching.'},
  privacy: {path:'/integritet',title:'Integritetspolicy och cookies | Hypnomarck',description:'S� hanterar Johannes Stenmarck dina kontaktuppgifter, bokningsf�rfr�gningar, cookies och valfri statistik. L�s om dina r�ttigheter.'},
  scenskrack: {
    path: "/scenskrack",
    title: "Scenskr�ck � v�ga uttrycka dig och ta plats | Hypnomarck",
    description: "N�r scenskr�ck h�ller dig tillbaka. Utforska hypnos och coaching online med Johannes Stenmarck och boka en kostnadsfri konsultation."
  },
  emetofobi: {
    path: "/emetofobi",
    title: "Emetofobi � n�r r�dslan f�r att kr�kas begr�nsar livet | Hypnomarck",
    description: "Utforska hur r�dslan f�r att kr�kas p�verkar din vardag. L�s om hypnos och coaching online med Johannes Stenmarck och boka en kostnadsfri konsultation."
  },
  online: {
    path: "/hypnoterapi-online",
    title: "Hypnoterapi online � uppl�gg och konsultation | Hypnomarck",
    description: "S� g�r hypnoterapi online med Johannes Stenmarck till. L�s om videosamtal, sessioner och f�rberedelser. B�rja med en gratis konsultation p� ca 30 minuter.",
  },
  home: {
    path: "/",
    title: "Hypnoterapi online | Johannes Stenmarck � Hypnomarck",
    description:
      "Hypnoterapi, coaching och mental tr�ning med Johannes Stenmarck. Utforska invanda m�nster och nya perspektiv. B�rja med en gratis konsultation.",
    keywords:
      "hypnoterapeut Stockholm, hypnos Stockholm, hypnoterapi, hypnos terapi, �ngest hypnos, s�mn hypnos, coach Stockholm, gratis hypnos, Johannes Stenmarck, Hypnomarck"
  },
  omHypnos: {
    path: "/om-hypnos",
    title: "Det vi kan arbeta med i hypnoterapi | Hypnomarck",
    description:
      "Relationer, sj�lvtvivel, scenskr�ck och prestationskrav. K�nn igen situationer och m�nster som du kan utforska med Johannes Stenmarck i hypnoterapi och coaching.",
    keywords:
      "hypnoterapi relationer, sj�lvtvivel, scenskr�ck, prestations�ngest, perfektionism, hypnos online, Hypnomarck"
  },
  omMig: {
    path: "/om-mig",
    title: "Johannes Stenmarck � Hypnoterapeut och Coach | Hypnomarck",
    description:
      "L�r k�nna Johannes Stenmarck. Hans egen v�g fr�n r�dsla och starka reaktioner till mer utrymme i relationer, och hur han m�ter dig som hypnoterapeut och coach.",
    keywords:
      "Johannes Stenmarck hypnoterapeut, hypnoterapeut om mig, hypnos coach Stockholm, Hypnomarck"
  },
  prokrastineringFreeze: {
    path: "/prokrastinering-sjalvtvivel-freeze",
    title: "Prokrastinering, sj�lvtvivel och freeze | Hypnomarck",
    description:
      "Hypnos och coaching online f�r dig som vet vad du vill g�ra men fastnar i sj�lvtvivel, prokrastinering eller freeze. Boka en kostnadsfri konsultation.",
    keywords:
      "prokrastinering hypnos, sj�lvtvivel hypnos, freeze coaching, freeze respons, f�r�ndringscoaching online, hypnoterapi online, Hypnomarck"
  }
};
