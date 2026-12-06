import { Breadcrumbs, ConceptTerm } from "../components/Layout.jsx";
import { beginnerPath, conceptById, firstSentence } from "../data/content.js";
import { routes } from "../router.js";
import { useSeenConcepts } from "../storage.js";

export function PathPage() {
  const [o] = useSeenConcepts();
  const e = beginnerPath
    .map((l) => conceptById.get(l))
    .filter((l) => l !== undefined);
  const i = e.find((l) => !o.has(l.id));
  const r = e.filter((l) => o.has(l.id)).length;
  return (
    <div className="container page">
      <Breadcrumbs
        items={[
          {
            label: "דף הבית",
            to: routes.home,
          },
          {
            label: "מסלול למתחילים",
          },
        ]}
      />
      <header className="page-head">
        <span className="page-icon" aria-hidden>
          🧭
        </span>
        <div>
          <h1>מסלול למתחילים</h1>
          <p className="lead">
            עשרה מושגים בסדר מומלץ, שנותנים את התמונה הגדולה של פתרון ה־WEB
            החדש. אפשר לעצור בכל רגע ולחזור מחר.
          </p>
        </div>
      </header>
      <div className="path-progress" role="status">
        <div className="bar" aria-hidden>
          <span
            style={{
              width: `${(r / e.length) * 100}%`,
            }}
          />
        </div>
        <p>
          {"קראת "}
          {r}
          {" מתוך "}
          {e.length}
          {i && (
            <>
              {" · "}
              <a href={routes.concept(i.id)}>
                {r ? "להמשיך מאיפה שעצרת" : "להתחיל מההתחלה"}
                {" ←"}
              </a>
            </>
          )}
        </p>
      </div>
      <ol className="path-list">
        {e.map((l, c) => (
          <li
            className={o.has(l.id) ? "is-read" : l === i ? "is-next" : ""}
            key={l.id}
          >
            <span className="step-num" aria-hidden>
              {o.has(l.id) ? "✓" : c + 1}
            </span>
            <a href={routes.concept(l.id)}>
              <strong>
                <ConceptTerm c={l} />
              </strong>
              <span>{firstSentence(l)}</span>
              {o.has(l.id) && <span className="sr-only">{" (קראת)"}</span>}
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}
