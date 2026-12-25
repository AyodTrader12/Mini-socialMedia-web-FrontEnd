import { useState } from "react";

type Props = {
  label: string;
  confirmLabel?: string;
  danger?: boolean;
  disabled?: boolean;
  onConfirm: () => void;
};

const base = "rounded-full border px-3 py-1 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-50";

export function ConfirmButton({ label, confirmLabel = "Yes", danger, disabled, onConfirm }: Props) {
  const [asking, setAsking] = useState(false);

  if (asking) {
    return (
      <span className="inline-flex items-center gap-1">
        <button
          type="button"
          onClick={() => {
            setAsking(false);
            onConfirm();
          }}
          className={`${base} ${danger ? "border-destructive bg-destructive text-white" : "bg-primary text-primary-foreground"}`}
        >
          {confirmLabel}
        </button>
        <button type="button" onClick={() => setAsking(false)} className={`${base} hover:bg-muted`}>
          No
        </button>
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setAsking(true)}
      disabled={disabled}
      className={`${base} hover:bg-muted ${danger ? "text-destructive" : ""}`}
    >
      {label}
    </button>
  );
}