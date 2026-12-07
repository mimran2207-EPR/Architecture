import * as React from "react";
import { Breadcrumbs, PageHead, useDocumentTitle } from "../components/ui.jsx";
import { categories, concepts, conceptsInCategory, searchConcepts } from "../data/content.js";
import { routes } from "../router.js";

export function GlossaryPage() {
  useDocumentTitle("מילון מהיר");
  const [query, setQuery] = React.useState("");
  const q = query.trim();
  const matches = q ? new Set(searchConcepts(q).map((c) => c.id)) : null;

  const groups = categories
    .map((cat) => ({
      cat,
      rows: conceptsInCategory(cat.id).filter((c) => !matches || matches.has(c.id)),
    }))
    .filter((g) => g.rows.length);
  const total = groups.reduce((n, g) => n + g.rows.length, 0);

  return (
    <div className="wrap page">
      <Breadcrumbs items={[{ label: "ללמוד", to: routes.focus }, { label: "מילון מהיר" }]} />
      <PageHead
        title="מילון מהיר"
        lead={`כל ${concepts.length} המושגים, לפי סדר הנושאים. לכל מושג: השם שלו בשקפים, הקיצור, ומה הוא במשפט אחד.`}
      />
      <div className="gloss-tools">
        <label className="sr-only" htmlFor="gloss-filter">
          סינון המילון
        </label>
        <input
          id="gloss-filter"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="סינון: מושג, מונח מהשקפים או מילה מהדוגמה"
          autoComplete="off"
        />
        <nav aria-label="קפיצה לנושא" className="topic-jump">
          {groups.map(({ cat }) => (
            <a
              key={cat.id}
              href={routes.glossary}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(`topic-${cat.id}`)?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              {cat.name}
            </a>
          ))}
        </nav>
        <p className="sr-only" role="status">
          {q ? `נמצאו ${total} מושגים` : ""}
        </p>
      </div>

      {groups.map(({ cat, rows }) => (
        <section id={`topic-${cat.id}`} className="gloss-group" aria-labelledby={`h-${cat.id}`} key={cat.id}>
          <h2 id={`h-${cat.id}`}>
            <a href={routes.category(cat.id)} style={{ color: "inherit", textDecoration: "none" }}>
              {cat.name}
            </a>
          </h2>
          <div className="table-wrap">
            <table className="gloss-table">
              <thead>
                <tr>
                  <th scope="col">המושג</th>
                  <th scope="col">בשקפים</th>
                  <th scope="col">קיצור</th>
                  <th scope="col">במשפט אחד</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((c) => (
                  <tr key={c.id}>
                    <th scope="row">
                      <a href={routes.concept(c.id)}>{c.name}</a>
                    </th>
                    <td className="col-term">
                      <bdi dir="ltr">{c.term}</bdi>
                    </td>
                    <td className="col-abbr">
                      {c.abbr ? (
                        <>
                          <bdi dir="ltr">{c.abbr.short}</bdi>
                          <span className="sr-only">, </span>
                          <br />
                          <bdi dir="ltr" style={{ fontSize: "0.88rem" }}>
                            {c.abbr.full}
                          </bdi>
                        </>
                      ) : (
                        <span className="none">—</span>
                      )}
                    </td>
                    <td>{c.oneLiner}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
      {q && total === 0 && <p className="empty">לא מצאנו מושג כזה. אפשר לנסות מילה אחרת.</p>}
    </div>
  );
}
