import { maskDigits } from '@/components/core/utils/demoMask';

export function ShiftMetric({
  label,
  value,
  colorClassName,
  onClick,
  isDemo,
}: {
  label: string;
  value: number;
  colorClassName?: string;
  onClick?: () => void;
  isDemo?: boolean;
}) {
  const displayValueRaw = value > 0 ? String(value) : '';
  const displayValue = isDemo ? maskDigits(displayValueRaw) : displayValueRaw;

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: <making static element interactive>
    <div
      className={`flex flex-1 items-center justify-between rounded-lg border p-1 ${onClick ? 'cursor-pointer hover:bg-accent/50' : ''}`}
      onClick={onClick}
    >
      <span className="text-[1rem]">{label}</span>
      <span className={'flex items-center gap-4 font-bold text-[1rem] text-chart-1'} style={{ color: colorClassName }}>
        {displayValue}
      </span>
    </div>
  );
}
