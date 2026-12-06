import * as React from "react";
import { Breadcrumbs } from "../components/Layout.jsx";
import {
  categories,
  concepts,
  conceptsInCategory,
  searchConcepts,
} from "../data/content.js";
import { routes } from "../router.js";

export function GlossaryPage() {
  const [o, setO] = React.useState("");
  const i = o.trim();
  const r = i ? new Set(searchConcepts(i).map((d) => d.id)) : null;
  let l = 0;
  const c = categories.map((d) => ({
    k: d,
    rows: conceptsInCategory(d.id)
      .map((m) => ({
        c: m,
        num: ++l,
      }))
      .filter(({ c: c_1 }) => !r || r.has(c_1.id)),
  }));
  return (
    <div className="container page">
      <Breadcrumbs
        items={[
          {
            label: "דף הבית",
            to: routes.home,
          },
          {
            label: "מילון מהיר",
          },
        ]}
      />
      <header className="page-head">
        <span className="page-icon" aria-hidden>
          📖
        </span>
        <div>
          <h1>מילון מהיר</h1>
          <p className="lead">
            {"כל "}
            {concepts.length}
            {
              " המושגים מהמצגת, לפי סדר הנושאים. לכל מושג: השם שלו בשקפים, ומה הוא במשפט אחד."
            }
          </p>
        </div>
      </header>
      <div className="gloss-tools">
        <label className="sr-only" htmlFor="gloss-filter">
          סינון המילון
        </label>
        <input
          id="gloss-filter"
          type="search"
          value={o}
          onChange={(d) => setO(d.target.value)}
          placeholder="סינון: הקלד מושג או מונח מהשקפים"
          autoComplete="off"
        />
        <nav aria-label="קפיצה לנושא" className="topic-jump">
          {c
            .filter((d) => d.rows.length)
            .map(({ k }) => (
              <a
                href="#/glossary"
                onClick={(m) => {
                  m.preventDefault();
                  return document
                    .getElementById(`topic-${k.id}`)
                    ?.scrollIntoView({
                      behavior: "smooth",
                    });
                }}
                key={k.id}
              >
                <span aria-hidden>{k.icon}</span> {k.name}
              </a>
            ))}
        </nav>
      </div>
      {c
        .filter((d) => d.rows.length)
        .map(({ k, rows }) => (
          <section
            id={`topic-${k.id}`}
            className="gloss-group"
            aria-labelledby={`h-${k.id}`}
            key={k.id}
          >
            <h2 id={`h-${k.id}`} className="gloss-topic">
              <span aria-hidden>{k.icon}</span> {k.name}
            </h2>
            <table className="gloss-table">
              <thead>
                <tr>
                  <th scope="col" className="col-num">
                    <span className="sr-only">מספר</span>
                  </th>
                  <th scope="col">המושג</th>
                  <th scope="col">בשקפים</th>
                  <th scope="col">קיצור</th>
                  <th scope="col">מה זה במשפט אחד</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ c: c_1, num }) => (
                  <tr key={c_1.id}>
                    <td className="col-num">{num}</td>
                    <th scope="row">
                      <a href={routes.concept(c_1.id)}>{c_1.name}</a>
                    </th>
                    <td className="col-term">
                      <bdi dir="ltr">{c_1.term}</bdi>
                    </td>
                    <td className="col-abbr">
                      {c_1.abbr ? (
                        <>
                          <bdi dir="ltr" className="abbr-cell-short">
                            {c_1.abbr.short}
                          </bdi>
                          <bdi dir="ltr" className="abbr-cell-full">
                            {c_1.abbr.full}
                          </bdi>
                        </>
                      ) : (
                        <span className="abbr-cell-none">אין קיצור</span>
                      )}
                    </td>
                    <td>{c_1.oneLiner}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ))}
      {r && r.size === 0 && <p className="lead">לא נמצא מושג כזה במצגת.</p>}
    </div>
  );
}
