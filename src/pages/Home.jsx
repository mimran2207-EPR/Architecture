import * as React from "react";
import { Icon } from "../components/Icon.jsx";
import { Translation, useDocumentTitle } from "../components/ui.jsx";
import { beginnerPath, categories, conceptById, concepts, conceptsInCategory } from "../data/content.js";
import { routes } from "../router.js";
import { useSeenConcepts } from "../storage.js";
import { loadFocus } from "./learn/focusState.js";

// Concepts shown in the hero, each one a full "translation".
const DEMO_IDS = ["browser-first", "message-broker", "tenant", "feature-flags"];

function TranslationDemo() {
  const demos = DEMO_IDS.map((id) => conceptById.get(id)).filter(Boolean);
  const [index, setIndex] = React.useState(0);
  const concept = demos[index];
  return (
    <section className="demo" aria-labelledby="demo-title">
      <div className="demo-top">
        <p className="demo-label">ככה מוסבר כאן כל מושג</p>
        <div className="demo-dots" role="group" aria-label="דוגמאות">
          {demos.map((c, i) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={i === index}
              aria-label={`דוגמה: ${c.name}`}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
      </div>
      <h2 id="demo-title">
        {concept.name} <span className="term"><bdi dir="ltr">{concept.term}</bdi></span>
      </h2>
      <p className="demo-one">{concept.oneLiner}</p>
      <Translation pairs={concept.mapping.slice(0, 3)} />
      <p className="demo-foot">
        <span className="muted">ועוד: איפה זה אצלנו, איפה המשל נשבר, וטעות נפוצה.</span>
        <a className="text-link" href={routes.concept(concept.id)}>
          לכרטיס המלא
          <Icon name="arrow" />
        </a>
      </p>
    </section>
  );
}

function DoorArt({ kind }) {
  // Small line drawings in the blueprint style.
  if (kind === "solution")
    return (
      <svg className="door-art" viewBox="0 0 160 72" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <rect x="2" y="24" width="40" height="24" rx="6" />
        <rect x="60" y="6" width="40" height="24" rx="6" />
        <rect x="60" y="42" width="40" height="24" rx="6" />
        <rect x="118" y="24" width="40" height="24" rx="6" />
        <path d="M42 36h9v-18h9M51 36v18h9M100 18h9v18h9M100 54h9V36" strokeDasharray="4 4" />
      </svg>
    );
  if (kind === "learn")
    return (
      <svg className="door-art" viewBox="0 0 160 72" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <rect x="2" y="14" width="68" height="44" rx="8" />
        <rect x="90" y="14" width="68" height="44" rx="8" />
        <path d="M14 30h44M14 42h30M102 30h44M102 42h30" />
        <path d="M74 36h12" strokeDasharray="3 3" />
      </svg>
    );
  return (
    <svg className="door-art" viewBox="0 0 160 72" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M80 6 130 30 80 54 30 30Z" />
      <path d="M30 30v14l50 24 50-24V30M80 54v14" />
      <path d="M55 18 105 42" strokeDasharray="4 4" />
    </svg>
  );
}

export function HomePage() {
  useDocumentTitle(null);
  const [seen] = useSeenConcepts();
  const known = React.useMemo(() => loadFocus().known.length, []);
  const path = beginnerPath.map((id) => conceptById.get(id)).filter(Boolean);

  const openSearch = () => window.dispatchEvent(new Event("open-search"));

  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <h1>ארכיטקטורת היעד, בגובה העיניים.</h1>
            <p className="lead">
              כל המושגים של פתרון ה־WEB החדש, מהעקרונות ועד הפריסה בענן. כל מושג מוסבר דרך משהו שכבר מכירים
              מהחיים, ואז מראים איפה הוא יושב אצלנו.
            </p>
            <button type="button" className="hero-search" onClick={openSearch}>
              <Icon name="search" />
              איזה מושג מעניין אותך?
            </button>
            <ul className="hero-facts">
              <li>
                <b>{concepts.length}</b> מושגים
              </li>
              <li>
                <b>{categories.length}</b> נושאים
              </li>
              <li>
                כ־<b>3</b> דקות למושג
              </li>
            </ul>
          </div>
          <TranslationDemo />
        </div>
      </section>

      <div className="wrap">
        <section aria-labelledby="doors-title">
          <h2 id="doors-title" className="sr-only">
            איך להתחיל
          </h2>
          <div className="doors">
            <a className="door" href={routes.solution}>
              <DoorArt kind="solution" />
              <h3>להבין את הפתרון</h3>
              <p>איך המערכת יודעת מי נכנס, לאיזו רשות ומה מותר לו. סיפור אחד, מקצה לקצה.</p>
              <span className="door-meta">6 פרקים · 10 שלבים</span>
              <span className="text-link">
                לסיפור הפתרון <Icon name="arrow" />
              </span>
            </a>
            <a className="door" href={routes.focus}>
              <DoorArt kind="learn" />
              <h3>ללמוד מושג אחרי מושג</h3>
              <p>בכל פעם מושג אחד, בצעדים קטנים, עם הקראה בקול. ממשיכים מאיפה שעצרתם.</p>
              <span className="door-meta">
                {known > 0 ? `הבנת ${known} מתוך ${concepts.length}` : `${concepts.length} מושגים, כ־3 דקות לכל אחד`}
              </span>
              <span className="text-link">
                {known > 0 ? "להמשיך ללמוד" : "להתחיל ללמוד"} <Icon name="arrow" />
              </span>
            </a>
            <a className="door" href={routes.watch}>
              <DoorArt kind="watch" />
              <h3>לראות את המערכת</h3>
              <p>איור תלת־ממדי של כל הרכיבים, הדמיה של הכניסה למערכת, וסרטונים.</p>
              <span className="door-meta">איור · הדמיה · 3 סרטונים</span>
              <span className="text-link">
                לכל התצוגות <Icon name="arrow" />
              </span>
            </a>
          </div>
        </section>

        <section className="section" aria-labelledby="path-title">
          <div className="section-head">
            <div>
              <h2 id="path-title">מתחילים מכאן</h2>
              <p className="muted" style={{ margin: 0 }}>
                עשרה מושגים, בסדר הזה, נותנים את התמונה הגדולה.
              </p>
            </div>
            <a className="text-link" href={routes.path}>
              למסלול המלא <Icon name="arrow" />
            </a>
          </div>
          <ol className="path-strip">
            {path.map((c, i) => (
              <li key={c.id} className={seen.has(c.id) ? "is-read" : undefined}>
                <a href={routes.concept(c.id)}>
                  <span className="n">{seen.has(c.id) ? `✓ ${i + 1}` : i + 1}</span>
                  <strong>{c.name}</strong>
                </a>
              </li>
            ))}
          </ol>
        </section>

        <section className="section" aria-labelledby="topics-title" style={{ marginBottom: 88 }}>
          <div className="section-head">
            <h2 id="topics-title">כל הנושאים</h2>
            <a className="text-link" href={routes.glossary}>
              למילון המהיר <Icon name="arrow" />
            </a>
          </div>
          <TopicList />
        </section>
      </div>
    </>
  );
}

export function TopicList() {
  return (
    <ul className="topic-list">
      {categories.map((cat) => {
        const list = conceptsInCategory(cat.id);
        return (
          <li key={cat.id}>
            <a className="topic-row" href={routes.category(cat.id)}>
              <strong>{cat.name}</strong>
              <span className="count">{list.length} מושגים</span>
              <span className="blurb">{cat.blurb}</span>
              <span className="peek">
                {list
                  .slice(0, 3)
                  .map((c) => c.name)
                  .join(" · ")}
                {list.length > 3 ? " ועוד" : ""}
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
