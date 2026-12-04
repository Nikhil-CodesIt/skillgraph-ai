import { AlertCircle, AlertTriangle, CheckCircle2, Info, MinusCircle } from "lucide-react";

export type PriorityTier = "Critical" | "High" | "Medium" | "Low" | "Achieved";

export function getPriorityTierFromItem(gap: number, priorityScore: number): PriorityTier {
  if (gap === 0) return "Achieved";
  if (priorityScore >= 12) return "Critical";
  if (priorityScore >= 8) return "High";
  if (priorityScore >= 4) return "Medium";
  return "Low";
}

interface PriorityBadgeProps {
  tier: PriorityTier;
  className?: string;
}

const TIER_CONFIG: Record<
  PriorityTier,
  { label: string; Icon: typeof AlertCircle; classes: string }
> = {
  Critical: {
    label: "Critical Gap",
    Icon: AlertCircle,
    classes:
      "border-[#E05252]/30 bg-[#E05252]/10 text-[#C23636] dark:border-[#EB6767]/40 dark:bg-[#EB6767]/15 dark:text-[#FCA5A5]",
  },
  High: {
    label: "High Priority",
    Icon: AlertTriangle,
    classes:
      "border-[#E9A23B]/35 bg-[#E9A23B]/12 text-[#B87414] dark:border-[#F0B14E]/40 dark:bg-[#F0B14E]/15 dark:text-[#FCD38D]",
  },
  Medium: {
    label: "Medium Priority",
    Icon: Info,
    classes:
      "border-[#3478F6]/30 bg-[#3478F6]/10 text-[#2258BF] dark:border-[#4B89F8]/40 dark:bg-[#4B89F8]/15 dark:text-[#93C5FD]",
  },
  Low: {
    label: "Low Priority",
    Icon: MinusCircle,
    classes:
      "border-[#E3E8F0] bg-[#EDF1F8] text-[#68758A] dark:border-[#203258] dark:bg-[#162547] dark:text-[#93A2BA]",
  },
  Achieved: {
    label: "Achieved",
    Icon: CheckCircle2,
    classes:
      "border-[#19B99A]/30 bg-[#19B99A]/12 text-[#0F8A72] dark:border-[#23CBB0]/40 dark:bg-[#23CBB0]/15 dark:text-[#6EE7D3]",
  },
};

export function PriorityBadge({ tier, className = "" }: PriorityBadgeProps) {
  const { label, Icon, classes } = TIER_CONFIG[tier];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap shrink-0 ${classes} ${className}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
