import * as React from "react";

export const residentChapters = [
  {
    at: 1,
    chip: "פתיחה",
    title: "מה נלמד",
  },
  {
    at: 10,
    chip: "שלב 1",
    title: "כניסה לפעולה",
  },
  {
    at: 26.5,
    chip: "שלב 2",
    title: "מילוי הטופס",
  },
  {
    at: 78.4,
    chip: "שלב 3",
    title: "האישור שהופק",
  },
  {
    at: 99.3,
    chip: "שלב 4",
    title: "החרגות: מתי האישור לא יופק",
  },
  {
    at: 136.9,
    chip: "סיום",
    title: "סיכום",
  },
];

export const formatResidentTime = (o) =>
  `${Math.floor(o / 60)}:${String(Math.floor(o % 60)).padStart(2, "0")}`;

export function ResidentPage() {
  const ORef = React.useRef(null);
  const [e, setE] = React.useState(0);
  React.useEffect(() => {
    document.title = "הדרכה: אישור תושב לרשות המיסים · טכנולוגיה בגובה העיניים";
  }, []);
  const r = residentChapters.reduce((c, d, m) => (e >= d.at ? m : c), 0);
  const l = (c) => {
    const o_current = ORef.current;
    if (o_current) {
      o_current.currentTime = c;
      o_current.play();
    }
  };
  return (
    <div className="container page film-page">
      <p className="sol-eyebrow">סרטון הדרכה · Muni</p>
      <h1>אישור תושב לרשות המיסים</h1>
      <p className="film-lead">
        איך מפיקים את האישור באתר הרשות, צעד אחר צעד, איך הוא נראה, ומתי הוא לא
        יופק. כ־2.5 דקות.
      </p>
      <div className="film-grid">
        <video
          ref={ORef}
          className="film-video"
          controls
          preload="metadata"
          playsInline
          poster="/video/resident-tax.jpg"
          src="/video/resident-tax.mp4"
          onTimeUpdate={(c) => setE(c.currentTarget.currentTime)}
        />
        <ol className="film-chapters" aria-label="פרקי הסרטון">
          {residentChapters.map((c, d) => (
            <li key={c.at}>
              <button
                type="button"
                className={d === r ? "on" : ""}
                aria-current={d === r ? "step" : undefined}
                onClick={() => l(c.at)}
              >
                <span className="film-time">{formatResidentTime(c.at)}</span>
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
          href="/video/resident-tax.mp4"
          download="אישור-תושב-לרשות-המיסים.mp4"
        >
          ⬇ הורדת הסרטון (MP4, ‏8MB)
        </a>
      </p>
      <p className="sol-also">
        הפרטים האישיים שמופיעים בסרטון הם פרטי דוגמה. כללי ההחרגה משתנים מרשות
        לרשות.
      </p>
    </div>
  );
}
