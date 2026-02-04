import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/contexts/ThemeContext';
import { CompletedMonth, PiggyBankEntry, SavingsGoal } from '@/types';
import {
    addPiggyBankEntry,
    addSavingsGoal,
    deletePiggyBankEntry,
    deleteSavingsGoal,
    getPiggyBankEntries,
    getSavingsGoals,
    updatePiggyBankEntry,
    updateSavingsGoal,
} from '@/utils/storage';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

type ModalType = 'entry' | 'goal' | 'none';

export default function PiggyBankScreen() {
  const { colors } = useTheme();
  const [entries, setEntries] = useState<PiggyBankEntry[]>([]);
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [modalType, setModalType] = useState<ModalType>('none');
  const [editingEntry, setEditingEntry] = useState<PiggyBankEntry | null>(null);
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);
  
  // Entry form states
  const [entryAmount, setEntryAmount] = useState('');
  const [entryType, setEntryType] = useState<'deposit' | 'withdrawal'>('deposit');
  const [entryNote, setEntryNote] = useState('');
  const [entryDate, setEntryDate] = useState(new Date().toISOString().split('T')[0]);
  
  // Goal form states
  const [goalName, setGoalName] = useState('');
  const [goalDailyAmount, setGoalDailyAmount] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const entriesData = await getPiggyBankEntries();
    const goalsData = await getSavingsGoals();
    setEntries(entriesData.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    setGoals(goalsData);
  };

  const getTotalBalance = () => {
    const deposits = entries.filter(e => e.type === 'deposit').reduce((sum, e) => sum + e.amount, 0);
    const withdrawals = entries.filter(e => e.type === 'withdrawal').reduce((sum, e) => sum + e.amount, 0);
    return deposits - withdrawals;
  };

  const handleSaveEntry = async () => {
    if (!entryAmount || parseFloat(entryAmount) <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    const entryData: PiggyBankEntry = {
      id: editingEntry?.id || Date.now().toString(),
      amount: parseFloat(entryAmount),
      type: entryType,
      note: entryNote,
      date: entryDate,
      createdAt: editingEntry?.createdAt || new Date().toISOString(),
    };

    if (editingEntry) {
      await updatePiggyBankEntry(entryData);
    } else {
      await addPiggyBankEntry(entryData);
    }

    resetEntryForm();
    loadData();
  };

  const handleSaveGoal = async () => {
    if (!goalName.trim() || !goalDailyAmount || parseFloat(goalDailyAmount) <= 0) {
      Alert.alert('Error', 'Please enter valid goal details');
      return;
    }

    const goalData: SavingsGoal = {
      id: editingGoal?.id || Date.now().toString(),
      name: goalName,
      dailyAmount: parseFloat(goalDailyAmount),
      startDate: editingGoal?.startDate || new Date().toISOString().split('T')[0],
      currentAmount: editingGoal?.currentAmount || 0,
      carryOver: editingGoal?.carryOver || 0,
      status: editingGoal?.status || 'active',
      completedMonths: editingGoal?.completedMonths || [],
      createdAt: editingGoal?.createdAt || new Date().toISOString(),
    };

    if (editingGoal) {
      await updateSavingsGoal(goalData);
    } else {
      await addSavingsGoal(goalData);
    }

    resetGoalForm();
    loadData();
  };

  const handleEditEntry = (entry: PiggyBankEntry) => {
    setEditingEntry(entry);
    setEntryAmount(entry.amount.toString());
    setEntryType(entry.type);
    setEntryNote(entry.note || '');
    setEntryDate(entry.date);
    setModalType('entry');
  };

  const handleDeleteEntry = (id: string) => {
    Alert.alert('Delete Entry', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deletePiggyBankEntry(id);
          loadData();
        },
      },
    ]);
  };

  const handleEditGoal = (goal: SavingsGoal) => {
    setEditingGoal(goal);
    setGoalName(goal.name);
    setGoalDailyAmount(goal.dailyAmount.toString());
    setModalType('goal');
  };

  const handleDeleteGoal = (id: string) => {
    Alert.alert('Delete Goal', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteSavingsGoal(id);
          loadData();
        },
      },
    ]);
  };

  const handleCompleteMonth = async (goal: SavingsGoal) => {
    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const targetAmount = goal.dailyAmount * daysInMonth + goal.carryOver;

    Alert.alert(
      'Complete Month',
      `Target: ₱${targetAmount.toFixed(2)}\nCurrent: ₱${goal.currentAmount.toFixed(2)}\n\nDid you reach your goal?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Yes, Reached Goal',
          onPress: async () => {
            const completedMonth: CompletedMonth = {
              month: currentMonth,
              targetAmount,
              savedAmount: goal.currentAmount,
              shortfall: 0,
              completedDate: new Date().toISOString(),
            };

            const updatedGoal = {
              ...goal,
              currentAmount: 0,
              carryOver: 0,
              completedMonths: [...goal.completedMonths, completedMonth],
            };

            await updateSavingsGoal(updatedGoal);
            loadData();
            Alert.alert('Success', 'Goal completed! 🎉');
          },
        },
        {
          text: 'No, Short of Goal',
          style: 'destructive',
          onPress: async () => {
            const shortfall = targetAmount - goal.currentAmount;
            const completedMonth: CompletedMonth = {
              month: currentMonth,
              targetAmount,
              savedAmount: goal.currentAmount,
              shortfall,
            };

            const updatedGoal = {
              ...goal,
              currentAmount: 0,
              carryOver: shortfall,
              completedMonths: [...goal.completedMonths, completedMonth],
            };

            await updateSavingsGoal(updatedGoal);
            loadData();
            Alert.alert('Carried Over', `₱${shortfall.toFixed(2)} will be added to next month's goal`);
          },
        },
      ]
    );
  };

  const resetEntryForm = () => {
    setEntryAmount('');
    setEntryType('deposit');
    setEntryNote('');
    setEntryDate(new Date().toISOString().split('T')[0]);
    setEditingEntry(null);
    setModalType('none');
  };

  const resetGoalForm = () => {
    setGoalName('');
    setGoalDailyAmount('');
    setEditingGoal(null);
    setModalType('none');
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
      marginBottom: 12,
    },
    balanceCard: {
      backgroundColor: colors.success + '20',
      padding: 16,
      borderRadius: 12,
      marginTop: 8,
    },
    balanceLabel: {
      fontSize: 14,
      color: colors.textSecondary,
    },
    balanceAmount: {
      fontSize: 32,
      fontWeight: 'bold',
      color: colors.success,
    },
    content: {
      flex: 1,
    },
    section: {
      padding: 16,
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: colors.text,
    },
    addButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.primary,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
    },
    addButtonText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '600',
      marginLeft: 4,
    },
    goalCard: {
      backgroundColor: colors.card,
      padding: 16,
      borderRadius: 12,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    goalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 8,
    },
    goalName: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.text,
      flex: 1,
    },
    goalAmount: {
      fontSize: 14,
      color: colors.primary,
      fontWeight: '600',
    },
    goalProgress: {
      marginTop: 8,
    },
    goalProgressText: {
      fontSize: 12,
      color: colors.textSecondary,
      marginBottom: 4,
    },
    progressBar: {
      height: 8,
      backgroundColor: colors.background,
      borderRadius: 4,
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      backgroundColor: colors.primary,
    },
    goalActions: {
      flexDirection: 'row',
      marginTop: 12,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingTop: 12,
    },
    actionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      marginRight: 16,
    },
    actionText: {
      marginLeft: 4,
      fontSize: 14,
      color: colors.primary,
    },
    entryItem: {
      backgroundColor: colors.card,
      padding: 16,
      borderRadius: 12,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    entryHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    entryAmount: {
      fontSize: 18,
      fontWeight: 'bold',
    },
    depositAmount: {
      color: colors.success,
    },
    withdrawalAmount: {
      color: colors.danger,
    },
    entryType: {
      fontSize: 12,
      fontWeight: '600',
      textTransform: 'uppercase',
    },
    entryNote: {
      fontSize: 14,
      color: colors.text,
      marginBottom: 8,
    },
    entryDate: {
      fontSize: 12,
      color: colors.textSecondary,
    },
    entryActions: {
      flexDirection: 'row',
      marginTop: 12,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingTop: 12,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalContent: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 24,
      width: '90%',
      maxWidth: 400,
    },
    modalTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: colors.text,
      marginBottom: 20,
    },
    input: {
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 8,
      padding: 12,
      marginBottom: 16,
      color: colors.text,
      fontSize: 16,
    },
    label: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 8,
    },
    typeSelector: {
      flexDirection: 'row',
      marginBottom: 16,
    },
    typeButton: {
      flex: 1,
      padding: 12,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      marginHorizontal: 4,
    },
    typeButtonSelected: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    typeButtonText: {
      color: colors.text,
      fontSize: 14,
      fontWeight: '600',
    },
    typeButtonTextSelected: {
      color: '#FFFFFF',
    },
    modalButtons: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 20,
    },
    modalButton: {
      flex: 1,
      padding: 14,
      borderRadius: 8,
      alignItems: 'center',
      marginHorizontal: 4,
    },
    cancelButton: {
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
    },
    saveButton: {
      backgroundColor: colors.primary,
    },
    buttonText: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.text,
    },
    saveButtonText: {
      color: '#FFFFFF',
    },
    emptyContainer: {
      alignItems: 'center',
      padding: 40,
    },
    emptyText: {
      fontSize: 16,
      color: colors.textSecondary,
      marginTop: 12,
    },
  });

  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Piggy Bank</Text>
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Total Balance</Text>
          <Text style={styles.balanceAmount}>₱{getTotalBalance().toFixed(2)}</Text>
        </View>
      </View>

      <ScrollView style={styles.content}>
        {/* Savings Goals Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Savings Goals</Text>
            <TouchableOpacity style={styles.addButton} onPress={() => setModalType('goal')}>
              <IconSymbol size={16} name="plus" color="#FFFFFF" />
              <Text style={styles.addButtonText}>Add Goal</Text>
            </TouchableOpacity>
          </View>

          {goals.length === 0 ? (
            <View style={styles.emptyContainer}>
              <IconSymbol size={48} name="target" color={colors.textSecondary} />
              <Text style={styles.emptyText}>No savings goals yet</Text>
            </View>
          ) : (
            goals.map((goal) => {
              const monthTarget = goal.dailyAmount * daysInMonth + goal.carryOver;
              const progress = (goal.currentAmount / monthTarget) * 100;
              
              return (
                <View key={goal.id} style={styles.goalCard}>
                  <View style={styles.goalHeader}>
                    <Text style={styles.goalName}>{goal.name}</Text>
                    <Text style={styles.goalAmount}>₱{goal.dailyAmount}/day</Text>
                  </View>
                  
                  {goal.carryOver > 0 && (
                    <Text style={[styles.goalProgressText, { color: colors.warning }]}>
                      Carry over: ₱{goal.carryOver.toFixed(2)}
                    </Text>
                  )}
                  
                  <View style={styles.goalProgress}>
                    <Text style={styles.goalProgressText}>
                      ₱{goal.currentAmount.toFixed(2)} / ₱{monthTarget.toFixed(2)}
                    </Text>
                    <View style={styles.progressBar}>
                      <View style={[styles.progressFill, { width: `${Math.min(progress, 100)}%` }]} />
                    </View>
                  </View>

                  <View style={styles.goalActions}>
                    <TouchableOpacity style={styles.actionButton} onPress={() => handleEditGoal(goal)}>
                      <IconSymbol size={16} name="pencil" color={colors.primary} />
                      <Text style={styles.actionText}>Edit</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.actionButton} onPress={() => handleCompleteMonth(goal)}>
                      <IconSymbol size={16} name="checkmark.circle" color={colors.success} />
                      <Text style={[styles.actionText, { color: colors.success }]}>Complete</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.actionButton} onPress={() => handleDeleteGoal(goal.id)}>
                      <IconSymbol size={16} name="trash" color={colors.danger} />
                      <Text style={[styles.actionText, { color: colors.danger }]}>Delete</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })
          )}
        </View>

        {/* Entries Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Transactions</Text>
            <TouchableOpacity style={styles.addButton} onPress={() => setModalType('entry')}>
              <IconSymbol size={16} name="plus" color="#FFFFFF" />
              <Text style={styles.addButtonText}>Add Entry</Text>
            </TouchableOpacity>
          </View>

          {entries.length === 0 ? (
            <View style={styles.emptyContainer}>
              <IconSymbol size={48} name="banknote" color={colors.textSecondary} />
              <Text style={styles.emptyText}>No transactions yet</Text>
            </View>
          ) : (
            entries.map((entry) => (
              <View key={entry.id} style={styles.entryItem}>
                <View style={styles.entryHeader}>
                  <Text
                    style={[
                      styles.entryAmount,
                      entry.type === 'deposit' ? styles.depositAmount : styles.withdrawalAmount,
                    ]}
                  >
                    {entry.type === 'deposit' ? '+' : '-'}₱{entry.amount.toFixed(2)}
                  </Text>
                  <Text style={[styles.entryType, { color: entry.type === 'deposit' ? colors.success : colors.danger }]}>
                    {entry.type}
                  </Text>
                </View>
                {entry.note && <Text style={styles.entryNote}>{entry.note}</Text>}
                <Text style={styles.entryDate}>{entry.date}</Text>
                <View style={styles.entryActions}>
                  <TouchableOpacity style={styles.actionButton} onPress={() => handleEditEntry(entry)}>
                    <IconSymbol size={16} name="pencil" color={colors.primary} />
                    <Text style={styles.actionText}>Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.actionButton} onPress={() => handleDeleteEntry(entry.id)}>
                    <IconSymbol size={16} name="trash" color={colors.danger} />
                    <Text style={[styles.actionText, { color: colors.danger }]}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* Entry Modal */}
      <Modal visible={modalType === 'entry'} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{editingEntry ? 'Edit Entry' : 'Add Entry'}</Text>

            <Text style={styles.label}>Type</Text>
            <View style={styles.typeSelector}>
              <TouchableOpacity
                style={[styles.typeButton, entryType === 'deposit' && styles.typeButtonSelected]}
                onPress={() => setEntryType('deposit')}
              >
                <Text style={[styles.typeButtonText, entryType === 'deposit' && styles.typeButtonTextSelected]}>
                  Deposit
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.typeButton, entryType === 'withdrawal' && styles.typeButtonSelected]}
                onPress={() => setEntryType('withdrawal')}
              >
                <Text style={[styles.typeButtonText, entryType === 'withdrawal' && styles.typeButtonTextSelected]}>
                  Withdrawal
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Amount (₱)</Text>
            <TextInput
              style={styles.input}
              placeholder="0.00"
              placeholderTextColor={colors.textSecondary}
              keyboardType="decimal-pad"
              value={entryAmount}
              onChangeText={setEntryAmount}
            />

            <Text style={styles.label}>Note (Optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="Add a note..."
              placeholderTextColor={colors.textSecondary}
              value={entryNote}
              onChangeText={setEntryNote}
            />

            <Text style={styles.label}>Date</Text>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={colors.textSecondary}
              value={entryDate}
              onChangeText={setEntryDate}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={resetEntryForm}>
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, styles.saveButton]} onPress={handleSaveEntry}>
                <Text style={[styles.buttonText, styles.saveButtonText]}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Goal Modal */}
      <Modal visible={modalType === 'goal'} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{editingGoal ? 'Edit Goal' : 'Create Savings Goal'}</Text>

            <Text style={styles.label}>Goal Name</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Emergency Fund"
              placeholderTextColor={colors.textSecondary}
              value={goalName}
              onChangeText={setGoalName}
            />

            <Text style={styles.label}>Daily Amount (₱)</Text>
            <TextInput
              style={styles.input}
              placeholder="20"
              placeholderTextColor={colors.textSecondary}
              keyboardType="decimal-pad"
              value={goalDailyAmount}
              onChangeText={setGoalDailyAmount}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={resetGoalForm}>
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, styles.saveButton]} onPress={handleSaveGoal}>
                <Text style={[styles.buttonText, styles.saveButtonText]}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
