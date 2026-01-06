import { Text, View } from '@/components/Themed';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Dimensions, FlatList, Image, StyleSheet, TouchableOpacity } from 'react-native';

const { width } = Dimensions.get('window');
const COLUMN_WIDTH = (width - 60) / 2;

const DUMMY_LIKES = [
    { id: '1', image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400', name: 'Alisha' },
    { id: '2', image: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400', name: 'Jordan' },
    { id: '3', image: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400', name: 'Sam' },
    { id: '4', image: 'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=400', name: 'Mia' },
];

export default function LikesScreen() {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];

    return (
        <View style={styles.container}>
            <FlatList
                data={DUMMY_LIKES}
                numColumns={2}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                renderItem={({ item }) => (
                    <View style={styles.cardContainer}>
                        <Image source={{ uri: item.image }} style={styles.image} blurRadius={15} />
                        <LinearGradient
                            colors={['transparent', 'rgba(0,0,0,0.6)']}
                            style={styles.gradient}
                        />
                        <View style={styles.lockContainer}>
                            <FontAwesome name="lock" size={24} color="#fff" />
                        </View>
                    </View>
                )}
                ListHeaderComponent={() => (
                    <View style={styles.header}>
                        <Text style={styles.title}>4 People Like You</Text>
                        <Text style={[styles.subtitle, { color: theme.tabIconDefault }]}>
                            Upgrade to Premium to see who they are and match instantly.
                        </Text>
                    </View>
                )}
            />

            <TouchableOpacity style={[styles.premiumButton, { backgroundColor: theme.gold || '#FFD700' }]}>
                <Text style={styles.premiumButtonText}>See Who Likes You</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    listContent: {
        padding: 20,
        paddingBottom: 100,
    },
    header: {
        marginBottom: 30,
        backgroundColor: 'transparent',
    },
    title: {
        fontSize: 24,
        fontWeight: '900',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 14,
        lineHeight: 20,
    },
    cardContainer: {
        width: COLUMN_WIDTH,
        height: COLUMN_WIDTH * 1.4,
        borderRadius: 16,
        margin: 5,
        overflow: 'hidden',
        position: 'relative',
    },
    image: {
        width: '100%',
        height: '100%',
    },
    gradient: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '40%',
    },
    lockContainer: {
        position: 'absolute',
        top: '40%',
        alignSelf: 'center',
        backgroundColor: 'rgba(0,0,0,0.3)',
        width: 60,
        height: 60,
        borderRadius: 30,
        alignItems: 'center',
        justifyContent: 'center',
    },
    premiumButton: {
        position: 'absolute',
        bottom: 30,
        left: 20,
        right: 20,
        padding: 18,
        borderRadius: 30,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    premiumButtonText: {
        color: '#000',
        fontSize: 16,
        fontWeight: '800',
    },
});
