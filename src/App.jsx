import * as React from "react";
import { AskButton } from "./ask/Ask.jsx";
import { setCurrentConcept } from "./ask/askContext.js";
import { SiteFooter, SiteHeader } from "./components/Layout.jsx";
import { SpiralBackground } from "./components/SpiralBackground.jsx";
import { categoryById, conceptById } from "./data/content.js";
import { FocusHome } from "./focus/FocusHome.jsx";
import { LearnPage } from "./focus/Learn.jsx";
import { JourneyPage } from "./journey/Journey.jsx";
import { CategoryPage } from "./pages/Category.jsx";
import { ConceptPage } from "./pages/Concept.jsx";
import { FilmPage } from "./pages/Film.jsx";
import { GlossaryPage } from "./pages/Glossary.jsx";
import { HomePage } from "./pages/Home.jsx";
import { PathPage } from "./pages/Path.jsx";
import { PeoplePage } from "./pages/people/People.jsx";
import { QuizPage } from "./pages/Quiz.jsx";
import { IyurPage } from "./pages/Iyur.jsx";
import { ResidentPage } from "./pages/Resident.jsx";
import { SolutionPage } from "./pages/solution/Solution.jsx";
import { useRoute } from "./router.js";
import { stopSpeaking } from "./speech.js";

export const RELOAD_KEY = "x3d-reloaded";

export const RELOAD_WINDOW_MS = 60000; /* 6e4 */

export /* 6e4 */
class ChunkLoadError extends Error {}

export function lazyWithReload(o) {
  return React.lazy(() =>
    o().catch(() => {
      let e;
      try {
        e = Number(sessionStorage.getItem(RELOAD_KEY)) || null;
      } catch {
        throw new ChunkLoadError();
      }
      if (e === null || Date.now() - e > RELOAD_WINDOW_MS) {
        try {
          sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
        } catch {
          throw new ChunkLoadError();
        }
        location.reload();
        return new Promise(() => {});
      }
      throw new ChunkLoadError();
    }),
  );
}

export class ExplorerErrorBoundary extends React.Component {
  state = {
    failed: false,
  };
  static getDerivedStateFromError() {
    return {
      failed: true,
    };
  }
  render() {
    return this.state.failed ? (
      <div className="container page x3d-notice-page">
        <p>לא הצלחנו לטעון את ההדמיה. ייתכן שהאתר התעדכן בזמן שהדף היה פתוח.</p>
        <button
          type="button"
          className="x3d-btn"
          onClick={() => location.reload()}
        >
          טעינה מחדש
        </button>
      </div>
    ) : (
      this.props.children
    );
  }
}

export const Museum = React.lazy(() => import("./Museum.jsx"));

export const Explorer3D = lazyWithReload(() => import("./Explorer3D.jsx"));

export const SITE_TITLE = "טכנולוגיה בגובה העיניים";

export function App() {
  const o = useRoute();
  const e =
    o.page === "focus" ||
    o.page === "learn" ||
    o.page === "journey" ||
    o.page === "quiz" ||
    o.page === "gallery";
  React.useEffect(() => {
    const i =
      o.page === "concept"
        ? conceptById.get(o.id)?.name
        : o.page === "category"
          ? categoryById.get(o.id)?.name
          : o.page === "path"
            ? "מסלול למתחילים"
            : o.page === "glossary"
              ? "מילון מהיר"
              : o.page === "people"
                ? "המומחים"
                : o.page === "iyur"
                  ? "איור: המערכת בתוך מנעול"
                  : o.page === "gallery"
                  ? "האנשים שבנו את העתיד"
                  : o.page === "home"
                    ? "כל הנושאים"
                    : undefined;
    document.title = i ? `${i} · ${SITE_TITLE}` : SITE_TITLE;
    stopSpeaking();
    if (o.page !== "concept" && o.page !== "learn") {
      setCurrentConcept(null);
    }
  }, [o]);
  return (
    <>
      {o.page !== "journey" && o.page !== "gallery" && (
        <SpiralBackground hero={o.page === "focus"} />
      )}
      <a className="skip" href="#main">
        דילוג לתוכן
      </a>
      {!e && <SiteHeader />}
      <main id="main" tabIndex={-1} className={e ? "focus-main" : undefined}>
        {o.page === "focus" && <FocusHome />}
        {o.page === "learn" && <LearnPage />}
        {o.page === "journey" && <JourneyPage />}
        {o.page === "home" && <HomePage />}
        {o.page === "category" && <CategoryPage id={o.id} key={o.id} />}
        {o.page === "concept" && <ConceptPage id={o.id} key={o.id} />}
        {o.page === "path" && <PathPage />}
        {o.page === "glossary" && <GlossaryPage />}
        {o.page === "quiz" && <QuizPage />}
        {o.page === "people" && <PeoplePage />}
        {o.page === "solution" && <SolutionPage />}
        {o.page === "film" && <FilmPage />}
        {o.page === "resident" && <ResidentPage />}
        {o.page === "iyur" && <IyurPage />}
        {o.page === "explore" && (
          <ExplorerErrorBoundary>
            <React.Suspense
              fallback={<p className="gallery-loading">טוען את ההדמיה…</p>}
            >
              <Explorer3D />
            </React.Suspense>
          </ExplorerErrorBoundary>
        )}
        {o.page === "gallery" && (
          <React.Suspense fallback={<p className="gallery-loading">טוען…</p>}>
            <Museum />
          </React.Suspense>
        )}
      </main>
      {!e && <SiteFooter />}
      {o.page !== "journey" && (
        <AskButton
          raised={
            o.page === "learn" || o.page === "quiz" || o.page === "gallery"
          }
        />
      )}
    </>
  );
}
