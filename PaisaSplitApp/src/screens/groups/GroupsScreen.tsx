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
import { setGroups, addGroup, deleteGroup } from '../../store/slices/groupsSlice';
import { theme } from '../../theme';
import { getGroups, saveGroups } from '../../utils/storage';
import { generateId } from '../../utils/helpers';

export default function GroupsScreen({ navigation }: any) {
    const dispatch = useDispatch();
    const user = useSelector((state: any) => state.auth.user);
    const groups = useSelector((state: any) => state.groups.groups);
    const [modalVisible, setModalVisible] = useState(false);
    const [newGroupName, setNewGroupName] = useState('');
    const [newGroupDesc, setNewGroupDesc] = useState('');

    useEffect(() => {
        loadGroups();
    }, []);

    const loadGroups = async () => {
        const storedGroups = await getGroups();
        dispatch(setGroups(storedGroups));
    };

    const handleCreateGroup = async () => {
        if (!newGroupName.trim()) {
            Alert.alert('Error', 'Please enter a group name');
            return;
        }

        const newGroup = {
            id: generateId(),
            name: newGroupName,
            description: newGroupDesc,
            currencyCode: 'USD',
            createdBy: user.id,
            members: [
                {
                    userId: user.id,
                    role: 'admin' as const,
                    joinedAt: new Date().toISOString(),
                },
            ],
            createdAt: new Date().toISOString(),
            totalExpenses: 0,
        };

        const updatedGroups = [...groups, newGroup];
        await saveGroups(updatedGroups);
        dispatch(addGroup(newGroup));

        setNewGroupName('');
        setNewGroupDesc('');
        setModalVisible(false);
        Alert.alert('Success', 'Group created successfully!');
    };

    const handleDeleteGroup = async (groupId: string) => {
        Alert.alert(
            'Delete Group',
            'Are you sure you want to delete this group?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        const updatedGroups = groups.filter((g: any) => g.id !== groupId);
                        await saveGroups(updatedGroups);
                        dispatch(deleteGroup(groupId));
                    },
                },
            ]
        );
    };

    const renderGroupCard = ({ item }: any) => (
        <TouchableOpacity
            style={styles.groupCard}
            activeOpacity={0.7}
            onLongPress={() => handleDeleteGroup(item.id)}
        >
            <LinearGradient
                colors={theme.colors.gradient.card}
                style={styles.groupCardGradient}
            >
                <View style={styles.groupIcon}>
                    <Ionicons name="people" size={32} color={theme.colors.text.primary} />
                </View>
                <Text style={styles.groupName}>{item.name}</Text>
                <Text style={styles.groupMembers}>{item.members.length} member{item.members.length > 1 ? 's' : ''}</Text>
                <View style={styles.groupBalance}>
                    <Text style={styles.balanceLabel}>Total Expenses</Text>
                    <Text style={styles.balanceAmount}>${item.totalExpenses.toFixed(2)}</Text>
                </View>
            </LinearGradient>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>My Groups</Text>
                <TouchableOpacity
                    style={styles.addButton}
                    onPress={() => setModalVisible(true)}
                >
                    <Ionicons name="add-circle" size={32} color={theme.colors.accent.primary} />
                </TouchableOpacity>
            </View>

            {/* Groups List */}
            {groups.length === 0 ? (
                <View style={styles.emptyState}>
                    <Ionicons name="people-outline" size={80} color={theme.colors.text.tertiary} />
                    <Text style={styles.emptyText}>No groups yet</Text>
                    <Text style={styles.emptySubtext}>Create your first group to start splitting expenses</Text>
                    <TouchableOpacity
                        onPress={() => setModalVisible(true)}
                        style={styles.emptyButton}
                    >
                        <LinearGradient
                            colors={theme.colors.gradient.primary}
                            style={styles.emptyButtonGradient}
                        >
                            <Text style={styles.emptyButtonText}>Create Group</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList
                    data={groups}
                    renderItem={renderGroupCard}
                    keyExtractor={(item) => item.id}
                    numColumns={2}
                    contentContainerStyle={styles.groupsList}
                    showsVerticalScrollIndicator={false}
                />
            )}

            {/* Create Group Modal */}
            <Modal
                visible={modalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Create New Group</Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}>
                                <Ionicons name="close" size={24} color={theme.colors.text.primary} />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.modalBody}>
                            <View style={styles.inputContainer}>
                                <Text style={styles.label}>Group Name *</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="e.g., Apartment 4B"
                                    placeholderTextColor={theme.colors.text.tertiary}
                                    value={newGroupName}
                                    onChangeText={setNewGroupName}
                                />
                            </View>

                            <View style={styles.inputContainer}>
                                <Text style={styles.label}>Description (Optional)</Text>
                                <TextInput
                                    style={[styles.input, styles.textArea]}
                                    placeholder="What's this group for?"
                                    placeholderTextColor={theme.colors.text.tertiary}
                                    value={newGroupDesc}
                                    onChangeText={setNewGroupDesc}
                                    multiline={true}
                                    numberOfLines={3}
                                />
                            </View>

                            <TouchableOpacity
                                onPress={handleCreateGroup}
                                activeOpacity={0.8}
                            >
                                <LinearGradient
                                    colors={theme.colors.gradient.primary}
                                    style={styles.createButton}
                                >
                                    <Text style={styles.createButtonText}>Create Group</Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>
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
    groupsList: {
        paddingHorizontal: theme.spacing[6],
        paddingBottom: theme.spacing[10],
    },
    groupCard: {
        flex: 1,
        margin: theme.spacing[2],
        borderRadius: theme.radius.lg,
        overflow: 'hidden',
    },
    groupCardGradient: {
        padding: theme.spacing[5],
        alignItems: 'center',
    },
    groupIcon: {
        width: 64,
        height: 64,
        borderRadius: theme.radius.full,
        backgroundColor: 'rgba(99, 102, 241, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: theme.spacing[3],
    },
    groupName: {
        fontSize: theme.typography.fontSize.lg,
        fontWeight: theme.typography.fontWeight.semibold,
        color: theme.colors.text.primary,
        marginBottom: theme.spacing[1],
        textAlign: 'center',
    },
    groupMembers: {
        fontSize: theme.typography.fontSize.sm,
        color: theme.colors.text.secondary,
        marginBottom: theme.spacing[4],
    },
    groupBalance: {
        alignItems: 'center',
    },
    balanceLabel: {
        fontSize: theme.typography.fontSize.xs,
        color: theme.colors.text.tertiary,
    },
    balanceAmount: {
        fontSize: theme.typography.fontSize.xl,
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.colors.accent.primary,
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
        marginBottom: theme.spacing[8],
    },
    emptyButton: {
        borderRadius: theme.radius.md,
        overflow: 'hidden',
    },
    emptyButtonGradient: {
        paddingHorizontal: theme.spacing[8],
        paddingVertical: theme.spacing[4],
    },
    emptyButtonText: {
        fontSize: theme.typography.fontSize.base,
        fontWeight: theme.typography.fontWeight.semibold,
        color: theme.colors.text.primary,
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
        paddingBottom: theme.spacing[10],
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
    textArea: {
        height: 80,
        textAlignVertical: 'top',
    },
    createButton: {
        borderRadius: theme.radius.md,
        paddingVertical: theme.spacing[4],
        alignItems: 'center',
        marginTop: theme.spacing[2],
    },
    createButtonText: {
        fontSize: theme.typography.fontSize.lg,
        fontWeight: theme.typography.fontWeight.semibold,
        color: theme.colors.text.primary,
    },
});
