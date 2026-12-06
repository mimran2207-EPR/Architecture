import * as React from "react";

// "איור": the 3D lock that holds the whole system. The scene itself is a
// standalone page in public/iyur/ (three.js + a Blender model), shown here in a frame
// so its WebGL and styles stay separate from the rest of the site.
export function IyurPage() {
  return (
    <div className="iyur-page">
      <div className="container iyur-head">
        <h1>המערכת כולה, בתוך מנעול</h1>
        <p>
          15 הרכיבים של הפתרון בתוך מנעול אחד. לחצו על המנעול כדי לפתוח אותו, ועל כל רכיב כדי לראות
          ממה הוא בנוי. הנברשת היא ליבת הזהות, ואפשר לפרק גם אותה קומה אחר קומה.
        </p>
        <a className="iyur-full" href="./iyur/" target="_blank" rel="noopener">
          פתיחה במסך מלא
        </a>
      </div>
      <iframe
        className="iyur-frame"
        src="./iyur/"
        title="איור תלת־ממד: המנעול שבתוכו 15 רכיבי המערכת"
        allow="fullscreen"
        loading="eager"
      />
    </div>
  );
}
