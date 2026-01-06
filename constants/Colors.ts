const tintColorLight = '#7C4DFF';
const tintColorDark = '#BB86FC';

export default {
  light: {
    text: '#11181C',
    background: '#FFFFFF',
    tint: tintColorLight,
    tabIconDefault: '#687076',
    tabIconSelected: tintColorLight,
    card: '#F0F2F5',
    border: '#E1E4E8',
    notification: '#FF4081',
    surface: '#F8F9FA',
    accent: '#FF4081',
    success: '#4CAF50',
    gold: '#FFC107',
  },
  dark: {
    text: '#ECEDEE',
    background: '#0A0A0A', // Deep Obsidian
    tint: tintColorDark,
    tabIconDefault: '#9BA1A6',
    tabIconSelected: tintColorDark,
    card: '#161616', // Slightly lighter than background
    border: '#2C2C2E',
    notification: '#FF4081',
    surface: '#121212',
    accent: '#FF7597',
    success: '#81C784',
    gold: '#FFD700', // For premium features
  },
};
