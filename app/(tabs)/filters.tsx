import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Switch, TouchableOpacity, View, Text, Alert } from 'react-native';
import Slider from '@react-native-community/slider';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useFilterStore } from '@/store/filterStore';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'expo-router';
import FontAwesome from '@expo/vector-icons/FontAwesome';

export default function FiltersScreen() {
    const { user } = useAuth();
    const router = useRouter();
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];
    const filters = useFilterStore();

    const [userType, setUserType] = useState<'creator' | 'connector' | null>(null);
    const [localFilters, setLocalFilters] = useState({ ...filters });

    useEffect(() => {
        if (user) {
            fetchUserType();
        }
    }, [user]);

    async function fetchUserType() {
        const { data } = await supabase.from('users').select('user_type').eq('id', user!.id).single();
        if (data) setUserType(data.user_type as any);
    }

    const handleApply = () => {
        filters.setFilters(localFilters);
        Alert.alert('Applied', 'Discovery filters updated!');
        router.back();
    };

    const handleReset = () => {
        filters.resetFilters();
        setLocalFilters({ ...filters }); // This might be slightly behind, better to use the initial defaults
    };

    const togglePlatform = (platform: string) => {
        const current = [...localFilters.selectedPlatforms];
        const index = current.indexOf(platform);
        if (index > -1) current.splice(index, 1);
        else current.push(platform);
        setLocalFilters({ ...localFilters, selectedPlatforms: current });
    };

    const toggleInterest = (interest: string) => {
        const current = [...localFilters.selectedInterests];
        const index = current.indexOf(interest);
        if (index > -1) current.splice(index, 1);
        else current.push(interest);
        setLocalFilters({ ...localFilters, selectedInterests: current });
    };

    if (!userType) return <View style={styles.container}><Text>Loading preferences...</Text></View>;

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <View style={styles.header}>
                <Text style={[styles.title, { color: theme.text }]}>Filters</Text>
                <TouchableOpacity onPress={handleReset}>
                    <Text style={{ color: theme.tint, fontWeight: '600' }}>Reset</Text>
                </TouchableOpacity>
            </View>

            {/* Common Filter: Distance */}
            <View style={[styles.section, { borderBottomColor: theme.border }]}>
                <View style={styles.row}>
                    <Text style={[styles.label, { color: theme.text }]}>Distance</Text>
                    <Text style={[styles.value, { color: theme.tint }]}>{localFilters.distance} km</Text>
                </View>
                <Slider
                    style={{ width: '100%', height: 40 }}
                    minimumValue={1}
                    maximumValue={500}
                    step={5}
                    value={localFilters.distance}
                    onValueChange={(val) => setLocalFilters({ ...localFilters, distance: val })}
                    minimumTrackTintColor={theme.tint}
                    maximumTrackTintColor={theme.border}
                    thumbTintColor={theme.tint}
                />
            </View>

            {/* Connector Specific: Platforms & Followers */}
            {userType === 'connector' && (
                <>
                    <View style={[styles.section, { borderBottomColor: theme.border }]}>
                        <Text style={[styles.label, { color: theme.text, marginBottom: 15 }]}>Creator Platforms</Text>
                        <View style={styles.chipRow}>
                            {['Instagram', 'YouTube', 'TikTok', 'X', 'Spotify'].map((item) => (
                                <TouchableOpacity
                                    key={item}
                                    style={[
                                        styles.chip,
                                        localFilters.selectedPlatforms.includes(item) ? { backgroundColor: theme.tint, borderColor: theme.tint } : { borderColor: theme.border }
                                    ]}
                                    onPress={() => togglePlatform(item)}
                                >
                                    <Text style={[styles.chipText, { color: localFilters.selectedPlatforms.includes(item) ? '#fff' : theme.text }]}>{item}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    <View style={[styles.section, { borderBottomColor: theme.border }]}>
                        <View style={styles.row}>
                            <Text style={[styles.label, { color: theme.text }]}>Follower Range</Text>
                            <Text style={[styles.value, { color: theme.tint }]}>Min {localFilters.followerMin.toLocaleString()}</Text>
                        </View>
                        <Slider
                            style={{ width: '100%', height: 40 }}
                            minimumValue={0}
                            maximumValue={1000000}
                            step={5000}
                            value={localFilters.followerMin}
                            onValueChange={(val) => setLocalFilters({ ...localFilters, followerMin: val })}
                            minimumTrackTintColor={theme.tint}
                            maximumTrackTintColor={theme.border}
                            thumbTintColor={theme.tint}
                        />
                    </View>
                </>
            )}

            {/* Creator Specific: Age Range */}
            {userType === 'creator' && (
                <View style={[styles.section, { borderBottomColor: theme.border }]}>
                    <View style={styles.row}>
                        <Text style={[styles.label, { color: theme.text }]}>Age Range</Text>
                        <Text style={[styles.value, { color: theme.tint }]}>{localFilters.ageMin} - {localFilters.ageMax}</Text>
                    </View>
                    <Slider
                        style={{ width: '100%', height: 40 }}
                        minimumValue={18}
                        maximumValue={99}
                        step={1}
                        value={localFilters.ageMin}
                        onValueChange={(val) => setLocalFilters({ ...localFilters, ageMin: val })}
                        minimumTrackTintColor={theme.tint}
                        maximumTrackTintColor={theme.border}
                        thumbTintColor={theme.tint}
                    />
                </View>
            )}

            {/* Common Filter: Interests */}
            <View style={[styles.section, { borderBottomColor: theme.border }]}>
                <Text style={[styles.label, { color: theme.text, marginBottom: 15 }]}>Interests & Tags</Text>
                <View style={styles.chipRow}>
                    {['Tech', 'Fashion', 'Music', 'Gaming', 'Fitness', 'Food', 'Travel'].map((item) => (
                        <TouchableOpacity
                            key={item}
                            style={[
                                styles.chip,
                                localFilters.selectedInterests.includes(item) ? { backgroundColor: theme.tint, borderColor: theme.tint } : { borderColor: theme.border }
                            ]}
                            onPress={() => toggleInterest(item)}
                        >
                            <Text style={[styles.chipText, { color: localFilters.selectedInterests.includes(item) ? '#fff' : theme.text }]}>{item}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            {/* Common: Recently Active & Verified */}
            <View style={[styles.section, { borderBottomColor: theme.border }]}>
                <View style={styles.row}>
                    <Text style={[styles.label, { color: theme.text }]}>Recently Active Only</Text>
                    <Switch
                        value={localFilters.recentlyActiveOnly}
                        onValueChange={(val) => setLocalFilters({ ...localFilters, recentlyActiveOnly: val })}
                        trackColor={{ false: '#767577', true: theme.tint }}
                    />
                </View>
            </View>

            <View style={[styles.section, { borderBottomColor: theme.border }]}>
                <View style={styles.row}>
                    <Text style={[styles.label, { color: theme.text }]}>Verified Users Only</Text>
                    <Switch
                        value={localFilters.verifiedOnly}
                        onValueChange={(val) => setLocalFilters({ ...localFilters, verifiedOnly: val })}
                        trackColor={{ false: '#767577', true: theme.tint }}
                    />
                </View>
            </View>

            <TouchableOpacity style={[styles.applyButton, { backgroundColor: theme.tint }]} onPress={handleApply}>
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
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 32,
    },
    title: {
        fontSize: 28,
        fontWeight: '900',
        letterSpacing: -1,
    },
    section: {
        paddingVertical: 20,
        borderBottomWidth: 1,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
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
