import { Link } from 'react-router-dom';
import Seo from '../components/Seo.jsx';
import ConsultationBand from '../components/ConsultationBand.jsx';
import ClientTestimonials from '../components/ClientTestimonials.jsx';
import { PAGE_SEO } from '../seo/pageMeta.js';
import { offers, availability } from '../content/practice.js';
import { getProfileJsonLd } from '../seo/homeJsonLd.js';
import { getFaqJsonLd } from '../seo/faqJsonLd.js';

function PageIntro({eyebrow,title,children}){return <header className="page-intro"><div className="container"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1>{children&&<div className="lead">{children}</div>}</div></header>;}

export function AboutPage(){return <>
 <Seo {...PAGE_SEO.omMig} jsonLd={[getProfileJsonLd()]}/>
 <header className="page-intro"><div className="container profile-intro-grid"><div><p className="eyebrow">Människan bakom Hypnomarck</p><h1>Jag heter<br/>Johannes Stenmarck.</h1><p className="profile-role">Hypnoterapeut & Coach</p><p className="lead">Jag vet hur det kan vara att förstå sina reaktioner och ändå inte kunna förändra dem i stunden.</p></div><img src="/images/johannes-main.jpg" alt="Johannes Stenmarck" width="1024" height="1539"/></div></header>
 <article className="page-content"><div className="container"><div className="reading-width">
  <section>
   <h2>Jag sökte riktning i livet.</h2>
   <p>När jag först kom till Dan Ahtola, som senare skulle bli min lärare, ville jag få en tydligare bild av vart jag var på väg. Jag kände mig vilsen. Utan en riktning var det som om jag flöt längre bort från det liv jag ville leva.</p>
   <p>Jag hade varit intresserad av psykologi, människans undermedvetna och självutveckling i över 20 år. Jag hade utforskat meditation, breathwork, mansgrupper och anknytningsmönster. Ändå undrade jag hur hypnos skulle kunna hjälpa mig att upptäcka något jag inte redan hade förstått.</p>
  </section>
  <section>
   <h2>Det fanns också något jag kämpade med i mina relationer.</h2>
   <p>När jag uppfattade att en partner drog sig undan kunde jag bli starkt stressad och upprörd. Jag höjde rösten och hade svårt att hålla kvar kontakten med den jag älskade. Efteråt kunde jag förstå att reaktionen hade blivit mycket större än situationen.</p>
   <p>Det jag så småningom förstod var att det fanns rädsla bakom ilskan. En rädsla för att bli övergiven. Jag kunde förstå mycket med mitt vuxna, rationella jag. I stunden kändes det ändå som om något annat tog över.</p>
  </section>
  <section>
   <h2>Det som förändrades behövde också få kännas.</h2>
   <p>Under sessionen kom jag i kontakt med en yngre del av mig själv, som hade känt sig övergiven. Som vuxen hade jag i många år förstått att jag aldrig varit övergiven. Under hypnosen blev det tydligt att mitt yngre jag fortfarande trodde att han var det, trots att jag som vuxen visste att så inte var fallet.</p>
   <p>I den sessionen kunde jag hjälpa mitt yngre jag att på riktigt förstå det jag som vuxen redan visste: att han aldrig hade varit övergiven, utan hela tiden varit älskad och omhändertagen. Det jag länge hade förstått med huvudet fick nu också bli en upplevelse inombords: jag är trygg, älskad och värdefull.</p>
   <p>För mig blev det en vändpunkt. Jag upplevde att det automatiska påslaget av rädsla och ilska släppte. Också känslan av att vara vilse förändrades. Det fanns ett lugn och ett förtroende för att jag kunde välja en väg och ta mig framåt.</p>
   <p>Jag brukar beskriva det som en bägare. Tidigare var den nästan full och kunde rinna över vid minsta tecken på konflikt. I dag upplever jag mycket mer utrymme.</p>
   <p>Jag kan fortfarande märka en liten beredskap i magen när något skaver. Men jag kan vara kvar, lyssna och uttrycka att jag inte håller med utan att gå in i konflikt. Det finns mer plats för både mig och den andra personen.</p>
   <p>Den erfarenheten väckte viljan att utbilda mig och arbeta som hypnoterapeut. Jag ville förstå mer och kunna erbjuda andra stöd i deras egen process.</p>
  </section>
  <section>
   <h2>Jag är van vid att inte veta allt i förväg.</h2>
   <p>Jag har också arbetat som skådespelare i över 20 år. Det har gjort mig uppmärksam på berättelserna vi bär om oss själva: vem jag är, vilken roll jag får ta och vad som verkar möjligt för mig.</p>
   <p>Från improvisationsteatern tar jag med mig vanan att möta det som faktiskt händer. Jag behöver inte ha hela vägen klar för att kunna lyssna och ta nästa steg tillsammans med dig.</p>
  </section>
  <section id="mitt-arbete">
   <h2>Mitt arbete med dig.</h2>
   <p>Jag arbetar med samtal, hypnos och mental träning. Vi utgår från det som påverkar din vardag och det du vill förändra.</p>
   <p>Min uppgift är att leda arbetet och hålla en tydlig ram. Jag lyssnar, ställer frågor och anpassar guidningen efter det som kommer fram under sessionen. Du bestämmer vad du delar och när vi behöver stanna upp.</p>
   <p>Vi följer upp hur arbetet märks i din vardag.</p>
   <p><Link to="/sa-gar-en-session-till">Så går en session till.</Link></p>
  </section>
  <h2>Utbildning.</h2><p>Jag är certifierad inom TranceMorf Hypnoterapi, utbildad av Dan och Sara Ahtola på Ahtola Vision.</p><p>Jag har också varit gäst i Dans podd <a href="https://open.spotify.com/episode/0PySdakOS4HjqPzGCYF0WR">1-2-3 Öppna ögonen</a>, där vi pratade om narrativ i hypnoterapin.</p>
  <ClientTestimonials/>
 </div></div></article><ConsultationBand heading={<>Ett första samtal.<br/>Ca 30 minuter, kostnadsfritt.</>}/>
 </>;}

export function HypnosisPage(){return <>
 <Seo {...PAGE_SEO.omHypnos}/><PageIntro eyebrow="Hypnoterapi" title={<>Det vi kan<br/>arbeta med.</>}><p>Du vill kunna vara lugn i ett svårt samtal. Säga det du menar på mötet. Våga visa det du har skapat. Ändå sker motsatsen.</p></PageIntro>
 <article className="page-content"><div className="container"><div className="reading-width">
  <section>
   <h2>Kanske känner du igen dig.</h2>
   <h3>När den du älskar plötsligt känns långt borta.</h3>
   <p>Den andra säger något, eller drar sig undan, och det går från noll till hundra. Du måste försvara dig, förklara dig, jaga efter den andra eller lämna rummet. Det som började med en liten struntsak handlar nu plötsligt om att dina eller den andras gränser inte respekteras.</p>
   <p>En timme senare undrar du hur det kunde bli såhär. Du älskar ju den här personen. Ändå blir du kanske tyst och kall och drar dig undan, eller emotionellt instabil, högljudd och respektlös. Det sker av sig självt, utan att du vill. Kanske har ni pratat om det många gånger, men när det händer igen och igen räcker inte det du förstår i efterhand.</p>
   <h3>När du vill ta plats och kroppen säger ifrån.</h3>
   <p>Frågan kommer till just dig på mötet. Du kan det här, men plötsligt känns huvudet tomt. Kinderna hettar och hjärtslagen tar över. Du svarar kort för att få det överstökat, även om du egentligen hade velat sträcka på dig och dela med dig av dina tankar.</p>
   <p>Eller så har du tagit steget att visa dig och det du kan. Du ska hålla en presentation, ett föredrag eller en workshop. Men när det är dags är det som att glädjen försvinner och panik och stress tar dess plats.</p>
   <p>Eller så är det de små mötena med kollegor som blir svåra. ”De tycker säkert att jag är konstig.” Du drar dig undan och känner dig sedan ännu mer ensam. Som om hela du aldrig riktigt får plats.</p>
   <p><Link className="text-link" to="/scenskrack">Läs mer om scenskräck</Link>.</p>
   <h3>När rädslan börjar bestämma.</h3>
   <p>Du vill följa med på resan, men flygrädslan får dig att tveka. Eller så tar rädslan för att kräkas, <Link to="/emetofobi">emetofobi</Link>, allt större plats i hur du planerar din vardag. Torgskräck kan göra att du undviker platser där det känns svårt att ta sig undan. Till slut blir det rädslan som avgör vart du går och vad du tackar nej till. Vad skulle du vilja kunna göra om rädslan fick mindre inflytande över dina val?</p>
   <h3>När det aldrig känns riktigt klart.</h3>
   <p>Du har fått jobbet, blivit befordrad eller skapat något du länge velat göra. Ändå tänker du att du nog bara hade tur. Nu tror andra på dig, och plötsligt känns det som om du måste kunna allt redan.</p>
   <p>Kanske går all ledig tid åt till att putsa på något som skulle ha kunnat visas upp för länge sedan. Eller så fyller du dagen med kaffe, scrollande och annat som också känns viktigt, medan det du verkligen vill göra ligger kvar.</p>
   <p>Vad skulle du vilja ge en chans om du inte först behövde känna dig helt redo?</p>
   <p><Link className="text-link" to="/prokrastinering-sjalvtvivel-freeze">Läs mer om prokrastinering, självtvivel och freeze</Link>.</p>
  </section>
  <section>
   <h2>Att kunna stanna kvar, med mer utrymme inombords.</h2>
   <p>Det vi arbetar mot kan vara något väldigt konkret: att kunna lyssna och säga vad du behöver när det skaver i en relation. Att svara på mötet utan att behöva fly ur situationen. Att låta dig själv eller det du skapat möta andra människor.</p>
   <p>Det första steget behöver inte vara en stor förändring. Vi kan börja med att lägga märke till om en reaktion blir lite mindre intensiv, om obehaget blir mer hanterbart eller om du får ett ögonblick till att välja hur du vill göra.</p>
  </section>
  <section>
   <h2>Vi börjar där det märks i ditt liv.</h2>
   <p>Du behöver inte veta varför det blivit så här. Jag kan fråga: ”Vad är det som har gjort att du tagit kontakt?” och ”Hur märker du av det?” Vi tittar på situationerna, känslorna och det du skulle vilja kunna göra i stället.</p>
   <p>Sedan väljer vi ett fokus tillsammans. Det kan också börja med att du får beskriva det du längtar efter lika tydligt som det du vill komma bort från.</p>
   <p>Du kanske inte känner igen dig i exemplen här, eller vet hur du ska sätta ord på det som skaver. Du är ändå välkommen att börja med en fråga eller en känsla av att något behöver förändras. Under konsultationen pratar vi om vad du behöver och hur vi tillsammans kan skapa positiva förändringar i ditt liv.</p>
   <p>Jag erbjuder coaching och personlig utveckling med hypnos som verktyg. Målet är mer frihet att vara den du vill vara, också när det skaver. Hur en förändring ser ut och hur lång tid den tar är individuellt.</p>
   <p><Link className="text-link" to="/sa-gar-en-session-till">Läs hur en hypnoterapisession går till</Link>.</p>
  </section>
  <p className="reading-notice">Hypnoterapi ersätter inte hälso- och sjukvård. Om du redan får behandling fortsätter du med den. Vid en akut kris, kontakta vården.</p>
 </div></div></article><ConsultationBand/>
 </>;}

export function CoachingPage(){return <>
 <Seo {...PAGE_SEO.coaching}/><PageIntro eyebrow="Coaching & mental träning" title={<>Från det du vet<br/>till det du vill leva.</>}><p>Ibland vet du redan vad du vill förändra. Ändå faller du tillbaka i samma mönster. Vi tittar på det tillsammans.</p></PageIntro>
 <article className="page-content"><div className="container"><div className="reading-width">
  <h2>Vad vill du ge mer plats åt?</h2><p>Kanske fastnar du i scrollandet när du egentligen längtar efter något annat. Kanske skjuter du upp det som känns viktigt, eller håller inne med det du tycker och behöver för att ge andra plats.</p><p>Vi pratar om hur det ser ut i din vardag och vad du skulle vilja kunna göra, känna eller välja i stället. Du behöver inte ha ett färdigt mål. Jag hjälper dig att formulera ett fokus som känns rätt och värdefullt för dig.</p>
  <h2>Att öva på något nytt.</h2><p>Mental träning handlar för mig om att öva på det vi vill ge mer plats åt: känslotillstånd, vanor, beteenden och sätt att se på oss själva. Vi blir bättre på det vi övar på.</p><p>Med stöd av samtal, hypnos och egen övning får du stegvis utforska och stärka nya sätt att reagera och agera. Det vi arbetar med ska kunna få en fortsättning i din vardag.</p>
  <h2>Stöd, utrymme och uppföljning.</h2><p>Jag lyssnar, ställer frågor och följer upp hur det går. Du är med och påverkar upplägget, och vi anpassar arbetet efter dina gränser och din beredskap.</p><p>Coaching och mental träning ingår i mitt samlade arbetssätt. Under den första konsultationen pratar vi om vad du söker och vilket upplägg som kan passa.</p><Link className="button button-outline" to="/priser">Sessioner och priser</Link>
 </div></div></article><ConsultationBand/>
 </>;}

export function HowPage(){return <>
 <Seo {...PAGE_SEO.online}/><PageIntro eyebrow="Så går det till" title={<>Vi börjar med<br/>ett samtal.</>}><p>Du får berätta vad du funderar på, ställa frågor och känna efter om jag är rätt person för dig.</p></PageIntro>
 <article className="page-content"><div className="container"><div className="reading-width">
  <section id="forsta-samtalet"><h2>Den första kontakten.</h2><p>Du skickar en kontaktförfrågan. En automatisk mottagningsbekräftelse visar att den kommit fram. Sedan återkommer jag personligen via e-post med förslag på tid för konsultationen. En förfrågan är inte en bekräftad bokning.</p><p>Konsultationen är gratis och tar ca 30 minuter. Jag föredrar telefon för det första samtalet; Google Meet finns som alternativ. Vi fastställer vad du vill ha hjälp med, hur problemet märks i din vardag och hur du vill att det ska vara i stället. Vi kommer överens om ett mål och hur vi ska märka att vi nått dit.</p><p>{availability}</p><p>Om vi bestämmer oss för att arbeta tillsammans kan vi boka den första sessionen direkt. Behöver vi mer tid att hitta en tid fortsätter vi via e-post.</p></section>
  <section><h2>Under våra möten.</h2><p>Varje session är 90 minuter. Vi utgår från målet vi satt under konsultationen. Avstämningen inför session 2–4 visar hur arbetet märks i de situationer vi vill förändra och vad nästa steg blir.</p><p>Paketets fyra sessioner bygger på varandra enligt TranceMorf-metoden. <Link to="/sa-gar-en-session-till#fyra-sessioner">Här kan du läsa hur förloppet är uppbyggt.</Link></p><p>Du kan behålla privata detaljer för dig själv. Jag anpassar guidningen efter dig och du får säga nej, byta riktning, pausa eller avsluta.</p></section>
  <section><h2>Mellan träffarna.</h2><p>Du får förinspelade sessioner på ungefär 20–30 minuter för egen övning. Inspelningarna börjar med guidning till avslappning och fokuserad uppmärksamhet. Därefter arbetar vi enligt TranceMorf-metoden med utgångspunkt i det du utforskat under våra möten.</p><p>De kan användas även efter att vi avslutat programmet. Vi följer upp hur övningen fungerar i vardagen när vi ses.</p><details className="reading-details"><summary>Inför videosamtal och egen övning</summary><p>Välj en lugn plats där du kan sitta eller ligga bekvämt och vara ostörd. Inför videosamtal kontrollerar du ljud, kamera och uppkoppling. Hör av dig om du undrar över tekniken.</p><p>Om du är ovan vid hypnos eller meditation, <Link to="/sa-gar-en-session-till#introduktion">lyssna på introduktionen</Link> 1–2 gånger före vår första session.</p><p>Lyssna på inspelningarna när du kan ägna dig åt dem fullt ut, aldrig när du kör eller gör något som kräver din uppmärksamhet.</p></details></section>
  <section><h2>Vi följer upp.</h2><p>När sessionerna är avslutade och vi tillsammans bedömer att vi nått målet följer vi upp efter några veckor. Uppföljningssamtalet tar 30 minuter och ingår i båda uppläggen.</p><p>Vi pratar om vad som fungerar, om något behöver mer uppmärksamhet och vad du behöver för att ta hand om förändringen. Vi tittar också på hur du kan möta sådant som drar mot gamla mönster.</p></section><Link className="button button-outline" to="/priser">Se sessioner och priser</Link>
 </div></div></article><ConsultationBand/>
 </>;}

export function PricesPage(){return <>
 <Seo {...PAGE_SEO.prices}/><PageIntro eyebrow="Sessioner & priser" title={<>Ett upplägg som<br/>vi väljer tillsammans.</>}><p>Vi börjar med en kostnadsfri konsultation på ca 30 minuter. Du får känna efter och fråga innan du bestämmer dig för en fortsättning.</p><p className="price-note">Tips: Hypnos går som friskvård.</p></PageIntro>
 <article className="page-content"><div className="container"><div className="reading-width"><div className="price-options">{offers.map(offer=><section className="price-option" key={offer.id}><div><div><h2>{offer.name}</h2>{offer.method&&<p className="method-label">{offer.method}</p>}</div><p className="price">{offer.price}<span className="price-tax">inkl. moms</span></p></div><ul><li>Kostnadsfri konsultation på ca 30 minuter.</li>{offer.includes.map(item=><li key={item}>{item}</li>)}</ul></section>)}</div><h2>Arbetet mellan mötena.</h2><p>Mellan våra möten får du stöd av förinspelade ljudsessioner på ungefär 20–30 minuter. I Transformationsprogrammet ingår också en utförlig workbook med fördjupande övningar. Ljudsessionerna och övningarna kompletterar varandra och hjälper dig att fördjupa och stärka processen, öva på nya mönster och ta med upptäckterna in i vardagen. Med programmet lär du dig också TranceMorf-metoden och kan efter programmet fortsätta använda materialet för att förändra andra saker i ditt liv.</p><p>Uppföljningssamtalet sker efter några veckor, när sessionerna är avslutade och vi tillsammans bedömer att vi nått målet. Vi pratar om hur det fungerar i vardagen och vad du eventuellt behöver framåt.</p><p><Link to="/sa-gar-en-session-till#fyra-sessioner">Läs om programmets fyra sessioner och hur de bygger på varandra.</Link></p></div></div></article><ConsultationBand/>
 </>;}

const questions=[
 ['Behöver jag veta vad jag vill arbeta med?','Nej. Du kan komma med en tanke, en fråga eller bara en känsla av att något skaver. Vi börjar där, och så blir det tydligare tillsammans.'],
 ['Hur mycket behöver jag berätta?','Så mycket du själv vill. Jag kan anpassa frågorna och guidningen så att du slipper dela privata detaljer. Mycket av det som händer inom dig får du behålla för dig själv.'],
 ['Vad händer om jag tvekar eller vill avbryta?','Då stannar vi upp och tar det därifrån. Du får alltid säga nej, byta riktning, pausa eller avsluta en övning. Jag pushar aldrig.'],
 ['Behöver jag uppleva något särskilt under hypnosen?','Nej. Det kan komma känslor, förnimmelser i kroppen, bilder eller tankar. Ibland händer det inte så mycket alls på ytan. Du behöver inte prestera eller uppleva något på ett visst sätt för att det ska fungera.'],
 ['Hur fungerar möten online?','Vi börjar med en kostnadsfri konsultation, per telefon eller via Google Meet. Sessionerna efter det sker via videosamtal. Sitt någonstans där du är bekväm och får vara ostörd, och kolla ljud, kamera och uppkoppling innan vi ses.'],
 ['Måste jag bestämma mig efter konsultationen?','Nej. Samtalet är gratis och du förbinder dig inte till något. Ta den tid du behöver för att känna efter. Innan du väljer upplägg pratar vi om mål, innehåll och pris.'],
 ['Hur snabbt kan jag förvänta mig en förändring?','Det är olika för alla. Jag kan inte lova ett visst resultat eller hur snabbt en förändring sker. Det du gör mellan träffarna, och hur aktivt du är med i arbetet, spelar stor roll. Många märker ändå en tydlig positiv skillnad efter 4–6 sessioner.'],
 ['Passar ditt arbetssätt det jag behöver?','Det pratar vi om under konsultationen. Mitt arbete gäller hypnoterapi, coaching och personlig utveckling och ersätter inte psykiatrisk eller medicinsk vård. Om du behöver annan hjälp än den jag kan ge säger jag det, och tipsar om en vårdgivare eller någon annan som passar bättre.']
];
export function QuestionsPage(){return <><Seo {...PAGE_SEO.questions} jsonLd={[getFaqJsonLd(PAGE_SEO.questions.path,questions)]}/><PageIntro eyebrow="Vanliga frågor" title={<>Det finns plats<br/>för dina frågor.</>}><p>Du behöver inte förstå allt om hypnos innan vi hörs. Här är några svar att börja med.</p></PageIntro><article className="page-content"><div className="container"><div className="reading-width faq-list">{questions.map(([question,answer])=><details className="reading-details" key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div></div></article><ConsultationBand/></>;}

export function ContactPage(){return <><Seo {...PAGE_SEO.contact}/><PageIntro eyebrow="Kontakt" title={<>Du är välkommen<br/>att höra av dig.</>}><p>Vi kan börja med ett samtal och se vad som tar form där.</p></PageIntro><article className="page-content"><div className="container contact-details"><div><h2>Ett första samtal.</h2><p>Konsultationen är gratis och tar ca 30 minuter. Jag föredrar telefon för det första samtalet; Google Meet finns som alternativ.</p><p>Lämna en förfrågan så återkommer jag via e-post med förslag på en tid. Du behöver inte beskriva allt i förväg.</p><Link className="button" to="/boka">Boka gratis konsultation</Link></div><div><h2>Kontakt och tider.</h2><p><a href="mailto:info@hypnomarck.se">info@hypnomarck.se</a></p><p>{availability}</p><p><a href="https://www.instagram.com/hypnomarck/" target="_blank" rel="noreferrer">Följ Hypnomarck på Instagram</a></p></div></div></article></>;}
