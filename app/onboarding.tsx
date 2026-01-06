import { Text, View } from '@/components/Themed';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Dimensions, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { supabase } from '@/lib/supabase';

const { width, height } = Dimensions.get('window');

import { useAuth } from '@/context/AuthContext';
// ... (imports)

export default function OnboardingScreen() {
    const router = useRouter();
    const { user, isLoading: authLoading } = useAuth(); // Use global auth state
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];

    // Steps: 1=Welcome/Auth, 2=Type, 3=Profile, 4=Verify
    const [step, setStep] = useState(1);

    // Check for existing session on mount
    React.useEffect(() => {
        if (!authLoading && user) {
            // Check if profile is complete (e.g. has username)
            supabase.from('users').select('username').eq('id', user.id).single()
                .then(({ data }) => {
                    if (data?.username) {
                        router.replace('/(tabs)');
                    }
                    // If no username, stay on onboarding (we could be smarter and jump to step 2/3 but step 1 is fine as entry)
                });
        }
    }, [user, authLoading]);

    // Auth State
    const [authMode, setAuthMode] = useState<'start' | 'form'>('start');
    const [isLogin, setIsLogin] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // Profile State
    const [userType, setUserType] = useState<null | 'Creator' | 'Connector'>(null);
    const [fullName, setFullName] = useState('');
    const [bio, setBio] = useState('');

    const handleAuth = async () => {
        if (!email || !password) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }
        setIsLoading(true);
        try {
            if (isLogin) {
                const { error } = await supabase.auth.signInWithPassword({ email, password });
                if (error) throw error;
                // If login success, check if profile exists, if yes -> tabs, if no -> step 2
                // For simplicity, we create a new profile flow or user can skip
                // Ideally we fetch profile. 
                const { data: profile } = await supabase.from('users').select('user_type').single();
                if (profile?.user_type) {
                    router.replace('/(tabs)');
                } else {
                    setStep(2);
                }
            } else {
                const { data, error } = await supabase.auth.signUp({
                    email,
                    password,
                });
                if (error) throw error;

                if (!data.session) {
                    Alert.alert(
                        'Check your email',
                        'A verification link has been sent to your email. You must verify it before you can complete your profile.',
                        [
                            { text: 'OK', onPress: () => setIsLogin(true) }
                        ]
                    );
                    return;
                }
                setStep(2);
            }
        } catch (error: any) {
            Alert.alert('Auth Error', error.message);
        } finally {
            setIsLoading(false);
        }
    };

    const finishSetup = async () => {
        if (!fullName) {
            Alert.alert('Missing Info', 'Please enter your full name');
            return;
        }

        setIsLoading(true);
        try {
            // Get current session explicitly
            const { data: { session }, error: sessionError } = await supabase.auth.getSession();

            if (sessionError) throw sessionError;
            if (!session || !session.user) {
                // If no session, try one last refresh or getUser
                const { data: { user: retryUser } } = await supabase.auth.getUser();
                if (!retryUser) {
                    throw new Error('Your session has expired. Please log in again.');
                }
            }

            const currentUser = session?.user || (await supabase.auth.getUser()).data.user;
            if (!currentUser) throw new Error('No authenticated user found');

            // Generate a random suffix to ensure username uniqueness for now
            const randomSuffix = Math.floor(Math.random() * 1000);
            const generatedUsername = (fullName.toLowerCase().replace(/\s/g, '_') + '_' + randomSuffix).substring(0, 30);

            const updates = {
                user_type: userType?.toLowerCase(),
                username: generatedUsername,
                bio: bio,
                is_premium: false,
                updated_at: new Date(),
            };

            const { error: updateError } = await supabase.from('users').update(updates).eq('id', currentUser.id);

            if (updateError) throw updateError;

            router.replace('/(tabs)');
        } catch (error: any) {
            console.error('Setup Error:', error);
            Alert.alert('Setup Failed', error.message || 'Could not update profile. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const nextStep = () => {
        // Validation for Connectors skipping verification
        if (step === 3 && userType === 'Connector') {
            finishSetup();
            return;
        }

        if (step < 4) setStep(step + 1);
        else finishSetup();
    };

    const renderWelcome = () => (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.content}>
            <View style={styles.logoContainer}>
                <View style={[styles.logoPlaceholder, { backgroundColor: 'transparent' }]}>
                    <FontAwesome name="magnet" size={80} color={theme.tint} />
                </View>
                <Text style={styles.logoName}>Magnetik</Text>
                <Text style={[styles.tagline, { color: theme.tabIconDefault }]}>Meet creators. Mutually.</Text>
            </View>

            {authMode === 'start' ? (
                <View style={styles.authContainer}>
                    <TouchableOpacity style={[styles.authButton, { backgroundColor: '#fff' }]}>
                        <FontAwesome name="phone" size={18} color="#000" style={{ marginRight: 10 }} />
                        <Text style={[styles.authButtonText, { color: '#000' }]}>Continue with Phone</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.authButton, { backgroundColor: 'transparent', borderWidth: 1, borderColor: theme.border }]}
                        onPress={() => setAuthMode('form')}
                    >
                        <FontAwesome name="envelope-o" size={18} color={theme.text} style={{ marginRight: 10 }} />
                        <Text style={[styles.authButtonText, { color: theme.text }]}>Continue with Email</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => { setIsLogin(true); setAuthMode('form'); }}>
                        <Text style={{ color: theme.tabIconDefault, textAlign: 'center', marginTop: 10 }}>Already have an account? Log in</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <View style={styles.inputSection}>
                    <Text style={styles.stepTitle}>{isLogin ? 'Welcome Back' : 'Get Started'}</Text>

                    <Text style={styles.inputLabel}>Email</Text>
                    <TextInput
                        style={[styles.input, { color: theme.text, backgroundColor: theme.card, borderColor: theme.border }]}
                        placeholder="hello@example.com"
                        placeholderTextColor={theme.tabIconDefault}
                        autoCapitalize="none"
                        value={email}
                        onChangeText={setEmail}
                    />

                    <Text style={[styles.inputLabel, { marginTop: 20 }]}>Password</Text>
                    <TextInput
                        style={[styles.input, { color: theme.text, backgroundColor: theme.card, borderColor: theme.border }]}
                        placeholder="At least 6 characters"
                        placeholderTextColor={theme.tabIconDefault}
                        secureTextEntry
                        value={password}
                        onChangeText={setPassword}
                    />

                    <TouchableOpacity
                        onPress={handleAuth}
                        disabled={isLoading}
                        style={[styles.continueButton, { backgroundColor: theme.tint, marginTop: 40 }]}
                    >
                        {isLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.continueButtonText}>{isLogin ? 'Log In' : 'Create Account'}</Text>}
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => { setAuthMode('start'); setIsLogin(false); }} style={{ padding: 20 }}>
                        <Text style={{ color: theme.tabIconDefault, textAlign: 'center' }}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            )}
        </KeyboardAvoidingView>
    );

    const renderTypeSelection = () => (
        <View style={styles.content}>
            <Text style={styles.stepTitle}>Choose your path</Text>
            <Text style={[styles.stepSubtitle, { color: theme.tabIconDefault }]}>Selection is permanent unless you reset account.</Text>

            <View style={styles.typeGrid}>
                <TouchableOpacity
                    onPress={() => setUserType('Creator')}
                    style={[styles.typeCard, userType === 'Creator' ? { borderColor: theme.tint, backgroundColor: theme.card } : { borderColor: theme.border }]}
                >
                    <View style={[styles.iconCircle, { backgroundColor: 'rgba(124, 77, 255, 0.1)' }]}>
                        <FontAwesome name="camera" size={32} color={theme.tint} />
                    </View>
                    <Text style={styles.typeLabel}>Creator</Text>
                    <Text style={[styles.typeDesc, { color: theme.tabIconDefault }]}>I create content & want to collaborate</Text>
                    {userType === 'Creator' && <View style={[styles.check, { backgroundColor: theme.tint }]}><FontAwesome name="check" size={12} color="#fff" /></View>}
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={() => setUserType('Connector')}
                    style={[styles.typeCard, userType === 'Connector' ? { borderColor: theme.accent, backgroundColor: theme.card } : { borderColor: theme.border }]}
                >
                    <View style={[styles.iconCircle, { backgroundColor: 'rgba(255, 64, 129, 0.1)' }]}>
                        <FontAwesome name="handshake-o" size={32} color={theme.accent} />
                    </View>
                    <Text style={styles.typeLabel}>Connector</Text>
                    <Text style={[styles.typeDesc, { color: theme.tabIconDefault }]}>I want to meet & support creators</Text>
                    {userType === 'Connector' && <View style={[styles.check, { backgroundColor: theme.accent }]}><FontAwesome name="check" size={12} color="#fff" /></View>}
                </TouchableOpacity>
            </View>

            <TouchableOpacity
                disabled={!userType}
                onPress={nextStep}
                style={[styles.continueButton, { backgroundColor: userType ? theme.tint : theme.border }]}
            >
                <Text style={styles.continueButtonText}>Continue</Text>
            </TouchableOpacity>
        </View>
    );

    const renderProfileCreation = () => (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
            <ScrollView contentContainerStyle={styles.content}>
                <Text style={styles.stepTitle}>Create Profile</Text>
                <Text style={[styles.stepSubtitle, { color: theme.tabIconDefault }]}>Show the world who you are.</Text>

                <View style={styles.photoContainer}>
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                        <TouchableOpacity key={i} style={[styles.photoBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
                            {i === 1 ? (
                                <FontAwesome name="plus" size={20} color={theme.tint} />
                            ) : null}
                        </TouchableOpacity>
                    ))}
                </View>

                <View style={styles.inputSection}>
                    <Text style={styles.inputLabel}>Full Name</Text>
                    <TextInput
                        style={[styles.input, { color: theme.text, backgroundColor: theme.card, borderColor: theme.border }]}
                        placeholder="Your name"
                        placeholderTextColor={theme.tabIconDefault}
                        value={fullName}
                        onChangeText={setFullName}
                    />

                    <Text style={[styles.inputLabel, { marginTop: 20 }]}>About You</Text>
                    <TextInput
                        style={[styles.input, { color: theme.text, backgroundColor: theme.card, borderColor: theme.border, height: 100, paddingTop: 12 }]}
                        placeholder="Tell us about yourself..."
                        placeholderTextColor={theme.tabIconDefault}
                        multiline
                        maxLength={150}
                        value={bio}
                        onChangeText={setBio}
                    />
                    <Text style={[styles.charCount, { color: theme.tabIconDefault }]}>{bio.length} / 150</Text>
                </View>

                <TouchableOpacity onPress={nextStep} style={[styles.continueButton, { backgroundColor: theme.tint, marginTop: 30 }]}>
                    <Text style={styles.continueButtonText}>Next Step</Text>
                </TouchableOpacity>
            </ScrollView>
        </KeyboardAvoidingView>
    );

    const renderVerification = () => (
        <ScrollView contentContainerStyle={styles.content}>
            <Text style={styles.stepTitle}>Verify Platforms</Text>
            <Text style={[styles.stepSubtitle, { color: theme.tabIconDefault }]}>Verified creators get 3x more matches.</Text>

            <View style={styles.platformGrid}>
                {[
                    { name: 'Instagram', icon: 'instagram', color: '#E1306C' },
                    { name: 'YouTube', icon: 'youtube-play', color: '#FF0000' },
                    { name: 'TikTok', icon: 'music', color: '#000000' },
                    { name: 'X', icon: 'twitter', color: '#1DA1F2' },
                ].map((p) => (
                    <TouchableOpacity key={p.name} style={[styles.platformCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                        <View style={[styles.platformIcon, { backgroundColor: p.color }]}>
                            <FontAwesome name={p.icon as any} size={24} color="#fff" />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.platformName}>{p.name}</Text>
                            <Text style={[styles.platformStatus, { color: theme.tabIconDefault }]}>Self-reported</Text>
                        </View>
                        <TouchableOpacity style={[styles.verifyBtn, { borderColor: theme.tint }]}>
                            <Text style={[styles.verifyBtnText, { color: theme.tint }]}>Verify</Text>
                        </TouchableOpacity>
                    </TouchableOpacity>
                ))}
            </View>

            <TouchableOpacity onPress={finishSetup} disabled={isLoading} style={[styles.continueButton, { backgroundColor: theme.tint, marginTop: 30 }]}>
                {isLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.continueButtonText}>Finish Setup</Text>}
            </TouchableOpacity>

            <TouchableOpacity onPress={finishSetup} style={styles.skipButton}>
                <Text style={[styles.skipText, { color: theme.tabIconDefault }]}>Skip for now</Text>
            </TouchableOpacity>
        </ScrollView>
    );

    return (
        <View style={styles.container}>
            {step === 1 && renderWelcome()}
            {step === 2 && renderTypeSelection()}
            {step === 3 && renderProfileCreation()}
            {step === 4 && renderVerification()}

            {step > 1 && (
                <View style={styles.progressRow}>
                    {[1, 2, 3, 4].map(i => (
                        <View key={i} style={[styles.progressDot, { backgroundColor: i <= step ? theme.tint : theme.border }]} />
                    ))}
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 60,
    },
    content: {
        flex: 1,
        padding: 30,
        backgroundColor: 'transparent',
    },
    logoContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'transparent',
        maxHeight: 300,
    },
    logoName: {
        fontSize: 48,
        fontWeight: '900',
        marginTop: 20,
        letterSpacing: -2,
    },
    tagline: {
        fontSize: 18,
        fontWeight: '600',
        marginTop: 8,
    },
    authContainer: {
        gap: 15,
        marginBottom: 40,
        backgroundColor: 'transparent',
    },
    authButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 18,
        borderRadius: 30,
    },
    authButtonText: {
        fontSize: 16,
        fontWeight: '800',
    },
    stepTitle: {
        fontSize: 32,
        fontWeight: '900',
        marginBottom: 10,
        letterSpacing: -1,
    },
    stepSubtitle: {
        fontSize: 16,
        lineHeight: 24,
        marginBottom: 40,
    },
    typeGrid: {
        gap: 20,
        backgroundColor: 'transparent',
    },
    typeCard: {
        padding: 24,
        borderRadius: 24,
        borderWidth: 2,
        position: 'relative',
    },
    iconCircle: {
        width: 64,
        height: 64,
        borderRadius: 32,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    typeLabel: {
        fontSize: 22,
        fontWeight: '800',
        marginBottom: 8,
    },
    typeDesc: {
        fontSize: 14,
        lineHeight: 20,
    },
    check: {
        position: 'absolute',
        top: 24,
        right: 24,
        width: 24,
        height: 24,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    continueButton: {
        marginTop: 'auto',
        padding: 20,
        borderRadius: 30,
        alignItems: 'center',
    },
    continueButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '800',
    },
    progressRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 8,
        marginBottom: 30,
        backgroundColor: 'transparent',
    },
    progressDot: {
        width: 24,
        height: 6,
        borderRadius: 3,
    },
    photoContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
        marginBottom: 30,
        backgroundColor: 'transparent',
    },
    photoBox: {
        width: (width - 80) / 3,
        height: (width - 80) / 3 * 1.3,
        borderRadius: 12,
        borderWidth: 2,
        borderStyle: 'dashed',
        alignItems: 'center',
        justifyContent: 'center',
    },
    inputSection: {
        backgroundColor: 'transparent',
        flex: 1,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '800',
        marginBottom: 10,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    input: {
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        fontSize: 16,
    },
    charCount: {
        fontSize: 12,
        textAlign: 'right',
        marginTop: 8,
    },
    logoPlaceholder: {
        width: 0,
        height: 0,
    },
    platformGrid: {
        gap: 15,
        backgroundColor: 'transparent',
    },
    platformCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 20,
        borderWidth: 1,
        gap: 15,
    },
    platformIcon: {
        width: 48,
        height: 48,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    platformName: {
        fontSize: 16,
        fontWeight: '700',
    },
    platformStatus: {
        fontSize: 12,
    },
    verifyBtn: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
        borderWidth: 1.5,
    },
    verifyBtnText: {
        fontSize: 12,
        fontWeight: '800',
    },
    skipButton: {
        padding: 20,
        alignItems: 'center',
    },
    skipText: {
        fontSize: 14,
        fontWeight: '600',
    },
});
