import { useState } from "react";
import { Copy, Check } from "lucide-react";

interface QuestionItemProps {
  index: number;
  question: string;
}

export function QuestionItem({ index, question }: QuestionItemProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(question);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      onClick={handleCopy}
      className="group cursor-pointer rounded-2xl p-4 bg-secondary/40 hover:bg-secondary/70 border border-transparent hover:border-border/50 transition-colors duration-200 flex items-start gap-4"
    >
      <div className="w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-display text-[14px] font-semibold shrink-0 mt-0.5">
        {index}
      </div>
      <p className="font-sans text-[14px] text-foreground leading-relaxed flex-1">
        "{question}"
      </p>
      <div className="shrink-0 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
        {copied ? <Check size={18} className="text-good" /> : <Copy size={18} />}
      </div>
    </div>
  );
}
