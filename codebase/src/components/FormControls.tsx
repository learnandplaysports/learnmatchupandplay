interface ChipsProps {
  options: string[];
  value: string[];
  onChange: (next: string[]) => void;
  multi?: boolean;
}

export function Chips({ options, value, onChange, multi = false }: ChipsProps) {
  const toggle = (opt: string) => {
    if (multi) {
      onChange(value.includes(opt) ? value.filter((v) => v !== opt) : [...value, opt]);
    } else {
      onChange([opt]);
    }
  };
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const active = value.includes(opt);
        return (
          <button
            key={opt}
            type="button"
            onClick={() => toggle(opt)}
            className={`px-4 py-2 rounded-full text-sm font-700 border transition ${
              active
                ? "bg-terracotta text-cream border-terracotta shadow"
                : "bg-cream text-ink-soft border-sand hover:border-terracotta hover:text-terracotta"
            }`}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
}

export function Labeled({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="mb-6">
      <div className="mb-2">
        <span className="text-sm font-800 text-ink">{label}</span>
        {hint && <span className="text-sm text-ink-soft font-500"> &middot; {hint}</span>}
      </div>
      {children}
    </div>
  );
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="w-full rounded-2xl bg-cream border border-sand px-4 py-3 text-ink placeholder:text-ink-soft/60 focus:border-terracotta outline-none transition"
    />
  );
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className="w-full rounded-2xl bg-cream border border-sand px-4 py-3 text-ink placeholder:text-ink-soft/60 focus:border-terracotta outline-none transition resize-none"
    />
  );
}
