import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../store/slices/authSlice';
import { theme } from '../../theme';
import { removeUser, removeAuthToken } from '../../utils/storage';

export default function ProfileScreen() {
    const dispatch = useDispatch();
    const user = useSelector((state: any) => state.auth.user);

    const handleLogout = () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Logout',
                    style: 'destructive',
                    onPress: async () => {
                        await removeUser();
                        await removeAuthToken();
                        dispatch(logout());
                    },
                },
            ]
        );
    };

    const menuItems = [
        { icon: 'person-outline', title: 'Edit Profile', action: () => Alert.alert('Coming Soon', 'Edit profile feature coming soon!') },
        { icon: 'notifications-outline', title: 'Notifications', action: () => Alert.alert('Coming Soon', 'Notification settings coming soon!') },
        { icon: 'card-outline', title: 'Payment Methods', action: () => Alert.alert('Coming Soon', 'Payment methods coming soon!') },
        { icon: 'settings-outline', title: 'Settings', action: () => Alert.alert('Coming Soon', 'Settings coming soon!') },
        { icon: 'help-circle-outline', title: 'Help & Support', action: () => Alert.alert('Coming Soon', 'Help & support coming soon!') },
        { icon: 'information-circle-outline', title: 'About', action: () => Alert.alert('Hisaab', 'Version 1.0.0\n\nNext-gen expense sharing app') },
    ];

    return (
        <View style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Profile Header */}
                <View style={styles.header}>
                    <LinearGradient
                        colors={theme.colors.gradient.primary}
                        style={styles.avatarGradient}
                    >
                        <Text style={styles.avatarText}>
                            {user.fullName?.charAt(0) || user.username?.charAt(0) || 'U'}
                        </Text>
                    </LinearGradient>
                    <Text style={styles.name}>{user.fullName || user.username}</Text>
                    <Text style={styles.email}>{user.email}</Text>
                </View>

                {/* Stats Cards */}
                <View style={styles.statsContainer}>
                    <View style={styles.statCard}>
                        <Text style={styles.statValue}>0</Text>
                        <Text style={styles.statLabel}>Groups</Text>
                    </View>
                    <View style={styles.statCard}>
                        <Text style={styles.statValue}>0</Text>
                        <Text style={styles.statLabel}>Expenses</Text>
                    </View>
                    <View style={styles.statCard}>
                        <Text style={styles.statValue}>0</Text>
                        <Text style={styles.statLabel}>Settlements</Text>
                    </View>
                </View>

                {/* Menu Items */}
                <View style={styles.menuContainer}>
                    {menuItems.map((item, index) => (
                        <TouchableOpacity
                            key={index}
                            style={styles.menuItem}
                            onPress={item.action}
                            activeOpacity={0.7}
                        >
                            <View style={styles.menuLeft}>
                                <View style={styles.menuIcon}>
                                    <Ionicons
                                        name={item.icon as any}
                                        size={24}
                                        color={theme.colors.accent.primary}
                                    />
                                </View>
                                <Text style={styles.menuTitle}>{item.title}</Text>
                            </View>
                            <Ionicons
                                name="chevron-forward"
                                size={20}
                                color={theme.colors.text.tertiary}
                            />
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Logout Button */}
                <TouchableOpacity
                    style={styles.logoutButton}
                    onPress={handleLogout}
                    activeOpacity={0.8}
                >
                    <Ionicons name="log-out-outline" size={24} color={theme.colors.status.error} />
                    <Text style={styles.logoutText}>Logout</Text>
                </TouchableOpacity>

                {/* Version */}
                <Text style={styles.version}>Version 1.0.0</Text>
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
        alignItems: 'center',
        paddingTop: theme.spacing[12],
        paddingBottom: theme.spacing[8],
        paddingHorizontal: theme.spacing[6],
    },
    avatarGradient: {
        width: 100,
        height: 100,
        borderRadius: theme.radius.full,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: theme.spacing[4],
    },
    avatarText: {
        fontSize: theme.typography.fontSize['4xl'],
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.colors.text.primary,
    },
    name: {
        fontSize: theme.typography.fontSize['2xl'],
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.colors.text.primary,
        marginBottom: theme.spacing[1],
    },
    email: {
        fontSize: theme.typography.fontSize.base,
        color: theme.colors.text.secondary,
    },
    statsContainer: {
        flexDirection: 'row',
        paddingHorizontal: theme.spacing[6],
        marginBottom: theme.spacing[8],
        gap: theme.spacing[4],
    },
    statCard: {
        flex: 1,
        backgroundColor: theme.colors.background.card,
        borderRadius: theme.radius.md,
        padding: theme.spacing[5],
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    statValue: {
        fontSize: theme.typography.fontSize['2xl'],
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.colors.accent.primary,
        marginBottom: theme.spacing[1],
    },
    statLabel: {
        fontSize: theme.typography.fontSize.sm,
        color: theme.colors.text.secondary,
    },
    menuContainer: {
        paddingHorizontal: theme.spacing[6],
        marginBottom: theme.spacing[8],
    },
    menuItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: theme.colors.background.card,
        borderRadius: theme.radius.md,
        padding: theme.spacing[4],
        marginBottom: theme.spacing[3],
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    menuLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing[3],
    },
    menuIcon: {
        width: 40,
        height: 40,
        borderRadius: theme.radius.md,
        backgroundColor: 'rgba(99, 102, 241, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    menuTitle: {
        fontSize: theme.typography.fontSize.base,
        fontWeight: theme.typography.fontWeight.medium,
        color: theme.colors.text.primary,
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.colors.background.card,
        borderRadius: theme.radius.md,
        padding: theme.spacing[4],
        marginHorizontal: theme.spacing[6],
        marginBottom: theme.spacing[4],
        gap: theme.spacing[2],
        borderWidth: 1,
        borderColor: theme.colors.status.error,
    },
    logoutText: {
        fontSize: theme.typography.fontSize.base,
        fontWeight: theme.typography.fontWeight.semibold,
        color: theme.colors.status.error,
    },
    version: {
        fontSize: theme.typography.fontSize.sm,
        color: theme.colors.text.tertiary,
        textAlign: 'center',
        marginBottom: theme.spacing[10],
    },
});
