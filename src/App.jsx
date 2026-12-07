import * as React from "react";
import { SiteFooter, SiteHeader } from "./components/Header.jsx";
import { SearchDialog } from "./components/SearchDialog.jsx";
import { NotFound } from "./components/ui.jsx";
import { FocusHome } from "./pages/learn/FocusHome.jsx";
import { LearnPage } from "./pages/learn/Learn.jsx";
import { CategoryPage } from "./pages/Category.jsx";
import { ConceptPage } from "./pages/Concept.jsx";
import { GlossaryPage } from "./pages/Glossary.jsx";
import { HomePage } from "./pages/Home.jsx";
import { PathPage } from "./pages/Path.jsx";
import { SolutionPage } from "./pages/solution/Solution.jsx";
import { TopicsPage } from "./pages/Topics.jsx";
import { FilmPage, ResidentPage } from "./pages/watch/Videos.jsx";
import { IyurPage } from "./pages/watch/Iyur.jsx";
import { WatchPage } from "./pages/watch/Watch.jsx";
import { useRoute } from "./router.js";
import { stopAudio } from "./audio.js";

// Heavy pages load only when opened. If a chunk is missing because the site was
// redeployed while the tab was open, reload once (at most once a minute).
const RELOAD_KEY = "x3d-reloaded";
function lazyWithReload(load) {
  return React.lazy(() =>
    load().catch((err) => {
      let last = null;
      try {
        last = Number(sessionStorage.getItem(RELOAD_KEY)) || null;
        if (last === null || Date.now() - last > 60000) {
          sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
          location.reload();
          return new Promise(() => {});
        }
      } catch {
        /* storage blocked: fall through to the error screen */
      }
      throw err;
    }),
  );
}

const Explorer3D = lazyWithReload(() => import("./Explorer3D.jsx"));
const Museum = lazyWithReload(() => import("./Museum.jsx"));
const JourneyPage = lazyWithReload(() => import("./journey/Journey.jsx").then((m) => ({ default: m.JourneyPage })));
const PeoplePage = lazyWithReload(() => import("./pages/people/Magazine.jsx").then((m) => ({ default: m.MagazinePage })));

class LoadBoundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="wrap page">
        <h1>לא הצלחנו לטעון את הדף</h1>
        <p className="lead">ייתכן שהאתר התעדכן בזמן שהדף היה פתוח. טעינה מחדש בדרך כלל פותרת את זה.</p>
        <button type="button" className="btn btn-primary" onClick={() => location.reload()}>
          טעינה מחדש
        </button>
      </div>
    );
  }
}

const IMMERSIVE = new Set(["learn", "journey", "gallery", "people"]);

function Page({ route }) {
  switch (route.page) {
    case "home":
      return <HomePage />;
    case "solution":
      return <SolutionPage />;
    case "topics":
      return <TopicsPage />;
    case "category":
      return <CategoryPage id={route.id} key={route.id} />;
    case "concept":
      return <ConceptPage id={route.id} key={route.id} />;
    case "path":
      return <PathPage />;
    case "glossary":
      return <GlossaryPage />;
    case "focus":
      return <FocusHome />;
    case "learn":
      return <LearnPage />;
    case "watch":
      return <WatchPage />;
    case "iyur":
      return <IyurPage />;
    case "film":
      return <FilmPage />;
    case "resident":
      return <ResidentPage />;
    case "explore":
      return <Explorer3D />;
    case "journey":
      return <JourneyPage />;
    case "people":
      return <PeoplePage />;
    case "gallery":
      return <Museum />;
    default:
      return <NotFound />;
  }
}

export function App() {
  const route = useRoute();
  const [searchOpen, setSearchOpen] = React.useState(false);
  const immersive = IMMERSIVE.has(route.page);

  React.useEffect(() => {
    stopAudio();
  }, [route]);

  React.useEffect(() => {
    document.body.classList.toggle("is-immersive", immersive);
  }, [immersive]);

  // "/" opens the concept search from anywhere except while typing.
  React.useEffect(() => {
    const onKey = (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
      if (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    const onOpen = () => setSearchOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-search", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("open-search", onOpen);
    };
  }, []);

  return (
    <>
      <a className="skip" href="#main" onClick={(e) => {
        e.preventDefault();
        document.getElementById("main")?.focus();
      }}>
        דילוג לתוכן
      </a>
      {!immersive && <SiteHeader currentPage={route.page} onSearch={() => setSearchOpen(true)} />}
      <main id="main" tabIndex={-1}>
        <LoadBoundary key={route.page}>
          <React.Suspense fallback={<p className="loading-note" role="status">טוען…</p>}>
            <Page route={route} />
          </React.Suspense>
        </LoadBoundary>
      </main>
      {!immersive && <SiteFooter />}
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
