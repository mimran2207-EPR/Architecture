import * as React from "react";
import { Icon } from "../../components/Icon.jsx";
import { Breadcrumbs, useDocumentTitle } from "../../components/ui.jsx";
import { routes } from "../../router.js";

const formatTime = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

const filmChapters = [
  { at: 0.9, chip: "IdentityService · V2", title: "Login באמצעות OTP" },
  { at: 13.6, chip: "הרכיבים", title: "מי מדבר עם מי" },
  { at: 35.1, chip: "תנאי מקדים", title: "Service JWT ל-BFF" },
  { at: 45.8, chip: "שלב 1 מתוך 10", title: "בקשת Login" },
  { at: 59.9, chip: "שלב 2 מתוך 10", title: "LoginAttempt" },
  { at: 84.2, chip: "שלב 3 מתוך 10", title: "ערוץ המשלוח" },
  { at: 95.2, chip: "שלב 4 מתוך 10", title: "OTP Challenge" },
  { at: 124.5, chip: "שלב 5 מתוך 10", title: "משלוח הקוד" },
  { at: 136.7, chip: "שלב 6 מתוך 10", title: "אימות הקוד" },
  { at: 149.7, chip: "שלבים 7–8 מתוך 10", title: "בחירת Tenant" },
  { at: 165.1, chip: "שלב 9 מתוך 10", title: "Session + User JWT" },
  { at: 178.8, chip: "שלב 10 מתוך 10", title: "Session Cookie" },
  { at: 189.7, chip: "Access Token פנימי", title: "מבנה User JWT" },
  { at: 203.3, chip: "אחרי ה-Login", title: "בקשה עסקית" },
  { at: 229, chip: "סיכום", title: "מה נשמר איפה" },
];

const residentChapters = [
  { at: 1, chip: "פתיחה", title: "מה נלמד" },
  { at: 10, chip: "שלב 1", title: "כניסה לפעולה" },
  { at: 26.5, chip: "שלב 2", title: "מילוי הטופס" },
  { at: 78.4, chip: "שלב 3", title: "האישור שהופק" },
  { at: 99.3, chip: "שלב 4", title: "החרגות: מתי האישור לא יופק" },
  { at: 136.9, chip: "סיום", title: "סיכום" },
];

function VideoPage({ eyebrow, title, lead, src, poster, chapters, download, downloadLabel, children }) {
  useDocumentTitle(title);
  const videoRef = React.useRef(null);
  const [time, setTime] = React.useState(0);
  const current = chapters.reduce((acc, c, i) => (time >= c.at ? i : acc), 0);
  const seek = (at) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = at;
    v.play().catch(() => {});
  };
  return (
    <div className="wrap page">
      <Breadcrumbs items={[{ label: "לראות", to: routes.watch }, { label: title }]} />
      <header className="page-head">
        <p className="muted" style={{ marginBottom: 6 }}>
          {eyebrow}
        </p>
        <h1>{title}</h1>
        <p className="lead">{lead}</p>
      </header>
      <div className="video-grid">
        <video
          ref={videoRef}
          controls
          preload="metadata"
          playsInline
          poster={poster}
          src={src}
          width="1280"
          height="720"
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        />
        <ol className="chapter-list" aria-label="פרקי הסרטון">
          {chapters.map((c, i) => (
            <li key={c.at}>
              <button type="button" aria-current={i === current ? "step" : undefined} onClick={() => seek(c.at)}>
                <span className="t">{formatTime(c.at)}</span>
                <span>
                  <small>{c.chip}</small>
                  {c.title}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <p style={{ marginTop: 16 }}>
        <a className="btn" href={src} download={download}>
          <Icon name="download" />
          {downloadLabel}
        </a>
      </p>
      {children && <div className="also">{children}</div>}
    </div>
  );
}

export function FilmPage() {
  return (
    <VideoPage
      eyebrow="סרטון לארכיטקטים, לפי מסמך V2 (טיוטת הצעה), פרקים 6–7"
      title="Login באמצעות OTP, מקצה לקצה"
      lead="Angular, ‏BFF, ‏IdentityService, ‏Redis ו־JWT: מי מדבר עם מי, ואיזה Token עובר איפה. כ־4 דקות."
      src="/video/login-otp-arch.mp4"
      poster="/video/login-otp-arch.jpg"
      chapters={filmChapters}
      download="Login-OTP-ארכיטקטורה.mp4"
      downloadLabel="הורדת הסרטון (MP4, ‏23MB)"
    >
      רוצים לעצור על כל רכיב ולסובב את הבמה? <a href={routes.explore}>להדמיה התלת־ממדית</a>. רוצים לעבור על אותם שלבים בקצב שלכם?{" "}
      <a href={`${routes.solution}?c=2`}>לתהליך בדף הפתרון</a>. המסע הרחב, מהכניסה לאתר ועד הקבלה:{" "}
      <a href={routes.journey}>לסרטון המסע</a>.
    </VideoPage>
  );
}

export function ResidentPage() {
  return (
    <VideoPage
      eyebrow="סרטון הדרכה · Muni"
      title="אישור תושב לרשות המיסים"
      lead="איך מפיקים את האישור באתר הרשות, צעד אחר צעד, איך הוא נראה, ומתי הוא לא יופק. כ־2.5 דקות."
      src="/video/resident-tax.mp4"
      poster="/video/resident-tax.jpg"
      chapters={residentChapters}
      download="אישור-תושב-לרשות-המיסים.mp4"
      downloadLabel="הורדת הסרטון (MP4, ‏8MB)"
    >
      הפרטים האישיים שמופיעים בסרטון הם פרטי דוגמה. כללי ההחרגה משתנים מרשות לרשות.
    </VideoPage>
  );
}
