import { Breadcrumbs, ConceptTile, NotFound } from "../components/Layout.jsx";
import { categoryById, conceptsInCategory } from "../data/content.js";
import { routes } from "../router.js";

export function CategoryPage({ id }) {
  const e = categoryById.get(id);
  if (!e) {
    return <NotFound />;
  }
  const i = conceptsInCategory(id);
  return (
    <div className="container page">
      <Breadcrumbs
        items={[
          {
            label: "דף הבית",
            to: routes.home,
          },
          {
            label: e.name,
          },
        ]}
      />
      <header className="page-head">
        <span className="page-icon" aria-hidden>
          {e.icon}
        </span>
        <div>
          <h1>{e.name}</h1>
          <p className="lead">{e.blurb}</p>
        </div>
      </header>
      <ul className="tile-grid">
        {i.map((r) => (
          <li key={r.id}>
            <ConceptTile c={r} />
          </li>
        ))}
      </ul>
    </div>
  );
}
