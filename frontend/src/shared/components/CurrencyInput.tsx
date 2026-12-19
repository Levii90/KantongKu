import type { ChangeEvent } from 'react';

interface CurrencyInputProps {
  id?: string;
  value: number;
  onChange: (value: number) => void;
  placeholder?: string;
  required?: boolean;
  className?: string;
}

export function CurrencyInput({
  id,
  value,
  onChange,
  placeholder = '0',
  required = false,
  className = '',
}: CurrencyInputProps) {
  const formattedValue = value > 0 ? new Intl.NumberFormat('id-ID').format(value) : '';

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = event.target.value.replace(/\D/g, '');
    const numeric = digitsOnly ? Number.parseInt(digitsOnly, 10) : 0;
    onChange(numeric);
  };

  return (
    <div className="relative">
      <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-xs font-bold text-slate-400">
        Rp
      </span>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        value={formattedValue}
        onChange={handleChange}
        placeholder={placeholder}
        required={required}
        className={`w-full rounded-xl border border-slate-800 bg-slate-950 py-2.5 pr-4 pl-10 text-sm font-semibold text-slate-100 placeholder-slate-500 transition-colors duration-150 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${className}`}
      />
    </div>
  );
}
