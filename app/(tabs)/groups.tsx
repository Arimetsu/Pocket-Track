import { useTheme } from '@/contexts/ThemeContext';
import { GroupContribution, GroupSavings } from '@/types';
import {
    addGroupContribution,
    addGroupSavings,
    deleteGroupContribution,
    deleteGroupSavings,
    getGroupContributions,
    getGroupSavings,
    updateGroupContribution,
    updateGroupSavings,
} from '@/utils/storage';
import { MaterialIcons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

type ModalType = 'group' | 'contribution' | 'none';

export default function GroupsScreen() {
  const { colors } = useTheme();
  const [groups, setGroups] = useState<GroupSavings[]>([]);
  const [contributions, setContributions] = useState<GroupContribution[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<GroupSavings | null>(null);
  const [modalType, setModalType] = useState<ModalType>('none');
  const [editingGroup, setEditingGroup] = useState<GroupSavings | null>(null);
  const [editingContribution, setEditingContribution] = useState<GroupContribution | null>(null);

  // Group form
  const [groupName, setGroupName] = useState('');
  const [groupMembers, setGroupMembers] = useState<string[]>([]);
  const [newMemberName, setNewMemberName] = useState('');

  // Contribution form
  const [selectedMember, setSelectedMember] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const groupsData = await getGroupSavings();
    const contributionsData = await getGroupContributions();
    setGroups(groupsData);
    setContributions(contributionsData);
  };

  const getGroupTotal = (groupId: string) => {
    return contributions
      .filter((c) => c.groupId === groupId)
      .reduce((sum, c) => sum + c.amount, 0);
  };

  const getGroupContributionsByPerson = (groupId: string) => {
    const groupContributions = contributions.filter((c) => c.groupId === groupId);
    const byPerson: { [name: string]: number } = {};

    groupContributions.forEach((c) => {
      if (!byPerson[c.personName]) {
        byPerson[c.personName] = 0;
      }
      byPerson[c.personName] += c.amount;
    });

    return byPerson;
  };

  const addMember = () => {
    if (!newMemberName.trim()) return;
    if (groupMembers.includes(newMemberName.trim())) {
      Alert.alert('Error', 'Member already added');
      return;
    }
    setGroupMembers([...groupMembers, newMemberName.trim()]);
    setNewMemberName('');
  };

  const removeMember = (name: string) => {
    setGroupMembers(groupMembers.filter((m) => m !== name));
  };

  const handleSaveGroup = async () => {
    if (!groupName.trim()) {
      Alert.alert('Error', 'Please enter a group name');
      return;
    }
    if (groupMembers.length === 0) {
      Alert.alert('Error', 'Please add at least one member');
      return;
    }

    const groupData: GroupSavings = {
      id: editingGroup?.id || Date.now().toString(),
      name: groupName,
      members: groupMembers,
      createdAt: editingGroup?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (editingGroup) {
      await updateGroupSavings(groupData);
    } else {
      await addGroupSavings(groupData);
    }

    resetGroupForm();
    loadData();
  };

  const handleSaveContribution = async () => {
    if (!selectedGroup) return;

    if (!selectedMember || !amount || parseFloat(amount) <= 0) {
      Alert.alert('Error', 'Please select a member and enter a valid amount');
      return;
    }

    const contributionData: GroupContribution = {
      id: editingContribution?.id || Date.now().toString(),
      groupId: selectedGroup.id,
      personName: selectedMember,
      amount: parseFloat(amount),
      date,
      note,
      createdAt: editingContribution?.createdAt || new Date().toISOString(),
    };

    if (editingContribution) {
      await updateGroupContribution(contributionData);
    } else {
      await addGroupContribution(contributionData);
    }

    resetContributionForm();
    loadData();
  };

  const handleEditGroup = (group: GroupSavings) => {
    setEditingGroup(group);
    setGroupName(group.name);
    setGroupMembers(group.members || []);
    setModalType('group');
  };

  const handleDeleteGroup = (id: string) => {
    Alert.alert('Delete Group', 'This will also delete all contributions. Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteGroupSavings(id);
          const groupContributions = contributions.filter((c) => c.groupId === id);
          for (const contrib of groupContributions) {
            await deleteGroupContribution(contrib.id);
          }
          if (selectedGroup?.id === id) {
            setSelectedGroup(null);
          }
          loadData();
        },
      },
    ]);
  };

  const handleAddContribution = (group: GroupSavings) => {
    if (!group.members || group.members.length === 0) {
      Alert.alert('No Members', 'Please add members to the group first');
      return;
    }
    setSelectedGroup(group);
    setSelectedMember(group.members[0]);
    setModalType('contribution');
  };

  const handleEditContribution = (contribution: GroupContribution) => {
    setEditingContribution(contribution);
    setSelectedMember(contribution.personName);
    setAmount(contribution.amount.toString());
    setNote(contribution.note || '');
    setDate(contribution.date);
    const group = groups.find((g) => g.id === contribution.groupId);
    if (group) {
      setSelectedGroup(group);
      setModalType('contribution');
    }
  };

  const handleDeleteContribution = (id: string) => {
    Alert.alert('Delete Contribution', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteGroupContribution(id);
          loadData();
        },
      },
    ]);
  };

  const resetGroupForm = () => {
    setGroupName('');
    setGroupMembers([]);
    setNewMemberName('');
    setEditingGroup(null);
    setModalType('none');
  };

  const resetContributionForm = () => {
    setSelectedMember('');
    setAmount('');
    setNote('');
    setDate(new Date().toISOString().split('T')[0]);
    setEditingContribution(null);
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
      fontSize: 28,
      fontWeight: 'bold',
      color: colors.text,
    },
    addButton: {
      position: 'absolute',
      right: 20,
      bottom: 20,
      width: 60,
      height: 60,
      borderRadius: 30,
      backgroundColor: colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 4,
      elevation: 5,
    },
    content: {
      padding: 16,
    },
    groupCard: {
      backgroundColor: colors.card,
      padding: 20,
      borderRadius: 16,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    groupHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    groupName: {
      fontSize: 20,
      fontWeight: 'bold',
      color: colors.text,
      flex: 1,
    },
    groupTotal: {
      fontSize: 22,
      fontWeight: 'bold',
      color: colors.primary,
    },
    groupActions: {
      flexDirection: 'row',
      marginTop: 16,
      paddingTop: 16,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      flexWrap: 'wrap',
    },
    actionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.background,
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 20,
      marginRight: 8,
      marginBottom: 8,
    },
    actionText: {
      marginLeft: 6,
      fontSize: 14,
      fontWeight: '600',
      color: colors.primary,
    },
    membersSection: {
      marginTop: 12,
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    membersTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 12,
    },
    memberRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 8,
      paddingHorizontal: 12,
      backgroundColor: colors.background,
      borderRadius: 8,
      marginBottom: 8,
    },
    memberName: {
      fontSize: 15,
      color: colors.text,
      fontWeight: '500',
    },
    memberAmount: {
      fontSize: 16,
      fontWeight: 'bold',
      color: colors.primary,
    },
    contributionsSection: {
      marginTop: 16,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 12,
    },
    contributionItem: {
      backgroundColor: colors.background,
      padding: 14,
      borderRadius: 12,
      marginBottom: 10,
    },
    contributionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 6,
    },
    contributionPerson: {
      fontSize: 15,
      fontWeight: '600',
      color: colors.text,
    },
    contributionAmount: {
      fontSize: 16,
      fontWeight: 'bold',
      color: colors.success,
    },
    contributionDetails: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 6,
    },
    contributionNote: {
      fontSize: 13,
      color: colors.textSecondary,
      flex: 1,
    },
    contributionDate: {
      fontSize: 12,
      color: colors.textSecondary,
    },
    contributionActions: {
      flexDirection: 'row',
      marginTop: 10,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingTop: 10,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.6)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalContent: {
      backgroundColor: colors.card,
      borderRadius: 20,
      padding: 24,
      width: '90%',
      maxWidth: 400,
      maxHeight: '80%',
    },
    modalTitle: {
      fontSize: 22,
      fontWeight: 'bold',
      color: colors.text,
      marginBottom: 20,
    },
    input: {
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 14,
      marginBottom: 16,
      color: colors.text,
      fontSize: 16,
    },
    label: {
      fontSize: 15,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 8,
    },
    memberInputRow: {
      flexDirection: 'row',
      marginBottom: 16,
    },
    memberInput: {
      flex: 1,
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 14,
      color: colors.text,
      fontSize: 16,
      marginRight: 8,
    },
    addMemberButton: {
      backgroundColor: colors.primary,
      borderRadius: 12,
      padding: 14,
      justifyContent: 'center',
      alignItems: 'center',
      width: 50,
    },
    membersList: {
      maxHeight: 150,
      marginBottom: 16,
    },
    membersScrollContent: {
      flexDirection: 'row',
      flexWrap: 'wrap',
    },
    memberChip: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.primary + '20',
      borderRadius: 20,
      paddingVertical: 8,
      paddingLeft: 16,
      paddingRight: 12,
      marginRight: 8,
      marginBottom: 8,
    },
    memberChipText: {
      color: colors.primary,
      fontWeight: '600',
      marginRight: 8,
    },
    removeButton: {
      padding: 4,
    },
    dropdownContainer: {
      marginBottom: 16,
    },
    dropdownButton: {
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 14,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    dropdownButtonText: {
      fontSize: 16,
      color: colors.text,
    },
    dropdownList: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      marginTop: 8,
      maxHeight: 200,
    },
    dropdownItem: {
      padding: 14,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    dropdownItemLast: {
      borderBottomWidth: 0,
    },
    dropdownItemSelected: {
      backgroundColor: colors.primary + '20',
    },
    dropdownItemText: {
      fontSize: 16,
      color: colors.text,
    },
    modalButtons: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 20,
    },
    modalButton: {
      flex: 1,
      padding: 16,
      borderRadius: 12,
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
      padding: 60,
      marginTop: 40,
    },
    emptyText: {
      fontSize: 16,
      color: colors.textSecondary,
      marginTop: 16,
      textAlign: 'center',
      lineHeight: 24,
    },
  });

  const [showDropdown, setShowDropdown] = useState(false);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Group Savings</Text>
      </View>

      <ScrollView style={styles.content}>
        {groups.length === 0 ? (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="group-add" size={80} color={colors.textSecondary} />
            <Text style={styles.emptyText}>
              No groups yet.{'\n'}Create one to start saving together!
            </Text>
          </View>
        ) : (
          groups.map((group) => {
            const groupContribs = contributions.filter((c) => c.groupId === group.id);
            const byPerson = getGroupContributionsByPerson(group.id);

            return (
              <View key={group.id} style={styles.groupCard}>
                <View style={styles.groupHeader}>
                  <Text style={styles.groupName}>{group.name}</Text>
                  <Text style={styles.groupTotal}>₱{getGroupTotal(group.id).toFixed(2)}</Text>
                </View>

                {/* Members Summary */}
                {group.members && group.members.length > 0 && (
                  <View style={styles.membersSection}>
                    <Text style={styles.membersTitle}>Members</Text>
                    {group.members.map((member) => (
                      <View key={member} style={styles.memberRow}>
                        <Text style={styles.memberName}>{member}</Text>
                        <Text style={styles.memberAmount}>
                          ₱{(byPerson[member] || 0).toFixed(2)}
                        </Text>
                      </View>
                    ))}
                  </View>
                )}

                {/* Recent Contributions */}
                {groupContribs.length > 0 && (
                  <View style={styles.contributionsSection}>
                    <Text style={styles.sectionTitle}>Recent Contributions</Text>
                    {groupContribs
                      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                      .slice(0, 3)
                      .map((contrib) => (
                        <View key={contrib.id} style={styles.contributionItem}>
                          <View style={styles.contributionHeader}>
                            <Text style={styles.contributionPerson}>{contrib.personName}</Text>
                            <Text style={styles.contributionAmount}>
                              ₱{contrib.amount.toFixed(2)}
                            </Text>
                          </View>
                          <View style={styles.contributionDetails}>
                            <Text style={styles.contributionNote}>{contrib.note || 'No note'}</Text>
                            <Text style={styles.contributionDate}>{contrib.date}</Text>
                          </View>
                          <View style={styles.contributionActions}>
                            <TouchableOpacity
                              style={styles.actionButton}
                              onPress={() => handleEditContribution(contrib)}
                            >
                              <MaterialIcons name="edit" size={16} color={colors.primary} />
                              <Text style={styles.actionText}>Edit</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                              style={styles.actionButton}
                              onPress={() => handleDeleteContribution(contrib.id)}
                            >
                              <MaterialIcons name="delete" size={16} color={colors.danger} />
                              <Text style={[styles.actionText, { color: colors.danger }]}>
                                Delete
                              </Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      ))}
                  </View>
                )}

                <View style={styles.groupActions}>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => handleAddContribution(group)}
                  >
                    <MaterialIcons name="add-circle" size={18} color={colors.primary} />
                    <Text style={styles.actionText}>Add Contribution</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => handleEditGroup(group)}
                  >
                    <MaterialIcons name="edit" size={18} color={colors.primary} />
                    <Text style={styles.actionText}>Edit Group</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => handleDeleteGroup(group.id)}
                  >
                    <MaterialIcons name="delete" size={18} color={colors.danger} />
                    <Text style={[styles.actionText, { color: colors.danger }]}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      <TouchableOpacity style={styles.addButton} onPress={() => setModalType('group')}>
        <MaterialIcons name="add" size={32} color="#FFFFFF" />
      </TouchableOpacity>

      {/* Group Modal */}
      <Modal visible={modalType === 'group'} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editingGroup ? 'Edit Group' : 'Create Group'}
            </Text>

            <Text style={styles.label}>Group Name</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Friends Vacation Fund"
              placeholderTextColor={colors.textSecondary}
              value={groupName}
              onChangeText={setGroupName}
            />

            <Text style={styles.label}>Add Members</Text>
            <View style={styles.memberInputRow}>
              <TextInput
                style={styles.memberInput}
                placeholder="Enter member name"
                placeholderTextColor={colors.textSecondary}
                value={newMemberName}
                onChangeText={setNewMemberName}
                onSubmitEditing={addMember}
              />
              <TouchableOpacity style={styles.addMemberButton} onPress={addMember}>
                <MaterialIcons name="add" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            {groupMembers.length > 0 && (
              <ScrollView style={styles.membersList}>
                <View style={styles.membersScrollContent}>
                  {groupMembers.map((member) => (
                    <View key={member} style={styles.memberChip}>
                      <Text style={styles.memberChipText}>{member}</Text>
                      <TouchableOpacity
                        style={styles.removeButton}
                        onPress={() => removeMember(member)}
                      >
                        <MaterialIcons name="close" size={18} color={colors.primary} />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              </ScrollView>
            )}

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={resetGroupForm}
              >
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleSaveGroup}
              >
                <Text style={[styles.buttonText, styles.saveButtonText]}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Contribution Modal */}
      <Modal visible={modalType === 'contribution'} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editingContribution ? 'Edit Contribution' : 'Add Contribution'}
            </Text>

            <Text style={styles.label}>Select Member</Text>
            <View style={styles.dropdownContainer}>
              <TouchableOpacity
                style={styles.dropdownButton}
                onPress={() => setShowDropdown(!showDropdown)}
              >
                <Text style={styles.dropdownButtonText}>
                  {selectedMember || 'Choose member...'}
                </Text>
                <MaterialIcons
                  name={showDropdown ? 'arrow-drop-up' : 'arrow-drop-down'}
                  size={24}
                  color={colors.text}
                />
              </TouchableOpacity>
              {showDropdown && (
                <ScrollView style={styles.dropdownList}>
                  {selectedGroup?.members?.map((member, index) => (
                    <TouchableOpacity
                      key={member}
                      style={[
                        styles.dropdownItem,
                        index === (selectedGroup.members?.length || 0) - 1 &&
                          styles.dropdownItemLast,
                        selectedMember === member && styles.dropdownItemSelected,
                      ]}
                      onPress={() => {
                        setSelectedMember(member);
                        setShowDropdown(false);
                      }}
                    >
                      <Text style={styles.dropdownItemText}>{member}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}
            </View>

            <Text style={styles.label}>Amount (₱)</Text>
            <TextInput
              style={styles.input}
              placeholder="0.00"
              placeholderTextColor={colors.textSecondary}
              keyboardType="decimal-pad"
              value={amount}
              onChangeText={setAmount}
            />

            <Text style={styles.label}>Note (Optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="Add a note..."
              placeholderTextColor={colors.textSecondary}
              value={note}
              onChangeText={setNote}
            />

            <Text style={styles.label}>Date</Text>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={colors.textSecondary}
              value={date}
              onChangeText={setDate}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={resetContributionForm}
              >
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleSaveContribution}
              >
                <Text style={[styles.buttonText, styles.saveButtonText]}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
