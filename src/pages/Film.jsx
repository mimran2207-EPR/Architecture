import * as React from "react";
import { routes } from "../router.js";

export const filmChapters = [
  {
    at: 0.9,
    chip: "IdentityService · V2",
    title: "Login באמצעות OTP",
  },
  {
    at: 13.6,
    chip: "הרכיבים",
    title: "מי מדבר עם מי",
  },
  {
    at: 35.1,
    chip: "תנאי מקדים",
    title: "Service JWT ל-BFF",
  },
  {
    at: 45.8,
    chip: "שלב 1 מתוך 10",
    title: "בקשת Login",
  },
  {
    at: 59.9,
    chip: "שלב 2 מתוך 10",
    title: "LoginAttempt",
  },
  {
    at: 84.2,
    chip: "שלב 3 מתוך 10",
    title: "ערוץ המשלוח",
  },
  {
    at: 95.2,
    chip: "שלב 4 מתוך 10",
    title: "OTP Challenge",
  },
  {
    at: 124.5,
    chip: "שלב 5 מתוך 10",
    title: "משלוח הקוד",
  },
  {
    at: 136.7,
    chip: "שלב 6 מתוך 10",
    title: "אימות הקוד",
  },
  {
    at: 149.7,
    chip: "שלבים 7–8 מתוך 10",
    title: "בחירת Tenant",
  },
  {
    at: 165.1,
    chip: "שלב 9 מתוך 10",
    title: "Session + User JWT",
  },
  {
    at: 178.8,
    chip: "שלב 10 מתוך 10",
    title: "Session Cookie",
  },
  {
    at: 189.7,
    chip: "Access Token פנימי",
    title: "מבנה User JWT",
  },
  {
    at: 203.3,
    chip: "אחרי ה-Login",
    title: "בקשה עסקית",
  },
  {
    at: 229,
    chip: "סיכום",
    title: "מה נשמר איפה",
  },
];

export const formatTime = (o) =>
  `${Math.floor(o / 60)}:${String(Math.floor(o % 60)).padStart(2, "0")}`;

export function FilmPage() {
  const ORef = React.useRef(null);
  const [e, setE] = React.useState(0);
  React.useEffect(() => {
    document.title = "סרטון: Login באמצעות OTP · טכנולוגיה בגובה העיניים";
  }, []);
  const r = filmChapters.reduce((c, d, m) => (e >= d.at ? m : c), 0);
  const l = (c) => {
    const o_current = ORef.current;
    if (o_current) {
      o_current.currentTime = c;
      o_current.play();
    }
  };
  return (
    <div className="container page film-page">
      <p className="sol-eyebrow">
        סרטון לארכיטקטים, לפי מסמך V2 (טיוטת הצעה), פרקים 6–7
      </p>
      <h1>Login באמצעות OTP, מקצה לקצה</h1>
      <p className="film-lead">
        Angular, ‏BFF, ‏IdentityService, ‏Redis ו־JWT: מי מדבר עם מי, ואיזה
        Token עובר איפה. כ־4 דקות.
      </p>
      <div className="film-grid">
        <video
          ref={ORef}
          className="film-video"
          controls
          preload="metadata"
          playsInline
          poster="/video/login-otp-arch.jpg"
          src="/video/login-otp-arch.mp4"
          onTimeUpdate={(c) => setE(c.currentTarget.currentTime)}
        />
        <ol className="film-chapters" aria-label="פרקי הסרטון">
          {filmChapters.map((c, d) => (
            <li key={c.at}>
              <button
                type="button"
                className={d === r ? "on" : ""}
                aria-current={d === r ? "step" : undefined}
                onClick={() => l(c.at)}
              >
                <span className="film-time">{formatTime(c.at)}</span>
                <span>
                  <small>{c.chip}</small>
                  {c.title}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <p className="film-download">
        <a
          className="film-download-btn"
          href="/video/login-otp-arch.mp4"
          download="Login-OTP-ארכיטקטורה.mp4"
        >
          ⬇ הורדת הסרטון (MP4, ‏23MB)
        </a>
      </p>
      <p className="sol-also">
        {"רוצים לעצור על כל רכיב ולסובב את הבמה? "}
        <a href={routes.explore}>להדמיה התלת־ממדית</a>.{" "}
        {"רוצים לעבור על אותם שלבים בקצב שלכם? "}
        <a href={routes.solution}>לדף הפתרון</a>
        {". המסע הרחב, מהכניסה לאתר ועד הקבלה: "}
        <a href={routes.journey}>לסרטון המסע</a>.
      </p>
    </div>
  );
}
