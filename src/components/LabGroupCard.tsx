import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../lib/utils";
import { StatusPill } from "./StatusPill";
import { MetricRow } from "./MetricRow";
import type { LabGroup } from "../lib/types";
import * as Icons from "lucide-react";

interface LabGroupCardProps {
  group: LabGroup;
}

export function LabGroupCard({ group }: LabGroupCardProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Dynamically resolve icon from lucide-react
  // @ts-ignore
  const IconComponent = Icons[group.icon] || Icons.Activity;

  return (
    <div
      className={cn(
        "rounded-2xl bg-card text-card-foreground border transition-all duration-300 ease-out overflow-hidden",
        isOpen ? "border-primary/30 shadow-md" : "border-border/70 hover:shadow-sm"
      )}
    >
      <div
        className="p-5 cursor-pointer flex flex-col gap-2"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-secondary/50 text-foreground">
              <IconComponent size={20} />
            </div>
            <h3 className="font-display text-[20px] font-semibold">
              {group.name}
            </h3>
          </div>
          <div className="flex items-center gap-3 self-end sm:self-auto">
            <StatusPill status={group.status} />
            <span className="font-sans text-[13px] text-muted-foreground">
              {group.markers.length} exames
            </span>
            <ChevronDown
              size={20}
              className={cn(
                "text-muted-foreground transition-transform duration-300 ease-out",
                isOpen && "rotate-180"
              )}
            />
          </div>
        </div>
        <p
          className={cn(
            "font-sans text-[14px] text-muted-foreground pl-[52px]",
            !isOpen && "line-clamp-1"
          )}
        >
          {group.summary}
        </p>
      </div>

      <div
        className={cn(
          "grid transition-all duration-300 ease-out px-5",
          isOpen ? "grid-rows-[1fr] opacity-100 pb-5" : "grid-rows-[0fr] opacity-0"
        )}
      >
        <div className="overflow-hidden flex flex-col pt-2 border-t border-border/50">
          {group.markers.map((marker) => (
            <MetricRow
              key={marker.id}
              label={marker.name}
              value={marker.value}
              unit={marker.unit}
              status={marker.status || "atencao"}
              note={marker.note}
              reference={marker.lab_reference}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
