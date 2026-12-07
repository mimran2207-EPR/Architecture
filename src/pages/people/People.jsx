import * as React from "react";
import { Breadcrumbs } from "../../components/ui.jsx";
import "../../legacy/people.css";
import {
  PAGE_SIZE,
  UNKNOWN_COUNTRY,
  countries,
  normalizeName,
  peopleByStage,
  purposeFor,
  siteName,
  stages,
  wikiLabel,
} from "./peopleData.js";
import { routes } from "../../router.js";

export function Purpose({ w, className = "purpose" }) {
  const i = purposeFor(w);
  return i ? (
    <span className={className}>
      <b>{"למה זה משמש? "}</b>
      {i}
    </span>
  ) : null;
}

export const Flag = ({ code, he }) =>
  code === UNKNOWN_COUNTRY ? (
    <span className="flag unknown" aria-hidden>
      ?
    </span>
  ) : (
    <img
      className="flag"
      src={`flags/${code.toLowerCase()}.svg`}
      alt={he}
      title={he}
    />
  );

export function PersonFace({ p }) {
  const e = `pp-g-${React.useId().replace(/:/g, "")}`;
  return p.photo ? (
    <img
      className="pp-face"
      src={`people/${p.photo.file}.jpg`}
      alt=""
      loading="lazy"
    />
  ) : (
    <svg className="pp-face" viewBox="0 0 64 64" aria-hidden>
      <defs>
        <linearGradient id={e} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2dd4bf" />
          <stop offset="1" stopColor="#8b5cf6" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" fill={`url(#${e})`} />
      <circle cx="32" cy="25" r="11" fill="#fff" opacity="0.92" />
      <path
        d="M10 62c2-13 11-20 22-20s20 7 22 20z"
        fill="#fff"
        opacity="0.92"
      />
    </svg>
  );
}

export function CountryPicker({ value, onChange }) {
  const [i, setI] = React.useState(false);
  const LRef = React.useRef(null);
  const c = React.useId();
  const d = countries.find((p) => p.code === value);
  React.useEffect(() => {
    if (!i) {
      return;
    }
    const p = (v) => {
      if (
        v instanceof KeyboardEvent
          ? v.key === "Escape"
          : !LRef.current?.contains(v.target)
      ) {
        setI(false);
      }
    };
    document.addEventListener("mousedown", p);
    document.addEventListener("keydown", p);
    return () => {
      document.removeEventListener("mousedown", p);
      document.removeEventListener("keydown", p);
    };
  }, [i]);
  const m = (p) => {
    onChange(p);
    setI(false);
  };
  return (
    <div className="country-picker" ref={LRef}>
      <span className="country-picker-label" id={`${c}-l`}>
        ארץ:
      </span>
      <button
        type="button"
        className="country-picker-btn"
        aria-haspopup="listbox"
        aria-expanded={i}
        aria-labelledby={`${c}-l ${c}-b`}
        id={`${c}-b`}
        onClick={() => setI((p) => !p)}
      >
        {d ? <Flag code={d.code} he={d.he} /> : <span aria-hidden>🌍</span>}
        <span>
          {d ? `${d.he} (${d.n})` : `כל הארצות (${peopleByStage.length})`}
        </span>
        <span className="caret" aria-hidden>
          ▾
        </span>
      </button>
      {i && (
        <ul className="country-menu" role="listbox" aria-labelledby={`${c}-l`}>
          <li role="option" aria-selected={!value}>
            <button type="button" onClick={() => m("")}>
              <span aria-hidden>🌍</span>
              <span>כל הארצות</span>
              <small>
                <bdi>{peopleByStage.length}</bdi>
              </small>
            </button>
          </li>
          {countries.map((p) => (
            <li role="option" aria-selected={value === p.code} key={p.code}>
              <button type="button" onClick={() => m(p.code)}>
                <Flag code={p.code} he={p.he} />
                <span>{p.he}</span>
                <small>
                  <bdi>{p.n}</bdi>
                </small>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function PeoplePage() {
  const [o, setO] = React.useState("");
  const [i, setI] = React.useState("");
  const [l, setL] = React.useState("");
  const d = React.useMemo(
    () =>
      [...new Set(peopleByStage.map((v) => v.field).filter(Boolean))].sort(
        (v, g) => v.localeCompare(g, "he"),
      ),
    [],
  );
  const m = normalizeName(o.trim());
  const p = peopleByStage.filter(
    (v) =>
      (!i || v.field === i) &&
      (!l ||
        (l === UNKNOWN_COUNTRY
          ? !v.countries.length
          : v.countries.some((g) => g.code === l))) &&
      (!m ||
        normalizeName(
          [
            v.name,
            v.nameHe,
            v.bio,
            v.field,
            v.process,
            ...v.what.map((g) => `${g.label} ${g.role}`),
          ].join(" "),
        ).includes(m)),
  );
  return (
    <div className="container page people-page">
      <Breadcrumbs
        items={[
          {
            label: "דף הבית",
            to: routes.home,
          },
          {
            label: "המומחים",
          },
        ]}
      />
      <header className="page-head">
        <span className="page-icon" aria-hidden>
          🧠
        </span>
        <div>
          <h1>המומחים: מי בנה ופיתח כל פתרון</h1>
          <p className="lead">
            {"כל "}
            <bdi>{peopleByStage.length}</bdi>
            {
              " האנשים שמאחורי המושגים והמתחרים באתר: מי הם, רקע קצר, ומה הם פיתחו."
            }
          </p>
        </div>
      </header>
      <div className="gloss-tools people-tools">
        <label className="sr-only" htmlFor="people-filter">
          חיפוש מומחה
        </label>
        <input
          id="people-filter"
          type="search"
          value={o}
          onChange={(v) => setO(v.target.value)}
          placeholder="חיפוש: שם, מוצר או תחום"
          autoComplete="off"
        />
        <label className="people-field-select">
          <span>תחום:</span>
          <select value={i} onChange={(v) => setI(v.target.value)}>
            <option value="">כל התחומים ({peopleByStage.length})</option>
            {d.map((v) => (
              <option value={v} key={v}>
                {v}
                {" ("}
                {peopleByStage.filter((g) => g.field === v).length})
              </option>
            ))}
          </select>
        </label>
        <CountryPicker value={l} onChange={setL} />
        <a className="people-print people-gallery-link" href={routes.gallery}>
          🏛️ תצוגת במה: מומחה אחד בכל פעם
        </a>
        <button
          type="button"
          className="people-print"
          onClick={() => window.print()}
        >
          🖨️ הדפסה / שמירה כ־PDF
        </button>
      </div>
      {[...new Set(p.map((v) => v.stage))].map((v) => (
        <section className="pp-stage" aria-labelledby={`stage-${v}`} key={v}>
          <h2 id={`stage-${v}`} className="pp-stage-h">
            <span className="pp-stage-num">
              {"שלב "}
              <bdi>{v}</bdi>
            </span>
            <span aria-hidden>{stages[v]?.icon}</span> {stages[v]?.name}
          </h2>
          <ul className="people-grid">
            {p
              .filter((g) => g.stage === v)
              .map((g) => (
                <li className="pp-card" key={g.name}>
                  <div className="pp-head">
                    <PersonFace p={g} />
                    <div>
                      <h2 className="pp-name">
                        {g.nameHe}{" "}
                        {g.countries.map((S) => (
                          <Flag code={S.code} he={S.he} key={S.code} />
                        ))}
                      </h2>
                      <p className="pp-en">
                        <bdi dir="ltr">{g.name}</bdi>
                      </p>
                      {g.field && <span className="pp-field">{g.field}</span>}
                    </div>
                  </div>
                  <p className="pp-bio">{g.bio}</p>
                  <div className="pp-process">
                    <h3>התפקיד בתהליך הפיתוח</h3>
                    <p>{g.process}</p>
                  </div>
                  <h3 className="pp-what-h">מה פיתח</h3>
                  <ul className="pp-what">
                    {g.what.map((S, y) => (
                      <li key={y}>
                        {S.type === "concept" && S.id ? (
                          <a href={routes.concept(S.id)}>
                            <bdi>{S.label}</bdi>
                          </a>
                        ) : (
                          <bdi dir="ltr" className="pp-alt">
                            {S.label}
                          </bdi>
                        )}
                        {S.type === "alt" && (
                          <span className="pp-tag">מתחרה</span>
                        )}
                        <Purpose w={S} className="pp-purpose" />
                        {S.role && <span className="pp-role">{S.role}</span>}
                      </li>
                    ))}
                  </ul>
                  <div className="pp-foot">
                    <a href={g.wiki} target="_blank" rel="noreferrer">
                      {wikiLabel(g)}
                    </a>
                    {g.photo && (
                      <a
                        className="pp-credit"
                        href={g.photo.source}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {"צילום: "}
                        <bdi dir="ltr">
                          {g.photo.credit}
                          {", "}
                          {g.photo.license}
                        </bdi>
                      </a>
                    )}
                  </div>
                </li>
              ))}
          </ul>
        </section>
      ))}
      <div className="pp-print" aria-hidden>
        {Array.from(
          {
            length: Math.ceil(p.length / PAGE_SIZE),
          },
          (v, g) => p.slice(g * PAGE_SIZE, g * PAGE_SIZE + PAGE_SIZE),
        ).map((v, g, S) => (
          <section className="pp-print-page" key={g}>
            <header className="pp-print-head">
              <strong>מי עומד מאחורי הרעיונות</strong>
              <span>
                {"לפי סדר תהליך הפיתוח · "}
                <bdi>{v.length}</bdi>
                {" אנשים"}
                {S.length > 1 && (
                  <>
                    {" · חלק "}
                    <bdi>{g + 1}</bdi>
                  </>
                )}
              </span>
            </header>
            <ol className="pp-print-grid">
              {v.map((y) => (
                <li key={y.name}>
                  <div className="pr-side">
                    <PersonFace p={y} />
                    <span className="pr-stage-num">
                      {"שלב "}
                      <bdi>{y.stage}</bdi>
                    </span>
                  </div>
                  <div className="pr-body">
                    <p className="pr-name">
                      {y.nameHe}{" "}
                      {y.countries.map((k) => (
                        <Flag code={k.code} he={k.he} key={k.code} />
                      ))}{" "}
                      <bdi dir="ltr">{y.name}</bdi>
                      <span className="pr-meta">
                        {" "}
                        {"· "}
                        {stages[y.stage]?.name}
                        {y.field && (
                          <>
                            {" · "}
                            {y.field}
                          </>
                        )}
                        {y.countries.length > 0 && (
                          <>
                            {" · "}
                            {y.countries.map((k) => k.he).join(", ")}
                          </>
                        )}
                      </span>
                    </p>
                    <p className="pr-bio">{y.bio}</p>
                    <p className="pr-process">
                      <b>{"התפקיד בתהליך הפיתוח: "}</b>
                      {y.process}
                    </p>
                    <p className="pr-what">
                      <b>{"מה פיתח: "}</b>
                      {y.what.map((k, x) => (
                        <span className="pr-what-item" key={x}>
                          <bdi className="pr-what-name">{k.label}</bdi>
                          {k.type === "alt" && " (מתחרה)"}
                          {": "}
                          <Purpose w={k} className="pr-purpose" />
                          {k.role && <span className="pr-role"> {k.role}</span>}
                        </span>
                      ))}
                    </p>
                    <p className="pr-foot">
                      <a href={y.wiki}>
                        {wikiLabel(y).replace(" ↗", "")}
                        {": "}
                        <bdi dir="ltr">{siteName(y.wiki)}</bdi>
                      </a>
                      {y.photo && (
                        <span className="pr-credit">
                          {" "}
                          {"· צילום: "}
                          <bdi dir="ltr">
                            {y.photo.credit}
                            {", "}
                            {y.photo.license}
                          </bdi>
                        </span>
                      )}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
      {p.length === 0 && <p className="lead">לא נמצא מומחה כזה.</p>}
    </div>
  );
}
