export function fmtINR(val: number): string {
  const num = Number(val || 0);
  return '₹' + num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function fmtKg(val: number): string {
  const num = Number(val || 0);
  return (
    num.toLocaleString('en-IN', {
      minimumFractionDigits: num % 1 === 0 ? 0 : 1,
      maximumFractionDigits: 2
    }) + ' kg'
  );
}

export function addDaysISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

export function daysUntil(dateStr?: string): number {
  if (!dateStr) return 999;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(dateStr);
  return Math.round((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}
