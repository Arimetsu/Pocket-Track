import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Expense,
  GroupContribution,
  GroupSavings,
  PiggyBankEntry,
  SavingsGoal,
  ThemeMode,
} from '../types';

// Storage keys
const KEYS = {
  EXPENSES: '@expenses',
  PIGGY_BANK: '@piggy_bank',
  SAVINGS_GOALS: '@savings_goals',
  GROUP_SAVINGS: '@group_savings',
  GROUP_CONTRIBUTIONS: '@group_contributions',
  THEME: '@theme',
};

// Generic storage functions
async function getItem<T>(key: string): Promise<T[]> {
  try {
    const data = await AsyncStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error(`Error getting ${key}:`, error);
    return [];
  }
}

async function setItem<T>(key: string, value: T[]): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error setting ${key}:`, error);
  }
}

// Expenses
export async function getExpenses(): Promise<Expense[]> {
  return getItem<Expense>(KEYS.EXPENSES);
}

export async function addExpense(expense: Expense): Promise<void> {
  const expenses = await getExpenses();
  expenses.push(expense);
  await setItem(KEYS.EXPENSES, expenses);
}

export async function updateExpense(updatedExpense: Expense): Promise<void> {
  const expenses = await getExpenses();
  const index = expenses.findIndex((e) => e.id === updatedExpense.id);
  if (index !== -1) {
    expenses[index] = updatedExpense;
    await setItem(KEYS.EXPENSES, expenses);
  }
}

export async function deleteExpense(id: string): Promise<void> {
  const expenses = await getExpenses();
  const filtered = expenses.filter((e) => e.id !== id);
  await setItem(KEYS.EXPENSES, filtered);
}

// Piggy Bank Entries
export async function getPiggyBankEntries(): Promise<PiggyBankEntry[]> {
  return getItem<PiggyBankEntry>(KEYS.PIGGY_BANK);
}

export async function addPiggyBankEntry(entry: PiggyBankEntry): Promise<void> {
  const entries = await getPiggyBankEntries();
  entries.push(entry);
  await setItem(KEYS.PIGGY_BANK, entries);
}

export async function updatePiggyBankEntry(updatedEntry: PiggyBankEntry): Promise<void> {
  const entries = await getPiggyBankEntries();
  const index = entries.findIndex((e) => e.id === updatedEntry.id);
  if (index !== -1) {
    entries[index] = updatedEntry;
    await setItem(KEYS.PIGGY_BANK, entries);
  }
}

export async function deletePiggyBankEntry(id: string): Promise<void> {
  const entries = await getPiggyBankEntries();
  const filtered = entries.filter((e) => e.id !== id);
  await setItem(KEYS.PIGGY_BANK, filtered);
}

// Savings Goals
export async function getSavingsGoals(): Promise<SavingsGoal[]> {
  return getItem<SavingsGoal>(KEYS.SAVINGS_GOALS);
}

export async function addSavingsGoal(goal: SavingsGoal): Promise<void> {
  const goals = await getSavingsGoals();
  goals.push(goal);
  await setItem(KEYS.SAVINGS_GOALS, goals);
}

export async function updateSavingsGoal(updatedGoal: SavingsGoal): Promise<void> {
  const goals = await getSavingsGoals();
  const index = goals.findIndex((g) => g.id === updatedGoal.id);
  if (index !== -1) {
    goals[index] = updatedGoal;
    await setItem(KEYS.SAVINGS_GOALS, goals);
  }
}

export async function deleteSavingsGoal(id: string): Promise<void> {
  const goals = await getSavingsGoals();
  const filtered = goals.filter((g) => g.id !== id);
  await setItem(KEYS.SAVINGS_GOALS, filtered);
}

// Group Savings
export async function getGroupSavings(): Promise<GroupSavings[]> {
  return getItem<GroupSavings>(KEYS.GROUP_SAVINGS);
}

export async function addGroupSavings(group: GroupSavings): Promise<void> {
  const groups = await getGroupSavings();
  groups.push(group);
  await setItem(KEYS.GROUP_SAVINGS, groups);
}

export async function updateGroupSavings(updatedGroup: GroupSavings): Promise<void> {
  const groups = await getGroupSavings();
  const index = groups.findIndex((g) => g.id === updatedGroup.id);
  if (index !== -1) {
    groups[index] = updatedGroup;
    await setItem(KEYS.GROUP_SAVINGS, groups);
  }
}

export async function deleteGroupSavings(id: string): Promise<void> {
  const groups = await getGroupSavings();
  const filtered = groups.filter((g) => g.id !== id);
  await setItem(KEYS.GROUP_SAVINGS, filtered);
}

// Group Contributions
export async function getGroupContributions(): Promise<GroupContribution[]> {
  return getItem<GroupContribution>(KEYS.GROUP_CONTRIBUTIONS);
}

export async function addGroupContribution(contribution: GroupContribution): Promise<void> {
  const contributions = await getGroupContributions();
  contributions.push(contribution);
  await setItem(KEYS.GROUP_CONTRIBUTIONS, contributions);
}

export async function updateGroupContribution(
  updatedContribution: GroupContribution
): Promise<void> {
  const contributions = await getGroupContributions();
  const index = contributions.findIndex((c) => c.id === updatedContribution.id);
  if (index !== -1) {
    contributions[index] = updatedContribution;
    await setItem(KEYS.GROUP_CONTRIBUTIONS, contributions);
  }
}

export async function deleteGroupContribution(id: string): Promise<void> {
  const contributions = await getGroupContributions();
  const filtered = contributions.filter((c) => c.id !== id);
  await setItem(KEYS.GROUP_CONTRIBUTIONS, filtered);
}

// Theme
export async function getTheme(): Promise<ThemeMode> {
  try {
    const theme = await AsyncStorage.getItem(KEYS.THEME);
    return (theme as ThemeMode) || 'light';
  } catch (error) {
    console.error('Error getting theme:', error);
    return 'light';
  }
}

export async function setTheme(theme: ThemeMode): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.THEME, theme);
  } catch (error) {
    console.error('Error setting theme:', error);
  }
}
