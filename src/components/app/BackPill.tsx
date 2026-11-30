import { ChevronLeft } from "lucide-react";

// Floating pill back button (task 08d) for titled sub-pages that navigate back,
// e.g. a client detail. White ~85% + blur(12px), fully rounded, soft shadow —
// see .back-pill in styles/base.css. Icon alone or with a short label.
export default function BackPill({
  onClick,
  label,
}: {
  onClick: () => void;
  label?: string;
}) {
  return (
    <button type="button" className="back-pill" onClick={onClick}>
      <ChevronLeft size={18} aria-hidden />
      {label ? <span>{label}</span> : null}
    </button>
  );
}
