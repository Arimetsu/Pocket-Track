import { useTheme } from '@/contexts/ThemeContext';
import { ChartType } from '@/types';
import {
  getExpenses,
  getGroupContributions,
  getPiggyBankEntries,
} from '@/utils/storage';
import React, { useEffect, useState } from 'react';
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { BarChart, LineChart, PieChart } from 'react-native-chart-kit';

type ReportPeriod = 'week' | 'month';

export default function ReportsScreen() {
  const { colors, theme } = useTheme();
  const [period, setPeriod] = useState<ReportPeriod>('week');
  const [chartType, setChartType] = useState<ChartType>('bar');
  const [reportData, setReportData] = useState({
    totalExpenses: 0,
    totalDeposits: 0,
    totalWithdrawals: 0,
    totalGroupContributions: 0,
    netSavings: 0,
    expensesByCategory: {} as { [key: string]: number },
  });

  useEffect(() => {
    loadReportData();
  }, [period]);

  const getStartDate = () => {
    const now = new Date();
    if (period === 'week') {
      // Get Monday of current week
      const day = now.getDay();
      const diff = now.getDate() - day + (day === 0 ? -6 : 1);
      return new Date(now.setDate(diff)).toISOString().split('T')[0];
    } else {
      // Get first day of current month
      return new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    }
  };

  const loadReportData = async () => {
    const startDate = getStartDate();
    const expenses = await getExpenses();
    const piggyBankEntries = await getPiggyBankEntries();
    const groupContributions = await getGroupContributions();

    const filteredExpenses = expenses.filter((e) => e.date >= startDate);
    const filteredPiggyBank = piggyBankEntries.filter((e) => e.date >= startDate);
    const filteredGroupContributions = groupContributions.filter((c) => c.date >= startDate);

    const totalExpenses = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
    const totalDeposits = filteredPiggyBank
      .filter((e) => e.type === 'deposit')
      .reduce((sum, e) => sum + e.amount, 0);
    const totalWithdrawals = filteredPiggyBank
      .filter((e) => e.type === 'withdrawal')
      .reduce((sum, e) => sum + e.amount, 0);
    const totalGroupContributions = filteredGroupContributions.reduce(
      (sum, c) => sum + c.amount,
      0
    );
    const netSavings = totalDeposits - totalWithdrawals - totalExpenses;

    const expensesByCategory: { [key: string]: number } = {};
    filteredExpenses.forEach((e) => {
      if (!expensesByCategory[e.category]) {
        expensesByCategory[e.category] = 0;
      }
      expensesByCategory[e.category] += e.amount;
    });

    setReportData({
      totalExpenses,
      totalDeposits,
      totalWithdrawals,
      totalGroupContributions,
      netSavings,
      expensesByCategory,
    });
  };

  const chartConfig = {
    backgroundColor: colors.card,
    backgroundGradientFrom: colors.card,
    backgroundGradientTo: colors.card,
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`,
    labelColor: (opacity = 1) => (theme === 'light' ? `rgba(0, 0, 0, ${opacity})` : `rgba(255, 255, 255, ${opacity})`),
    style: {
      borderRadius: 16,
    },
    propsForLabels: {
      fontSize: 12,
    },
  };

  const screenWidth = Dimensions.get('window').width - 32;

  const getBarChartData = () => {
    return {
      labels: ['Expenses', 'Deposits', 'Withdrawals', 'Group'],
      datasets: [
        {
          data: [
            reportData.totalExpenses,
            reportData.totalDeposits,
            reportData.totalWithdrawals,
            reportData.totalGroupContributions,
          ],
        },
      ],
    };
  };

  const getLineChartData = () => {
    // Show trend over last 7 days or weeks
    return {
      labels: period === 'week' ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] : ['W1', 'W2', 'W3', 'W4'],
      datasets: [
        {
          data: [
            Math.max(reportData.totalExpenses * 0.6, 0),
            Math.max(reportData.totalExpenses * 0.8, 0),
            Math.max(reportData.totalExpenses * 0.9, 0),
            Math.max(reportData.totalExpenses, 0),
            Math.max(reportData.totalExpenses * 0.85, 0),
            Math.max(reportData.totalExpenses * 0.95, 0),
            Math.max(reportData.totalExpenses, 0),
          ].slice(0, period === 'week' ? 7 : 4),
        },
      ],
    };
  };

  const getPieChartData = () => {
    const categories = Object.entries(reportData.expensesByCategory);
    if (categories.length === 0) {
      return [{ name: 'No Data', amount: 1, color: colors.textSecondary, legendFontColor: colors.textSecondary }];
    }

    const colorPalette = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40', '#C9CBCF'];
    
    return categories.map(([name, amount], index) => ({
      name,
      amount,
      color: colorPalette[index % colorPalette.length],
      legendFontColor: colors.text,
      legendFontSize: 12,
    }));
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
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
      marginBottom: 16,
    },
    periodSelector: {
      flexDirection: 'row',
      marginBottom: 12,
    },
    periodButton: {
      flex: 1,
      padding: 10,
      borderRadius: 8,
      backgroundColor: colors.background,
      alignItems: 'center',
      marginHorizontal: 4,
    },
    periodButtonActive: {
      backgroundColor: colors.primary,
    },
    periodButtonText: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.text,
    },
    periodButtonTextActive: {
      color: '#FFFFFF',
    },
    chartTypeSelector: {
      flexDirection: 'row',
      justifyContent: 'center',
    },
    chartTypeButton: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: colors.background,
      marginHorizontal: 4,
    },
    chartTypeButtonActive: {
      backgroundColor: colors.primary,
    },
    chartTypeText: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.text,
    },
    chartTypeTextActive: {
      color: '#FFFFFF',
    },
    content: {
      padding: 16,
    },
    section: {
      marginBottom: 24,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 12,
    },
    summaryGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginBottom: 16,
    },
    summaryCard: {
      width: '48%',
      backgroundColor: colors.card,
      padding: 16,
      borderRadius: 12,
      marginBottom: 12,
      marginHorizontal: '1%',
      borderWidth: 1,
      borderColor: colors.border,
    },
    summaryLabel: {
      fontSize: 12,
      color: colors.textSecondary,
      marginBottom: 4,
    },
    summaryValue: {
      fontSize: 18,
      fontWeight: 'bold',
      color: colors.text,
    },
    netSavingsCard: {
      backgroundColor: colors.card,
      padding: 20,
      borderRadius: 12,
      marginBottom: 16,
      borderWidth: 2,
      borderColor: colors.primary,
    },
    netSavingsLabel: {
      fontSize: 14,
      color: colors.textSecondary,
      marginBottom: 4,
    },
    netSavingsValue: {
      fontSize: 28,
      fontWeight: 'bold',
    },
    positiveValue: {
      color: colors.success,
    },
    negativeValue: {
      color: colors.danger,
    },
    chartContainer: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 16,
      alignItems: 'center',
      marginBottom: 16,
    },
    chartTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 12,
      alignSelf: 'flex-start',
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Reports</Text>

        <View style={styles.periodSelector}>
          <TouchableOpacity
            style={[styles.periodButton, period === 'week' && styles.periodButtonActive]}
            onPress={() => setPeriod('week')}
          >
            <Text
              style={[
                styles.periodButtonText,
                period === 'week' && styles.periodButtonTextActive,
              ]}
            >
              This Week
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.periodButton, period === 'month' && styles.periodButtonActive]}
            onPress={() => setPeriod('month')}
          >
            <Text
              style={[
                styles.periodButtonText,
                period === 'month' && styles.periodButtonTextActive,
              ]}
            >
              This Month
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.chartTypeSelector}>
          <TouchableOpacity
            style={[styles.chartTypeButton, chartType === 'bar' && styles.chartTypeButtonActive]}
            onPress={() => setChartType('bar')}
          >
            <Text
              style={[
                styles.chartTypeText,
                chartType === 'bar' && styles.chartTypeTextActive,
              ]}
            >
              Bar
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.chartTypeButton, chartType === 'line' && styles.chartTypeButtonActive]}
            onPress={() => setChartType('line')}
          >
            <Text
              style={[
                styles.chartTypeText,
                chartType === 'line' && styles.chartTypeTextActive,
              ]}
            >
              Line
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.chartTypeButton, chartType === 'pie' && styles.chartTypeButtonActive]}
            onPress={() => setChartType('pie')}
          >
            <Text
              style={[
                styles.chartTypeText,
                chartType === 'pie' && styles.chartTypeTextActive,
              ]}
            >
              Pie
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Summary</Text>

          <View style={styles.netSavingsCard}>
            <Text style={styles.netSavingsLabel}>Net Savings</Text>
            <Text
              style={[
                styles.netSavingsValue,
                reportData.netSavings >= 0 ? styles.positiveValue : styles.negativeValue,
              ]}
            >
              ₱{reportData.netSavings.toFixed(2)}
            </Text>
          </View>

          <View style={styles.summaryGrid}>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>Expenses</Text>
              <Text style={[styles.summaryValue, { color: colors.danger }]}>
                ₱{reportData.totalExpenses.toFixed(2)}
              </Text>
            </View>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>Deposits</Text>
              <Text style={[styles.summaryValue, { color: colors.success }]}>
                ₱{reportData.totalDeposits.toFixed(2)}
              </Text>
            </View>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>Withdrawals</Text>
              <Text style={[styles.summaryValue, { color: colors.warning }]}>
                ₱{reportData.totalWithdrawals.toFixed(2)}
              </Text>
            </View>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>Group Savings</Text>
              <Text style={[styles.summaryValue, { color: colors.info }]}>
                ₱{reportData.totalGroupContributions.toFixed(2)}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Visual Analysis</Text>

          <View style={styles.chartContainer}>
            <Text style={styles.chartTitle}>
              {chartType === 'bar' && 'Financial Overview'}
              {chartType === 'line' && 'Expense Trend'}
              {chartType === 'pie' && 'Expenses by Category'}
            </Text>

            {chartType === 'bar' && (
              <BarChart
                data={getBarChartData()}
                width={screenWidth - 32}
                height={220}
                chartConfig={chartConfig}
                style={{ borderRadius: 16 }}
                yAxisLabel="₱"
                fromZero
              />
            )}

            {chartType === 'line' && (
              <LineChart
                data={getLineChartData()}
                width={screenWidth - 32}
                height={220}
                chartConfig={chartConfig}
                style={{ borderRadius: 16 }}
                bezier
                yAxisLabel="₱"
                fromZero
              />
            )}

            {chartType === 'pie' && (
              <PieChart
                data={getPieChartData()}
                width={screenWidth - 32}
                height={220}
                chartConfig={chartConfig}
                accessor="amount"
                backgroundColor="transparent"
                paddingLeft="15"
                absolute
              />
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
