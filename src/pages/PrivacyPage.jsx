import { Link } from 'react-router-dom';
import Seo from '../components/Seo.jsx';
import { PAGE_SEO } from '../seo/pageMeta.js';

const cookieSettings = () => window.dispatchEvent(new Event('open-cookie-settings'));

export default function PrivacyPage() {
  return <>
    <Seo {...PAGE_SEO.privacy}/>
    <header className="page-intro"><div className="container">
      <p className="eyebrow">Dina uppgifter</p>
      <h1>Integritet och cookies.</h1>
      <div className="lead"><p>Du ska kunna ta kontakt utan att behöva berätta mer än vad som behövs. Här beskriver jag hur uppgifter hanteras på webbplatsen och vid den första kontakten.</p></div>
      <p className="video-meta">Uppdaterad <time dateTime="2026-12-06">6 december 2026</time>.</p>
      <button className="button button-outline" type="button" onClick={cookieSettings}>Ändra dina cookieval</button>
    </div></header>
    <article className="page-content"><div className="container"><div className="reading-width">
      <section id="ansvarig"><h2>Vem ansvarar för dina uppgifter?</h2>
        <p>Johannes Stenmarck, enskild näringsidkare verksam under namnet Hypnomarck, är personuppgiftsansvarig för behandlingen som beskrivs här. Du når mig på <a href="mailto:info@hypnomarck.se">info@hypnomarck.se</a>.</p>
      </section>
      <section id="kontakt"><h2>När du ber om en konsultation.</h2>
        <p>I <Link to="/boka">kontaktformuläret</Link> lämnar du namn och e-postadress. Du kan också ange vilka tider som passar dig. Uppgifterna används för att svara på din förfrågan, föreslå en tid och administrera den första konsultationen. Namn och e-post behövs för att jag ska kunna återkomma; tidsönskemål är frivilliga.</p>
        <p>Du kan frivilligt berätta kort om vad du vill ha hjälp med och om du tidigare har provat hypnos eller meditation. Du behöver inte lämna dessa uppgifter för att be om en konsultation; du kan i stället berätta när vi hörs. Undvik detaljerade sjukdomshistorier och uppgifter om andra personer.</p>
        <p>Den rättsliga grunden är att vidta åtgärder på din begäran inför ett eventuellt avtal, enligt artikel 6.1 b i dataskyddsförordningen. Att be om en konsultation innebär inte att du förbinder dig till ett fortsatt samarbete.</p>
        <p>De frivilliga uppgifterna används för att förstå och besvara din förfrågan med stöd av ditt samtycke, artikel 6.1 a. Om de innehåller hälsouppgifter behandlas de med ditt uttryckliga samtycke enligt artikel 9.2 a. Samtycket lämnas i en separat ruta när någon av dessa frågor fylls i. Du kan när som helst återkalla det genom att mejla info@hypnomarck.se. Då upphör behandlingen av de frivilliga uppgifterna och de raderas, om det inte finns en annan skyldighet att spara dem. Återkallelsen påverkar inte behandlingen som skett dessförinnan eller din möjlighet att be om en konsultation.</p>
        <p>Förfrågan, inklusive de frivilliga uppgifter du väljer att lämna, förmedlas via e-posttjänsten Resend till min inkorg hos Loopia. Du får en automatisk mottagningsbekräftelse utan en kopia av de uppgifter du fyllt i. Formulärets innehåll sparas inte i webbläsarens beständiga lagring eller i någon egen databas på webbplatsen.</p>
        <p>Om du kontaktar mig direkt via e-post använder jag din adress och det du skriver för att besvara ditt ärende. Allmänna frågor hanteras med stöd av mitt berättigade intresse av att kunna besvara kontakter, enligt artikel 6.1 f. Undvik att skicka känsliga personuppgifter via vanlig e-post.</p>
      </section>
      <section id="lagring"><h2>Hur länge sparas uppgifterna?</h2>
        <p>En kontaktförfrågan som inte leder till ett samarbete raderas tillsammans med tillhörande mejlväxling senast tre månader efter den senaste kontakten. Om vi börjar arbeta tillsammans sparas de kontakt- och bokningsuppgifter som behövs under samarbetet och uppföljningen, och raderas senast tolv månader efter att kontakten avslutats.</p>
        <p>Uppgifter som måste sparas för att uppfylla lagkrav hanteras separat. Räkenskapsinformation sparas till och med det sjunde året efter utgången av det kalenderår då räkenskapsåret avslutades, med stöd av rättslig förpliktelse enligt artikel 6.1 c. Om eventuella känsliga personuppgifter behöver behandlas i ett fortsatt klientarbete får du särskild information innan de samlas in.</p>
        <p>Resend uppger att e-postinnehåll och leveransloggar normalt sparas i 30 dagar på standardplanerna. Det är en annan lagring än kopian i min inkorg. Webbplatsens kod loggar inte formulärvärden. Netlifys Free-plan ger tillgång till 24 timmars historik för funktionsloggar. Det är inte en raderingsfrist för alla uppgifter som leverantören behandlar för drift och säkerhet. Leverantörernas säkerhetskopior kan finnas kvar tills de skrivs över enligt respektive backupschema.</p>
      </section>
      <section id="leverantorer"><h2>Vilka tjänster används?</h2>
        <p>Jag använder tjänsteleverantörer för att driva webbplatsen och hantera e-post. De får de uppgifter som behövs för sina respektive uppgifter:</p>
        <ul>
          <li><strong>Netlify</strong> tillhandahåller webbdrift och formulärets serverfunktion. Vid besök behandlas tekniska uppgifter, exempelvis IP-adress, tidpunkt, begärd sida och webbläsarinformation, för leverans, felsökning och säkerhet. Grunden för min behandling är det berättigade intresset av en fungerande och säker webbplats, artikel 6.1 f.</li>
          <li><strong>Resend</strong> förmedlar formulärets förfrågan och mottagningsbekräftelse och behandlar mottagaradresser, mejlinnehåll och leveransuppgifter.</li>
          <li><strong>Loopia</strong> tillhandahåller inkorgen för info@hypnomarck.se och lagrar den e-post som skickas dit.</li>
          <li><strong>Google</strong> tillhandahåller den frivilliga statistiken och den video som du själv kan välja att starta. Dessa val beskrivs nedan.</li>
        </ul>
        <p>Typsnitt och porträtt hämtas från webbplatsens egna filer. Instagram är en vanlig länk; inget Instagramflöde laddas in på sidan.</p>
      </section>
      <section id="overforingar"><h2>Behandling utanför EU och EES.</h2>
        <p>Netlify, Resend och Google är internationella leverantörer. Uppgifter kan därför behandlas utanför EU/EES, bland annat i USA. Resend anger uttryckligen att kunddata lagras i USA även om en europeisk sändningsregion används.</p>
        <p>Netlifys, Resends och Loopias behandling för min räkning regleras av deras personuppgiftsbiträdesvillkor. Netlify och Resend beskriver deltagande i EU–US Data Privacy Framework och standardavtalsklausuler som skydd för överföringar till USA. Vilket skydd som används beror på överföringen och villkoren. Kontakta mig om du vill veta mer om en viss leverantör eller överföring.</p>
        <p>Du kan läsa <a href="https://www.netlify.com/privacy/" target="_blank" rel="noreferrer">Netlifys integritetsinformation</a> och <a href="https://www.netlify.com/pdf/netlify-dpa.pdf" target="_blank" rel="noreferrer">databehandlingsvillkor</a>, <a href="https://resend.com/legal/dpa" target="_blank" rel="noreferrer">Resends databehandlingsvillkor</a> och <a href="https://www.loopia.se/om-loopia/dataskydd/personuppgifter/" target="_blank" rel="noreferrer">Loopias integritetsinformation</a>.</p>
      </section>
      <section id="cookies"><h2>Cookies och frivillig statistik.</h2>
        <p>Du väljer själv om webbplatsen får använda Google Analytics för besöksstatistik. Google-taggen laddas först när du godkänner statistik. Om du nekar fungerar sidans innehåll och kontaktformulär ändå. Reklamfunktioner och annonspersonalisering är avstängda i webbplatsens samtyckessignaler.</p>
        <p>Statistiken kan innehålla besökta sidor, ungefärlig plats, webbläsare, enhet och ett cookie-ID. Jag mäter också att konsultationsformuläret öppnas och att en förfrågan tas emot. Namn, e-post, tidsönskemål och andra formulärvärden skickas inte som statistikparametrar. Den rättsliga grunden är ditt samtycke, artikel 6.1 a.</p>
        <ul>
          <li><strong>cookieConsent:</strong> webbplatsens eget val sparas i lokal webbläsarlagring, med sessionslagring som reserv. Nya val gäller i högst 180 dagar och för den aktuella versionen av informationen. Lagringen används för att komma ihåg ditt val.</li>
          <li><strong>_ga och _ga_L1S93XFX4K:</strong> Google Analytics-kakor för att skilja besök och sessioner åt. Webbplatsen anger högst 180 dagars livslängd utan automatisk förlängning vid varje nytt besök.</li>
        </ul>
        <p data-retention="analytics">Analytics-kontot är inställt på två månaders lagring för användar- och händelsedata, utan att tiden startas om vid ny aktivitet. Vissa aggregerade standardrapporter omfattas inte av denna lagringsinställning.</p>
        <p>Du kan ändra eller återkalla valet via knappen <button className="text-link" type="button" onClick={cookieSettings}>Cookieval</button> eller via cookieinställningarna i sidfoten. Vid återkallelse stoppas webbplatsens statistikinsamling och de tillgängliga Analytics-kakorna tas bort. Sidan kan laddas om, så avsluta gärna ett påbörjat formulär först. Ett återkallat samtycke påverkar inte lagligheten i behandlingen före återkallelsen.</p>
        <p>Mer information finns i <a href="https://policies.google.com/privacy?hl=sv" target="_blank" rel="noreferrer">Googles integritetspolicy</a> och <a href="https://support.google.com/analytics/answer/3379636?hl=sv" target="_blank" rel="noreferrer">Googles databehandlingsvillkor för Analytics</a>.</p>
      </section>
      <section id="video"><h2>När du väljer att lyssna på introduktionen.</h2>
        <p>YouTube-spelaren laddas först när du väljer att starta videon. Spelaren använder YouTubes integritetsförbättrade läge på youtube-nocookie.com. När den laddas får Google tekniska uppgifter, bland annat din IP-adress, och kan använda lagring som behövs för uppspelningen. Integritetsförbättrat läge betyder inte att inga personuppgifter behandlas.</p>
        <p>Videovalet är separat från statistikvalet och gäller den aktuella uppspelningen. Du kan avstå från videon och ändå använda webbplatsen och kontakta mig. Du kan avsluta den inlästa spelaren med knappen Stäng YouTube-spelaren. Google ansvarar för sin egen behandling enligt <a href="https://policies.google.com/privacy?hl=sv" target="_blank" rel="noreferrer">sin integritetspolicy</a>.</p>
      </section>
      <section id="rattigheter"><h2>Dina rättigheter.</h2>
        <p>Du kan kontakta mig på <a href="mailto:info@hypnomarck.se">info@hypnomarck.se</a> för att begära tillgång till dina personuppgifter, rättelse, radering eller begränsning av behandlingen. Du kan också invända mot behandling som bygger på berättigat intresse och, när förutsättningarna är uppfyllda, få ut uppgifter för att flytta dem till en annan tjänst. Rättigheterna gäller med de förutsättningar och undantag som finns i dataskyddsförordningen.</p>
        <p>Jag återkommer normalt inom en månad. Jag kan behöva kontrollera att begäran kommer från rätt person. Uppgifterna används inte för automatiserade beslut som har rättsliga eller liknande betydande följder för dig.</p>
        <p>Du har rätt att lämna klagomål till <a href="https://www.imy.se/privatperson/utfora-arenden/lamna-ett-klagomal/" target="_blank" rel="noreferrer">Integritetsskyddsmyndigheten, IMY</a>. Du får gärna kontakta mig först om något är oklart, men det är inget krav för att vända dig till IMY.</p>
      </section>
    </div></div></article>
  </>;
}
