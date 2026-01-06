import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import FontAwesome from '@expo/vector-icons/FontAwesome';

export default function AccountSettings() {
    const { user } = useAuth();
    const router = useRouter();
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [fullName, setFullName] = useState('');
    const [username, setUsername] = useState('');
    const [bio, setBio] = useState('');
    const [userType, setUserType] = useState('Creator');

    useEffect(() => {
        if (user) {
            getProfile();
        }
    }, [user]);

    async function getProfile() {
        try {
            const { data, error } = await supabase
                .from('users')
                .select('username, user_type, bio, full_name')
                .eq('id', user!.id)
                .single();

            if (data) {
                setFullName(data.full_name || '');
                setUsername(data.username || '');
                setBio(data.bio || '');
                setUserType(data.user_type === 'creator' ? 'Creator' : 'Connector');
            }
        } catch (error) {
            console.error('Error fetching profile:', error);
        } finally {
            setLoading(false);
        }
    }

    async function handleSave() {
        setSaving(true);
        try {
            const { error } = await supabase
                .from('users')
                .update({
                    full_name: fullName,
                    username: username,
                    bio: bio,
                    user_type: userType.toLowerCase(),
                    updated_at: new Date(),
                })
                .eq('id', user!.id);

            if (error) throw error;
            Alert.alert('Success', 'Profile updated successfully');
            router.back();
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to update profile');
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return (
            <View style={[styles.container, { backgroundColor: theme.background, justifyContent: 'center' }]}>
                <ActivityIndicator size="large" color={theme.tint} />
            </View>
        );
    }

    return (
        <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
            <Stack.Screen options={{ title: 'Account Settings', headerTitleStyle: { color: theme.text } }} />

            <View style={styles.header}>
                <View style={[styles.avatarPlaceholder, { backgroundColor: theme.card }]}>
                    <FontAwesome name="user" size={40} color={theme.tabIconDefault} />
                </View>
                <Text style={[styles.headerEmail, { color: theme.tabIconDefault }]}>{user?.email}</Text>
            </View>

            <View style={styles.content}>
                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: theme.tint }]}>Profile Information</Text>
                    <View style={styles.inputGroup}>
                        <Text style={[styles.label, { color: theme.tabIconDefault }]}>FULL NAME</Text>
                        <TextInput
                            style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
                            value={fullName}
                            onChangeText={setFullName}
                            placeholder="Your Name"
                            placeholderTextColor={theme.tabIconDefault}
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={[styles.label, { color: theme.tabIconDefault }]}>USERNAME</Text>
                        <TextInput
                            style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
                            value={username}
                            onChangeText={setUsername}
                            placeholder="username"
                            placeholderTextColor={theme.tabIconDefault}
                            autoCapitalize="none"
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={[styles.label, { color: theme.tabIconDefault }]}>BIO</Text>
                        <TextInput
                            style={[styles.input, styles.textArea, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
                            value={bio}
                            onChangeText={setBio}
                            placeholder="Tell the world about yourself..."
                            placeholderTextColor={theme.tabIconDefault}
                            multiline
                            numberOfLines={4}
                        />
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: theme.tint }]}>Account Details</Text>
                    <View style={styles.inputGroup}>
                        <Text style={[styles.label, { color: theme.tabIconDefault }]}>EMAIL</Text>
                        <TextInput
                            style={[styles.input, { backgroundColor: theme.card, color: theme.tabIconDefault, borderColor: theme.border }]}
                            value={user?.email}
                            editable={false}
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={[styles.label, { color: theme.tabIconDefault }]}>PHONE</Text>
                        <TextInput
                            style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
                            placeholder="+1 (555) 000-0000"
                            placeholderTextColor={theme.tabIconDefault}
                        />
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: theme.tint }]}>Subscription</Text>
                    <TouchableOpacity
                        style={[styles.premiumCard, { backgroundColor: '#FFD70020', borderColor: '#FFD700' }]}
                        onPress={() => Alert.alert('Magnetik Gold', 'Upgrade to see who likes you and get unlimited swipes!')}
                    >
                        <FontAwesome name="star" size={24} color="#FFD700" />
                        <View style={styles.premiumText}>
                            <Text style={[styles.premiumTitle, { color: theme.text }]}>Magnetik Basic</Text>
                            <Text style={[styles.premiumSubtitle, { color: theme.tabIconDefault }]}>Upgrade to Gold for more features</Text>
                        </View>
                        <FontAwesome name="chevron-right" size={14} color="#FFD700" />
                    </TouchableOpacity>
                </View>

                <TouchableOpacity
                    style={[styles.saveButton, { backgroundColor: theme.tint }]}
                    onPress={handleSave}
                    disabled={saving}
                >
                    {saving ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.saveButtonText}>Save Changes</Text>
                    )}
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.logoutButton, { borderColor: theme.border }]}
                    onPress={() => {
                        Alert.alert('Sign Out', 'Are you sure?', [
                            { text: 'Cancel', style: 'cancel' },
                            { text: 'Sign Out', style: 'destructive', onPress: () => router.replace('/onboarding') }
                        ]);
                    }}
                >
                    <Text style={[styles.logoutText, { color: '#FF4444' }]}>Sign Out</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        alignItems: 'center',
        paddingVertical: 32,
    },
    avatarPlaceholder: {
        width: 80,
        height: 80,
        borderRadius: 40,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    headerEmail: {
        fontSize: 14,
        fontWeight: '500',
    },
    content: {
        padding: 20,
    },
    section: {
        marginBottom: 32,
    },
    sectionTitle: {
        fontSize: 12,
        fontWeight: '800',
        marginBottom: 16,
        letterSpacing: 1.5,
        textTransform: 'uppercase',
    },
    inputGroup: {
        marginBottom: 20,
    },
    label: {
        fontSize: 10,
        fontWeight: 'bold',
        marginBottom: 8,
        letterSpacing: 1,
    },
    input: {
        height: 50,
        borderRadius: 12,
        paddingHorizontal: 15,
        fontSize: 15,
        borderWidth: 1,
    },
    textArea: {
        height: 80,
        paddingTop: 12,
        textAlignVertical: 'top',
    },
    premiumCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        marginTop: 8,
    },
    premiumText: {
        flex: 1,
        marginLeft: 16,
    },
    premiumTitle: {
        fontSize: 16,
        fontWeight: '700',
    },
    premiumSubtitle: {
        fontSize: 12,
        marginTop: 2,
    },
    saveButton: {
        height: 55,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
    },
    saveButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },
    logoutButton: {
        height: 55,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 16,
        borderWidth: 1,
        marginBottom: 40,
    },
    logoutText: {
        fontSize: 16,
        fontWeight: '700',
    },
});
