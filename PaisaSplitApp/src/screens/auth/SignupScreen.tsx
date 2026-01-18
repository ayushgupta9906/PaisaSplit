import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useDispatch } from 'react-redux';
import { loginSuccess } from '../../store/slices/authSlice';
import { theme } from '../../theme';
import { generateId, isValidEmail, isValidPassword } from '../../utils/helpers';
import { saveUser, saveAuthToken } from '../../utils/storage';

export default function SignupScreen({ navigation }: any) {
    const dispatch = useDispatch();
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSignup = async () => {
        // Validation
        if (!fullName.trim()) {
            Alert.alert('Error', 'Please enter your full name');
            return;
        }

        if (!isValidEmail(email)) {
            Alert.alert('Error', 'Please enter a valid email address');
            return;
        }

        if (!isValidPassword(password)) {
            Alert.alert('Error', 'Password must be at least 6 characters');
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert('Error', 'Passwords do not match');
            return;
        }

        setLoading(true);

        try {
            // Create user
            const user = {
                id: generateId(),
                username: email.split('@')[0],
                email,
                fullName,
                avatarUrl: undefined,
                phone: undefined,
                createdAt: new Date().toISOString(),
            };

            // Save to storage
            await saveUser(user);
            await saveAuthToken('mock-token-' + user.id);

            // Update Redux
            dispatch(loginSuccess(user));

            Alert.alert('Success', 'Account created successfully!');
        } catch (error) {
            Alert.alert('Error', 'Failed to create account');
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Header */}
                <View style={styles.header}>
                    <LinearGradient
                        colors={theme.colors.gradient.primary}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.logoContainer}
                    >
                        <Text style={styles.logoText}>PS</Text>
                    </LinearGradient>
                    <Text style={styles.title}>Create Account</Text>
                    <Text style={styles.subtitle}>Join Hisaab today</Text>
                </View>

                {/* Signup Form */}
                <View style={styles.formContainer}>
                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Full Name</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter your full name"
                            placeholderTextColor={theme.colors.text.tertiary}
                            value={fullName}
                            onChangeText={setFullName}
                            autoCapitalize="words"
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Email</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter your email"
                            placeholderTextColor={theme.colors.text.tertiary}
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Password</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Create a password"
                            placeholderTextColor={theme.colors.text.tertiary}
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry={true}
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Confirm Password</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Confirm your password"
                            placeholderTextColor={theme.colors.text.tertiary}
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            secureTextEntry={true}
                        />
                    </View>

                    {/* Signup Button */}
                    <TouchableOpacity
                        onPress={handleSignup}
                        activeOpacity={0.8}
                        disabled={loading === true}
                    >
                        <LinearGradient
                            colors={theme.colors.gradient.primary}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.signupButton}
                        >
                            <Text style={styles.signupButtonText}>
                                {loading ? 'Creating Account...' : 'Sign Up'}
                            </Text>
                        </LinearGradient>
                    </TouchableOpacity>

                    {/* Login Link */}
                    <View style={styles.loginContainer}>
                        <Text style={styles.loginText}>Already have an account? </Text>
                        <TouchableOpacity onPress={() => navigation.goBack()}>
                            <Text style={styles.loginLink}>Login</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background.primary,
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: theme.spacing[6],
        paddingTop: theme.spacing[12],
        justifyContent: 'center',
    },
    header: {
        alignItems: 'center',
        marginBottom: theme.spacing[8],
    },
    logoContainer: {
        width: 80,
        height: 80,
        borderRadius: theme.radius.full,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: theme.spacing[4],
    },
    logoText: {
        fontSize: theme.typography.fontSize['4xl'],
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.colors.text.primary,
    },
    title: {
        fontSize: theme.typography.fontSize['3xl'],
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.colors.text.primary,
        marginBottom: theme.spacing[2],
    },
    subtitle: {
        fontSize: theme.typography.fontSize.base,
        color: theme.colors.text.secondary,
    },
    formContainer: {
        width: '100%',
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
        backgroundColor: theme.colors.background.card,
        borderRadius: theme.radius.md,
        paddingHorizontal: theme.spacing[4],
        paddingVertical: theme.spacing[4],
        fontSize: theme.typography.fontSize.base,
        color: theme.colors.text.primary,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    signupButton: {
        borderRadius: theme.radius.md,
        paddingVertical: theme.spacing[4],
        alignItems: 'center',
        marginTop: theme.spacing[2],
        marginBottom: theme.spacing[6],
    },
    signupButtonText: {
        fontSize: theme.typography.fontSize.lg,
        fontWeight: theme.typography.fontWeight.semibold,
        color: theme.colors.text.primary,
    },
    loginContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    loginText: {
        fontSize: theme.typography.fontSize.sm,
        color: theme.colors.text.secondary,
    },
    loginLink: {
        fontSize: theme.typography.fontSize.sm,
        color: theme.colors.accent.primary,
        fontWeight: theme.typography.fontWeight.semibold,
    },
});
