import * as React from "react";
import { categoryById, searchConcepts } from "../data/content.js";
import { routes } from "../router.js";
import { Icon } from "./Icon.jsx";

/** Concept search in a native <dialog>: type, move with arrows, Enter opens. */
export function SearchDialog({ open, onClose }) {
  const dialogRef = React.useRef(null);
  const inputRef = React.useRef(null);
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  const results = React.useMemo(() => searchConcepts(query).slice(0, 12), [query]);

  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      setQuery("");
      setActive(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  React.useEffect(() => setActive(0), [query]);

  const go = (concept) => {
    if (!concept) return;
    window.location.hash = routes.concept(concept.id);
    onClose();
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(results[active]);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="search-dialog"
      aria-label="חיפוש מושג"
      onClose={onClose}
      onClick={(e) => e.target === dialogRef.current && onClose()}
    >
      <div className="search-field">
        <Icon name="search" />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="מה מעניין אותך? למשל: עוגייה, ענן, תור הודעות"
          aria-label="חיפוש מושג"
          role="combobox"
          aria-expanded={results.length > 0}
          aria-controls="search-results"
          aria-activedescendant={results[active] ? `sr-${results[active].id}` : undefined}
          autoComplete="off"
          enterKeyHint="go"
        />
        <button type="button" className="icon-btn" onClick={onClose} aria-label="סגירת החיפוש">
          <Icon name="close" />
        </button>
      </div>
      {query.trim() && results.length === 0 && (
        <p className="search-empty" role="status">
          לא מצאנו מושג כזה. אפשר לנסות מילה אחרת, או לעבור על <a href={routes.glossary} onClick={onClose}>המילון</a>.
        </p>
      )}
      {!query.trim() && (
        <p className="search-empty">אפשר לחפש לפי השם בעברית, לפי המונח בשקפים או לפי מילה מהדוגמה.</p>
      )}
      {results.length > 0 && (
        <ul className="search-results" id="search-results" role="listbox" aria-label="תוצאות">
          {results.map((c, i) => (
            <li key={c.id} role="presentation">
              <a
                id={`sr-${c.id}`}
                role="option"
                aria-selected={i === active}
                href={routes.concept(c.id)}
                onClick={onClose}
                onMouseMove={() => setActive(i)}
              >
                <strong>
                  {c.name} <bdi dir="ltr" className="muted" style={{ fontWeight: 400 }}>{c.term}</bdi>
                </strong>
                <span>
                  {categoryById.get(c.category)?.name} · {c.oneLiner}
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </dialog>
  );
}
