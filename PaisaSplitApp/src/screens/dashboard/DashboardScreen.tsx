import React, { useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    FlatList,
    Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSelector, useDispatch } from 'react-redux';
import { setGroups } from '../../store/slices/groupsSlice';
import { setExpenses } from '../../store/slices/expensesSlice';
import { theme } from '../../theme';
import { getGroups, getExpenses } from '../../utils/storage';
import { calculateUserBalance, formatDate, getCategoryIcon, getCategoryColor } from '../../utils/helpers';

export default function DashboardScreen({ navigation }: any) {
    const dispatch = useDispatch();
    const user = useSelector((state: any) => state.auth.user);
    const groups = useSelector((state: any) => state.groups.groups);
    const expenses = useSelector((state: any) => state.expenses.expenses);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        const storedGroups = await getGroups();
        const storedExpenses = await getExpenses();
        dispatch(setGroups(storedGroups));
        dispatch(setExpenses(storedExpenses));
    };

    // Calculate balances
    const balance = calculateUserBalance(user.id, expenses);
    const totalBalance = balance.netBalance;
    const recentExpenses = expenses.slice(0, 5);

    const renderExpenseCard = ({ item }: any) => {
        const group = groups.find((g: any) => g.id === item.groupId);
        const isPayer = item.paidBy === user.id;
        const split = item.splits.find((s: any) => s.userId === user.id);

        return (
            <TouchableOpacity style={styles.expenseCard} activeOpacity={0.7}>
                <View
                    style={[
                        styles.expenseIcon,
                        { backgroundColor: getCategoryColor(item.category) + '33' },
                    ]}
                >
                    <Ionicons
                        name={getCategoryIcon(item.category) as any}
                        size={24}
                        color={getCategoryColor(item.category)}
                    />
                </View>
                <View style={styles.expenseContent}>
                    <Text style={styles.expenseTitle}>{item.description}</Text>
                    <Text style={styles.expenseDetails}>
                        {item.category} • {formatDate(item.expenseDate)} • {group?.name || 'Unknown'}
                    </Text>
                </View>
                <Text style={[styles.expenseAmount, isPayer ? styles.paidAmount : null]}>
                    {isPayer ? '+' : '-'}${split?.amount.toFixed(2) || item.amount.toFixed(2)}
                </Text>
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.greeting}>Welcome back!</Text>
                    <Text style={styles.userName}>{user.fullName || user.username}</Text>
                </View>
                <TouchableOpacity style={styles.notificationButton}>
                    <Ionicons name="notifications-outline" size={24} color={theme.colors.text.primary} />
                </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Balance Card */}
                <LinearGradient
                    colors={theme.colors.gradient.primary}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.balanceCard}
                >
                    <Text style={styles.balanceLabel}>Total Balance</Text>
                    <Text style={[styles.balanceAmount, totalBalance < 0 ? styles.negativeBalance : null]}>
                        ${Math.abs(totalBalance).toFixed(2)}
                    </Text>

                    <View style={styles.balanceStats}>
                        <View style={styles.balanceStat}>
                            <Ionicons name="arrow-up" size={16} color={theme.colors.status.success} />
                            <Text style={styles.balanceStatText}>${balance.isOwed.toFixed(2)} You're owed</Text>
                        </View>
                        <View style={styles.balanceStat}>
                            <Ionicons name="arrow-down" size={16} color={theme.colors.status.error} />
                            <Text style={styles.balanceStatText}>${balance.owes.toFixed(2)} You owe</Text>
                        </View>
                    </View>
                </LinearGradient>

                {/* Quick Actions */}
                <View style={styles.quickActions}>
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => navigation.navigate('Groups')}
                    >
                        <LinearGradient colors={['#8B5CF6', '#6366F1']} style={styles.actionButtonGradient}>
                            <Ionicons name="people" size={24} color={theme.colors.text.primary} />
                        </LinearGradient>
                        <Text style={styles.actionText}>Groups</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => navigation.navigate('Expenses')}
                    >
                        <LinearGradient colors={['#06B6D4', '#10B981']} style={styles.actionButtonGradient}>
                            <Ionicons name="add-circle" size={24} color={theme.colors.text.primary} />
                        </LinearGradient>
                        <Text style={styles.actionText}>Add Expense</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.actionButton}>
                        <LinearGradient colors={['#F59E0B', '#EF4444']} style={styles.actionButtonGradient}>
                            <Ionicons name="swap-horizontal" size={24} color={theme.colors.text.primary} />
                        </LinearGradient>
                        <Text style={styles.actionText}>Settle Up</Text>
                    </TouchableOpacity>
                </View>

                {/* Groups Summary */}
                {groups.length > 0 && (
                    <>
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>My Groups</Text>
                            <TouchableOpacity onPress={() => navigation.navigate('Groups')}>
                                <Text style={styles.seeAll}>See All</Text>
                            </TouchableOpacity>
                        </View>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.groupsScroll}>
                            {groups.slice(0, 5).map((group: any) => (
                                <TouchableOpacity key={group.id} style={styles.groupCard}>
                                    <Ionicons name="people" size={32} color={theme.colors.accent.primary} />
                                    <Text style={styles.groupName}>{group.name}</Text>
                                    <Text style={styles.groupExpenses}>${group.totalExpenses.toFixed(2)}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </>
                )}

                {/* Recent Expenses */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Recent Expenses</Text>
                    <TouchableOpacity onPress={() => navigation.navigate('Expenses')}>
                        <Text style={styles.seeAll}>See All</Text>
                    </TouchableOpacity>
                </View>

                {recentExpenses.length === 0 ? (
                    <View style={styles.emptyExpenses}>
                        <Ionicons name="receipt-outline" size={48} color={theme.colors.text.tertiary} />
                        <Text style={styles.emptyText}>No expenses yet</Text>
                        <TouchableOpacity onPress={() => navigation.navigate('Expenses')}>
                            <Text style={styles.addExpenseLink}>Add your first expense</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <FlatList
                        data={recentExpenses}
                        renderItem={renderExpenseCard}
                        keyExtractor={(item) => item.id}
                        scrollEnabled={false}
                        contentContainerStyle={styles.expensesList}
                    />
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background.primary,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: theme.spacing[6],
        paddingTop: theme.spacing[12],
        paddingBottom: theme.spacing[6],
    },
    greeting: {
        fontSize: theme.typography.fontSize.base,
        color: theme.colors.text.secondary,
    },
    userName: {
        fontSize: theme.typography.fontSize['2xl'],
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.colors.text.primary,
    },
    notificationButton: {
        position: 'relative',
    },
    balanceCard: {
        marginHorizontal: theme.spacing[6],
        marginBottom: theme.spacing[6],
        borderRadius: theme.radius.lg,
        padding: theme.spacing[6],
    },
    balanceLabel: {
        fontSize: theme.typography.fontSize.base,
        color: 'rgba(255, 255, 255, 0.8)',
        marginBottom: theme.spacing[2],
    },
    balanceAmount: {
        fontSize: theme.typography.fontSize['5xl'],
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.colors.text.primary,
        marginBottom: theme.spacing[6],
    },
    negativeBalance: {
        color: theme.colors.status.error,
    },
    balanceStats: {
        flexDirection: 'row',
        gap: theme.spacing[6],
    },
    balanceStat: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing[2],
    },
    balanceStatText: {
        fontSize: theme.typography.fontSize.sm,
        color: 'rgba(255, 255, 255, 0.9)',
    },
    quickActions: {
        flexDirection: 'row',
        paddingHorizontal: theme.spacing[6],
        marginBottom: theme.spacing[8],
        gap: theme.spacing[4],
    },
    actionButton: {
        flex: 1,
        alignItems: 'center',
    },
    actionButtonGradient: {
        width: 64,
        height: 64,
        borderRadius: theme.radius.full,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: theme.spacing[2],
    },
    actionText: {
        fontSize: theme.typography.fontSize.xs,
        color: theme.colors.text.secondary,
        textAlign: 'center',
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: theme.spacing[6],
        marginBottom: theme.spacing[4],
    },
    sectionTitle: {
        fontSize: theme.typography.fontSize.xl,
        fontWeight: theme.typography.fontWeight.semibold,
        color: theme.colors.text.primary,
    },
    seeAll: {
        fontSize: theme.typography.fontSize.sm,
        color: theme.colors.accent.primary,
    },
    groupsScroll: {
        paddingHorizontal: theme.spacing[6],
        marginBottom: theme.spacing[8],
    },
    groupCard: {
        backgroundColor: theme.colors.background.card,
        borderRadius: theme.radius.md,
        padding: theme.spacing[4],
        marginRight: theme.spacing[3],
        alignItems: 'center',
        width: 120,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    groupName: {
        fontSize: theme.typography.fontSize.sm,
        fontWeight: theme.typography.fontWeight.medium,
        color: theme.colors.text.primary,
        marginTop: theme.spacing[2],
        textAlign: 'center',
    },
    groupExpenses: {
        fontSize: theme.typography.fontSize.xs,
        color: theme.colors.text.tertiary,
        marginTop: theme.spacing[1],
    },
    expensesList: {
        paddingHorizontal: theme.spacing[6],
        paddingBottom: theme.spacing[10],
    },
    expenseCard: {
        backgroundColor: theme.colors.background.card,
        borderRadius: theme.radius.md,
        padding: theme.spacing[4],
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: theme.spacing[3],
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    expenseIcon: {
        width: 48,
        height: 48,
        borderRadius: theme.radius.md,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: theme.spacing[3],
    },
    expenseContent: {
        flex: 1,
    },
    expenseTitle: {
        fontSize: theme.typography.fontSize.base,
        fontWeight: theme.typography.fontWeight.medium,
        color: theme.colors.text.primary,
        marginBottom: theme.spacing[1],
    },
    expenseDetails: {
        fontSize: theme.typography.fontSize.sm,
        color: theme.colors.text.tertiary,
    },
    expenseAmount: {
        fontSize: theme.typography.fontSize.lg,
        fontWeight: theme.typography.fontWeight.semibold,
        color: theme.colors.status.error,
    },
    paidAmount: {
        color: theme.colors.status.success,
    },
    emptyExpenses: {
        alignItems: 'center',
        paddingVertical: theme.spacing[10],
        paddingHorizontal: theme.spacing[6],
    },
    emptyText: {
        fontSize: theme.typography.fontSize.base,
        color: theme.colors.text.secondary,
        marginTop: theme.spacing[4],
        marginBottom: theme.spacing[2],
    },
    addExpenseLink: {
        fontSize: theme.typography.fontSize.sm,
        color: theme.colors.accent.primary,
        fontWeight: theme.typography.fontWeight.semibold,
    },
});
