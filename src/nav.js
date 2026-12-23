import { routes } from "./router.js";

// The site map, shared by the header, the mobile menu and the footer.
export const navGroups = [
  {
    id: "solution",
    label: "הפתרון",
    href: routes.solution,
    pages: ["solution"],
  },
  {
    id: "learn",
    label: "ללמוד",
    pages: ["focus", "learn", "topics", "category", "concept", "path", "glossary"],
    links: [
      { page: "focus", href: routes.focus, title: "לימוד מושגים", text: "מושג אחד בכל פעם, בצעדים קטנים ובקצב שלך." },
      { page: "topics", href: routes.topics, title: "כל הנושאים", text: "150 מושגים, מסודרים ב־10 נושאים." },
      { page: "path", href: routes.path, title: "מסלול למתחילים", text: "עשרה מושגים שנותנים את התמונה הגדולה." },
      { page: "glossary", href: routes.glossary, title: "מילון מהיר", text: "כל המושגים, כל אחד במשפט אחד." },
    ],
  },
  {
    id: "watch",
    label: "לראות",
    pages: ["watch", "iyur", "explore", "journey", "film", "resident"],
    links: [
      { page: "iyur", href: routes.iyur, title: "איור: המערכת בתוך מנעול", text: "מפת הגבייה העירונית: 9 רכיבים בתלת־ממד." },
      { page: "explore", href: routes.explore, title: "הדמיה 3D של הכניסה", text: "Login באמצעות OTP, רכיב אחרי רכיב." },
      { page: "journey", href: routes.journey, title: "סרטון המסע", text: "מהכניסה לאתר ועד שהקבלה מגיעה לטלפון." },
      { page: "film", href: routes.film, title: "סרטון Login לארכיטקטים", text: "BFF, ‏JWT ו־Redis, בכ־4 דקות." },
      { page: "resident", href: routes.resident, title: "הדרכה: אישור תושב", text: "איך מפיקים אישור תושב לרשות המיסים." },
    ],
  },
  {
    id: "people",
    label: "האנשים",
    pages: ["people", "gallery"],
    links: [
      { page: "people", href: routes.people, title: "חוברת המומחים", text: "חוברת לדפדוף: דף לכל מומחה ולמה שפיתח." },
      { page: "gallery", href: routes.gallery, title: "האנשים שבנו את העתיד", text: "מוזיאון של הממציאים, פרק אחרי פרק." },
    ],
  },
];

export const groupForPage = (page) => navGroups.find((g) => g.pages.includes(page))?.id;
