import * as React from "react";
import { categoryById, firstSentence } from "../data/content.js";
import { statusById, statusLabels } from "../pages/solution/solutionData.js";
import { routes } from "../router.js";
import { Icon } from "./Icon.jsx";

export function Breadcrumbs({ items }) {
  return (
    <nav aria-label="איפה אני נמצא" className="crumbs">
      <ol>
        {items.map((item) => (
          <li key={item.label}>
            {item.to ? <a href={item.to}>{item.label}</a> : <span aria-current="page">{item.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageHead({ title, lead, children }) {
  return (
    <header className="page-head">
      <h1>{title}</h1>
      {lead && <p className="lead">{lead}</p>}
      {children}
    </header>
  );
}

/** The emoji "scene" each concept carries as its metaphor illustration. */
export function Scene({ scene, alt, small = false }) {
  return (
    <div className={`scene ${small ? "sm" : ""}`} role={alt ? "img" : undefined} aria-label={alt || undefined} aria-hidden={alt ? undefined : true}>
      {scene.map((item, i) => (
        <span aria-hidden="true" key={i}>
          {item}
        </span>
      ))}
    </div>
  );
}

export function Term({ concept }) {
  return (
    <span className="term">
      <bdi dir="ltr">{concept.term}</bdi>
    </span>
  );
}

/** Splits "המסכים בדפדפן (Angular)" so the Latin term reads left-to-right. */
export function TechText({ text }) {
  const match = /^(.*?)\s*\(([^()]*[A-Za-z][^()]*)\)\s*$/.exec(text);
  if (!match) return text;
  return (
    <>
      {match[1]} <bdi dir="ltr">{match[2]}</bdi>
    </>
  );
}

/** The site's signature: every concept as "in the world" ↔ "in our system". */
export function Translation({ pairs, compact = false }) {
  return (
    <div>
      {!compact && (
        <div className="xlate-head" aria-hidden="true">
          <span>בעולם</span>
          <span />
          <span>אצלנו במערכת</span>
        </div>
      )}
      <ul className="xlate">
        {pairs.map((pair) => (
          <li key={pair.real}>
            <span className="xl-world">
              <span className="sr-only">בעולם: </span>
              {pair.real}
            </span>
            <span className="xl-join" aria-hidden="true">
              <span>זה</span>
            </span>
            <span className="xl-tech">
              <span className="sr-only">אצלנו במערכת: </span>
              <TechText text={pair.tech} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ConceptCard({ concept, seen }) {
  return (
    <a className="c-card" href={routes.concept(concept.id)}>
      <strong>{concept.name}</strong>
      <Term concept={concept} />
      <p>{firstSentence(concept)}</p>
      {seen && <span className="seen">✓ קראת</span>}
    </a>
  );
}

export function V2Status({ id }) {
  const status = statusById[id];
  if (!status) return null;
  return (
    <p className={`status s-${status.state}`}>
      <b>{statusLabels[status.state]}</b>
      <span>{status.note}</span>
      <a href={`${routes.solution}?c=6`}>לפי מסמך V2</a>
    </p>
  );
}

export function CategoryLink({ id }) {
  const category = categoryById.get(id);
  if (!category) return null;
  return (
    <a className="cat-link" href={routes.category(category.id)}>
      {category.name}
    </a>
  );
}

export function NotFound() {
  return (
    <div className="wrap page">
      <h1>לא מצאנו את הדף הזה</h1>
      <p className="lead">זה קורה. אפשר לחזור לדף הבית או לחפש מושג.</p>
      <a className="btn btn-primary" href={routes.home}>
        לדף הבית
        <Icon name="arrow" />
      </a>
    </div>
  );
}

export function useDocumentTitle(title) {
  React.useEffect(() => {
    document.title = title ? `${title} · טכנולוגיה בגובה העיניים` : "טכנולוגיה בגובה העיניים";
  }, [title]);
}
