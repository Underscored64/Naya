import { Link, useLocation } from "react-router-dom";
import { Home, PenLine, Users, TrendingUp, Settings } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

// The primary screens. `to` is undefined for the "Paramètres" item, which opens a
// sheet instead of navigating (handled by the shell). Icons live in .icon-pills,
// never bare (docs/DESIGN.md §4, §6).
export interface NavItem {
  label: string;
  to?: string;
  icon: typeof Home;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Accueil", to: "/app", icon: Home },
  { label: "Saisie", to: "/app/saisie", icon: PenLine },
  { label: "Dettes", to: "/app/dettes", icon: Users },
  { label: "Prévision", to: "/app/prevision", icon: TrendingUp },
];

// The desktop left sidebar (>= 768px). Brand on top, the primary nav in the
// middle, Paramètres pinned at the bottom as a button that opens the sheet.
//
// Liquid Glass, asserted but mastered (docs/DESIGN.md §2): edge-to-edge white
// glass, a 1px hairline separating it from the content. Green stays reserved for
// the *active icon pill* only — the active row reads through a neutral sliding
// indicator, not a green fill (task 09.3).
export default function Sidebar({ onOpenSettings }: { onOpenSettings: () => void }) {
  const { pathname } = useLocation();
  const reduce = useReducedMotion();

  return (
    // NOTE: no `glass-nav` class here. The mobile TabBar owns `.glass-nav`, which
    // toggles `display` across the 768px breakpoint. Sharing the class made both
    // navs inherit each other's display rules (sidebar showed on mobile, hid on
    // desktop). The sidebar's glass surface lives entirely in `.app-sidebar`
    // (app.css:15-32), so it needs no shared class.
    <aside className="app-sidebar" aria-label="Navigation">
      <div className="app-sidebar__brand">
        <span className="app-sidebar__mark">N</span>
        <span className="app-sidebar__wordmark">Naya</span>
      </div>

      <nav className="app-sidebar__nav">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.to;
          return (
            <Link
              key={item.label}
              to={item.to ?? "/"}
              className={`app-navitem ${active ? "is-active" : ""}`}
              aria-current={active ? "page" : undefined}
            >
              {active && (
                <motion.span
                  className="app-navitem__indicator"
                  layoutId="sidebar-nav-indicator"
                  aria-hidden
                  transition={
                    reduce
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 420, damping: 34 }
                  }
                />
              )}
              <span
                className={`icon-pill ${active ? "icon-pill--active" : ""}`}
                aria-hidden
              >
                <item.icon size={20} aria-hidden />
              </span>
              <span className="app-navitem__label">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <button
        type="button"
        className="app-navitem app-navitem--settings"
        onClick={onOpenSettings}
      >
        <span className="icon-pill">
          <Settings size={20} aria-hidden />
        </span>
        <span className="app-navitem__label">Paramètres</span>
      </button>
    </aside>
  );
}
