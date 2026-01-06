import React, { useState } from 'react';
import { StyleSheet, View, Text, Switch, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Stack } from 'expo-router';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import FontAwesome from '@expo/vector-icons/FontAwesome';

export default function NotificationsSettings() {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];

    const [pushEnabled, setPushEnabled] = useState(true);
    const [matches, setMatches] = useState(true);
    const [messages, setMessages] = useState(true);
    const [emailAlerts, setEmailAlerts] = useState(false);
    const [sounds, setSounds] = useState(true);
    const [vibration, setVibration] = useState(true);

    const renderToggle = (label: string, value: boolean, onValueChange: (val: boolean) => void) => (
        <View style={[styles.settingRow, { borderBottomColor: theme.border }]}>
            <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
            <Switch
                value={value}
                onValueChange={onValueChange}
                trackColor={{ false: '#767577', true: theme.tint }}
                disabled={!pushEnabled && label !== 'Push Notifications'}
            />
        </View>
    );

    return (
        <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
            <Stack.Screen options={{ title: 'Notifications', headerTitleStyle: { color: theme.text } }} />

            <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: theme.tint }]}>Master Control</Text>
                {renderToggle('Push Notifications', pushEnabled, setPushEnabled)}
            </View>

            <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: theme.tint }]}>Alert Types</Text>
                {renderToggle('New Matches', matches, setMatches)}
                {renderToggle('Messages', messages, setMessages)}
                {renderToggle('Email Digests', emailAlerts, setEmailAlerts)}
            </View>

            <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: theme.tint }]}>Feedback</Text>
                {renderToggle('Notification Sounds', sounds, setSounds)}
                {renderToggle('Vibration', vibration, setVibration)}
            </View>

            <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: theme.tint }]}>Quiet Hours</Text>
                <TouchableOpacity
                    style={[styles.actionRow, { borderBottomColor: theme.border }]}
                    onPress={() => Alert.alert('Quiet Hours', 'Coming in v1.1. Set a time range to silence all notifications.')}
                >
                    <View>
                        <Text style={[styles.label, { color: theme.text }]}>Schedule Quiet Hours</Text>
                        <Text style={[styles.description, { color: theme.tabIconDefault }]}>Currently Off</Text>
                    </View>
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
        paddingVertical: 18,
        borderBottomWidth: 1,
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
