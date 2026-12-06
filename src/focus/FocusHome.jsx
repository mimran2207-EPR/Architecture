import { JourneyLink, PeopleLink, QuizLink } from "../components/Layout.jsx";
import { categories, concepts, conceptsInCategory } from "../data/content.js";
import {
  nextRound,
  resetFocus,
  setNextConcept,
  useFocus,
} from "./focusState.js";
import { routes } from "../router.js";

export function FocusHome() {
  const [o, e] = useFocus();
  const concepts_length = concepts.length;
  const r = o.known.length;
  const l = r > 0 || o.queue[0] !== concepts[0].id;
  return (
    <div className="focus-home">
      <p className="focus-brand">
        <span aria-hidden>👓</span>
        {" טכנולוגיה בגובה העיניים"}
      </p>
      <h1>כל פעם מושג אחד.</h1>
      <p className="focus-sub">
        מושגי פתרון ה־WEB החדש, בצעדים קטנים. בלי עומס, בקצב שלך.
      </p>
      <p className="focus-promise">
        <span>
          <strong>{concepts_length}</strong>
          {" מושגים"}
        </span>
        <span>
          <strong>{categories.length}</strong>
          {" נושאים"}
        </span>
        <span>
          כ־<strong>3</strong>
          {" דקות למושג"}
        </span>
      </p>
      <div
        className="focus-progress"
        role="img"
        aria-label={`הבנת ${r} מתוך ${concepts_length} מושגים`}
      >
        <div className="bar" aria-hidden>
          <span
            style={{
              width: `${(r / concepts_length) * 100}%`,
            }}
          />
        </div>
        <p>
          {"הבנת "}
          <strong>{r}</strong>
          {" מתוך "}
          {concepts_length}
          {o.queue.length > 0 && (
            <>
              {" · נשארו "}
              {o.queue.length}
            </>
          )}
        </p>
      </div>
      {o.queue.length > 0 ? (
        <a className="focus-start" href={routes.learn}>
          {l ? "להמשיך" : "להתחיל"}
          {" ←"}
        </a>
      ) : (
        <p className="focus-all-done">🎉 הבנת את כל המושגים. כל הכבוד!</p>
      )}
      <JourneyLink />
      <QuizLink />
      <PeopleLink />
      <section className="chapters" aria-labelledby="chapters-title">
        <h2 id="chapters-title">או לבחור נושא</h2>
        <ol>
          {categories.map((c) => {
            const d = conceptsInCategory(c.id).map((p) => p.id);
            const m = d.filter((p) => o.known.includes(p)).length;
            return (
              <li key={c.id}>
                <button
                  type="button"
                  className={`chapter ${m === d.length ? "is-done" : ""}`}
                  onClick={() => {
                    setNextConcept(nextRound(o, d));
                    window.location.hash = routes.learn;
                  }}
                >
                  <span className="chapter-icon" aria-hidden>
                    {m === d.length ? "✓" : c.icon}
                  </span>
                  <span className="chapter-text">
                    <span className="chapter-name">{c.name}</span>
                    <span className="chapter-bar" aria-hidden>
                      <span
                        style={{
                          width: `${(m / d.length) * 100}%`,
                        }}
                      />
                    </span>
                  </span>
                  <span className="chapter-count">
                    <bdi>
                      {m}/{d.length}
                    </bdi>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>
      <div className="focus-settings">
        <div role="group" aria-labelledby="round-label" className="seg">
          <span id="round-label">מושגים בסבב</span>
          {[3, 5, 10].map((c) => (
            <button
              type="button"
              aria-pressed={o.roundSize === c}
              onClick={() =>
                e({
                  ...o,
                  roundSize: c,
                })
              }
              key={c}
            >
              {c}
            </button>
          ))}
        </div>
        <label className="switch">
          <input
            type="checkbox"
            checked={o.autoRead}
            onChange={(c) =>
              e({
                ...o,
                autoRead: c.target.checked,
              })
            }
          />
          <span>להקריא לי כל צעד בקול</span>
        </label>
      </div>
      <nav className="focus-quiet" aria-label="עוד אפשרויות">
        <a href={routes.home}>כל הנושאים</a>
        <a href={routes.glossary}>מילון מהיר</a>
        {r > 0 && (
          <button
            type="button"
            onClick={() =>
              window.confirm("להתחיל את כל המושגים מההתחלה?") &&
              e(resetFocus(o))
            }
          >
            להתחיל מחדש
          </button>
        )}
      </nav>
    </div>
  );
}
