import * as React from "react";
import { ConceptTerm } from "./Layout.jsx";
import {
  categoryById,
  firstSentence,
  searchConcepts,
} from "../data/content.js";
import { routes } from "../router.js";

export function Search({ autoFocus = false }) {
  const [e, setE] = React.useState("");
  const r = React.useId();
  const l = searchConcepts(e).slice(0, 8);
  return (
    <div className="search" role="search">
      <label htmlFor={r} className="search-label">
        על מה תרצה לשאול?
      </label>
      <div className="search-field">
        <span aria-hidden className="search-icon">
          🔍
        </span>
        <input
          id={r}
          type="search"
          value={e}
          autoFocus={autoFocus}
          onChange={(c) => setE(c.target.value)}
          placeholder="למשל: לקוח, BFF, תור משימות, CI/CD"
          autoComplete="off"
          aria-describedby={`${r}-status`}
        />
      </div>
      <p id={`${r}-status`} className="sr-only" aria-live="polite">
        {e.trim()
          ? l.length
            ? `נמצאו ${l.length} תוצאות`
            : "לא נמצאו תוצאות"
          : ""}
      </p>
      {e.trim() !== "" && (
        <div className="search-results">
          {l.length ? (
            <ul>
              {l.map((c) => (
                <li key={c.id}>
                  <a href={routes.concept(c.id)}>
                    <span className="sr-emoji" aria-hidden>
                      {c.illustration.scene[0]}
                    </span>
                    <span>
                      <strong>
                        <ConceptTerm c={c} />
                      </strong>
                      <span className="muted">
                        {" · "}
                        {categoryById.get(c.category)?.name}
                      </span>
                      <span className="sr-line">{firstSentence(c)}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="search-empty">
              {"עוד לא כתבנו על זה. אולי תנסה מילה אחרת, או תעיין בנושאים "}
              <a href="#categories">למטה</a>.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
