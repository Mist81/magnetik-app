import { Text, View } from '@/components/Themed';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import React from 'react';
import { Image, ScrollView, StyleSheet, Switch, TouchableOpacity } from 'react-native';

export default function ProfileScreen() {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];
    const [isCreator, setIsCreator] = React.useState(true);

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <View style={styles.header}>
                <Image
                    source={{ uri: 'https://images.unsplash.com/photo-1535711877426-382391630d88?w=400' }}
                    style={styles.avatar}
                />
                <Text style={styles.name}>Alex Rivera</Text>
                <Text style={[styles.role, { color: theme.tint }]}>Digital Architect</Text>
            </View>

            <View style={[styles.section, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <Text style={[styles.sectionTitle, { color: theme.tabIconDefault }]}>Account Type</Text>
                <View style={styles.row}>
                    <Text style={styles.rowLabel}>Content Creator Mode</Text>
                    <Switch
                        value={isCreator}
                        onValueChange={setIsCreator}
                        trackColor={{ false: '#767577', true: theme.tint }}
                    />
                </View>
            </View>

            <View style={[styles.section, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <Text style={[styles.sectionTitle, { color: theme.tabIconDefault }]}>Portfolio & Socials</Text>
                <TouchableOpacity style={styles.row}>
                    <View style={styles.rowLeft}>
                        <FontAwesome name="instagram" size={20} color={theme.text} style={styles.icon} />
                        <Text style={styles.rowLabel}>Instagram</Text>
                    </View>
                    <Text style={[styles.rowValue, { color: theme.tabIconDefault }]}>@alex_digital</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.row}>
                    <View style={styles.rowLeft}>
                        <FontAwesome name="globe" size={20} color={theme.text} style={styles.icon} />
                        <Text style={styles.rowLabel}>Website</Text>
                    </View>
                    <Text style={[styles.rowValue, { color: theme.tabIconDefault }]}>alexrivera.com</Text>
                </TouchableOpacity>
            </View>

            <View style={[styles.section, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <Text style={[styles.sectionTitle, { color: theme.tabIconDefault }]}>Preferences</Text>
                <TouchableOpacity style={styles.row}>
                    <View style={styles.rowLeft}>
                        <FontAwesome name="bell" size={20} color={theme.text} style={styles.icon} />
                        <Text style={styles.rowLabel}>Notifications</Text>
                    </View>
                    <FontAwesome name="chevron-right" size={14} color={theme.tabIconDefault} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.row}>
                    <View style={styles.rowLeft}>
                        <FontAwesome name="lock" size={20} color={theme.text} style={styles.icon} />
                        <Text style={styles.rowLabel}>Privacy & Safety</Text>
                    </View>
                    <FontAwesome name="chevron-right" size={14} color={theme.tabIconDefault} />
                </TouchableOpacity>
            </View>

            <TouchableOpacity style={[styles.logoutButton, { borderColor: theme.notification }]}>
                <Text style={[styles.logoutText, { color: theme.notification }]}>Logout</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        padding: 20,
        paddingTop: 40,
    },
    header: {
        alignItems: 'center',
        marginBottom: 30,
        backgroundColor: 'transparent',
    },
    avatar: {
        width: 120,
        height: 120,
        borderRadius: 60,
        marginBottom: 15,
        borderWidth: 4,
        borderColor: '#7C4DFF',
    },
    name: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 5,
    },
    role: {
        fontSize: 16,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    section: {
        borderRadius: 15,
        padding: 15,
        marginBottom: 20,
        borderWidth: 1,
    },
    sectionTitle: {
        fontSize: 12,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        marginBottom: 15,
        letterSpacing: 0.5,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        backgroundColor: 'transparent',
    },
    rowLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'transparent',
    },
    icon: {
        width: 30,
    },
    rowLabel: {
        fontSize: 16,
    },
    rowValue: {
        fontSize: 14,
    },
    logoutButton: {
        marginTop: 10,
        padding: 15,
        borderRadius: 15,
        borderWidth: 1,
        alignItems: 'center',
        marginBottom: 40,
    },
    logoutText: {
        fontSize: 16,
        fontWeight: 'bold',
    },
});
