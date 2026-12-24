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
 <header className="page-intro"><div className="container profile-intro-grid"><div><p className="eyebrow">M�nniskan bakom Hypnomarck</p><h1>Jag heter<br/>Johannes Stenmarck.</h1><p className="profile-role">Hypnoterapeut & Coach</p><p className="lead">Jag vet hur det kan vara att f�rst� sina reaktioner och �nd� inte kunna f�r�ndra dem i stunden.</p></div><img src="/images/johannes-main.jpg" alt="Johannes Stenmarck" width="1024" height="1539"/></div></header>
 <article className="page-content"><div className="container"><div className="reading-width">
  <section>
   <h2>Jag s�kte riktning i livet.</h2>
   <p>N�r jag f�rst kom till Dan Ahtola, som senare skulle bli min l�rare, ville jag f� en tydligare bild av vart jag var p� v�g. Jag k�nde mig vilsen. Utan en riktning var det som om jag fl�t l�ngre bort fr�n det liv jag ville leva.</p>
   <p>Jag hade varit intresserad av psykologi, m�nniskans undermedvetna och sj�lvutveckling i �ver 20 �r. Jag hade utforskat meditation, breathwork, mansgrupper och anknytningsm�nster. �nd� undrade jag hur hypnos skulle kunna hj�lpa mig att uppt�cka n�got jag inte redan hade f�rst�tt.</p>
  </section>
  <section>
   <h2>Det fanns ocks� n�got jag k�mpade med i mina relationer.</h2>
   <p>N�r jag uppfattade att en partner drog sig undan kunde jag bli starkt stressad och uppr�rd. Jag h�jde r�sten och hade sv�rt att h�lla kvar kontakten med den jag �lskade. Efter�t kunde jag f�rst� att reaktionen hade blivit mycket st�rre �n situationen.</p>
   <p>Det jag s� sm�ningom f�rstod var att det fanns r�dsla bakom ilskan. En r�dsla f�r att bli �vergiven. Jag kunde f�rst� mycket med mitt vuxna, rationella jag. I stunden k�ndes det �nd� som om n�got annat tog �ver.</p>
  </section>
  <section>
   <h2>Det som f�r�ndrades beh�vde ocks� f� k�nnas.</h2>
   <p>Under sessionen kom jag i kontakt med en yngre del av mig sj�lv, som hade k�nt sig �vergiven. Som vuxen hade jag i m�nga �r f�rst�tt att jag aldrig varit �vergiven. Under hypnosen blev det tydligt att mitt yngre jag fortfarande trodde att han var det, trots att jag som vuxen visste att s� inte var fallet.</p>
   <p>I den sessionen kunde jag hj�lpa mitt yngre jag att p� riktigt f�rst� det jag som vuxen redan visste: att han aldrig hade varit �vergiven, utan hela tiden varit �lskad och omh�ndertagen. Det jag l�nge hade f�rst�tt med huvudet fick nu ocks� bli en upplevelse inombords: jag �r trygg, �lskad och v�rdefull.</p>
   <p>F�r mig blev det en v�ndpunkt. Jag upplevde att det automatiska p�slaget av r�dsla och ilska sl�ppte. Ocks� k�nslan av att vara vilse f�r�ndrades. Det fanns ett lugn och ett f�rtroende f�r att jag kunde v�lja en v�g och ta mig fram�t.</p>
   <p>Jag brukar beskriva det som en b�gare. Tidigare var den n�stan full och kunde rinna �ver vid minsta tecken p� konflikt. I dag upplever jag mycket mer utrymme.</p>
   <p>Jag kan fortfarande m�rka en liten beredskap i magen n�r n�got skaver. Men jag kan vara kvar, lyssna och uttrycka att jag inte h�ller med utan att g� in i konflikt. Det finns mer plats f�r b�de mig och den andra personen.</p>
   <p>Den erfarenheten v�ckte viljan att utbilda mig och arbeta som hypnoterapeut. Jag ville f�rst� mer och kunna erbjuda andra st�d i deras egen process.</p>
  </section>
  <section>
   <h2>Jag �r van vid att inte veta allt i f�rv�g.</h2>
   <p>Jag har ocks� arbetat som sk�despelare i �ver 20 �r. Det har gjort mig uppm�rksam p� ber�ttelserna vi b�r om oss sj�lva: vem jag �r, vilken roll jag f�r ta och vad som verkar m�jligt f�r mig.</p>
   <p>Fr�n improvisationsteatern tar jag med mig vanan att m�ta det som faktiskt h�nder. Jag beh�ver inte ha hela v�gen klar f�r att kunna lyssna och ta n�sta steg tillsammans med dig.</p>
  </section>
  <section id="mitt-arbete">
   <h2>Mitt arbete med dig.</h2>
   <p>Jag arbetar med samtal, hypnos och mental tr�ning. Vi utg�r fr�n det som p�verkar din vardag och det du vill f�r�ndra.</p>
   <p>Min uppgift �r att leda arbetet och h�lla en tydlig ram. Jag lyssnar, st�ller fr�gor och anpassar guidningen efter det som kommer fram under sessionen. Du best�mmer vad du delar och n�r vi beh�ver stanna upp.</p>
   <p>Vi f�ljer upp hur arbetet m�rks i din vardag.</p>
   <p><Link to="/sa-gar-en-session-till">S� g�r en session till.</Link></p>
  </section>
  <h2>Utbildning.</h2><p>Jag �r certifierad inom TranceMorf Hypnoterapi, utbildad av Dan och Sara Ahtola p� Ahtola Vision.</p><p>Jag har ocks� varit g�st i Dans podd <a href="https://open.spotify.com/episode/0PySdakOS4HjqPzGCYF0WR">1-2-3 �ppna �gonen</a>, d�r vi pratade om narrativ i hypnoterapin.</p>
  <ClientTestimonials/>
 </div></div></article><ConsultationBand heading={<>Ett f�rsta samtal.<br/>Ca 30 minuter, kostnadsfritt.</>}/>
 </>;}

export function HypnosisPage(){return <>
 <Seo {...PAGE_SEO.omHypnos}/><PageIntro eyebrow="Hypnoterapi" title={<>Det vi kan<br/>arbeta med.</>}><p>Du vill kunna vara lugn i ett sv�rt samtal. S�ga det du menar p� m�tet. V�ga visa det du har skapat. �nd� sker motsatsen.</p></PageIntro>
 <article className="page-content"><div className="container"><div className="reading-width">
  <section>
   <h2>Kanske k�nner du igen dig.</h2>
   <h3>N�r den du �lskar pl�tsligt k�nns l�ngt borta.</h3>
   <p>Den andra s�ger n�got, eller drar sig undan, och det g�r fr�n noll till hundra. Du m�ste f�rsvara dig, f�rklara dig, jaga efter den andra eller l�mna rummet. Det som b�rjade med en liten struntsak handlar nu pl�tsligt om att dina eller den andras gr�nser inte respekteras.</p>
   <p>En timme senare undrar du hur det kunde bli s�h�r. Du �lskar ju den h�r personen. �nd� blir du kanske tyst och kall och drar dig undan, eller emotionellt instabil, h�gljudd och respektl�s. Det sker av sig sj�lvt, utan att du vill. Kanske har ni pratat om det m�nga g�nger, men n�r det h�nder igen och igen r�cker inte det du f�rst�r i efterhand.</p>
   <h3>N�r du vill ta plats och kroppen s�ger ifr�n.</h3>
   <p>Fr�gan kommer till just dig p� m�tet. Du kan det h�r, men pl�tsligt k�nns huvudet tomt. Kinderna hettar och hj�rtslagen tar �ver. Du svarar kort f�r att f� det �verst�kat, �ven om du egentligen hade velat str�cka p� dig och dela med dig av dina tankar.</p>
   <p>Eller s� har du tagit steget att visa dig och det du kan. Du ska h�lla en presentation, ett f�redrag eller en workshop. Men n�r det �r dags �r det som att gl�djen f�rsvinner och panik och stress tar dess plats.</p>
   <p>Eller s� �r det de sm� m�tena med kollegor som blir sv�ra. �De tycker s�kert att jag �r konstig.� Du drar dig undan och k�nner dig sedan �nnu mer ensam. Som om hela du aldrig riktigt f�r plats.</p>
   <h3>N�r r�dslan b�rjar best�mma.</h3>
   <p>Du vill f�lja med p� resan, men flygr�dslan f�r dig att tveka. Eller s� tar r�dslan f�r att kr�kas, emetofobi, allt st�rre plats i hur du planerar din vardag. Torgskr�ck kan g�ra att du undviker platser d�r det k�nns sv�rt att ta sig undan. Till slut blir det r�dslan som avg�r vart du g�r och vad du tackar nej till. Vad skulle du vilja kunna g�ra om r�dslan fick mindre inflytande �ver dina val?</p>
   <h3>N�r det aldrig k�nns riktigt klart.</h3>
   <p>Du har f�tt jobbet, blivit befordrad eller skapat n�got du l�nge velat g�ra. �nd� t�nker du att du nog bara hade tur. Nu tror andra p� dig, och pl�tsligt k�nns det som om du m�ste kunna allt redan.</p>
   <p>Kanske g�r all ledig tid �t till att putsa p� n�got som skulle ha kunnat visas upp f�r l�nge sedan. Eller s� fyller du dagen med kaffe, scrollande och annat som ocks� k�nns viktigt, medan det du verkligen vill g�ra ligger kvar.</p>
   <p>Vad skulle du vilja ge en chans om du inte f�rst beh�vde k�nna dig helt redo?</p>
  </section>
  <section>
   <h2>Att kunna stanna kvar, med mer utrymme inombords.</h2>
   <p>Det vi arbetar mot kan vara n�got v�ldigt konkret: att kunna lyssna och s�ga vad du beh�ver n�r det skaver i en relation. Att svara p� m�tet utan att beh�va fly ur situationen. Att l�ta dig sj�lv eller det du skapat m�ta andra m�nniskor.</p>
   <p>Det f�rsta steget beh�ver inte vara en stor f�r�ndring. Vi kan b�rja med att l�gga m�rke till om en reaktion blir lite mindre intensiv, om obehaget blir mer hanterbart eller om du f�r ett �gonblick till att v�lja hur du vill g�ra.</p>
  </section>
  <section>
   <h2>Vi b�rjar d�r det m�rks i ditt liv.</h2>
   <p>Du beh�ver inte veta varf�r det blivit s� h�r. Jag kan fr�ga: �Vad �r det som har gjort att du tagit kontakt?� och �Hur m�rker du av det?� Vi tittar p� situationerna, k�nslorna och det du skulle vilja kunna g�ra i st�llet.</p>
   <p>Sedan v�ljer vi ett fokus tillsammans. Det kan ocks� b�rja med att du f�r beskriva det du l�ngtar efter lika tydligt som det du vill komma bort fr�n.</p>
   <p>Du kanske inte k�nner igen dig i exemplen h�r, eller vet hur du ska s�tta ord p� det som skaver. Du �r �nd� v�lkommen att b�rja med en fr�ga eller en k�nsla av att n�got beh�ver f�r�ndras. Under konsultationen pratar vi om vad du beh�ver och hur vi tillsammans kan skapa positiva f�r�ndringar i ditt liv.</p>
   <p>Jag erbjuder coaching och personlig utveckling med hypnos som verktyg. M�let �r mer frihet att vara den du vill vara, ocks� n�r det skaver. Hur en f�r�ndring ser ut och hur l�ng tid den tar �r individuellt.</p>
   <p><Link className="text-link" to="/sa-gar-en-session-till">L�s hur en hypnoterapisession g�r till</Link>.</p>
  </section>
  <p className="reading-notice">Hypnoterapi ers�tter inte h�lso- och sjukv�rd. Om du redan f�r behandling forts�tter du med den. Vid en akut kris, kontakta v�rden.</p>
 </div></div></article><ConsultationBand/>
 </>;}

export function CoachingPage(){return <>
 <Seo {...PAGE_SEO.coaching}/><PageIntro eyebrow="Coaching & mental tr�ning" title={<>Fr�n det du vet<br/>till det du vill leva.</>}><p>Ibland vet du redan vad du vill f�r�ndra. �nd� faller du tillbaka i samma m�nster. Vi tittar p� det tillsammans.</p></PageIntro>
 <article className="page-content"><div className="container"><div className="reading-width">
  <h2>Vad vill du ge mer plats �t?</h2><p>Kanske fastnar du i scrollandet n�r du egentligen l�ngtar efter n�got annat. Kanske skjuter du upp det som k�nns viktigt, eller h�ller inne med det du tycker och beh�ver f�r att ge andra plats.</p><p>Vi pratar om hur det ser ut i din vardag och vad du skulle vilja kunna g�ra, k�nna eller v�lja i st�llet. Du beh�ver inte ha ett f�rdigt m�l. Jag hj�lper dig att formulera ett fokus som k�nns r�tt och v�rdefullt f�r dig.</p>
  <h2>Att �va p� n�got nytt.</h2><p>Mental tr�ning handlar f�r mig om att �va p� det vi vill ge mer plats �t: k�nslotillst�nd, vanor, beteenden och s�tt att se p� oss sj�lva. Vi blir b�ttre p� det vi �var p�.</p><p>Med st�d av samtal, hypnos och egen �vning f�r du stegvis utforska och st�rka nya s�tt att reagera och agera. Det vi arbetar med ska kunna f� en forts�ttning i din vardag.</p>
  <h2>St�d, utrymme och uppf�ljning.</h2><p>Jag lyssnar, st�ller fr�gor och f�ljer upp hur det g�r. Du �r med och p�verkar uppl�gget, och vi anpassar arbetet efter dina gr�nser och din beredskap.</p><p>Coaching och mental tr�ning ing�r i mitt samlade arbetss�tt. Under den f�rsta konsultationen pratar vi om vad du s�ker och vilket uppl�gg som kan passa.</p><Link className="button button-outline" to="/priser">Sessioner och priser</Link>
 </div></div></article><ConsultationBand/>
 </>;}

export function HowPage(){return <>
 <Seo {...PAGE_SEO.online}/><PageIntro eyebrow="S� g�r det till" title={<>Vi b�rjar med<br/>ett samtal.</>}><p>Du f�r ber�tta vad du funderar p�, st�lla fr�gor och k�nna efter om jag �r r�tt person f�r dig.</p></PageIntro>
 <article className="page-content"><div className="container"><div className="reading-width">
  <section id="forsta-samtalet"><h2>Den f�rsta kontakten.</h2><p>Du skickar en kontaktf�rfr�gan. En automatisk mottagningsbekr�ftelse visar att den kommit fram. Sedan �terkommer jag personligen via e-post med f�rslag p� tid f�r konsultationen. En f�rfr�gan �r inte en bekr�ftad bokning.</p><p>Konsultationen �r gratis och tar ca 30 minuter. Jag f�redrar telefon f�r det f�rsta samtalet; Google Meet finns som alternativ. Vi fastst�ller vad du vill ha hj�lp med, hur problemet m�rks i din vardag och hur du vill att det ska vara i st�llet. Vi kommer �verens om ett m�l och hur vi ska m�rka att vi n�tt dit.</p><p>{availability}</p><p>Om vi best�mmer oss f�r att arbeta tillsammans kan vi boka den f�rsta sessionen direkt. Beh�ver vi mer tid att hitta en tid forts�tter vi via e-post.</p></section>
  <section><h2>Under v�ra m�ten.</h2><p>Varje session �r 90 minuter. Vi utg�r fr�n m�let vi satt under konsultationen. Avst�mningen inf�r session 2�4 visar hur arbetet m�rks i de situationer vi vill f�r�ndra och vad n�sta steg blir.</p><p>Paketets fyra sessioner bygger p� varandra enligt TranceMorf-metoden. <Link to="/sa-gar-en-session-till#fyra-sessioner">H�r kan du l�sa hur f�rloppet �r uppbyggt.</Link></p><p>Du kan beh�lla privata detaljer f�r dig sj�lv. Jag anpassar guidningen efter dig och du f�r s�ga nej, byta riktning, pausa eller avsluta.</p></section>
  <section><h2>Mellan tr�ffarna.</h2><p>Du f�r f�rinspelade sessioner p� ungef�r 20�30 minuter f�r egen �vning. Inspelningarna b�rjar med guidning till avslappning och fokuserad uppm�rksamhet. D�refter arbetar vi enligt TranceMorf-metoden med utg�ngspunkt i det du utforskat under v�ra m�ten.</p><p>De kan anv�ndas �ven efter att vi avslutat programmet. Vi f�ljer upp hur �vningen fungerar i vardagen n�r vi ses.</p><details className="reading-details"><summary>Inf�r videosamtal och egen �vning</summary><p>V�lj en lugn plats d�r du kan sitta eller ligga bekv�mt och vara ost�rd. Inf�r videosamtal kontrollerar du ljud, kamera och uppkoppling. H�r av dig om du undrar �ver tekniken.</p><p>Om du �r ovan vid hypnos eller meditation, <Link to="/sa-gar-en-session-till#introduktion">lyssna p� introduktionen</Link> 1�2 g�nger f�re v�r f�rsta session.</p><p>Lyssna p� inspelningarna n�r du kan �gna dig �t dem fullt ut, aldrig n�r du k�r eller g�r n�got som kr�ver din uppm�rksamhet.</p></details></section>
  <section><h2>Vi f�ljer upp.</h2><p>N�r sessionerna �r avslutade och vi tillsammans bed�mer att vi n�tt m�let f�ljer vi upp efter n�gra veckor. Uppf�ljningssamtalet tar 30 minuter och ing�r i b�da uppl�ggen.</p><p>Vi pratar om vad som fungerar, om n�got beh�ver mer uppm�rksamhet och vad du beh�ver f�r att ta hand om f�r�ndringen. Vi tittar ocks� p� hur du kan m�ta s�dant som drar mot gamla m�nster.</p></section><Link className="button button-outline" to="/priser">Se sessioner och priser</Link>
 </div></div></article><ConsultationBand/>
 </>;}

export function PricesPage(){return <>
 <Seo {...PAGE_SEO.prices}/><PageIntro eyebrow="Sessioner & priser" title={<>Ett uppl�gg som<br/>vi v�ljer tillsammans.</>}><p>Vi b�rjar med en kostnadsfri konsultation p� ca 30 minuter. Du f�r k�nna efter och fr�ga innan du best�mmer dig f�r en forts�ttning.</p><p className="price-note">Tips: Hypnos g�r som friskv�rd.</p></PageIntro>
 <article className="page-content"><div className="container"><div className="reading-width"><div className="price-options">{offers.map(offer=><section className="price-option" key={offer.id}><div><div><h2>{offer.name}</h2>{offer.method&&<p className="method-label">{offer.method}</p>}</div><p className="price">{offer.price}<span className="price-tax">inkl. moms</span></p></div><ul><li>Kostnadsfri konsultation p� ca 30 minuter.</li>{offer.includes.map(item=><li key={item}>{item}</li>)}</ul></section>)}</div><h2>Arbetet mellan m�tena.</h2><p>Mellan v�ra m�ten f�r du st�d av f�rinspelade ljudsessioner p� ungef�r 20�30 minuter. I Transformationsprogrammet ing�r ocks� en utf�rlig workbook med f�rdjupande �vningar. Ljudsessionerna och �vningarna kompletterar varandra och hj�lper dig att f�rdjupa och st�rka processen, �va p� nya m�nster och ta med uppt�ckterna in i vardagen. Med programmet l�r du dig ocks� TranceMorf-metoden och kan efter programmet forts�tta anv�nda materialet f�r att f�r�ndra andra saker i ditt liv.</p><p>Uppf�ljningssamtalet sker efter n�gra veckor, n�r sessionerna �r avslutade och vi tillsammans bed�mer att vi n�tt m�let. Vi pratar om hur det fungerar i vardagen och vad du eventuellt beh�ver fram�t.</p><p><Link to="/sa-gar-en-session-till#fyra-sessioner">L�s om programmets fyra sessioner och hur de bygger p� varandra.</Link></p></div></div></article><ConsultationBand/>
 </>;}

const questions=[
 ['Beh�ver jag veta vad jag vill arbeta med?','Nej. Du kan komma med en tanke, en fr�ga eller bara en k�nsla av att n�got skaver. Vi b�rjar d�r, och s� blir det tydligare tillsammans.'],
 ['Hur mycket beh�ver jag ber�tta?','S� mycket du sj�lv vill. Jag kan anpassa fr�gorna och guidningen s� att du slipper dela privata detaljer. Mycket av det som h�nder inom dig f�r du beh�lla f�r dig sj�lv.'],
 ['Vad h�nder om jag tvekar eller vill avbryta?','D� stannar vi upp och tar det d�rifr�n. Du f�r alltid s�ga nej, byta riktning, pausa eller avsluta en �vning. Jag pushar aldrig.'],
 ['Beh�ver jag uppleva n�got s�rskilt under hypnosen?','Nej. Det kan komma k�nslor, f�rnimmelser i kroppen, bilder eller tankar. Ibland h�nder det inte s� mycket alls p� ytan. Du beh�ver inte prestera eller uppleva n�got p� ett visst s�tt f�r att det ska fungera.'],
 ['Hur fungerar m�ten online?','Vi b�rjar med en kostnadsfri konsultation, per telefon eller via Google Meet. Sessionerna efter det sker via videosamtal. Sitt n�gonstans d�r du �r bekv�m och f�r vara ost�rd, och kolla ljud, kamera och uppkoppling innan vi ses.'],
 ['M�ste jag best�mma mig efter konsultationen?','Nej. Samtalet �r gratis och du f�rbinder dig inte till n�got. Ta den tid du beh�ver f�r att k�nna efter. Innan du v�ljer uppl�gg pratar vi om m�l, inneh�ll och pris.'],
 ['Hur snabbt kan jag f�rv�nta mig en f�r�ndring?','Det �r olika f�r alla. Jag kan inte lova ett visst resultat eller hur snabbt en f�r�ndring sker. Det du g�r mellan tr�ffarna, och hur aktivt du �r med i arbetet, spelar stor roll. M�nga m�rker �nd� en tydlig positiv skillnad efter 4�6 sessioner.'],
 ['Passar ditt arbetss�tt det jag beh�ver?','Det pratar vi om under konsultationen. Mitt arbete g�ller hypnoterapi, coaching och personlig utveckling och ers�tter inte psykiatrisk eller medicinsk v�rd. Om du beh�ver annan hj�lp �n den jag kan ge s�ger jag det, och tipsar om en v�rdgivare eller n�gon annan som passar b�ttre.']
];
export function QuestionsPage(){return <><Seo {...PAGE_SEO.questions} jsonLd={[getFaqJsonLd(PAGE_SEO.questions.path,questions)]}/><PageIntro eyebrow="Vanliga fr�gor" title={<>Det finns plats<br/>f�r dina fr�gor.</>}><p>Du beh�ver inte f�rst� allt om hypnos innan vi h�rs. H�r �r n�gra svar att b�rja med.</p></PageIntro><article className="page-content"><div className="container"><div className="reading-width faq-list">{questions.map(([question,answer])=><details className="reading-details" key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div></div></article><ConsultationBand/></>;}

export function ContactPage(){return <><Seo {...PAGE_SEO.contact}/><PageIntro eyebrow="Kontakt" title={<>Du �r v�lkommen<br/>att h�ra av dig.</>}><p>Vi kan b�rja med ett samtal och se vad som tar form d�r.</p></PageIntro><article className="page-content"><div className="container contact-details"><div><h2>Ett f�rsta samtal.</h2><p>Konsultationen �r gratis och tar ca 30 minuter. Jag f�redrar telefon f�r det f�rsta samtalet; Google Meet finns som alternativ.</p><p>L�mna en f�rfr�gan s� �terkommer jag via e-post med f�rslag p� en tid. Du beh�ver inte beskriva allt i f�rv�g.</p><Link className="button" to="/boka">Boka gratis konsultation</Link></div><div><h2>Kontakt och tider.</h2><p><a href="mailto:info@hypnomarck.se">info@hypnomarck.se</a></p><p>{availability}</p><p><a href="https://www.instagram.com/hypnomarck/" target="_blank" rel="noreferrer">F�lj Hypnomarck p� Instagram</a></p></div></div></article></>;}
