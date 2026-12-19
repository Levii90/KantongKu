export function formatRupiah(amount: number, withPrefix = true): string {
  const formatted = new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 0,
  }).format(Math.round(Math.abs(amount)));

  if (!withPrefix) {
    return amount < 0 ? `-${formatted}` : formatted;
  }

  return amount < 0 ? `-Rp ${formatted}` : `Rp ${formatted}`;
}
