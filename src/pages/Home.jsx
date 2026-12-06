import { Search } from "../components/Search.jsx";
import { categories, conceptsInCategory } from "../data/content.js";
import { routes } from "../router.js";

export function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <p className="kicker">טכנולוגיה בגובה העיניים</p>
          <h1>אין שאלות טיפשיות.</h1>
          <p className="lead">
            כל המושגים של פתרון ה־WEB החדש, מהעקרונות ועד הפריסה בענן. כל מושג
            מוסבר דרך דוגמה מהחיים, ואז מראים איפה הוא יושב אצלנו.
          </p>
          <Search />
        </div>
      </section>
      <div className="container">
        <section
          aria-labelledby="categories-title"
          id="categories"
          className="block"
        >
          <h2 id="categories-title" className="block-title">
            במה נתחיל?
          </h2>
          <ul className="cat-grid">
            {categories.map((o) => (
              <li key={o.id}>
                <a className="cat-tile" href={routes.category(o.id)}>
                  <span className="cat-icon" aria-hidden>
                    {o.icon}
                  </span>
                  <span className="cat-name">{o.name}</span>
                  <span className="cat-blurb">{o.blurb}</span>
                  <span className="cat-count">
                    {conceptsInCategory(o.id).length}
                    {" מושגים"}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
        <section className="block promo-grid" aria-label="דרכים נוספות ללמוד">
          <a className="promo" href={routes.path}>
            <span className="promo-icon" aria-hidden>
              🧭
            </span>
            <span>
              <strong>מסלול למתחילים</strong>
              <span>עשרה מושגים שנותנים את התמונה הגדולה של המערכת החדשה.</span>
            </span>
          </a>
          <a className="promo" href={routes.glossary}>
            <span className="promo-icon" aria-hidden>
              📖
            </span>
            <span>
              <strong>מילון מהיר</strong>
              <span>כל המושגים לפי סדר האלף־בית, כל אחד במשפט אחד.</span>
            </span>
          </a>
        </section>
      </div>
    </>
  );
}
