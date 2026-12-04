import type { DataSource } from "../../types/domain";
import { t } from "../../utils/i18n";
import { useAppStore } from "../../app/store";

interface DataSourceTagProps {
  source: DataSource;
  detail?: string;
}

/**
 * Explicit data honesty marker distinguishing real backend responses from simulated fixtures.
 */
export function DataSourceTag({ source, detail }: DataSourceTagProps) {
  const locale = useAppStore((s) => s.locale);
  const isReal = source === "real";

  return (
    <span
      title={detail || (isReal ? "Served by live backend API" : "Simulated demo fixture")}
      className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium whitespace-nowrap shrink-0 border ${
        isReal
          ? "border-blue-600/30 bg-blue-600/10 text-blue-700 dark:text-blue-300"
          : "border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300"
      }`}
    >
      {isReal ? t(locale, "liveApiLabel") : t(locale, "demoDataLabel")}
    </span>
  );
}
