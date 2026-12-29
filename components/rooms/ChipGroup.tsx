"use client";

type Props<T extends string> = {
  label: string;
  options: Array<{ id: T; label: string; count?: number }>;
  value: T;
  onChange: (value: T) => void;
  className?: string;
};

/** Single-choice chips. On phones they scroll sideways instead of wrapping. */
export default function ChipGroup<T extends string>({ label, options, value, onChange, className = "" }: Props<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`rooms-scroller -mx-6 flex gap-2 overflow-x-auto px-6 py-1 md:mx-0 md:flex-wrap md:px-0 ${className}`}
    >
      {options.map((option) => {
        const active = option.id === value;
        const disabled = option.count === 0 && !active;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={active}
            disabled={disabled}
            onClick={() => onChange(option.id)}
            className={`app-press min-h-11 shrink-0 rounded-full border px-4 text-[14px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
              active
                ? "border-[#1f1f1f] bg-[#1f1f1f] text-white"
                : "border-[#1f1f1f]/20 bg-white text-[#1f1f1f] enabled:hover:border-[#1f1f1f]"
            }`}
          >
            {option.label}
            {option.count !== undefined && (
              <span className={active ? "ml-1.5 text-white/70" : "ml-1.5 text-[#767676]"}>{option.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
