import * as Icons from "lucide-react";
import type { ActionItem } from "../lib/types";

interface ActionCardProps {
  item: ActionItem;
}

export function ActionCard({ item }: ActionCardProps) {
  // @ts-ignore
  const IconComponent = Icons[item.icon] || Icons.CheckCircle;

  return (
    <div className="rounded-2xl p-6 bg-card border border-border/70 shadow-sm hover:shadow-md transition-transform duration-200 hover:-translate-y-0.5 flex flex-col h-full">
      <div className="flex items-start justify-between mb-4">
        <div className="p-3 bg-secondary rounded-xl text-foreground">
          <IconComponent size={24} />
        </div>
        <div className="px-2.5 py-1 bg-secondary text-secondary-foreground text-[11px] font-medium rounded-full uppercase tracking-wider">
          {item.tag}
        </div>
      </div>
      <h3 className="font-display text-[18px] font-semibold text-foreground mb-2 leading-tight">
        {item.title}
      </h3>
      <p className="font-sans text-[14px] text-muted-foreground leading-relaxed flex-1">
        {item.description}
      </p>
    </div>
  );
}
