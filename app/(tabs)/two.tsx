import { Text, View } from '@/components/Themed';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { Link } from 'expo-router';
import React from 'react';
import { FlatList, Image, Pressable, StyleSheet } from 'react-native';

const MOCK_MATCHES = [
  {
    id: '1',
    name: 'Sarah Chen',
    role: 'Visual Artist',
    lastMessage: 'I loved your portfolio!',
    time: '2m ago',
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200',
    status: 'online',
  },
  {
    id: '2',
    name: 'Marcus Bell',
    role: 'Music Producer',
    lastMessage: 'Let\'s collab on that track.',
    time: '1h ago',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200',
    status: 'offline',
  },
  {
    id: '3',
    name: 'Elena Rodriguez',
    role: 'Fashion Designer',
    lastMessage: 'Are you free for a shoot next week?',
    time: '3h ago',
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200',
    status: 'online',
  },
];

export default function MatchesScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];

  const renderItem = ({ item }: { item: typeof MOCK_MATCHES[0] }) => (
    <Link href={`/chat/${item.id}`} asChild>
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
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={MOCK_MATCHES}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={() => (
          <Text style={[styles.sectionTitle, { color: theme.tint }]}>Recent Matches</Text>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 20,
  },
  matchItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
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
    bottom: 0,
    right: 0,
    width: 15,
    height: 15,
    borderRadius: 7.5,
    backgroundColor: '#4CAF50',
    borderWidth: 3,
    borderColor: '#121212',
  },
  matchInfo: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  matchHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
    backgroundColor: 'transparent',
  },
  matchName: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  matchTime: {
    fontSize: 12,
  },
  matchRole: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  lastMessage: {
    fontSize: 14,
    opacity: 0.7,
  },
});
