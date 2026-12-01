import { useState } from "react";
import { Routes, Route, Navigate, Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Sidebar from "../components/app/Sidebar";
import TabBar from "../components/app/TabBar";
import Accueil from "../components/app/Accueil";
import Saisie from "../components/app/Saisie";
import Dettes from "../components/app/Dettes";
import Placeholder from "../components/app/Placeholder";
import SettingsSheet from "../components/app/SettingsSheet";
import RequireAuth from "../components/app/RequireAuth";
import "../components/app/app.css";

// The authenticated shell. Full-screen, not a centered card: a fixed left
// sidebar on desktop (>= 768px) and a floating glass bar on mobile, with the
// content filling the rest of the screen.
//
// The nested <Routes> use RELATIVE paths because this shell is mounted under the
// layout path "/app/*" in App.tsx; the nav links use the absolute "/app/*" paths.
//
// Between tabs the content crossfades (task 09.3) — a short, subtle opacity pass
// keyed on the route, disabled under prefers-reduced-motion. No layout shift:
// the animated wrapper only touches opacity/translateY, the fixed bar and the
// sticky sidebar are untouched, so there is no jump or flicker.
export default function AppShell() {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const openSettings = () => setSettingsOpen(true);
  const { pathname } = useLocation();
  const reduce = useReducedMotion();

  return (
    <RequireAuth>
      <div className="app-shell">
        <Sidebar onOpenSettings={openSettings} />

        <main className="app-main">
          <header className="app-mobile-header">
            <Link to="/app" className="app-mobile-header__brand">
              <span className="app-mobile-header__mark">N</span>
              <span className="app-mobile-header__wordmark">Naya</span>
            </Link>
          </header>

          <div className="app-scroll">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={pathname}
                className="app-screen-transition"
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                <Routes>
                  <Route path="" element={<Accueil />} />
                  <Route path="saisie" element={<Saisie />} />
                  <Route path="dettes" element={<Dettes />} />
                  <Route
                    path="prevision"
                    element={
                      <Placeholder
                        title="Prévision"
                        message="Très bientôt : Naya vous dira, jour par jour, si vous avez de quoi tenir."
                      />
                    }
                  />
                  <Route path="*" element={<Navigate to="/app" replace />} />
                </Routes>
              </motion.div>
            </AnimatePresence>
          </div>
        </main>

        <TabBar onOpenSettings={openSettings} />
        <SettingsSheet open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      </div>
    </RequireAuth>
  );
}
