import { Icon } from "../../components/Icon.jsx";
import { useDocumentTitle } from "../../components/ui.jsx";

// The 3D lock is a standalone page in public/iyur/ (three.js),
// framed here so its WebGL and styles stay separate from the rest of the site.
export function IyurPage() {
  useDocumentTitle("איור: המערכת בתוך מנעול");
  return (
    <div className="frame-page">
      <div className="wrap frame-head">
        <div>
          <h1>מערכת הגבייה העירונית, בתוך מנעול</h1>
          <p>
            תשעת הרכיבים של המערכת בתוך מנעול אחד. לוחצים על המנעול כדי לפתוח את מפת הגישה והתלויות, ועל כל רכיב כדי
            לראות את הפרטים ואת הקשרים שלו.
          </p>
        </div>
        <a className="btn" href="./iyur/" target="_blank" rel="noopener">
          <Icon name="expand" />
          פתיחה במסך מלא
          <span className="sr-only"> (נפתח בלשונית חדשה)</span>
        </a>
      </div>
      <iframe className="iyur-frame" src="./iyur/" title="איור תלת־ממד: המנעול שבתוכו תשעת רכיבי מערכת הגבייה" allow="fullscreen" />
    </div>
  );
}
