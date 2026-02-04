// Helper utilities for date and calculations

export function getMonday(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.setDate(diff));
}

export function getSunday(date: Date): Date {
  const monday = getMonday(date);
  return new Date(monday.setDate(monday.getDate() + 6));
}

export function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

export function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

export function getWeekRange(): { start: string; end: string } {
  const now = new Date();
  const monday = getMonday(now);
  const sunday = getSunday(now);
  return {
    start: formatDate(monday),
    end: formatDate(sunday),
  };
}

export function getMonthRange(): { start: string; end: string } {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return {
    start: formatDate(start),
    end: formatDate(end),
  };
}

export function formatCurrency(amount: number): string {
  return `₱${amount.toFixed(2)}`;
}

export function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}
