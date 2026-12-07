import * as React from "react";
import { Icon } from "../../components/Icon.jsx";
import "../../legacy/map.css";
import { categories, conceptsInCategory } from "../../data/content.js";

export function TrainingMap({ current, known, onPick, onClose }) {
  const LRef = React.useRef(null);
  React.useEffect(() => {
    LRef.current?.scrollIntoView?.({
      block: "center",
    });
    LRef.current?.focus({
      preventScroll: true,
    });
    const c = (d) => d.key === "Escape" && onClose();
    window.addEventListener("keydown", c);
    return () => window.removeEventListener("keydown", c);
  }, [onClose]);
  return (
    <div className="training-map" role="dialog" aria-label="מפת ההדרכה">
      <header className="map-head">
        <h1>מפת ההדרכה</h1>
        <button
          type="button"
          className="icon-btn"
          onClick={onClose}
          aria-label="חזרה למושג"
        >
          <Icon name="close" />
        </button>
      </header>
      <p className="map-legend">
        <span>✓ הבנת</span>
        <span>● אתה כאן</span>
        <span>○ עוד לא</span>
      </p>
      <div className="map-body">
        {categories.map((c) => {
          const d = conceptsInCategory(c.id);
          const m = d.filter((p) => known.has(p.id)).length;
          return (
            <section className="map-topic" aria-label={c.name} key={c.id}>
              <h2>
                <span aria-hidden>{c.icon}</span> {c.name}
                <span className="map-topic-count">
                  <bdi>
                    {m}/{d.length}
                  </bdi>
                </span>
              </h2>
              <div className="chapter-bar" aria-hidden>
                <span
                  style={{
                    width: `${(m / d.length) * 100}%`,
                  }}
                />
              </div>
              <ul>
                {d.map((p) => {
                  const v = p.id === current;
                  const g = known.has(p.id);
                  return (
                    <li key={p.id}>
                      <button
                        type="button"
                        ref={v ? LRef : undefined}
                        className={`map-concept ${v ? "is-now" : g ? "is-done" : ""}`}
                        aria-current={v ? "step" : undefined}
                        onClick={() => (v ? onClose() : onPick(p.id))}
                      >
                        <span className="map-mark" aria-hidden>
                          {v ? "●" : g ? "✓" : "○"}
                        </span>
                        <span className="map-name">{p.name}</span>
                        {p.abbr && (
                          <bdi dir="ltr" className="map-abbr">
                            {p.abbr.short}
                          </bdi>
                        )}
                        <span className="sr-only">
                          {v ? " (אתה כאן)" : g ? " (הבנת)" : ""}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
