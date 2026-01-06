import Colors from '@/constants/Colors';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Animated, Dimensions, Image, PanResponder, Platform, StyleSheet } from 'react-native';
import { Text, View } from './Themed';
import { useColorScheme } from './useColorScheme';

const { width, height } = Dimensions.get('window');
const CARD_WIDTH = width * 0.92;
const CARD_HEIGHT = height * 0.72;
const SWIPE_THRESHOLD = width * 0.25;

interface Profile {
    id: string;
    name: string;
    age: number;
    role: string;
    bio: string;
    image: string;
    followerCount?: string;
    platforms?: string[];
}

interface SwipeCardProps {
    profile: Profile;
    onSwipeLeft: () => void;
    onSwipeRight: () => void;
    onSwipeUp: () => void; // Super Like
    isFirst: boolean;
}

export default function SwipeCard({ profile, onSwipeLeft, onSwipeRight, onSwipeUp, isFirst }: SwipeCardProps) {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];

    const position = React.useRef(new Animated.ValueXY()).current;

    const rotate = position.x.interpolate({
        inputRange: [-width / 2, 0, width / 2],
        outputRange: ['-8deg', '0deg', '8deg'],
        extrapolate: 'clamp',
    });

    const likeOpacity = position.x.interpolate({
        inputRange: [0, width / 4],
        outputRange: [0, 1],
        extrapolate: 'clamp',
    });

    const dislikeOpacity = position.x.interpolate({
        inputRange: [-width / 4, 0],
        outputRange: [1, 0],
        extrapolate: 'clamp',
    });

    const superLikeOpacity = position.y.interpolate({
        inputRange: [-width / 4, 0],
        outputRange: [1, 0],
        extrapolate: 'clamp',
    });

    const panResponder = React.useMemo(
        () =>
            PanResponder.create({
                onStartShouldSetPanResponder: () => true,
                onPanResponderMove: (evt, gestureState) => {
                    if (isFirst) {
                        position.setValue({ x: gestureState.dx, y: gestureState.dy });
                    }
                },
                onPanResponderRelease: (evt, gestureState) => {
                    if (!isFirst) return;

                    if (gestureState.dy < -SWIPE_THRESHOLD && Math.abs(gestureState.dx) < SWIPE_THRESHOLD) {
                        // Super Like (Swipe Up)
                        Animated.timing(position, {
                            toValue: { x: 0, y: -height },
                            duration: 250,
                            useNativeDriver: false,
                        }).start(onSwipeUp);
                    } else if (gestureState.dx > SWIPE_THRESHOLD) {
                        // Like (Swipe Right)
                        Animated.timing(position, {
                            toValue: { x: width + 100, y: gestureState.dy },
                            duration: 250,
                            useNativeDriver: false,
                        }).start(onSwipeRight);
                    } else if (gestureState.dx < -SWIPE_THRESHOLD) {
                        // Pass (Swipe Left)
                        Animated.timing(position, {
                            toValue: { x: -width - 100, y: gestureState.dy },
                            duration: 250,
                            useNativeDriver: false,
                        }).start(onSwipeLeft);
                    } else {
                        Animated.spring(position, {
                            toValue: { x: 0, y: 0 },
                            friction: 4,
                            useNativeDriver: false,
                        }).start();
                    }
                },
            }),
        [isFirst, onSwipeLeft, onSwipeRight, onSwipeUp, position]
    );

    const cardStyle = {
        transform: [
            { rotate: rotate },
            ...position.getTranslateTransform(),
        ],
    };

    return (
        <Animated.View
            {...(isFirst ? panResponder.panHandlers : {})}
            style={[
                styles.card,
                { backgroundColor: theme.card, borderColor: theme.border },
                isFirst ? cardStyle : styles.nextCard,
            ]}
        >
            <Image source={{ uri: profile.image }} style={styles.image} />

            <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.8)', 'rgba(0,0,0,0.95)']}
                style={styles.gradient}
            />

            <Animated.View style={[styles.stampContainer, { left: 40, opacity: likeOpacity, borderColor: '#4CAF50' }]}>
                <Text style={[styles.stamp, { color: '#4CAF50' }]}>LIKE</Text>
            </Animated.View>

            <Animated.View style={[styles.stampContainer, { right: 40, opacity: dislikeOpacity, borderColor: '#F44336' }]}>
                <Text style={[styles.stamp, { color: '#F44336' }]}>PASS</Text>
            </Animated.View>

            <Animated.View style={[styles.stampContainer, { alignSelf: 'center', bottom: 150, top: undefined, opacity: superLikeOpacity, borderColor: theme.tint, transform: [{ rotate: '0deg' }] }]}>
                <Text style={[styles.stamp, { color: theme.tint }]}>SUPER</Text>
            </Animated.View>

            <View style={styles.infoContainer}>
                <View style={styles.badgeRow}>
                    {profile.platforms?.map((platform) => {
                        const iconMap: { [key: string]: string } = {
                            'Instagram': 'instagram',
                            'Youtube': 'youtube-play',
                            'Tiktok': 'music', // FontAwesome fallback
                            'Twitter': 'twitter',
                            'Spotify': 'spotify',
                        };
                        const iconName = iconMap[platform] || 'globe';
                        return (
                            <View key={platform} style={[styles.platformBadge, { backgroundColor: theme.tint }]}>
                                <FontAwesome name={iconName as any} size={10} color="#fff" />
                                <Text style={styles.platformText}>{platform}</Text>
                            </View>
                        );
                    })}
                    {profile.followerCount && (
                        <View style={[styles.followerBadge, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                            <Text style={styles.followerText}>{profile.followerCount}</Text>
                        </View>
                    )}
                </View>

                <View style={styles.nameRow}>
                    <Text style={styles.name}>{profile.name}, {profile.age}</Text>
                    <FontAwesome name="check-circle" size={18} color={theme.tint} style={{ marginLeft: 8 }} />
                </View>

                <Text style={[styles.role, { color: theme.tabIconDefault }]}>{profile.role}</Text>
                <Text style={styles.bio} numberOfLines={2}>{profile.bio}</Text>
            </View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    card: {
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        borderRadius: 24,
        borderWidth: 1,
        position: 'absolute',
        overflow: 'hidden',
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 10 },
                shadowOpacity: 0.3,
                shadowRadius: 15,
            },
            android: {
                elevation: 10,
            },
        }),
    },
    nextCard: {
        zIndex: -1,
        transform: [{ scale: 0.95 }],
    },
    image: {
        width: '100%',
        height: '100%',
        position: 'absolute',
    },
    gradient: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '50%',
    },
    infoContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 24,
        backgroundColor: 'transparent',
    },
    badgeRow: {
        flexDirection: 'row',
        marginBottom: 12,
        gap: 8,
        backgroundColor: 'transparent',
    },
    platformBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        gap: 4,
    },
    platformText: {
        fontSize: 10,
        fontWeight: 'bold',
        color: '#fff',
    },
    followerBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    followerText: {
        fontSize: 10,
        fontWeight: 'bold',
        color: '#fff',
    },
    nameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
        backgroundColor: 'transparent',
    },
    name: {
        fontSize: 28,
        fontWeight: '900',
        color: '#fff',
        letterSpacing: -0.5,
    },
    role: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 8,
    },
    bio: {
        fontSize: 14,
        lineHeight: 20,
        color: 'rgba(255,255,255,0.8)',
    },
    stampContainer: {
        position: 'absolute',
        top: 50,
        zIndex: 1,
        transform: [{ rotate: '-20deg' }],
        borderWidth: 4,
        borderRadius: 12,
        paddingHorizontal: 15,
        paddingVertical: 5,
    },
    stamp: {
        fontSize: 40,
        fontWeight: '900',
        textTransform: 'uppercase',
    },
});
