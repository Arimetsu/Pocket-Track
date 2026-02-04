// Data models for PocketTrack app

export interface Expense {
  id: string;
  amount: number;
  description: string;
  category: string;
  date: string; // ISO date string
  createdAt: string;
}

export interface PiggyBankEntry {
  id: string;
  amount: number;
  type: 'deposit' | 'withdrawal';
  note?: string;
  date: string; // ISO date string
  createdAt: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  dailyAmount: number;
  startDate: string; // ISO date string
  currentAmount: number;
  carryOver: number; // Amount carried from previous months
  status: 'active' | 'completed';
  completedMonths: CompletedMonth[];
  createdAt: string;
}

export interface CompletedMonth {
  month: string; // 'YYYY-MM' format
  targetAmount: number;
  savedAmount: number;
  shortfall: number;
  completedDate?: string;
}

export interface GroupSavings {
  id: string;
  name: string;
  members: string[]; // Array of member names
  createdAt: string;
  updatedAt: string;
}

export interface GroupContribution {
  id: string;
  groupId: string;
  personName: string;
  amount: number;
  date: string; // ISO date string
  note?: string;
  createdAt: string;
}

export interface WeeklyReport {
  weekStart: string; // Monday date
  weekEnd: string; // Sunday date
  totalExpenses: number;
  totalPiggyBankDeposits: number;
  totalPiggyBankWithdrawals: number;
  totalGroupContributions: number;
  expensesByCategory: { [category: string]: number };
}

export interface MonthlyReport {
  month: string; // 'YYYY-MM' format
  totalExpenses: number;
  totalPiggyBankDeposits: number;
  totalPiggyBankWithdrawals: number;
  totalGroupContributions: number;
  expensesByCategory: { [category: string]: number };
  savingsGoalProgress: { goalId: string; progress: number }[];
}

export type ChartType = 'bar' | 'line' | 'pie';

export type ThemeMode = 'light' | 'dark';
