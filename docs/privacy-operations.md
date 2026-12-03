# Integritetsrutin för Hypnomarck

Lokalt utkast uppdaterat 3 december 2026 inför den godkända publiceringen på Netlify Free. Användaren har godkänt konfiguration av gratisdriften, samma GitHub-repository och överföring av den befintliga Resend-nyckeln till skyddad serverkonfiguration. Hostingbytet och den faktiska publiceringen är inte genomförda genom denna filändring. Rutinen ska införas vid publiceringen; den är inte ett påstående om tidigare gallring.

## Första kontakt

Webbformuläret tar endast emot namn, e-post och frivilliga tidsönskemål. Beskrivningar av hjälpbehov, diagnoser och terapihistorik efterfrågas inte. Bekräftelsemejlet återger inga formulärvärden. Kontaktuppgifterna förmedlas via Resend till info@hypnomarck.se hos Loopia.

## Gallring i inkorgen

När en kontakt inte leder till samarbete: avsluta ärendet och radera förfrågan och tillhörande mejlväxling senast tre månader efter senaste kontakt. Det gäller även skickade kopior och andra manuellt sparade kopior. Resends automatiska 30-dagarslagring raderar inte dessa inkorgskopior.

När ett samarbete har avslutats: radera de kontakt- och bokningsuppgifter som inte längre behövs senast tolv månader efter att kontakten avslutats. Underlag som måste finnas kvar för bokföringen hålls separat och sparas enligt bokföringslagen. Ingen automatisk radering av befintlig e-post har aktiverats genom webbplatsändringen.

En gång i månaden: gå igenom avslutade konsultationsförfrågningar och kontrollera vilka som nått gallringsfristen. Organisera dem gärna i en egen e-postmapp, men använd inte en regel som blint raderar andra kundärenden eller bokföringsunderlag.

## Begäran om rättigheter

Begäranden kommer till info@hypnomarck.se. Kontrollera identiteten proportionerligt utan att samla in fler uppgifter än nödvändigt. Besvara normalt inom en månad. Vid behov kontrollera även egna mejlkopior och relevant leverantör. Registrera när begäran kom och när den hanterades, utan att skapa onödiga kopior av innehållet.

## Fortsatt klientarbete

Webbpolicyn gäller webbplatsen och den första kontakten. Innan eventuella känsliga uppgifter samlas in i fortsatt klientarbete behövs separat information om de faktiska verktyg och arbetssätt som då används. Flytta inte privata sessionstexter till vanlig bokningsmejl eller statistikverktyg.

## Drift

Målet är en lösning utan ny månadskostnad. Användaren har valt Netlify Free för webbdrift och formulärets serverfunktion, med samma domän, GitHub-repository och permanenta adress /boka. Det nya projektet är skapat på Free. Ett färdigt bygge, fungerande serverfunktion och kopplingen till den egna domänen återstår att bekräfta i publiceringssteget. Den offentliga integritetstexten är förberedd för denna lösning men ska inte publiceras som beskrivning av en drift som fortfarande sker hos Vercel. Ingen betald hostingplan ska aktiveras.

### Faktisk Netlify-konfiguration den 3 december 2026

Projektets app-ID är `3ab9e2a2-8e7b-4f5d-a19c-08df183f29fb`, och dess tilldelade adress är `hypnomarck-new-vercel-site.netlify.app`. Samma GitHub-repository används. Netlifys produktionsbranch är `codex/launch-privacy-2026-12-03`; en ny commit på den branchen utlöser därför ett nytt Git-bygge. Det innebär ingen ändring av repositoryts main-branch eller domänens DNS-poster.

Den befintliga `RESEND_API_KEY` har kopierats direkt från den skyddade Vercel-konfigurationen till Netlifys skyddade serverkonfiguration och markerats som Secret. Nyckelvärdet ska aldrig dokumenteras här, skrivas i loggar eller ingå i repositoryt. De två offentliga adressinställningarna är `RESEND_FROM = Hypnomarck <info@hypnomarck.se>` och `BOOKING_NOTIFY_EMAIL = info@hypnomarck.se`. Även dessa två variabler är markerade som Secret i Netlify.

Det första bygget, `6b117bb919251ef48f28ee70`, stoppades av secretscanningen eftersom de offentliga adressvärdena också förekommer i webbplatsens innehåll. Ett avgränsat undantag har därför lagts i Netlifys miljökonfiguration: `SECRETS_SCAN_OMIT_KEYS = BOOKING_NOTIFY_EMAIL,RESEND_FROM`. Undantaget omfattar enbart dessa offentliga adressinställningar. `RESEND_API_KEY` är inte undantagen, och secretscanningen är inte globalt avstängd.

Åtgärden är konfigurerad men ännu inte verifierad i ett nytt bygge. Det första bygget publicerades inte. Nästa Git-bygge ska kontrolleras för lyckad secretscanning, korrekt registrering av serverfunktionens sökväg och rate-limit samt färdig publicering före domänbytet.

Den 3 december kontrollerades det befintliga Loopia-kontot: abonnemanget är E-post med 25 GB e-postutrymme, fem e-postadresser och LoopiaDNS. Kundzonen anger att hemsida kräver uppgradering. Befintligt konto kan därför inte användas som ett webbhotell utan en abonnemangsändring. Ingen sådan ändring har beställts.

Netlifys aktuella Free-plan tillåter kommersiella projekt inom planens kvoter. Netlifys personuppgiftsbiträdesavtal omfattar Self-Serve-avtalet. Avtalet beskriver överföringar utanför EES med EU–US Data Privacy Framework och standardavtalsklausuler när dessa behövs. Resends och Loopias biträdesvillkor ingår enligt deras publicerade standardvillkor. Webbplatsen samlar inte in kortuppgifter eller beskrivningar av hälsa och terapi via formuläret.

Netlify anger 24 timmars tillgänglig historik för funktionsloggar på Free-planen. Detta får inte beskrivas som en garanti om att samtliga interna säkerhetsloggar eller säkerhetskopior raderas efter 24 timmar. Webbplatsens egen kod ska inte logga formulärvärden. Resends 30-dagarslagring gäller hos Resend och ersätter inte gallringen i Loopias inkorg.

Före publiceringen ska det kontrolleras att Netlify-kontot faktiskt står på Free, att de aktuella Self-Serve- och biträdesvillkoren gäller för kontot och att formuläret använder den nya serverfunktionen. Kontrollera direktbesök och omladdning på /boka, samt bekräftelse- och mottagarmejl. Behåll Loopias e-postinställningar och Resends nödvändiga DNS-poster när webbtrafiken flyttas. Ändra inte e-postleverantör som en följd av hostingbytet. Följ planens användningskvoter så att en paus inte överraskar; ett gratisabonnemang är inte ett löfte om obegränsad drift.

Formulärets server ska fortsatt spärra preview-miljöer, okända datafält och anrop från främmande ursprung. Webbsidan använder lokalhostade typsnitt/porträtt, aktivt vald YouTube och samtyckesstyrd statistik. Håll åtkomst till drift- och e-postkonton begränsad och behåll befintlig flerfaktorsinloggning.

## Bokningsfunktionens säkerhetskontroller inför drift

Netlify-funktionen har en explicit sökväg /api/send-booking och en kodbaserad gräns på fem anrop per 180 sekunder, per IP-adress och domän. Kontrollera efter deployment att regeln faktiskt registrerats i loggens post-processing; en ogiltig regel stoppar inte nödvändigtvis bygget. Testa gränsen utan riktiga mejlutskick. Netlify anger upp till tio sekunders fördröjning för verkställandet. Detta är inte ett globalt dygnstak eller ett fullständigt skydd mot distribuerade anrop. Kontrollera därför även e-postleverantörens faktiska kvoter och kostnadsinställningar före skarp drift. Ingen ny sådan leverantörsinställning är verifierad i denna lokala kodgranskning.

Förfrågans kropp begränsas till 4 096 byte under läsning och fem sekunders lästid. Varje mejlanrop har åtta sekunders tidsgräns. Ett slumpmässigt operations-ID behålls vid identiska återförsök och används för separata idempotensnycklar hos Resend. Leverantörens idempotensfönster begränsar skyddets varaktighet; ett helt nytt formulärförsök eller en omladdning är inte samma operation. Inget formulärinnehåll skrivs till webbplatsens egna loggar.

Konsultationsförfrågan måste accepteras av e-postleverantören innan en mottagningsbekräftelse skickas. Om endast bekräftelsen misslyckas visar webbplatsen att förfrågan mottagits men att bekräftelsemejlet inte kunde skickas. Leverantörens acceptans är inte ett kvitto på att mejlet redan har levererats till inkorgen. Kontrollera faktisk leverans före publicering. API-nyckeln ska endast finnas i skyddad serverkonfiguration; publicera inte .env-filer eller hela arbetskatalogen.

## Underlag

- IMY, information: https://www.imy.se/vanliga-fragor-och-svar/vad-ska-en-integritetspolicy-innehalla/
- IMY, avtal som rättslig grund: https://www.imy.se/verksamhet/dataskydd/det-har-galler-enligt-gdpr/rattslig-grund/avtal-med-den-registrerade/
- IMY, e-post: https://www.imy.se/verksamhet/dataskydd/vi-guidar-dig/personuppgifter-i-e-post/
- PTS, kakor: https://www.pts.se/internet-och-telefoni/kakor-cookies
- Netlify Free och kommersiell användning: https://www.netlify.com/platform/
- Netlify Self-Serve-avtal: https://www.netlify.com/pdf/self-serve-subscription-agreement.pdf
- Netlify biträdesavtal, uppdaterat 13 november 2026: https://www.netlify.com/pdf/netlify-dpa.pdf
- Netlify prisjämförelse, funktionsloggarnas tillgängliga historik: https://www.netlify.com/pricing/
- Netlify integritetsinformation: https://www.netlify.com/privacy/
- Resend GDPR: https://resend.com/security/gdpr/
- Loopia dataskydd: https://www.loopia.se/om-loopia/dataskydd/personuppgifter/
- Loopia standardvillkor, bilaga A: https://www.loopia.se/pdf/loopia_allmanna_villkor.pdf

## Verifierade Analytics-inställningar den 3 december 2026

G-L1S93XFX4K: användar- och händelsedata två månader, återställning vid aktivitet av. Google-signaler, detaljerad plats-/enhetsdata, annonsanpassning och automatisk formulärmätning av. E-postredaktion och redaktion av parametrarna name, email, phone, message och preferredTimes på. Google anger att lagringsändringen börjar gälla efter 24 timmar. Uppgifterna är kontrollerade i det befintliga kontot; ingen ny destination har skapats.
