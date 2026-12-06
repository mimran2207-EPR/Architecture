import inventorsData from "../data/inventors.json";
import makersData from "../data/makers.json";
import { findMakers } from "./makers.jsx";

export const inventors = inventorsData;

export const inventorFor = (o) => inventors[o];

export const wikiPhrase = (o) =>
  o.wikiKind === "he"
    ? "בוויקיפדיה"
    : o.wikiKind === "en"
      ? "בוויקיפדיה (באנגלית)"
      : "באתר האישי";

export const wikiLinkLabel = (o) =>
  o.wikiKind === "he"
    ? "ויקיפדיה בעברית ↗"
    : o.wikiKind === "en"
      ? "ויקיפדיה באנגלית ↗"
      : "אתר אישי ↗";

export const wikiUrl = (o) => o.wiki;

export function InventorFace({ p }) {
  return p.photo ? (
    <img className="inv-face" src={`people/${p.photo.file}.jpg`} alt={p.name} />
  ) : (
    <svg
      className="inv-face"
      viewBox="0 0 64 64"
      role="img"
      aria-label={p.name}
    >
      <defs>
        <linearGradient id="inv-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2dd4bf" />
          <stop offset="1" stopColor="#8b5cf6" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" fill="url(#inv-g)" />
      <circle cx="32" cy="25" r="11" fill="#fff" opacity="0.92" />
      <path
        d="M10 62c2-13 11-20 22-20s20 7 22 20z"
        fill="#fff"
        opacity="0.92"
      />
    </svg>
  );
}

export const InventorCredit = ({ p }) =>
  p.photo ? (
    <a
      className="inv-credit"
      href={p.photo.source}
      target="_blank"
      rel="noreferrer"
    >
      {"צילום: "}
      <bdi dir="ltr">
        {p.photo.credit}
        {", "}
        {p.photo.license}
      </bdi>
    </a>
  ) : null;

export function InventorCard({ id }) {
  const e = inventorFor(id);
  return e ? (
    <aside className="inv-card" aria-label="מי עומד מאחורי הרעיון">
      <InventorFace p={e} />
      <div className="inv-body">
        <p className="inv-kicker">מי עומד מאחורי הרעיון</p>
        <p className="inv-name">{e.nameHe}</p>
        <p className="inv-en">
          <bdi dir="ltr">{e.name}</bdi>
        </p>
        <p className="inv-role">{e.role}</p>
        <a
          className="inv-link"
          href={wikiUrl(e)}
          target="_blank"
          rel="noreferrer"
        >
          {"לקריאה "}
          {wikiPhrase(e)}
          {" ↗"}
        </a>
        <InventorCredit p={e} />
      </div>
    </aside>
  ) : null;
}

export function InventorBadge({ id, small }) {
  const i = inventorFor(id);
  return i ? (
    <a
      className={`inv-badge ${small ? "small" : ""}`}
      href={wikiUrl(i)}
      target="_blank"
      rel="noreferrer"
      title={`${i.nameHe}: ${i.role}`}
    >
      <InventorFace p={i} />
      <span className="inv-badge-name">{i.nameHe}</span>
      {!small && <span className="inv-badge-link">{wikiLinkLabel(i)}</span>}
    </a>
  ) : null;
}

export function InventorMini({ id }) {
  const e = inventorFor(id);
  return e ? (
    <span className="inv-mini">
      <InventorFace p={e} />
      <span className="inv-mini-text">
        <span className="inv-name">{e.nameHe}</span>
        <a
          className="inv-link"
          href={wikiUrl(e)}
          target="_blank"
          rel="noreferrer"
        >
          {wikiLinkLabel(e)}
        </a>
      </span>
    </span>
  ) : null;
}

export function InventorPhotoCredits({ ids }) {
  const e = new Set();
  const i = ids
    .map(inventorFor)
    .filter((r) => !!r?.photo && !e.has(r.name) && !!e.add(r.name));
  return i.length ? (
    <p className="photo-credit">
      {i.map((r) => (
        <a href={r.photo.source} target="_blank" rel="noreferrer" key={r.name}>
          <bdi dir="ltr">
            {r.name}
            {": "}
            {r.photo.credit}
            {", "}
            {r.photo.license}
          </bdi>
        </a>
      ))}
    </p>
  ) : null;
}

export const makers = makersData;

export function AlternativeMaker({ name }) {
  const p1_o = makers[name];
  if (!p1_o) {
    return null;
  }
  if (p1_o.kind === "none" || !p1_o.name || !p1_o.wiki) {
    return (
      <p className="alt-maker none">
        <span className="alt-maker-kicker">מי פיתח:</span>
        {" רעיון מקובל בתעשייה, בלי ממציא אחד מוכר"}
      </p>
    );
  }
  const i = {
    name: p1_o.name,
    nameHe: p1_o.nameHe ?? p1_o.name,
    role: p1_o.role ?? "",
    wiki: p1_o.wiki,
    wikiKind: p1_o.wikiKind ?? "en",
    photo: p1_o.photo ?? null,
  };
  const r =
    p1_o.kind === "company"
      ? findMakers(p1_o.name, 1).find((l) => l.logo)
      : undefined;
  return (
    <div className="alt-maker">
      {p1_o.kind === "company" ? (
        r ? (
          <img
            className="inv-face logo"
            src={`company/${r.slug}.svg`}
            alt={p1_o.name}
          />
        ) : (
          <span className="inv-face logo letters" aria-hidden>
            {p1_o.name.slice(0, 2)}
          </span>
        )
      ) : (
        <InventorFace p={i} />
      )}
      <span className="alt-maker-text">
        <span className="alt-maker-kicker">
          {p1_o.kind === "company" ? "החברה שפיתחה" : "מי פיתח"}
        </span>
        <b>{i.nameHe}</b>
        {i.role && <span className="alt-maker-role">{i.role}</span>}
        <a className="inv-link" href={i.wiki} target="_blank" rel="noreferrer">
          {wikiLinkLabel(i)}
        </a>
        <InventorCredit p={i} />
      </span>
    </div>
  );
}
