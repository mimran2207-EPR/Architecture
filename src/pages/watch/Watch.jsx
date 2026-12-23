import { PageHead, useDocumentTitle } from "../../components/ui.jsx";
import { routes } from "../../router.js";

const items = [
  {
    href: routes.iyur,
    img: "/thumbs/iyur.jpg",
    title: "המערכת בתוך מנעול",
    text: "איור תלת־ממדי של מערכת הגבייה העירונית: 9 רכיבים והקשרים ביניהם.",
    meta: "איור אינטראקטיבי",
    big: true,
  },
  {
    href: routes.journey,
    img: "/thumbs/journey.jpg",
    title: "סרטון המסע",
    text: "מהרגע שתושבת נכנסת לאתר ועד שהקבלה מגיעה לטלפון. בתלת־ממד, עם הקראה.",
    meta: "סרטון אינטראקטיבי",
    big: true,
  },
  {
    href: routes.explore,
    img: "/thumbs/explore.jpg",
    title: "הדמיה 3D של הכניסה",
    text: "Login באמצעות OTP. עוצרים על כל רכיב ומסובבים את הבמה.",
    meta: "הדמיה",
  },
  {
    href: routes.film,
    img: "/video/login-otp-arch.jpg",
    title: "Login לארכיטקטים",
    text: "BFF, ‏IdentityService, ‏Redis ו־JWT: מי מדבר עם מי.",
    meta: "סרטון · כ־4 דקות",
  },
  {
    href: routes.resident,
    img: "/video/resident-tax.jpg",
    title: "אישור תושב לרשות המיסים",
    text: "איך מפיקים את האישור, צעד אחר צעד, ומתי הוא לא יופק.",
    meta: "סרטון הדרכה · כ־2.5 דקות",
  },
];

export function WatchPage() {
  useDocumentTitle("לראות");
  return (
    <div className="wrap page">
      <PageHead title="לראות את המערכת" lead="אותו פתרון, בתמונה: איור, הדמיה וסרטונים. כל אחד מהם עומד בפני עצמו." />
      <ul className="watch-grid">
        {items.map((item) => (
          <li key={item.href} className={item.big ? "big" : undefined}>
            <a className="watch-card" href={item.href}>
              <span className="art">
                <img src={item.img} alt="" width="640" height="360" loading="lazy" />
              </span>
              <span className="body">
                <span className="meta">{item.meta}</span>
                <h2>{item.title}</h2>
                <p>{item.text}</p>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
