import { Text, View } from '@/components/Themed';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { Link } from 'expo-router';
import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet } from 'react-native';

const MOCK_MATCHES = [
    { id: '1', name: 'Sarah Chen', role: 'Visual Artist', lastMessage: 'I loved your portfolio!', time: '2m ago', image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200', status: 'online' },
    { id: '2', name: 'Marcus Bell', role: 'Music Producer', lastMessage: "Let's collab on that track.", time: '1h ago', image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200', status: 'offline' },
    { id: '3', name: 'Elena Rodriguez', role: 'Fashion Designer', lastMessage: 'Are you free for a shoot next week?', time: '3h ago', image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200', status: 'online' },
];

const NEW_MATCHES = [
    { id: '10', image: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=200' },
    { id: '11', image: 'https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?w=200' },
    { id: '12', image: 'https://images.unsplash.com/photo-1534751516642-a1af1ef26a56?w=200' },
];

export default function MatchesScreen() {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];

    return (
        <View style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.sectionHeader}>
                    <Text style={[styles.sectionTitle, { color: theme.tint }]}>New Matches</Text>
                </View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.newMatchesContainer}>
                    {NEW_MATCHES.map((match) => (
                        <View key={match.id} style={styles.newMatchCircle}>
                            <Image source={{ uri: match.image }} style={styles.newMatchImage} />
                        </View>
                    ))}
                </ScrollView>

                <View style={styles.sectionHeader}>
                    <Text style={[styles.sectionTitle, { color: theme.tint }]}>Conversations</Text>
                </View>

                {MOCK_MATCHES.map((item) => (
                    <Link key={item.id} href={`/chat/${item.id}`} asChild>
                        <Pressable style={[styles.matchItem, { borderBottomColor: theme.border }]}>
                            <View style={styles.avatarContainer}>
                                <Image source={{ uri: item.image }} style={styles.avatar} />
                                {item.status === 'online' && <View style={styles.onlineIndicator} />}
                            </View>
                            <View style={styles.matchInfo}>
                                <View style={styles.matchHeader}>
                                    <Text style={styles.matchName}>{item.name}</Text>
                                    <Text style={[styles.matchTime, { color: theme.tabIconDefault }]}>{item.time}</Text>
                                </View>
                                <Text style={[styles.matchRole, { color: theme.tint }]}>{item.role}</Text>
                                <Text style={[styles.lastMessage, { color: theme.text }]} numberOfLines={1}>
                                    {item.lastMessage}
                                </Text>
                            </View>
                        </Pressable>
                    </Link>
                ))}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        padding: 20,
    },
    sectionHeader: {
        marginBottom: 15,
        backgroundColor: 'transparent',
    },
    sectionTitle: {
        fontSize: 12,
        fontWeight: '900',
        textTransform: 'uppercase',
        letterSpacing: 1.5,
    },
    newMatchesContainer: {
        flexDirection: 'row',
        marginBottom: 30,
    },
    newMatchCircle: {
        marginRight: 15,
        padding: 3,
        borderRadius: 40,
        borderWidth: 2,
        borderColor: '#FF4081',
    },
    newMatchImage: {
        width: 65,
        height: 65,
        borderRadius: 35,
        backgroundColor: '#333',
    },
    matchItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 18,
        borderBottomWidth: 1,
    },
    avatarContainer: {
        position: 'relative',
        marginRight: 15,
    },
    avatar: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#333',
    },
    onlineIndicator: {
        position: 'absolute',
        bottom: 2,
        right: 2,
        width: 14,
        height: 14,
        borderRadius: 7,
        backgroundColor: '#4CAF50',
        borderWidth: 2,
        borderColor: '#0A0A0A',
    },
    matchInfo: {
        flex: 1,
        backgroundColor: 'transparent',
    },
    matchHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 2,
        backgroundColor: 'transparent',
    },
    matchName: {
        fontSize: 18,
        fontWeight: '800',
    },
    matchTime: {
        fontSize: 12,
    },
    matchRole: {
        fontSize: 12,
        fontWeight: '700',
        textTransform: 'uppercase',
        marginBottom: 4,
    },
    lastMessage: {
        fontSize: 14,
        opacity: 0.6,
    },
});
