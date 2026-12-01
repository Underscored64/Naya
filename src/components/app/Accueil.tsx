import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { Sparkles, PenLine, Users, TrendingUp } from "lucide-react";
import { useHome } from "./useHome";
import { today } from "../../lib/dates";
import {
  isEmpty,
  homeNotifications,
  currentBalance,
  outstandingDebts,
  balanceSeries,
} from "./home";
import MonthSummary from "./MonthSummary";

// The home. Notifications first, then the month summary, then quick access
// (docs/DESIGN.md §7, task 09.3). Everything the user sees here is derived from
// the real account via `home.ts`; the screen invents no number and writes
// nothing to Supabase.
export default function Accueil() {
  const reduce = useReducedMotion();
  const { rows } = useHome();
  const notifications = homeNotifications(rows);
  const balance = currentBalance(rows);
  const series = balanceSeries(rows, today());
  const empty = isEmpty(rows);
  const debts = outstandingDebts(rows);

  // A quick greeting, from the hour — a personal touch, not invented data.
  const greeting = new Date().getHours() < 18 ? "Bonjour" : "Bonsoir";

  // Tertiary: a few quick links to existing screens, each with a real, computed
  // hint. The debt count comes from the engine; the others are plain navigation.
  const quick: { to: string; icon: typeof PenLine; label: string; hint: string }[] = [
    { to: "/app/saisie", icon: PenLine, label: "Saisie", hint: "Ventes & dépenses du jour" },
    {
      to: "/app/dettes",
      icon: Users,
      label: "Dettes",
      hint: debts.length > 0 ? `${debts.length} client${debts.length > 1 ? "s" : ""} à suivre` : "Aucun client ne vous doit",
    },
    { to: "/app/prevision", icon: TrendingUp, label: "Prévision", hint: "Bientôt disponible" },
  ];

  return (
    <div className="app-home">
      <header className="app-home__head">
        <h1 className="app-home__greeting">{greeting}</h1>
        <p className="app-home__intro">
          Voici l'essentiel de votre activité ce mois-ci.
        </p>
      </header>

      {empty ? (
        <section
          className="glass-card app-welcome enter"
          style={{ "--enter-delay": "40ms" } as React.CSSProperties}
          aria-label="Bienvenue"
        >
          <span className="icon-pill app-welcome__icon" aria-hidden>
            <Sparkles size={22} aria-hidden />
          </span>
          <h2 className="app-welcome__title">Bienvenue dans Naya</h2>
          <p className="app-welcome__text">
            Enregistrez votre première vente dans l'onglet Saisie. Dès que des
            données arrivent, Naya vous résume votre mois et vous alerte
            lorsqu'un besoin ne peut être couvert.
          </p>
        </section>
      ) : (
        <>
          {/* Priority 1 — the assistant. Its contextual messages get the attention. */}
          <section className="app-assistant glass-card" aria-label="Assistant Naya">
            <div className="app-assistant__head">
              <span className="icon-pill app-assistant__badge" aria-hidden>
                <Sparkles size={18} aria-hidden />
              </span>
              <span className="app-assistant__title">Votre assistant</span>
            </div>
            <ul className="app-assistant__list">
              {notifications.map((n, i) => (
                <motion.li
                  key={n.id}
                  className={`app-assistant__msg app-assistant__msg--${n.tone}`}
                  style={
                    { "--enter-delay": `${120 + i * 70}ms` } as React.CSSProperties
                  }
                  initial={reduce ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: reduce ? 0 : 0.12 + i * 0.07,
                    duration: 0.3,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <span
                    className={`icon-pill app-notification__icon icon-pill--${n.tone}`}
                    aria-hidden
                  >
                    <Sparkles size={18} aria-hidden />
                  </span>
                  <p className="app-notification__text">{n.text}</p>
                </motion.li>
              ))}
            </ul>
          </section>

          {/* Priority 2 — the month summary, one number and a fine curve. */}
          <MonthSummary balance={balance} series={series} />

          {/* Priority 3 — quick access to the rest, kept quiet and secondary. */}
          <section className="app-quick" aria-label="Accès rapide">
            <h2 className="app-quick__title">Accès rapide</h2>
            <div className="app-quick__grid">
              {quick.map((q) => (
                <Link key={q.to} to={q.to} className="app-quick__tile">
                  <span className="icon-pill" aria-hidden>
                    <q.icon size={18} aria-hidden />
                  </span>
                  <span className="app-quick__meta">
                    <span className="app-quick__label">{q.label}</span>
                    <span className="app-quick__hint">{q.hint}</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
