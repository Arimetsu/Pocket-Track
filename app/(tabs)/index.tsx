import { useTheme } from '@/contexts/ThemeContext';
import {
  getExpenses,
  getGroupContributions,
  getPiggyBankEntries,
  getSavingsGoals,
} from '@/utils/storage';
import { MaterialIcons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function HomeScreen() {
  const { colors, theme, toggleTheme } = useTheme();
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    totalExpenses: 0,
    totalPiggyBank: 0,
    totalGroupSavings: 0,
    activeGoals: 0,
    todayExpenses: 0,
    todayDeposits: 0,
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const expenses = await getExpenses();
      const piggyBankEntries = await getPiggyBankEntries();
      const savingsGoals = await getSavingsGoals();
      const groupContributions = await getGroupContributions();

      const today = new Date().toISOString().split('T')[0];

      // Calculate totals
      const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
      const totalDeposits = piggyBankEntries
        .filter((e) => e.type === 'deposit')
        .reduce((sum, e) => sum + e.amount, 0);
      const totalWithdrawals = piggyBankEntries
        .filter((e) => e.type === 'withdrawal')
        .reduce((sum, e) => sum + e.amount, 0);
      const totalPiggyBank = totalDeposits - totalWithdrawals;
      const totalGroupSavings = groupContributions.reduce((sum, c) => sum + c.amount, 0);
      const activeGoals = savingsGoals.filter((g) => g.status === 'active').length;

      // Today's stats
      const todayExpenses = expenses
        .filter((e) => e.date === today)
        .reduce((sum, e) => sum + e.amount, 0);
      const todayDeposits = piggyBankEntries
        .filter((e) => e.date === today && e.type === 'deposit')
        .reduce((sum, e) => sum + e.amount, 0);

      setStats({
        totalExpenses,
        totalPiggyBank,
        totalGroupSavings,
        activeGoals,
        todayExpenses,
        todayDeposits,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadStats();
    setRefreshing(false);
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 20,
      paddingTop: 60,
      backgroundColor: colors.card,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    headerTitle: {
      fontSize: 24,
      fontWeight: 'bold',
      color: colors.text,
    },
    themeToggle: {
      padding: 10,
    },
    content: {
      padding: 16,
    },
    section: {
      marginBottom: 20,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 12,
    },
    cardRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    card: {
      flex: 1,
      backgroundColor: colors.card,
      padding: 16,
      borderRadius: 12,
      marginHorizontal: 4,
      borderWidth: 1,
      borderColor: colors.border,
    },
    cardLabel: {
      fontSize: 12,
      color: colors.textSecondary,
      marginBottom: 4,
    },
    cardValue: {
      fontSize: 20,
      fontWeight: 'bold',
      color: colors.text,
    },
    largeCard: {
      backgroundColor: colors.card,
      padding: 20,
      borderRadius: 12,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    largeCardTitle: {
      fontSize: 14,
      color: colors.textSecondary,
      marginBottom: 8,
    },
    largeCardValue: {
      fontSize: 32,
      fontWeight: 'bold',
      color: colors.primary,
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>PocketTrack</Text>
        <TouchableOpacity style={styles.themeToggle} onPress={toggleTheme}>
          <MaterialIcons
            name={theme === 'light' ? 'dark-mode' : 'light-mode'}
            size={28}
            color={colors.text}
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Total Balance</Text>
          <View style={styles.largeCard}>
            <Text style={styles.largeCardTitle}>Piggy Bank</Text>
            <Text style={styles.largeCardValue}>₱{stats.totalPiggyBank.toFixed(2)}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Today's Activity</Text>
          <View style={styles.cardRow}>
            <View style={styles.card}>
              <Text style={styles.cardLabel}>Expenses</Text>
              <Text style={[styles.cardValue, { color: colors.danger }]}>
                ₱{stats.todayExpenses.toFixed(2)}
              </Text>
            </View>
            <View style={styles.card}>
              <Text style={styles.cardLabel}>Deposits</Text>
              <Text style={[styles.cardValue, { color: colors.success }]}>
                ₱{stats.todayDeposits.toFixed(2)}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Overview</Text>
          <View style={styles.cardRow}>
            <View style={styles.card}>
              <Text style={styles.cardLabel}>Total Expenses</Text>
              <Text style={styles.cardValue}>₱{stats.totalExpenses.toFixed(2)}</Text>
            </View>
            <View style={styles.card}>
              <Text style={styles.cardLabel}>Active Goals</Text>
              <Text style={styles.cardValue}>{stats.activeGoals}</Text>
            </View>
          </View>
          <View style={styles.cardRow}>
            <View style={styles.card}>
              <Text style={styles.cardLabel}>Group Savings</Text>
              <Text style={styles.cardValue}>₱{stats.totalGroupSavings.toFixed(2)}</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
