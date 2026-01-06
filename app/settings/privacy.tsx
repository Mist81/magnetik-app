import React, { useState } from 'react';
import { StyleSheet, View, Text, Switch, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Stack } from 'expo-router';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import FontAwesome from '@expo/vector-icons/FontAwesome';

export default function PrivacySettings() {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];

    const [locationSharing, setLocationSharing] = useState(true);
    const [onlineStatus, setOnlineStatus] = useState(true);
    const [publicProfile, setPublicProfile] = useState(true);
    const [messagingAll, setMessagingAll] = useState(false);

    const renderSettingRow = (label: string, value: boolean, onValueChange: (val: boolean) => void, description?: string) => (
        <View style={[styles.settingRow, { borderBottomColor: theme.border }]}>
            <View style={styles.settingText}>
                <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
                {description && <Text style={[styles.description, { color: theme.tabIconDefault }]}>{description}</Text>}
            </View>
            <Switch
                value={value}
                onValueChange={onValueChange}
                trackColor={{ false: '#767577', true: theme.tint }}
            />
        </View>
    );

    return (
        <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
            <Stack.Screen options={{ title: 'Privacy & Safety', headerTitleStyle: { color: theme.text } }} />

            <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: theme.tint }]}>Visibility</Text>
                {renderSettingRow(
                    'Location Sharing',
                    locationSharing,
                    setLocationSharing,
                    'Allow others to see your approximate distance.'
                )}
                {renderSettingRow(
                    'Online Status',
                    onlineStatus,
                    setOnlineStatus,
                    'Show when you are active in the app.'
                )}
                {renderSettingRow(
                    'Public Profile',
                    publicProfile,
                    setPublicProfile,
                    'Make your profile visible in the discovery feed.'
                )}
            </View>

            <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: theme.tint }]}>Messaging</Text>
                {renderSettingRow(
                    'Accept Messages from All',
                    messagingAll,
                    setMessagingAll,
                    'If off, only matched users can message you.'
                )}
            </View>

            <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: theme.tint }]}>Security</Text>
                <TouchableOpacity
                    style={[styles.actionRow, { borderBottomColor: theme.border }]}
                    onPress={() => Alert.alert('Blocked Users', 'You have no blocked users.')}
                >
                    <Text style={[styles.label, { color: theme.text }]}>Blocked Users</Text>
                    <FontAwesome name="chevron-right" size={12} color={theme.tabIconDefault} />
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.actionRow, { borderBottomColor: theme.border }]}
                    onPress={() => Alert.alert('Report History', 'No reports found.')}
                >
                    <Text style={[styles.label, { color: theme.text }]}>Report History</Text>
                    <FontAwesome name="chevron-right" size={12} color={theme.tabIconDefault} />
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    section: {
        paddingTop: 24,
        paddingHorizontal: 20,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        marginBottom: 16,
        letterSpacing: 1,
    },
    settingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 16,
        borderBottomWidth: 1,
    },
    settingText: {
        flex: 1,
        paddingRight: 16,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
    },
    description: {
        fontSize: 13,
        marginTop: 4,
    },
    actionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 18,
        borderBottomWidth: 1,
    },
});
