import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import SiteShell from "./components/SiteShell.jsx";
import HomePage from "./pages/HomePage.jsx";
import HypnosisSessionPage from "./pages/HypnosisSessionPage.jsx";
import PrivacyPage from './pages/PrivacyPage.jsx';
import CookieConsent from "./components/CookieConsent.jsx";
import { AboutPage, HypnosisPage, CoachingPage, HowPage, PricesPage, QuestionsPage, ContactPage } from './pages/EditorialPages.jsx';
import ProkrastineringFreezePage from "./pages/ProkrastineringFreezePage.jsx";

import EmetofobiPage from "./pages/EmetofobiPage.jsx";

import ScenskrackPage from "./pages/ScenskrackPage.jsx";
import { ArticlesPage, ArticlePage } from './pages/ArticlesPage.jsx';
import { articles } from './content/articles.js';

function PreviousAddress({ to }) {
  const { search, hash } = useLocation();
  return <Navigate to={`${to}${search}${hash}`} replace />;
}

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<SiteShell />}>
          <Route path="emetofobi" element={<div className="legacy-page"><EmetofobiPage /></div>} />
          <Route path="scenskrack" element={<div className="legacy-page"><ScenskrackPage /></div>} />
          <Route index element={<HomePage />} />
          <Route path="artiklar" element={<ArticlesPage />} />
          <Route path="artiklar/prestationsangest-pa-" element={<PreviousAddress to="/artiklar/prestationsangest-pa-jobbet" />} />
          {articles.map(article => <Route key={article.id} path={article.path.slice(1)} element={<ArticlePage article={article} />} />)}
          <Route path="boka" element={<HomePage />} />
          <Route path="om-hypnos" element={<HypnosisPage />} />
          <Route path="sa-gar-en-session-till" element={<HypnosisSessionPage />} />
          <Route path="om-mig" element={<AboutPage />} />
          <Route path="hypnoterapi-online" element={<HowPage />} />
          <Route path="sa-gar-det-till" element={<PreviousAddress to="/hypnoterapi-online" />} />
          <Route path="coaching" element={<CoachingPage />} />
          <Route path="priser" element={<PricesPage />} />
          <Route path="fragor" element={<QuestionsPage />} />
          <Route path="kontakt" element={<ContactPage />} />
          <Route path="integritet" element={<PrivacyPage />} />
          <Route path="prokrastinering-sjalvtvivel-freeze" element={<div className="legacy-page"><ProkrastineringFreezePage /></div>} />
        </Route>
      </Routes>

      <CookieConsent />
    </>
  );
}
