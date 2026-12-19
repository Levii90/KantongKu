const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const monthFormatter = new Intl.DateTimeFormat('id-ID', {
  month: 'long',
});

const shortMonthYearFormatter = new Intl.DateTimeFormat('id-ID', {
  month: 'short',
  year: 'numeric',
});

export function formatDateID(dateString: string): string {
  const date = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return dateString;
  }
  return dateFormatter.format(date);
}

export function getMonthNameID(month: number): string {
  return monthFormatter.format(new Date(2026, month - 1, 1));
}

export function formatYearMonthID(yearMonth: string): string {
  const [yearStr, monthStr] = yearMonth.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  if (!year || !month) {
    return yearMonth;
  }
  return shortMonthYearFormatter.format(new Date(year, month - 1, 1));
}

export const INDONESIAN_MONTHS = Array.from({ length: 12 }, (_, idx) => ({
  value: idx + 1,
  label: getMonthNameID(idx + 1),
}));
