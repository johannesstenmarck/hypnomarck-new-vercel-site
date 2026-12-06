/**
 * Titlar och beskrivningar för SEO. Du kan enkelt justera texter och sökord här.
 * Nyckelorden är vägledande; skriv naturligt i beskrivningarna.
 */
import { articles } from '../content/articles.js';
export const PAGE_SEO = {
  articles: {path:'/artiklar',title:'Artiklar om känslor och personlig utveckling | Hypnomarck',description:'Om ilska, prestationsångest, nedstämdhet och att hitta riktning i livet. Läs Johannes Stenmarcks artiklar om känslor, relationer och personlig utveckling.'},
  ...Object.fromEntries(articles.map(a => [`article_${a.id}`, {path:a.path,title:a.seoTitle,description:a.description,lastmod:a.dateModified}])),
  session: {path:'/sa-gar-en-session-till',title:'Så går en hypnoterapisession till | Hypnomarck',description:'Så går en session med Johannes Stenmarck till. Läs om sessionens fyra delar och paketets fyra sessioner, med ett gemensamt mål och uppföljning.'},
  coaching: {path:'/coaching',title:'Coaching och mental träning | Johannes Stenmarck',description:'Utforska invanda mönster och det du vill ge mer plats åt. Coaching och mental träning med Johannes Stenmarck.'},
  how: {path:'/sa-gar-det-till',title:'Så går våra möten till | Hypnomarck',description:'Från en gratis konsultation till individuella sessioner, egen övning och uppföljning. Så arbetar Johannes Stenmarck.'},
  prices: {path:'/priser',title:'Sessioner och priser | Hypnomarck',description:'Kostnadsfri konsultation på 30 minuter. Enskild session 2 500 kr eller Transformationsprogram 10 000 kr, inklusive moms. Se innehåll och uppföljning.'},
  questions: {path:'/fragor',title:'Vanliga frågor om våra möten | Hypnomarck',description:'Svar om hypnos, konsultation, egna val och möten online med Johannes Stenmarck.'},
  contact: {path:'/kontakt',title:'Kontakt och gratis konsultation | Hypnomarck',description:'Kontakta Johannes Stenmarck. Kostnadsfri konsultation, e-post och tider. Hypnoterapi och coaching.'},
  privacy: {path:'/integritet',title:'Integritetspolicy och cookies | Hypnomarck',description:'Så hanterar Johannes Stenmarck dina kontaktuppgifter, bokningsförfrågningar, cookies och valfri statistik. Läs om dina rättigheter.'},
  scenskrack: {
    path: "/scenskrack",
    title: "Scenskräck – våga uttrycka dig och ta plats | Hypnomarck",
    description: "När scenskräck håller dig tillbaka. Utforska hypnos och coaching online med Johannes Stenmarck och boka en kostnadsfri konsultation."
  },
  emetofobi: {
    path: "/emetofobi",
    title: "Emetofobi – när rädslan för att kräkas begränsar livet | Hypnomarck",
    description: "Utforska hur rädslan för att kräkas påverkar din vardag. Läs om hypnos och coaching online med Johannes Stenmarck och boka en kostnadsfri konsultation."
  },
  online: {
    path: "/hypnoterapi-online",
    title: "Hypnoterapi online – upplägg och konsultation | Hypnomarck",
    description: "Så går hypnoterapi online med Johannes Stenmarck till. Läs om videosamtal, sessioner och förberedelser. Börja med en gratis konsultation på cirka 30 minuter.",
  },
  home: {
    path: "/",
    title: "Hypnoterapi online | Johannes Stenmarck – Hypnomarck",
    description:
      "Hypnoterapi, coaching och mental träning med Johannes Stenmarck. Utforska invanda mönster och nya perspektiv. Börja med en gratis konsultation.",
    keywords:
      "hypnoterapeut Stockholm, hypnos Stockholm, hypnoterapi, hypnos terapi, ångest hypnos, sömn hypnos, coach Stockholm, gratis hypnos, Johannes Stenmarck, Hypnomarck"
  },
  omHypnos: {
    path: "/om-hypnos",
    title: "Det vi kan arbeta med i hypnoterapi | Hypnomarck",
    description:
      "Relationer, självtvivel, scenskräck och prestationskrav. Känn igen situationer och mönster som du kan utforska med Johannes Stenmarck i hypnoterapi och coaching.",
    keywords:
      "hypnoterapi relationer, självtvivel, scenskräck, prestationsångest, perfektionism, hypnos online, Hypnomarck"
  },
  omMig: {
    path: "/om-mig",
    title: "Johannes Stenmarck – Hypnoterapeut och Coach | Hypnomarck",
    description:
      "Lär känna Johannes Stenmarck. Hans egen väg från rädsla och starka reaktioner till mer utrymme i relationer, och hur han möter dig som hypnoterapeut och coach.",
    keywords:
      "Johannes Stenmarck hypnoterapeut, hypnoterapeut om mig, hypnos coach Stockholm, Hypnomarck"
  },
  prokrastineringFreeze: {
    path: "/prokrastinering-sjalvtvivel-freeze",
    title: "Prokrastinering, självtvivel och freeze | Hypnomarck",
    description:
      "Hypnos och coaching online för dig som vet vad du vill göra men fastnar i självtvivel, prokrastinering eller freeze. Boka en kostnadsfri konsultation.",
    keywords:
      "prokrastinering hypnos, självtvivel hypnos, freeze coaching, freeze respons, förändringscoaching online, hypnoterapi online, Hypnomarck"
  }
};
