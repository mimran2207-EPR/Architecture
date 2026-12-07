import { Breadcrumbs, ConceptCard, NotFound, PageHead, useDocumentTitle } from "../components/ui.jsx";
import { categories, categoryById, conceptsInCategory } from "../data/content.js";
import { routes } from "../router.js";
import { useSeenConcepts } from "../storage.js";

export function CategoryPage({ id }) {
  const category = categoryById.get(id);
  const [seen] = useSeenConcepts();
  useDocumentTitle(category?.name);
  if (!category) return <NotFound />;
  const list = conceptsInCategory(id);
  const read = list.filter((c) => seen.has(c.id)).length;
  return (
    <div className="wrap page">
      <Breadcrumbs items={[{ label: "כל הנושאים", to: routes.topics }, { label: category.name }]} />
      <nav className="cat-tabs" aria-label="נושאים">
        {categories.map((c) => (
          <a key={c.id} href={routes.category(c.id)} aria-current={c.id === id ? "page" : undefined}>
            {c.name}
          </a>
        ))}
      </nav>
      <PageHead title={category.name} lead={category.blurb}>
        <p className="muted" style={{ marginTop: 8, fontSize: "0.98rem" }}>
          {list.length} מושגים{read > 0 && ` · קראת ${read}`}
        </p>
      </PageHead>
      <ul className="card-grid">
        {list.map((c) => (
          <li key={c.id}>
            <ConceptCard concept={c} seen={seen.has(c.id)} />
          </li>
        ))}
      </ul>
    </div>
  );
}
