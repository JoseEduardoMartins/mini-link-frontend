import { Input } from '@/components/ui/input';
import { cn } from '@/utils/cn';
import { localDay, presetPeriod, type PeriodPreset, type PeriodValue } from '@/utils/period';

const OPTIONS: { value: PeriodPreset; label: string }[] = [
  { value: '7d', label: '7 dias' },
  { value: '30d', label: '30 dias' },
  { value: '90d', label: '90 dias' },
  { value: 'custom', label: 'Outro período' },
];

interface PeriodPickerProps {
  value: PeriodValue;
  onChange: (_value: PeriodValue) => void;
  className?: string;
}

/** Atalhos de período e, em "Outro período", as duas datas. */
export function PeriodPicker({ value, onChange, className }: PeriodPickerProps) {
  const today = localDay();
  const select = (preset: PeriodPreset) => {
    if (preset === 'custom') onChange({ ...value, preset });
    else onChange(presetPeriod(preset));
  };

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      <div role="radiogroup" aria-label="Período" className="inline-flex rounded-lg border bg-card p-0.5">
        {OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={value.preset === opt.value}
            onClick={() => select(opt.value)}
            className={cn(
              'rounded-md px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              value.preset === opt.value
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>
      {value.preset === 'custom' && (
        <div className="flex items-center gap-2 text-sm">
          <Input
            type="date"
            aria-label="De"
            className="h-9 w-[9.5rem]"
            value={value.from}
            max={value.to}
            onChange={(e) => e.target.value && onChange({ ...value, from: e.target.value })}
          />
          <span className="text-muted-foreground">até</span>
          <Input
            type="date"
            aria-label="Até"
            className="h-9 w-[9.5rem]"
            value={value.to}
            min={value.from}
            max={today}
            onChange={(e) => e.target.value && onChange({ ...value, to: e.target.value })}
          />
        </div>
      )}
    </div>
  );
}
