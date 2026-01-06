import React, { useState, useEffect } from 'react';
import { Dimensions, Image, ScrollView, StyleSheet, TouchableOpacity, View, Text, Alert } from 'react-native';
import { useRouter } from 'expo-router';

import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

const { width } = Dimensions.get('window');

export default function ProfileScreen() {
    const router = useRouter();
    const { signOut, user } = useAuth();
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];
    const [activeTab, setActiveTab] = useState('Profile');
    const [profile, setProfile] = useState<any>(null);

    React.useEffect(() => {
        if (user) {
            getProfile();
        }
    }, [user]);

    async function getProfile() {
        try {
            const { data, error } = await supabase
                .from('users')
                .select('username, user_type, bio')
                .eq('id', user!.id)
                .single();
            if (data) setProfile(data);
        } catch (error) {
            console.log(error);
        }
    }

    const handleSettingPress = (item: string) => {
        console.log('Setting pressed:', item);
        const routeMap: { [key: string]: string } = {
            'Account': '/settings/account',
            'Privacy': '/settings/privacy',
            'Notifications': '/settings/notifications',
            'Help & Support': '/settings/help',
        };

        const route = routeMap[item];
        if (route) {
            router.push(route as any);
        } else {
            Alert.alert(item, 'This feature is coming soon!');
        }
    };

    const handleSignOut = async () => {
        console.log('Sign out pressed');
        try {
            await signOut();
        } catch (error) {
            Alert.alert('Error', 'Failed to sign out');
        }
    };

    const renderTab = (name: string) => (
        <TouchableOpacity
            onPress={() => {
                console.log('Tab pressed:', name);
                setActiveTab(name);
            }}
            style={[styles.tab, activeTab === name && { borderBottomColor: theme.tint }]}
        >
            <Text style={[styles.tabText, activeTab === name ? { color: theme.text } : { color: theme.tabIconDefault }]}>
                {name}
            </Text>
        </TouchableOpacity>
    );

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <View style={styles.header}>
                <View style={styles.avatarWrapper}>
                    <Image
                        source={{ uri: 'https://images.unsplash.com/photo-1535711877426-382391630d88?w=400' }}
                        style={styles.avatar}
                    />
                    <TouchableOpacity style={[styles.editBadge, { backgroundColor: theme.tint }]}>
                        <FontAwesome name="pencil" size={14} color="#fff" />
                    </TouchableOpacity>
                </View>
                <Text style={styles.name}>{profile?.username || 'New User'}</Text>
                <Text style={[styles.role, { color: theme.tabIconDefault }]}>
                    {profile?.user_type ? profile.user_type.charAt(0).toUpperCase() + profile.user_type.slice(1) : 'Member'}
                </Text>
            </View>

            <View style={styles.tabBar}>
                {renderTab('Profile')}
                {renderTab('Verification')}
                {renderTab('Settings')}
            </View>

            {activeTab === 'Profile' && (
                <View style={styles.tabContent}>
                    <TouchableOpacity style={[styles.premiumCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                        <LinearGradient
                            colors={['#7C4DFF', '#FF4081']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={styles.premiumGradient}
                        >
                            <View style={styles.premiumTextRow}>
                                <FontAwesome name="diamond" size={20} color="#fff" />
                                <Text style={styles.premiumTitle}>Magnetik Gold</Text>
                            </View>
                            <Text style={styles.premiumSubtitle}>See who likes you & get unlimited swipes</Text>
                            <View style={styles.premiumAction}>
                                <Text style={styles.premiumActionText}>Upgrade Now</Text>
                            </View>
                        </LinearGradient>
                    </TouchableOpacity>

                    <View style={styles.actionGrid}>
                        <TouchableOpacity style={[styles.actionCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                            <FontAwesome name="bolt" size={24} color="#FFD700" />
                            <Text style={styles.actionLabel}>Buy Boosts</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.actionCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                            <FontAwesome name="eye" size={24} color={theme.tint} />
                            <Text style={styles.actionLabel}>Preview</Text>
                        </TouchableOpacity>
                    </View>

                    {profile?.bio && (
                        <View style={{ marginTop: 20 }}>
                            <Text style={{ color: theme.tabIconDefault }}>{profile.bio}</Text>
                        </View>
                    )}
                </View>
            )}

            {activeTab === 'Settings' && (
                <View style={styles.tabContent}>
                    {[
                        { id: '1', label: 'Account', icon: 'user' },
                        { id: '2', label: 'Privacy', icon: 'lock' },
                        { id: '3', label: 'Notifications', icon: 'bell' },
                        { id: '4', label: 'Subscription', icon: 'credit-card' },
                        { id: '5', label: 'Help & Support', icon: 'question-circle' },
                    ].map((item) => (
                        <TouchableOpacity
                            key={item.id}
                            style={[styles.settingRow, { borderBottomColor: theme.border }]}
                            onPress={() => handleSettingPress(item.label)}
                        >
                            <View style={styles.settingLeft}>
                                <FontAwesome name={item.icon as any} size={18} color={theme.text} style={styles.settingIcon} />
                                <Text style={[styles.settingLabel, { color: theme.text }]}>{item.label}</Text>
                            </View>
                            <FontAwesome name="chevron-right" size={12} color={theme.tabIconDefault} />
                        </TouchableOpacity>
                    ))}

                    <TouchableOpacity style={styles.logoutButton} onPress={handleSignOut}>
                        <Text style={styles.logoutText}>Sign Out</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={[styles.logoutButton, { marginTop: 20 }]} onPress={() => Alert.alert('Delete', 'Contact support to delete')}>
                        <Text style={[styles.logoutText, { color: theme.tabIconDefault, fontSize: 13 }]}>Delete Account</Text>
                    </TouchableOpacity>
                </View>
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        paddingBottom: 40,
    },
    header: {
        alignItems: 'center',
        paddingVertical: 40,
        backgroundColor: 'transparent',
    },
    avatarWrapper: {
        position: 'relative',
        marginBottom: 20,
        backgroundColor: 'transparent',
    },
    avatar: {
        width: 110,
        height: 110,
        borderRadius: 55,
        borderWidth: 3,
        borderColor: '#7C4DFF',
    },
    editBadge: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 34,
        height: 34,
        borderRadius: 17,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 3,
        borderColor: '#0A0A0A',
    },
    name: {
        fontSize: 26,
        fontWeight: '900',
        marginBottom: 4,
    },
    role: {
        fontSize: 14,
        fontWeight: '600',
    },
    tabBar: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: '#2C2C2E',
        backgroundColor: 'transparent',
    },
    tab: {
        flex: 1,
        paddingVertical: 15,
        alignItems: 'center',
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    tabText: {
        fontSize: 14,
        fontWeight: '700',
    },
    tabContent: {
        padding: 20,
        backgroundColor: 'transparent',
    },
    premiumCard: {
        borderRadius: 20,
        overflow: 'hidden',
        marginBottom: 20,
        borderWidth: 1,
    },
    premiumGradient: {
        padding: 24,
    },
    premiumTextRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginBottom: 8,
        backgroundColor: 'transparent',
    },
    premiumTitle: {
        color: '#fff',
        fontSize: 20,
        fontWeight: '900',
    },
    premiumSubtitle: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 14,
        lineHeight: 20,
        marginBottom: 20,
        maxWidth: '80%',
    },
    premiumAction: {
        backgroundColor: '#fff',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 20,
        alignSelf: 'flex-start',
    },
    premiumActionText: {
        color: '#000',
        fontWeight: '800',
        fontSize: 14,
    },
    actionGrid: {
        flexDirection: 'row',
        gap: 15,
        backgroundColor: 'transparent',
    },
    actionCard: {
        flex: 1,
        padding: 20,
        borderRadius: 20,
        alignItems: 'center',
        borderWidth: 1,
        gap: 10,
    },
    actionLabel: {
        fontSize: 14,
        fontWeight: '700',
    },
    settingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 18,
        borderBottomWidth: 1,
        backgroundColor: 'transparent',
    },
    settingLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'transparent',
    },
    settingIcon: {
        width: 30,
    },
    settingLabel: {
        fontSize: 16,
        fontWeight: '600',
    },
    logoutButton: {
        marginTop: 40,
        alignItems: 'center',
    },
    logoutText: {
        color: '#F44336',
        fontSize: 15,
        fontWeight: '700',
    },
});
