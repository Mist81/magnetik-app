import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Alert, Linking } from 'react-native';
import { Stack } from 'expo-router';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import FontAwesome from '@expo/vector-icons/FontAwesome';

export default function HelpSupport() {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];

    const FaqItem = ({ question, answer }: { question: string, answer: string }) => (
        <View style={[styles.faqItem, { borderBottomColor: theme.border }]}>
            <Text style={[styles.question, { color: theme.text }]}>{question}</Text>
            <Text style={[styles.answer, { color: theme.tabIconDefault }]}>{answer}</Text>
        </View>
    );

    return (
        <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
            <Stack.Screen options={{ title: 'Help & Support', headerTitleStyle: { color: theme.text } }} />

            <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: theme.tint }]}>Popular FAQs</Text>
                <FaqItem
                    question="How do I get verified?"
                    answer="Verification is available for Creators who link a valid social media account with over 5k followers."
                />
                <FaqItem
                    question="Is my location public?"
                    answer="We never show your exact coordinates. Only your approximate distance is shown to other users."
                />
                <FaqItem
                    question="How do I cancel my subscription?"
                    answer="You can manage your Magnetik Gold subscription through your phone's app store settings."
                />
            </View>

            <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: theme.tint }]}>Contact Us</Text>
                <TouchableOpacity
                    style={[styles.actionRow, { borderBottomColor: theme.border }]}
                    onPress={() => Alert.alert('Contact Support', 'Opening email client...')}
                >
                    <View style={styles.actionLeft}>
                        <FontAwesome name="envelope-o" size={18} color={theme.text} style={styles.icon} />
                        <Text style={[styles.label, { color: theme.text }]}>Email Support</Text>
                    </View>
                    <FontAwesome name="chevron-right" size={12} color={theme.tabIconDefault} />
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.actionRow, { borderBottomColor: theme.border }]}
                    onPress={() => Alert.alert('Bug Report', 'Please describe the bug...')}
                >
                    <View style={styles.actionLeft}>
                        <FontAwesome name="bug" size={18} color={theme.text} style={styles.icon} />
                        <Text style={[styles.label, { color: theme.text }]}>Report a Bug</Text>
                    </View>
                    <FontAwesome name="chevron-right" size={12} color={theme.tabIconDefault} />
                </TouchableOpacity>
            </View>

            <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: theme.tint }]}>Legal</Text>
                <TouchableOpacity style={styles.legalRow} onPress={() => Alert.alert('TOS', 'Opening Terms of Service...')}>
                    <Text style={[styles.legalText, { color: theme.tabIconDefault }]}>Terms of Service</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.legalRow} onPress={() => Alert.alert('Privacy', 'Opening Privacy Policy...')}>
                    <Text style={[styles.legalText, { color: theme.tabIconDefault }]}>Privacy Policy</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.footer}>
                <Text style={[styles.version, { color: theme.tabIconDefault }]}>Magnetik v1.0.0 (Building 822)</Text>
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
    faqItem: {
        paddingVertical: 16,
        borderBottomWidth: 1,
    },
    question: {
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 8,
    },
    answer: {
        fontSize: 14,
        lineHeight: 20,
    },
    actionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 18,
        borderBottomWidth: 1,
    },
    actionLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    icon: {
        width: 30,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
    },
    legalRow: {
        paddingVertical: 12,
    },
    legalText: {
        fontSize: 14,
        textDecorationLine: 'underline',
    },
    footer: {
        padding: 40,
        alignItems: 'center',
    },
    version: {
        fontSize: 12,
    },
});
