import * as React from "react";
import { setCurrentConcept } from "../ask/askContext.js";
import {
  Abbreviation,
  Breadcrumbs,
  CardSection,
  ConceptTerm,
  Illustration,
  NotFound,
} from "../components/Layout.jsx";
import { ReadAloud, readAloudParts } from "../components/ReadAloud.jsx";
import {
  beginnerPath,
  categoryById,
  conceptById,
  conceptsInCategory,
} from "../data/content.js";
import { V2Status } from "./solution/Solution.jsx";
import { routes } from "../router.js";
import { useSeenConcepts } from "../storage.js";

export function ConceptPage({ id }) {
  const e = conceptById.get(id);
  const [, i] = useSeenConcepts();
  React.useEffect(() => {
    if (e) {
      i(e.id);
    }
  }, [e?.id]);
  if (!e) {
    return <NotFound />;
  }
  const r = categoryById.get(e.category);
  const l = conceptsInCategory(e.category);
  const c = l.findIndex((g) => g.id === e.id);
  const d = l[c - 1];
  const m = l[c + 1];
  queueMicrotask(() => setCurrentConcept(e.id));
  const p = beginnerPath.indexOf(e.id);
  const v = p >= 0 ? conceptById.get(beginnerPath[p + 1]) : undefined;
  return (
    <article className="container page concept">
      <Breadcrumbs
        items={[
          {
            label: "דף הבית",
            to: routes.home,
          },
          {
            label: r.name,
            to: routes.category(r.id),
          },
          {
            label: e.name,
          },
        ]}
      />
      <header className="concept-head">
        <h1>
          <ConceptTerm c={e} />
        </h1>
        <Abbreviation c={e} />
        <V2Status id={e.id} />
        <ReadAloud id={e.id} parts={readAloudParts(e)} />
      </header>
      <CardSection title="במשפט אחד" icon="💡">
        <p className="one-liner">{e.oneLiner}</p>
      </CardSection>
      <CardSection title="המטאפורה" icon="🖼️">
        <div className="metaphor">
          <Illustration scene={e.illustration.scene} alt={e.illustration.alt} />
          <p className="metaphor-text">{e.metaphor}</p>
        </div>
      </CardSection>
      <CardSection title="איך המטאפורה מתאימה" icon="🔗">
        <table className="map-table">
          <thead>
            <tr>
              <th scope="col">בעולם האמיתי</th>
              <th scope="col">בטכנולוגיה</th>
            </tr>
          </thead>
          <tbody>
            {e.mapping.map((g, S) => (
              <tr key={S}>
                <td>{g.real}</td>
                <td>{g.tech}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardSection>
      <CardSection title="איפה זה אצלנו" icon="📍">
        <ul className="seen-list">
          {e.where.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
      </CardSection>
      <CardSection title="איפה המטאפורה נשברת" icon="🧩" tone="note">
        <p>{e.breaks}</p>
      </CardSection>
      <CardSection title="טעות נפוצה" icon="🤔" tone="myth">
        <p className="myth">
          <span className="myth-label">✗ יש שחושבים:</span> {e.myth.myth}
        </p>
        <p className="truth">
          <span className="myth-label">✓ בפועל:</span> {e.myth.truth}
        </p>
      </CardSection>
      <CardSection title="מושגים קשורים" icon="🧶">
        <ul className="chips">
          {e.related
            .map((g) => conceptById.get(g))
            .filter((g) => g !== undefined)
            .map((g) => (
              <li key={g.id}>
                <a className="chip" href={routes.concept(g.id)}>
                  <span aria-hidden>{g.illustration.scene[0]}</span> {g.name}
                </a>
              </li>
            ))}
        </ul>
      </CardSection>
      {p >= 0 && (
        <aside className="path-banner" aria-label="מסלול למתחילים">
          <p>
            {"זה מושג מתוך "}
            <a href={routes.path}>המסלול למתחילים</a>.
          </p>
          {v ? (
            <a className="btn" href={routes.concept(v.id)}>
              {"המושג הבא במסלול: "}
              {v.name}
              {" ←"}
            </a>
          ) : (
            <p className="done-note">🎉 סיימת את המסלול. כל הכבוד!</p>
          )}
        </aside>
      )}
      <nav className="pager" aria-label={`עוד מושגים ב${r.name}`}>
        {d ? (
          <a className="pager-link" href={routes.concept(d.id)}>
            <span className="pager-dir">→ הקודם</span>
            {d.name}
          </a>
        ) : (
          <span />
        )}
        {m ? (
          <a className="pager-link pager-next" href={routes.concept(m.id)}>
            <span className="pager-dir">הבא ←</span>
            {m.name}
          </a>
        ) : (
          <a className="pager-link pager-next" href={routes.category(r.id)}>
            <span className="pager-dir">חזרה</span>כל המושגים ב{r.name}
          </a>
        )}
      </nav>
    </article>
  );
}
