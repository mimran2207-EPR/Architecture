import * as React from "react";
import { concepts, firstSentence } from "../data/content.js";
import { routes } from "../router.js";
import { useTheme } from "../storage.js";

export function SiteHeader() {
  const [o, e] = useTheme();
  return (
    <header className="site-header">
      <div className="container header-row">
        <a className="brand" href={routes.solution}>
          <span className="brand-mark" aria-hidden>
            👓
          </span>
          טכנולוגיה בגובה העיניים
        </a>
        <nav aria-label="ניווט ראשי" className="header-nav">
          <a href={routes.solution}>הפתרון</a>
          <a href={routes.focus}>לימוד מושגים</a>
          <a href={routes.home}>כל הנושאים</a>
          <a href={routes.glossary}>מילון</a>
          <a href={routes.people}>המומחים</a>
          <a href={routes.iyur}>איור</a>
          <a href={routes.explore}>הדמיה 3D</a>
          <a href={routes.film}>סרטון Login</a>
          <a href={routes.journey}>סרטון המסע</a>
          <a href={routes.resident}>הדרכה: אישור תושב</a>
          <a href={routes.quiz}>מבחן</a>
          <button
            type="button"
            className="theme-toggle"
            onClick={e}
            aria-pressed={o === "dark"}
          >
            <span aria-hidden>{o === "dark" ? "☀️" : "🌙"}</span>
            {o === "dark" ? "מצב בהיר" : "מצב כהה"}
          </button>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <p>אין שאלות טיפשיות. כל אחד התחיל פעם מההתחלה.</p>
      </div>
    </footer>
  );
}

export function Breadcrumbs({ items }) {
  return (
    <nav aria-label="איפה אני נמצא" className="crumbs">
      <ol>
        {items.map((e, i) => (
          <li key={i}>
            {e.to ? (
              <a href={e.to}>{e.label}</a>
            ) : (
              <span aria-current="page">{e.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function Illustration({ scene, alt, size = "lg" }) {
  return (
    <div className={`illus illus-${size}`} role="img" aria-label={alt}>
      {scene.map((r, l) => (
        <span className="illus-item" aria-hidden key={l}>
          {r}
        </span>
      ))}
    </div>
  );
}

export function ConceptTerm({ c }) {
  return (
    <>
      {c.name}{" "}
      <span className="term">
        (<bdi dir="ltr">{c.term}</bdi>)
      </span>
    </>
  );
}

export function ConceptTile({ c, note }) {
  return (
    <a className="tile" href={routes.concept(c.id)}>
      <Illustration scene={c.illustration.scene} alt="" size="sm" />
      <span className="tile-title">
        <ConceptTerm c={c} />
      </span>
      <span className="tile-text">{firstSentence(c)}</span>
      {note}
    </a>
  );
}

export function CardSection({ title, icon, children, tone }) {
  return (
    <section className={`card-section ${tone ? `tone-${tone}` : ""}`}>
      <h2>
        <span aria-hidden className="sec-icon">
          {icon}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

export function Abbreviation({ c, big = false }) {
  return (
    <div className={`abbr ${big ? "abbr-big" : ""}`}>
      {c.abbr ? (
        <>
          <span className="abbr-label">קיצור</span>
          <bdi dir="ltr" className="abbr-short">
            {c.abbr.short}
          </bdi>
          <bdi dir="ltr" className="abbr-full">
            {c.abbr.full}
          </bdi>
        </>
      ) : (
        <>
          <span className="abbr-label">בשקפים</span>
          <bdi dir="ltr" className="abbr-short term-only">
            {c.term}
          </bdi>
          <span className="abbr-none">אין לו קיצור מקובל</span>
        </>
      )}
    </div>
  );
}

export function QuizLink() {
  const o = React.useMemo(() => concepts.length, []);
  return (
    <a className="journey-link quiz-link" href={routes.quiz}>
      <span className="jl-icon" aria-hidden>
        📝
      </span>
      <span>
        <strong>מבחן מסכם</strong>
        <span>
          {"שאלות אמריקאיות על כל "}
          {o}
          {" המושגים, עם הסבר לכל תשובה."}
        </span>
      </span>
    </a>
  );
}

export function PeopleLink() {
  return (
    <a className="journey-link" href={routes.people}>
      <span className="jl-icon" aria-hidden>
        🧠
      </span>
      <span>
        <strong>המומחים</strong>
        <span>דף אחד שמרכז את כל מי שבנה או פיתח פתרון: מי הם ומה פיתחו.</span>
      </span>
    </a>
  );
}

export function JourneyLink({ finale = false }) {
  return (
    <a className="journey-link" href={routes.journey}>
      <span className="jl-icon" aria-hidden>
        🎬
      </span>
      <span>
        <strong>
          {finale ? "סיום ההדרכה: התהליך מקצה לקצה" : "סרטון: התהליך מקצה לקצה"}
        </strong>
        <span>
          מהרגע שתושבת נכנסת לאתר ועד שהקבלה מגיעה לטלפון. בתלת־ממד, עם הקראה.
        </span>
      </span>
    </a>
  );
}

export function NotFound() {
  return (
    <div className="container page">
      <h1>לא מצאנו את הדף הזה</h1>
      <p className="lead">זה קורה. אפשר לחזור לדף הבית ולחפש משם.</p>
      <a className="btn" href={routes.home}>
        לדף הבית
      </a>
    </div>
  );
}
