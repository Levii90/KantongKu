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
      <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-xs font-bold text-slate-500 dark:text-slate-400">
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
        className={`w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm font-semibold text-slate-900 placeholder-slate-400 transition-colors duration-150 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-[#3B82F6] dark:focus:ring-[#3B82F6]/20 ${className}`}
      />
    </div>
  );
}
