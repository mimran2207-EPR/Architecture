import { Icon } from "../../components/Icon.jsx";
import { useDocumentTitle } from "../../components/ui.jsx";
import { categories, concepts, conceptsInCategory } from "../../data/content.js";
import { routes } from "../../router.js";
import { nextRound, resetFocus, setNextConcept, useFocus } from "./focusState.js";

export function FocusHome() {
  useDocumentTitle("לימוד מושגים");
  const [state, setState] = useFocus();
  const total = concepts.length;
  const known = state.known.length;
  const started = known > 0 || state.queue[0] !== concepts[0].id;

  const startTopic = (ids) => {
    setNextConcept(nextRound(state, ids));
    window.location.hash = routes.learn;
  };

  return (
    <div className="wrap page">
      <div className="focus-home">
        <h1>כל פעם מושג אחד.</h1>
        <p className="lead">
          מושגי פתרון ה־WEB החדש בצעדים קטנים: מה זה, משל מהחיים, איך זה מתחבר, ובדיקה קטנה בסוף. בלי עומס, בקצב שלך.
        </p>

        <div className="panel focus-stats">
          <div>
            <div
              className="progress"
              role="progressbar"
              aria-label="ההתקדמות בכל ההדרכה"
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={known}
            >
              <span style={{ width: `${(known / total) * 100}%` }} />
            </div>
            <p>
              הבנת <b className="num">{known}</b> מתוך <span className="num">{total}</span>
              {state.queue.length > 0 && <span className="muted"> · נשארו {state.queue.length}</span>}
            </p>
          </div>
          {state.queue.length > 0 ? (
            <a className="btn btn-primary" href={routes.learn}>
              {started ? "להמשיך" : "להתחיל"}
              <Icon name="arrow" />
            </a>
          ) : (
            <p style={{ margin: 0 }}>
              <b>הבנת את כל המושגים. כל הכבוד!</b>
            </p>
          )}
        </div>

        <h2>או לבחור נושא</h2>
        <ul className="topic-progress">
          {categories.map((cat) => {
            const ids = conceptsInCategory(cat.id).map((c) => c.id);
            const done = ids.filter((id) => state.known.includes(id)).length;
            const complete = done === ids.length;
            return (
              <li key={cat.id}>
                <button type="button" className={complete ? "done" : undefined} onClick={() => startTopic(ids)}>
                  <span className="name">{cat.name}</span>
                  <span className="c">
                    {complete ? "✓ " : ""}
                    <bdi>
                      {done}/{ids.length}
                    </bdi>
                  </span>
                  <span className="progress" aria-hidden="true">
                    <span style={{ width: `${(done / ids.length) * 100}%` }} />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="settings-row">
          <div className="seg" role="group" aria-labelledby="round-label">
            <span id="round-label">מושגים בכל סבב</span>
            {[3, 5, 10].map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={state.roundSize === n}
                onClick={() => setState({ ...state, roundSize: n })}
              >
                {n}
              </button>
            ))}
          </div>
          <label className="check">
            <input
              type="checkbox"
              checked={state.autoRead}
              onChange={(e) => setState({ ...state, autoRead: e.target.checked })}
            />
            להקריא לי כל צעד בקול
          </label>
          {known > 0 && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => window.confirm("להתחיל את כל המושגים מההתחלה? ההתקדמות תימחק.") && setState(resetFocus(state))}
            >
              להתחיל מחדש
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
