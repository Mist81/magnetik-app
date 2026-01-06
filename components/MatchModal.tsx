import FontAwesome from '@expo/vector-icons/FontAwesome';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Dimensions, Image, Modal, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, View } from './Themed';

const { width, height } = Dimensions.get('window');

interface MatchModalProps {
    visible: boolean;
    onClose: () => void;
    myImage: string;
    theirImage: string;
    theirName: string;
}

export default function MatchModal({ visible, onClose, myImage, theirImage, theirName }: MatchModalProps) {
    return (
        <Modal visible={visible} transparent animationType="fade">
            <View style={styles.container}>
                <BlurView intensity={80} style={StyleSheet.absoluteFill} tint="dark" />

                <LinearGradient
                    colors={['rgba(124, 77, 255, 0.2)', 'transparent', 'rgba(255, 64, 129, 0.2)']}
                    style={StyleSheet.absoluteFill}
                />

                <View style={styles.content}>
                    <FontAwesome name="magnet" size={60} color="#7C4DFF" style={styles.icon} />
                    <Text style={styles.title}>It's a Match!</Text>
                    <Text style={styles.subtitle}>You and {theirName} connected.</Text>

                    <View style={styles.profilesRow}>
                        <View style={styles.imageContainer}>
                            <Image source={{ uri: myImage }} style={styles.profileImage} />
                        </View>
                        <View style={[styles.imageContainer, { marginLeft: -30 }]}>
                            <Image source={{ uri: theirImage }} style={styles.profileImage} />
                        </View>
                    </View>

                    <TouchableOpacity style={styles.messageButton} onPress={onClose}>
                        <LinearGradient
                            colors={['#7C4DFF', '#FF4081']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={styles.gradientButton}
                        >
                            <Text style={styles.buttonText}>Send Message</Text>
                        </LinearGradient>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.keepButton} onPress={onClose}>
                        <Text style={styles.keepText}>Keep Swiping</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'transparent',
    },
    content: {
        width: '90%',
        alignItems: 'center',
        backgroundColor: 'transparent',
    },
    icon: {
        marginBottom: 20,
    },
    title: {
        fontSize: 42,
        fontWeight: '900',
        color: '#fff',
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 18,
        color: 'rgba(255,255,255,0.8)',
        marginTop: 10,
        marginBottom: 40,
    },
    profilesRow: {
        flexDirection: 'row',
        marginBottom: 60,
        backgroundColor: 'transparent',
    },
    imageContainer: {
        width: 130,
        height: 130,
        borderRadius: 65,
        borderWidth: 4,
        borderColor: '#7C4DFF',
        overflow: 'hidden',
    },
    profileImage: {
        width: '100%',
        height: '100%',
    },
    messageButton: {
        width: '100%',
        height: 60,
        borderRadius: 30,
        overflow: 'hidden',
        marginBottom: 15,
    },
    gradientButton: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    buttonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '800',
    },
    keepButton: {
        padding: 15,
    },
    keepText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
        opacity: 0.8,
    },
});
