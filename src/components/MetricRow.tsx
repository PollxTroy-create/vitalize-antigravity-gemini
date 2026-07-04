import { cn } from "../lib/utils";
import type { Status } from "../lib/types";

interface MetricRowProps {
  label: string;
  value: string | number;
  unit: string;
  status: Status;
  note?: string;
  reference?: string;
}

const dotColor = {
  otimo: "bg-good",
  atencao: "bg-warn",
  alerta: "bg-alert",
};

export function MetricRow({
  label,
  value,
  unit,
  status,
  note,
  reference,
}: MetricRowProps) {
  return (
    <div className="py-3 border-b border-border/60 last:border-0 flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={cn("w-2 h-2 rounded-full", dotColor[status])} />
          <span className="font-sans text-[14px] font-medium text-foreground">
            {label}
          </span>
        </div>
        <div className="flex items-baseline gap-1">
          <span className="font-display text-[18px] font-semibold text-foreground">
            {value}
          </span>
          <span className="font-sans text-[12px] text-muted-foreground">
            {unit}
          </span>
        </div>
      </div>
      {(note || reference) && (
        <div className="flex items-start justify-between pl-4">
          <span className="font-sans text-[13px] text-muted-foreground flex-1 pr-4">
            {note}
          </span>
          {reference && (
            <span className="font-sans text-[11px] text-muted-foreground tabular whitespace-nowrap pt-0.5">
              Ref: {reference}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
