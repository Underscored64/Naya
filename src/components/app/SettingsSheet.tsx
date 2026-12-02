import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../hooks/useTheme";
import { supabase } from "../../lib/supabase";
import { formatF } from "../../lib/format";
import { useInitialBalance, useUpsertInitialBalance } from "../../data/queries";

// The settings sheet. On real accounts there is no "réinitialiser la démo": the
// account is real, so the sheet holds the theme toggle and sign-out. Reuses the
// existing .sheet / .settings-action styles (app.css).
export default function SettingsSheet({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const { theme, toggle } = useTheme();
  const [busy, setBusy] = useState(false);

  const signOut = async () => {
    setBusy(true);
    try {
      await supabase.auth.signOut();
    } finally {
      setBusy(false);
      onClose();
      navigate("/login", { replace: true });
    }
  };

  return (
    <div
      className={`sheet-overlay${open ? " is-open" : ""}`}
      onClick={onClose}
      aria-hidden={!open}
    >
      <section
        className="glass-card sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Paramètres"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet__row">
          <span className="sheet__row-title">Paramètres</span>
        </div>

        <div className="sheet__row">
          <span className="sheet__row-title">Apparence</span>
          <button
            type="button"
            className="settings-action"
            onClick={toggle}
            aria-pressed={theme === "dark"}
          >
            {theme === "dark" ? "Thème clair" : "Thème sombre"}
          </button>
        </div>

        <OpeningBalanceRow />

        <p className="app-settings-privacy">
          Vos données restent privées sur votre appareil et ne sont jamais vendues.
        </p>

        <button
          type="button"
          className="settings-action settings-action--danger"
          onClick={signOut}
          disabled={busy}
        >
          {busy ? "Déconnexion…" : "Se déconnecter"}
        </button>
      </section>
    </div>
  );
}

// The opening balance ("solde de départ") — the user's real cash on hand at the
// start of their activity. It is the base of every treasury figure (§3), so it
// lives in Settings next to the account. One row per user (RLS-scoped): when none
// is set the amount is 0 and we say so plainly, never inventing a starting point.
// A non-negative integer FCFA is stored; a cleared field saves 0 ("no balance").
function OpeningBalanceRow() {
  const { data, isLoading, error, invalidate } = useInitialBalance();
  const upsert = useUpsertInitialBalance();

  // A draft of the amount in plain integer FCFA. Seeded from the loaded value and
  // re-synced only when the stored amount changes (first load or after a save),
  // so it never clobbers what the user is currently typing.
  const [draft, setDraft] = useState("");
  useEffect(() => {
    setDraft(data.amount ? String(data.amount) : "");
  }, [data.amount]);

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const hasError = error != null;
  const none = !isLoading && !hasError && data.setAt === null;

  const onSave = async () => {
    const amount = Math.max(0, Math.trunc(Number(draft) || 0));
    setSaving(true);
    setSaved(false);
    setMessage(null);
    try {
      await upsert.mutateAsync(amount);
      setSaved(true);
    } catch {
      setMessage("La sauvegarde a échoué. Réessayez.");
    } finally {
      setSaving(false);
      invalidate();
    }
  };

  return (
    <div className="sheet__row">
      <span className="sheet__row-title">Solde de départ</span>

      <p className="app-field__hint">
        {isLoading
          ? "Chargement…"
          : hasError
            ? "Impossible de charger le solde."
            : none
              ? "Aucun solde de départ défini."
              : `Défini le ${data.setAt} · ${formatF(data.amount)}`}
      </p>

      <div className="app-field">
        <input
          type="number"
          inputMode="numeric"
          min={0}
          step={1}
          className="app-input app-input--amount"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="0"
          aria-label="Solde de départ en FCFA"
        />
        <button
          type="button"
          className="settings-action"
          onClick={onSave}
          disabled={saving || isLoading || hasError}
        >
          {saving ? "Enregistrement…" : saved ? "Enregistré" : "Enregistrer"}
        </button>
      </div>

      {message && <p className="app-field__hint">{message}</p>}
    </div>
  );
}
