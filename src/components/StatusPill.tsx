import { cn } from "../lib/utils";
import type { Status } from "../lib/types";

interface StatusPillProps {
  status: Status;
  label?: string;
  className?: string;
}

const statusConfig = {
  otimo: {
    bg: "bg-good-soft",
    text: "text-good",
    dot: "bg-good",
    label: "Ótimo",
  },
  atencao: {
    bg: "bg-warn-soft",
    text: "text-amber-700", // roughly equivalent to text color for warn in spec
    dot: "bg-warn",
    label: "Atenção",
  },
  alerta: {
    bg: "bg-alert-soft",
    text: "text-alert",
    dot: "bg-alert",
    label: "Conversar",
  },
};

export function StatusPill({ status, label, className }: StatusPillProps) {
  const config = statusConfig[status];
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full",
        config.bg,
        className
      )}
    >
      <span className={cn("w-2 h-2 rounded-full", config.dot)} />
      <span
        className={cn(
          "font-sans text-[12px] font-medium leading-none",
          config.text
        )}
      >
        {label || config.label}
      </span>
    </div>
  );
}
