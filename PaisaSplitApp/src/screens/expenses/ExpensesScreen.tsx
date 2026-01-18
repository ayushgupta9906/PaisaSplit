import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    FlatList,
    TextInput,
    Modal,
    Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSelector, useDispatch } from 'react-redux';
import { setExpenses, addExpense } from '../../store/slices/expensesSlice';
import { setGroups } from '../../store/slices/groupsSlice';
import { theme } from '../../theme';
import { getExpenses, saveExpenses, getGroups, saveGroups } from '../../utils/storage';
import { generateId, calculateSplits, formatDate, getCategoryIcon, getCategoryColor } from '../../utils/helpers';
import { ExpenseCategory } from '../../types';

const CATEGORIES: { id: ExpenseCategory; name: string }[] = [
    { id: 'dining', name: 'Dining' },
    { id: 'groceries', name: 'Groceries' },
    { id: 'transport', name: 'Transport' },
    { id: 'utilities', name: 'Utilities' },
    { id: 'entertainment', name: 'Entertainment' },
    { id: 'shopping', name: 'Shopping' },
    { id: 'rent', name: 'Rent' },
    { id: 'healthcare', name: 'Healthcare' },
    { id: 'other', name: 'Other' },
];

export default function ExpensesScreen() {
    const dispatch = useDispatch();
    const user = useSelector((state: any) => state.auth.user);
    const groups = useSelector((state: any) => state.groups.groups);
    const expenses = useSelector((state: any) => state.expenses.expenses);

    const [modalVisible, setModalVisible] = useState(false);
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState('');
    const [selectedGroup, setSelectedGroup] = useState<any>(null);
    const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory>('other');

    useEffect(() => {
        loadExpenses();
    }, []);

    const loadExpenses = async () => {
        const storedExpenses = await getExpenses();
        dispatch(setExpenses(storedExpenses));
    };

    const handleAddExpense = async () => {
        if (!description.trim()) {
            Alert.alert('Error', 'Please enter a description');
            return;
        }

        const amountNum = parseFloat(amount);
        if (isNaN(amountNum) || amountNum <= 0) {
            Alert.alert('Error', 'Please enter a valid amount');
            return;
        }

        if (!selectedGroup) {
            Alert.alert('Error', 'Please select a group');
            return;
        }

        // Create expense
        const memberIds = selectedGroup.members.map((m: any) => m.userId);
        const splits = calculateSplits(amountNum, memberIds, 'equal');

        const newExpense = {
            id: generateId(),
            groupId: selectedGroup.id,
            description,
            amount: amountNum,
            currencyCode: 'USD',
            category: selectedCategory,
            paidBy: user.id,
            expenseDate: new Date().toISOString(),
            createdAt: new Date().toISOString(),
            splits,
        };

        // Update expenses
        const updatedExpenses = [newExpense, ...expenses];
        await saveExpenses(updatedExpenses);
        dispatch(addExpense(newExpense));

        // Update group total
        const updatedGroups = groups.map((g: any) =>
            g.id === selectedGroup.id
                ? { ...g, totalExpenses: g.totalExpenses + amountNum }
                : g
        );
        await saveGroups(updatedGroups);
        dispatch(setGroups(updatedGroups));

        // Reset form
        setDescription('');
        setAmount('');
        setSelectedCategory('other');
        setModalVisible(false);

        Alert.alert('Success', 'Expense added successfully!');
    };

    const renderExpenseCard = ({ item }: any) => {
        const group = groups.find((g: any) => g.id === item.groupId);
        const isPayer = item.paidBy === user.id;
        const split = item.splits.find((s: any) => s.userId === user.id);

        return (
            <View style={styles.expenseCard}>
                <View
                    style={[
                        styles.categoryIcon,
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
                        {group?.name || 'Unknown'} • {formatDate(item.expenseDate)}
                    </Text>
                    <Text style={styles.expenseSplit}>
                        {isPayer
                            ? `You paid $${item.amount.toFixed(2)}`
                            : `You owe $${split?.amount.toFixed(2) || 0}`}
                    </Text>
                </View>
                <Text style={[styles.expenseAmount, isPayer ? styles.paidAmount : null]}>
                    {isPayer ? '+' : '-'}${split?.amount.toFixed(2) || item.amount.toFixed(2)}
                </Text>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Expenses</Text>
                <TouchableOpacity
                    style={styles.addButton}
                    onPress={() => {
                        if (groups.length === 0) {
                            Alert.alert('No Groups', 'Please create a group first');
                            return;
                        }
                        setSelectedGroup(groups[0]);
                        setModalVisible(true);
                    }}
                >
                    <Ionicons name="add-circle" size={32} color={theme.colors.accent.primary} />
                </TouchableOpacity>
            </View>

            {/* Expenses List */}
            {expenses.length === 0 ? (
                <View style={styles.emptyState}>
                    <Ionicons name="receipt-outline" size={80} color={theme.colors.text.tertiary} />
                    <Text style={styles.emptyText}>No expenses yet</Text>
                    <Text style={styles.emptySubtext}>Add your first expense to get started</Text>
                </View>
            ) : (
                <FlatList
                    data={expenses}
                    renderItem={renderExpenseCard}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.expensesList}
                    showsVerticalScrollIndicator={false}
                />
            )}

            {/* Add Expense Modal */}
            <Modal
                visible={modalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Add Expense</Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}>
                                <Ionicons name="close" size={24} color={theme.colors.text.primary} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView style={styles.modalBody}>
                            <View style={styles.inputContainer}>
                                <Text style={styles.label}>Description *</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="e.g., Dinner at Mario's"
                                    placeholderTextColor={theme.colors.text.tertiary}
                                    value={description}
                                    onChangeText={setDescription}
                                />
                            </View>

                            <View style={styles.inputContainer}>
                                <Text style={styles.label}>Amount *</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="0.00"
                                    placeholderTextColor={theme.colors.text.tertiary}
                                    value={amount}
                                    onChangeText={setAmount}
                                    keyboardType="decimal-pad"
                                />
                            </View>

                            <View style={styles.inputContainer}>
                                <Text style={styles.label}>Group *</Text>
                                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                    {groups.map((group: any) => (
                                        <TouchableOpacity
                                            key={group.id}
                                            style={[
                                                styles.groupChip,
                                                selectedGroup?.id === group.id ? styles.groupChipSelected : null,
                                            ]}
                                            onPress={() => setSelectedGroup(group)}
                                        >
                                            <Text
                                                style={[
                                                    styles.groupChipText,
                                                    selectedGroup?.id === group.id ? styles.groupChipTextSelected : null,
                                                ]}
                                            >
                                                {group.name}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </ScrollView>
                            </View>

                            <View style={styles.inputContainer}>
                                <Text style={styles.label}>Category *</Text>
                                <View style={styles.categoriesGrid}>
                                    {CATEGORIES.map((cat) => (
                                        <TouchableOpacity
                                            key={cat.id}
                                            style={[
                                                styles.categoryChip,
                                                selectedCategory === cat.id ? styles.categoryChipSelected : null,
                                            ]}
                                            onPress={() => setSelectedCategory(cat.id)}
                                        >
                                            <Ionicons
                                                name={getCategoryIcon(cat.id) as any}
                                                size={20}
                                                color={
                                                    selectedCategory === cat.id
                                                        ? theme.colors.text.primary
                                                        : theme.colors.text.secondary
                                                }
                                            />
                                            <Text
                                                style={[
                                                    styles.categoryChipText,
                                                    selectedCategory === cat.id ? styles.categoryChipTextSelected : null,
                                                ]}
                                            >
                                                {cat.name}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>

                            <TouchableOpacity onPress={handleAddExpense} activeOpacity={0.8}>
                                <LinearGradient
                                    colors={theme.colors.gradient.primary}
                                    style={styles.createButton}
                                >
                                    <Text style={styles.createButtonText}>Add Expense</Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                </View>
            </Modal>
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
    headerTitle: {
        fontSize: theme.typography.fontSize['2xl'],
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.colors.text.primary,
    },
    addButton: {
        padding: theme.spacing[2],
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
    categoryIcon: {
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
        marginBottom: theme.spacing[1],
    },
    expenseSplit: {
        fontSize: theme.typography.fontSize.xs,
        color: theme.colors.text.secondary,
    },
    expenseAmount: {
        fontSize: theme.typography.fontSize.lg,
        fontWeight: theme.typography.fontWeight.semibold,
        color: theme.colors.status.error,
    },
    paidAmount: {
        color: theme.colors.status.success,
    },
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: theme.spacing[10],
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
        textAlign: 'center',
        marginTop: theme.spacing[2],
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: theme.colors.background.card,
        borderTopLeftRadius: theme.radius.xl,
        borderTopRightRadius: theme.radius.xl,
        maxHeight: '90%',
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
    modalBody: {
        padding: theme.spacing[6],
    },
    inputContainer: {
        marginBottom: theme.spacing[5],
    },
    label: {
        fontSize: theme.typography.fontSize.sm,
        fontWeight: theme.typography.fontWeight.medium,
        color: theme.colors.text.secondary,
        marginBottom: theme.spacing[2],
    },
    input: {
        backgroundColor: theme.colors.background.elevated,
        borderRadius: theme.radius.md,
        paddingHorizontal: theme.spacing[4],
        paddingVertical: theme.spacing[4],
        fontSize: theme.typography.fontSize.base,
        color: theme.colors.text.primary,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    groupChip: {
        backgroundColor: theme.colors.background.elevated,
        borderRadius: theme.radius.md,
        paddingHorizontal: theme.spacing[4],
        paddingVertical: theme.spacing[3],
        marginRight: theme.spacing[2],
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    groupChipSelected: {
        backgroundColor: theme.colors.accent.primary,
        borderColor: theme.colors.accent.primary,
    },
    groupChipText: {
        fontSize: theme.typography.fontSize.sm,
        color: theme.colors.text.secondary,
    },
    groupChipTextSelected: {
        color: theme.colors.text.primary,
        fontWeight: theme.typography.fontWeight.semibold,
    },
    categoriesGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: theme.spacing[2],
    },
    categoryChip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.background.elevated,
        borderRadius: theme.radius.md,
        paddingHorizontal: theme.spacing[3],
        paddingVertical: theme.spacing[2],
        gap: theme.spacing[2],
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    categoryChipSelected: {
        backgroundColor: theme.colors.accent.primary,
        borderColor: theme.colors.accent.primary,
    },
    categoryChipText: {
        fontSize: theme.typography.fontSize.sm,
        color: theme.colors.text.secondary,
    },
    categoryChipTextSelected: {
        color: theme.colors.text.primary,
        fontWeight: theme.typography.fontWeight.semibold,
    },
    createButton: {
        borderRadius: theme.radius.md,
        paddingVertical: theme.spacing[4],
        alignItems: 'center',
        marginTop: theme.spacing[4],
        marginBottom: theme.spacing[6],
    },
    createButtonText: {
        fontSize: theme.typography.fontSize.lg,
        fontWeight: theme.typography.fontWeight.semibold,
        color: theme.colors.text.primary,
    },
});
