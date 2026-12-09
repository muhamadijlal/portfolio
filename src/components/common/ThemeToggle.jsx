import { useTheme } from "@/hooks/useTheme";
import { MonitorIcon, MoonIcon, SunIcon } from "@/components/common/Icons";
import { cn } from "@/lib/utils";

const OPTIONS = [
  { value: "light", label: "Mode terang", Icon: SunIcon },
  { value: "dark", label: "Mode gelap", Icon: MoonIcon },
  { value: "system", label: "Tema sistem", Icon: MonitorIcon },
];

/** Pilihan tema: light / dark / system. */
export function ThemeToggle({ className }) {
  const { preference, setPreference } = useTheme();

  return (
    <div role="radiogroup" aria-label="Tema" className={cn("flex items-center gap-0.5 rounded-full border border-line-strong p-0.5", className)}>
      {OPTIONS.map(({ value, label, Icon }) => {
        const isActive = preference === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={isActive}
            aria-label={label}
            title={label}
            onClick={() => setPreference(value)}
            className={cn(
              "grid size-7 place-items-center rounded-full transition-colors duration-300",
              isActive ? "bg-raised text-ink" : "text-muted hover:text-ink",
            )}
          >
            <Icon size={14} />
          </button>
        );
      })}
    </div>
  );
}
