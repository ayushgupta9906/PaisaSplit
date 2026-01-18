import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    FlatList,
    Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSelector, useDispatch } from 'react-redux';
import { setExpenses } from '../../store/slices/expensesSlice';
import { theme } from '../../theme';
import { getExpenses, saveExpenses } from '../../utils/storage';

interface SettlementModalProps {
    visible: boolean;
    onClose: () => void;
    groupId?: string;
}

export default function SettlementModal({ visible, onClose, groupId }: SettlementModalProps) {
    const dispatch = useDispatch();
    const user = useSelector((state: any) => state.auth.user);
    const groups = useSelector((state: any) => state.groups.groups);
    const expenses = useSelector((state: any) => state.expenses.expenses);

    const group = groupId ? groups.find((g: any) => g.id === groupId) : null;
    const groupExpenses = groupId
        ? expenses.filter((e: any) => e.groupId === groupId)
        : expenses;

    // Calculate settlements
    const calculateSettlements = () => {
        const balances: { [userId: string]: number } = {};

        // Initialize balances
        if (group) {
            group.members.forEach((member: any) => {
                balances[member.userId] = 0;
            });
        } else {
            balances[user.id] = 0;
        }

        // Calculate net balances
        groupExpenses.forEach((expense: any) => {
            expense.splits.forEach((split: any) => {
                if (!split.isSettled) {
                    if (expense.paidBy === split.userId) {
                        // Paid for others
                        balances[split.userId] = (balances[split.userId] || 0) + (expense.amount - split.amount);
                    } else {
                        // Owes money
                        balances[split.userId] = (balances[split.userId] || 0) - split.amount;
                    }
                }
            });
        });

        // Create settlement pairs
        const settlements: any[] = [];
        const debtors = Object.entries(balances).filter(([_, amount]) => amount < 0);
        const creditors = Object.entries(balances).filter(([_, amount]) => amount > 0);

        debtors.forEach(([debtorId, debtAmount]) => {
            creditors.forEach(([creditorId, creditAmount]) => {
                if (Math.abs(debtAmount) > 0.01 && creditAmount > 0.01) {
                    const settleAmount = Math.min(Math.abs(debtAmount), creditAmount);
                    settlements.push({
                        from: debtorId,
                        to: creditorId,
                        amount: settleAmount,
                    });
                    balances[debtorId] += settleAmount;
                    balances[creditorId] -= settleAmount;
                }
            });
        });

        return settlements;
    };

    const settlements = calculateSettlements();

    const handleMarkAsSettled = async (settlement: any) => {
        Alert.alert(
            'Mark as Settled',
            `Mark $${settlement.amount.toFixed(2)} settlement as paid?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Mark Settled',
                    onPress: async () => {
                        // Update splits as settled
                        const updatedExpenses = expenses.map((expense: any) => {
                            if (expense.groupId === groupId) {
                                const updatedSplits = expense.splits.map((split: any) => {
                                    if (
                                        (expense.paidBy === settlement.to && split.userId === settlement.from) ||
                                        (expense.paidBy === settlement.from && split.userId === settlement.to)
                                    ) {
                                        return { ...split, isSettled: true, settledAt: new Date().toISOString() };
                                    }
                                    return split;
                                });
                                return { ...expense, splits: updatedSplits };
                            }
                            return expense;
                        });

                        await saveExpenses(updatedExpenses);
                        dispatch(setExpenses(updatedExpenses));
                        Alert.alert('Success', 'Settlement marked as complete!');
                        onClose();
                    },
                },
            ]
        );
    };

    const renderSettlement = ({ item }: any) => {
        const fromUser = item.from === user.id ? 'You' : 'Member';
        const toUser = item.to === user.id ? 'You' : 'Member';

        return (
            <View style={styles.settlementCard}>
                <View style={styles.settlementInfo}>
                    <View style={styles.userFlow}>
                        <View style={styles.userBadge}>
                            <Text style={styles.userBadgeText}>{fromUser.charAt(0)}</Text>
                        </View>
                        <Ionicons name="arrow-forward" size={20} color={theme.colors.accent.primary} />
                        <View style={styles.userBadge}>
                            <Text style={styles.userBadgeText}>{toUser.charAt(0)}</Text>
                        </View>
                    </View>
                    <Text style={styles.settlementText}>
                        {fromUser} pays {toUser}
                    </Text>
                    <Text style={styles.settlementAmount}>${item.amount.toFixed(2)}</Text>
                </View>
                <TouchableOpacity
                    style={styles.settleButton}
                    onPress={() => handleMarkAsSettled(item)}
                >
                    <Text style={styles.settleButtonText}>Mark Settled</Text>
                </TouchableOpacity>
            </View>
        );
    };

    return (
        <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Settle Debts</Text>
                        <TouchableOpacity onPress={onClose}>
                            <Ionicons name="close" size={24} color={theme.colors.text.primary} />
                        </TouchableOpacity>
                    </View>

                    {settlements.length === 0 ? (
                        <View style={styles.emptyState}>
                            <Ionicons name="checkmark-circle" size={80} color={theme.colors.status.success} />
                            <Text style={styles.emptyText}>All Settled!</Text>
                            <Text style={styles.emptySubtext}>No pending settlements</Text>
                        </View>
                    ) : (
                        <FlatList
                            data={settlements}
                            renderItem={renderSettlement}
                            keyExtractor={(item, index) => `${item.from}-${item.to}-${index}`}
                            contentContainerStyle={styles.settlementsList}
                        />
                    )}
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: theme.colors.background.card,
        borderTopLeftRadius: theme.radius.xl,
        borderTopRightRadius: theme.radius.xl,
        maxHeight: '80%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: theme.spacing[6],
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    },
    modalTitle: {
        fontSize: theme.typography.fontSize.xl,
        fontWeight: theme.typography.fontWeight.semibold,
        color: theme.colors.text.primary,
    },
    settlementsList: {
        padding: theme.spacing[6],
    },
    settlementCard: {
        backgroundColor: theme.colors.background.elevated,
        borderRadius: theme.radius.md,
        padding: theme.spacing[5],
        marginBottom: theme.spacing[3],
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    settlementInfo: {
        marginBottom: theme.spacing[4],
    },
    userFlow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: theme.spacing[4],
        marginBottom: theme.spacing[3],
    },
    userBadge: {
        width: 40,
        height: 40,
        borderRadius: theme.radius.full,
        backgroundColor: theme.colors.accent.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    userBadgeText: {
        fontSize: theme.typography.fontSize.lg,
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.colors.text.primary,
    },
    settlementText: {
        fontSize: theme.typography.fontSize.base,
        color: theme.colors.text.secondary,
        textAlign: 'center',
        marginBottom: theme.spacing[2],
    },
    settlementAmount: {
        fontSize: theme.typography.fontSize['2xl'],
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.colors.accent.primary,
        textAlign: 'center',
    },
    settleButton: {
        backgroundColor: theme.colors.accent.primary,
        borderRadius: theme.radius.md,
        paddingVertical: theme.spacing[3],
        alignItems: 'center',
    },
    settleButtonText: {
        fontSize: theme.typography.fontSize.base,
        fontWeight: theme.typography.fontWeight.semibold,
        color: theme.colors.text.primary,
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: theme.spacing[16],
    },
    emptyText: {
        fontSize: theme.typography.fontSize.xl,
        fontWeight: theme.typography.fontWeight.semibold,
        color: theme.colors.text.primary,
        marginTop: theme.spacing[4],
    },
    emptySubtext: {
        fontSize: theme.typography.fontSize.base,
        color: theme.colors.text.secondary,
        marginTop: theme.spacing[2],
    },
});
