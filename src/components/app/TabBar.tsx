import { Link, useLocation } from "react-router-dom";
import { Settings } from "lucide-react";
import { NAV_ITEMS } from "./Sidebar";

// The mobile bottom bar (< 768px). A *floating* Liquid Glass bar (docs/DESIGN.md
// §2, task 09.3): rounded, lifted off the edges, safe-area aware — it must read
// as the same glass as the desktop sidebar without ever hiding content. The four
// primary screens sit in one row; Paramètres is an icon-only button at the end
// (no label) that opens the sheet.
//
// Active state, same rule as the sidebar (task 09.3): green lives on the active
// *icon pill* only, with the label tinted to match — never a green fill.
export default function TabBar({ onOpenSettings }: { onOpenSettings: () => void }) {
  const { pathname } = useLocation();

  return (
    <nav className="glass-nav glass-nav--floating" aria-label="Navigation">
      {NAV_ITEMS.map((item) => {
        const active = pathname === item.to;
        return (
          <Link
            key={item.label}
            to={item.to ?? "/"}
            className={`glass-nav__item ${active ? "is-active" : ""}`}
            aria-current={active ? "page" : undefined}
          >
            <span
              className={`icon-pill ${active ? "icon-pill--active" : ""}`}
              aria-hidden
            >
              <item.icon size={18} aria-hidden />
            </span>
            <span className="glass-nav__label">{item.label}</span>
          </Link>
        );
      })}

      <button
        type="button"
        className="glass-nav__item glass-nav__item--icon"
        aria-label="Paramètres"
        onClick={onOpenSettings}
      >
        <span className="icon-pill">
          <Settings size={18} aria-hidden />
        </span>
      </button>
    </nav>
  );
}
