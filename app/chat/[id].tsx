import { Text, View } from '@/components/Themed';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { FlatList, Image, KeyboardAvoidingView, Platform, StyleSheet, TextInput, TouchableOpacity } from 'react-native';

const MOCK_MESSAGES = [
    { id: '1', text: 'Hey Sarah! I saw your work on Instagram, specifically the latest collection.', sender: 'me', time: '10:00 AM' },
    { id: '2', text: 'Oh hey! Thank you so much. Which collection are you referring to?', sender: 'them', time: '10:02 AM' },
    { id: '3', text: 'The neon cyberpunk one. The lighting effects are incredible.', sender: 'me', time: '10:05 AM' },
    { id: '4', text: 'I\'m so glad you like it! I was actually looking for a music producer to create some scores for my animated versions.', sender: 'them', time: '10:06 AM' },
];

export default function ChatScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];
    const [inputText, setInputText] = useState('');
    const [messages, setMessages] = useState(MOCK_MESSAGES);

    const sendMessage = () => {
        if (inputText.trim()) {
            const newMessage = {
                id: Date.now().toString(),
                text: inputText,
                sender: 'me',
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            };
            setMessages([...messages, newMessage]);
            setInputText('');
        }
    };

    const renderItem = ({ item }: { item: typeof MOCK_MESSAGES[0] }) => {
        const isMe = item.sender === 'me';
        return (
            <View style={[
                styles.messageContainer,
                isMe ? styles.myMessage : styles.theirMessage,
                { backgroundColor: isMe ? theme.tint : theme.card }
            ]}>
                <Text style={[styles.messageText, { color: isMe ? '#fff' : theme.text }]}>
                    {item.text}
                </Text>
                <Text style={[styles.messageTime, { color: isMe ? 'rgba(255,255,255,0.7)' : theme.tabIconDefault }]}>
                    {item.time}
                </Text>
            </View>
        );
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
        >
            <View style={[styles.header, { borderBottomColor: theme.border }]}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <FontAwesome name="chevron-left" size={20} color={theme.text} />
                </TouchableOpacity>
                <Image
                    source={{ uri: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100' }}
                    style={styles.headerAvatar}
                />
                <View style={styles.headerTitleContainer}>
                    <Text style={styles.headerName}>Sarah Chen</Text>
                    <Text style={[styles.headerStatus, { color: theme.tint }]}>Online</Text>
                </View>
            </View>

            <FlatList
                data={messages}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                contentContainerStyle={styles.listContent}
            />

            <View style={[styles.inputContainer, { borderTopColor: theme.border, backgroundColor: theme.background }]}>
                <TextInput
                    style={[styles.input, { color: theme.text, backgroundColor: theme.card, borderColor: theme.border }]}
                    placeholder="Type a message..."
                    placeholderTextColor={theme.tabIconDefault}
                    value={inputText}
                    onChangeText={setInputText}
                    multiline
                />
                <TouchableOpacity onPress={sendMessage} style={[styles.sendButton, { backgroundColor: theme.tint }]}>
                    <FontAwesome name="send" size={18} color="#fff" />
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
        borderBottomWidth: 1,
        paddingTop: Platform.OS === 'ios' ? 50 : 15,
    },
    backButton: {
        marginRight: 15,
    },
    headerAvatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        marginRight: 12,
    },
    headerTitleContainer: {
        backgroundColor: 'transparent',
    },
    headerName: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    headerStatus: {
        fontSize: 12,
        fontWeight: '600',
    },
    listContent: {
        padding: 15,
        paddingBottom: 20,
    },
    messageContainer: {
        maxWidth: '80%',
        padding: 12,
        borderRadius: 18,
        marginBottom: 10,
    },
    myMessage: {
        alignSelf: 'flex-end',
        borderBottomRightRadius: 4,
    },
    theirMessage: {
        alignSelf: 'flex-start',
        borderBottomLeftRadius: 4,
    },
    messageText: {
        fontSize: 16,
        lineHeight: 22,
    },
    messageTime: {
        fontSize: 10,
        alignSelf: 'flex-end',
        marginTop: 4,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
        borderTopWidth: 1,
    },
    input: {
        flex: 1,
        borderRadius: 20,
        paddingHorizontal: 15,
        paddingVertical: 10,
        marginRight: 10,
        maxHeight: 100,
        borderWidth: 1,
    },
    sendButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 2,
    },
});
