import { Icon } from "../../components/Icon.jsx";
import { useDocumentTitle } from "../../components/ui.jsx";

// The 3D lock is a standalone page in public/iyur/ (three.js + a Blender model),
// framed here so its WebGL and styles stay separate from the rest of the site.
export function IyurPage() {
  useDocumentTitle("איור: המערכת בתוך מנעול");
  return (
    <div className="frame-page">
      <div className="wrap frame-head">
        <div>
          <h1>המערכת כולה, בתוך מנעול</h1>
          <p>
            15 הרכיבים של הפתרון בתוך מנעול אחד. לוחצים על המנעול כדי לפתוח אותו, ועל כל רכיב כדי לראות ממה הוא בנוי. הנברשת היא
            ליבת הזהות, ואפשר לפרק גם אותה קומה אחר קומה.
          </p>
        </div>
        <a className="btn" href="./iyur/" target="_blank" rel="noopener">
          <Icon name="expand" />
          פתיחה במסך מלא
          <span className="sr-only"> (נפתח בלשונית חדשה)</span>
        </a>
      </div>
      <iframe className="iyur-frame" src="./iyur/" title="איור תלת־ממד: המנעול שבתוכו 15 רכיבי המערכת" allow="fullscreen" />
    </div>
  );
}
