import * as React from "react";
import { groupForPage, navGroups } from "../nav.js";
import { routes } from "../router.js";
import { useTheme } from "../storage.js";
import { BrandMark, Icon } from "./Icon.jsx";

function NavMenu({ group, currentPage, isCurrent, open, onToggle, onClose }) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => !ref.current?.contains(e.target) && onClose();
    const onKey = (e) => {
      if (e.key === "Escape") {
        onClose();
        ref.current?.querySelector("button")?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);
  const panelId = `nav-${group.id}`;
  return (
    <div
      className="nav-item"
      ref={ref}
      onBlur={(e) => !ref.current?.contains(e.relatedTarget) && onClose()}
    >
      <button
        type="button"
        className={`nav-trigger ${isCurrent ? "is-current" : ""}`}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
      >
        {group.label}
        <Icon name="chevronDown" />
      </button>
      {open && (
        <div className="nav-panel" id={panelId}>
          {group.links.map((link) => (
            <a
              key={link.page}
              href={link.href}
              aria-current={currentPage === link.page ? "page" : undefined}
              onClick={onClose}
            >
              <strong>{link.title}</strong>
              <span>{link.text}</span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

function ThemeButton() {
  const [theme, toggle] = useTheme();
  const dark = theme === "dark";
  return (
    <button
      type="button"
      className="icon-btn"
      onClick={toggle}
      aria-label={dark ? "מעבר למצב בהיר" : "מעבר למצב כהה"}
      title={dark ? "מצב בהיר" : "מצב כהה"}
    >
      <Icon name={dark ? "sun" : "moon"} />
    </button>
  );
}

function MobileMenu({ currentPage, onClose }) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    const prev = document.activeElement;
    ref.current?.querySelector("button")?.focus();
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [onClose]);
  return (
    <div className="mobile-menu" role="dialog" aria-modal="true" aria-label="תפריט" ref={ref}>
      <div className="mobile-menu-head">
        <a className="brand" href={routes.home} onClick={onClose}>
          <BrandMark />
          טכנולוגיה בגובה העיניים
        </a>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="סגירת התפריט">
          <Icon name="close" />
        </button>
      </div>
      <nav aria-label="ניווט ראשי">
        <div className="mobile-group">
          <a href={routes.home} onClick={onClose} aria-current={currentPage === "home" ? "page" : undefined}>
            דף הבית
          </a>
          <a href={routes.solution} onClick={onClose} aria-current={currentPage === "solution" ? "page" : undefined}>
            הפתרון
          </a>
        </div>
        {navGroups
          .filter((g) => g.links)
          .map((group) => (
            <div className="mobile-group" key={group.id}>
              <h2>{group.label}</h2>
              {group.links.map((link) => (
                <a
                  key={link.page}
                  href={link.href}
                  onClick={onClose}
                  aria-current={currentPage === link.page ? "page" : undefined}
                >
                  {link.title}
                </a>
              ))}
            </div>
          ))}
      </nav>
    </div>
  );
}

export function SiteHeader({ currentPage, onSearch }) {
  const [openMenu, setOpenMenu] = React.useState(null);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const currentGroup = groupForPage(currentPage);
  const closeMenu = React.useCallback(() => setOpenMenu(null), []);
  const closeMobile = React.useCallback(() => setMobileOpen(false), []);
  React.useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [currentPage]);

  return (
    <header className="site-header">
      <div className="wrap header-row">
        <a className="brand" href={routes.home}>
          <BrandMark />
          טכנולוגיה בגובה העיניים
        </a>
        <nav className="nav" aria-label="ניווט ראשי">
          {navGroups.map((group) =>
            group.links ? (
              <NavMenu
                key={group.id}
                group={group}
                currentPage={currentPage}
                isCurrent={currentGroup === group.id}
                open={openMenu === group.id}
                onToggle={() => setOpenMenu((m) => (m === group.id ? null : group.id))}
                onClose={closeMenu}
              />
            ) : (
              <a
                key={group.id}
                className="nav-link"
                href={group.href}
                aria-current={currentGroup === group.id ? "page" : undefined}
              >
                {group.label}
              </a>
            ),
          )}
        </nav>
        <div className="header-tools">
          <button type="button" className="search-trigger" onClick={onSearch} aria-label="חיפוש מושג">
            <Icon name="search" />
            <span className="label">חיפוש מושג</span>
            <kbd aria-hidden="true">/</kbd>
          </button>
          <ThemeButton />
          <button
            type="button"
            className="icon-btn menu-btn"
            aria-label="פתיחת התפריט"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(true)}
          >
            <Icon name="menu" />
          </button>
        </div>
      </div>
      {mobileOpen && <MobileMenu currentPage={currentPage} onClose={closeMobile} />}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <a className="brand" href={routes.home}>
              <BrandMark />
              טכנולוגיה בגובה העיניים
            </a>
            <p className="muted" style={{ marginTop: 12, maxWidth: "38ch" }}>
              אין שאלות טיפשיות. כל אחד התחיל פעם מההתחלה.
            </p>
          </div>
          {navGroups
            .filter((g) => g.links)
            .map((group) => (
              <div key={group.id}>
                <h2>{group.label}</h2>
                <ul>
                  {group.links.map((link) => (
                    <li key={link.page}>
                      <a href={link.href}>{link.title}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
        </div>
        <div className="footer-note">
          <span>התוכן מבוסס על מסמך V2 מיום 12.11.2026 (טיוטת הצעה).</span>
          <a href={routes.solution}>על הפתרון</a>
        </div>
      </div>
    </footer>
  );
}
