import { Icon } from "../components/Icon.jsx";
import { Breadcrumbs, PageHead, useDocumentTitle } from "../components/ui.jsx";
import { beginnerPath, conceptById, firstSentence } from "../data/content.js";
import { routes } from "../router.js";
import { useSeenConcepts } from "../storage.js";

export function PathPage() {
  useDocumentTitle("מסלול למתחילים");
  const [seen] = useSeenConcepts();
  const steps = beginnerPath.map((id) => conceptById.get(id)).filter(Boolean);
  const nextUp = steps.find((c) => !seen.has(c.id));
  const done = steps.filter((c) => seen.has(c.id)).length;
  return (
    <div className="wrap page">
      <Breadcrumbs items={[{ label: "ללמוד", to: routes.focus }, { label: "מסלול למתחילים" }]} />
      <PageHead
        title="מסלול למתחילים"
        lead="עשרה מושגים בסדר מומלץ, שנותנים את התמונה הגדולה של פתרון ה־WEB החדש. אפשר לעצור בכל רגע ולחזור מחר."
      />
      <div className="path-progress">
        <div
          className="progress"
          role="progressbar"
          aria-label="התקדמות במסלול"
          aria-valuemin={0}
          aria-valuemax={steps.length}
          aria-valuenow={done}
        >
          <span style={{ width: `${(done / steps.length) * 100}%` }} />
        </div>
        <p>
          קראת {done} מתוך {steps.length}
          {nextUp && (
            <>
              {" · "}
              <a className="text-link" href={routes.concept(nextUp.id)}>
                {done ? "להמשיך מאיפה שעצרת" : "להתחיל מההתחלה"} <Icon name="arrow" />
              </a>
            </>
          )}
        </p>
      </div>
      <ol className="path-list">
        {steps.map((c, i) => {
          const read = seen.has(c.id);
          return (
            <li key={c.id} className={read ? "is-read" : c === nextUp ? "is-next" : undefined}>
              <span className="dot" aria-hidden="true">
                {read ? <Icon name="check" /> : i + 1}
              </span>
              <a href={routes.concept(c.id)}>
                <strong>
                  {c.name} <bdi dir="ltr" className="term">{c.term}</bdi>
                </strong>
                <span>{firstSentence(c)}</span>
                {read && <span className="sr-only"> (קראת)</span>}
              </a>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
