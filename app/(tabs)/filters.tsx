import { Text, View } from '@/components/Themed';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Switch, TouchableOpacity } from 'react-native';

export default function FiltersScreen() {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];
    const [distance, setDistance] = useState(50);
    const [recentlyActive, setRecentlyActive] = useState(true);

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <Text style={styles.title}>Discovery Settings</Text>

            <View style={[styles.section, { borderBottomColor: theme.border }]}>
                <View style={styles.row}>
                    <Text style={styles.label}>Distance</Text>
                    <Text style={[styles.value, { color: theme.tint }]}>{distance} miles</Text>
                </View>
                <Text style={[styles.description, { color: theme.tabIconDefault }]}>
                    Show people within this range.
                </Text>
            </View>

            <View style={[styles.section, { borderBottomColor: theme.border }]}>
                <Text style={styles.label}>I am looking for</Text>
                <View style={styles.chipRow}>
                    {['Creators', 'Connectors', 'Both'].map((item) => (
                        <TouchableOpacity
                            key={item}
                            style={[
                                styles.chip,
                                item === 'Both' ? { backgroundColor: theme.tint, borderColor: theme.tint } : { borderColor: theme.border }
                            ]}
                        >
                            <Text style={[styles.chipText, item === 'Both' && { color: '#fff' }]}>{item}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            <View style={[styles.section, { borderBottomColor: theme.border }]}>
                <Text style={styles.label}>Platform</Text>
                <View style={styles.chipRow}>
                    {['Instagram', 'YouTube', 'TikTok', 'Spotify', 'X'].map((item) => (
                        <TouchableOpacity
                            key={item}
                            style={[styles.chip, { borderColor: theme.border }]}
                        >
                            <Text style={styles.chipText}>{item}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            <View style={[styles.section, { borderBottomColor: theme.border }]}>
                <View style={styles.row}>
                    <Text style={styles.label}>Recently Active</Text>
                    <Switch
                        value={recentlyActive}
                        onValueChange={setRecentlyActive}
                        trackColor={{ false: '#767577', true: theme.tint }}
                    />
                </View>
                <Text style={[styles.description, { color: theme.tabIconDefault }]}>
                    Only show users active in the last 24 hours.
                </Text>
            </View>

            <TouchableOpacity style={[styles.applyButton, { backgroundColor: theme.tint }]}>
                <Text style={styles.applyButtonText}>Apply Filters</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        padding: 24,
    },
    title: {
        fontSize: 28,
        fontWeight: '900',
        marginBottom: 32,
        letterSpacing: -1,
    },
    section: {
        paddingVertical: 20,
        borderBottomWidth: 1,
        backgroundColor: 'transparent',
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
        backgroundColor: 'transparent',
    },
    label: {
        fontSize: 17,
        fontWeight: '700',
    },
    value: {
        fontSize: 17,
        fontWeight: '800',
    },
    description: {
        fontSize: 13,
    },
    chipRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
        marginTop: 15,
        backgroundColor: 'transparent',
    },
    chip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1.5,
    },
    chipText: {
        fontSize: 14,
        fontWeight: '600',
    },
    applyButton: {
        marginTop: 40,
        padding: 18,
        borderRadius: 30,
        alignItems: 'center',
        marginBottom: 40,
    },
    applyButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '800',
    },
});
