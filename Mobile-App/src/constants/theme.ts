// Custom Palette from user specification:
// 1. Deep Royal Purple: #3E0F8D
// 2. Accent Violet:     #9564DD
// 3. Warm Gold/Yellow:  #E4DA72
// 4. Soft Neutral Gray: #EEEEEE

export const Colors = {
  // Brand Primary & Accents
  primary: '#3E0F8D',          // Deep Royal Purple (rgb: 62, 15, 141)
  primaryDark: '#2C0B66',      // Darker shade for depth
  primaryLight: '#9564DD',     // Accent Lavender/Violet (rgb: 149, 100, 221)
  primaryGlow: 'rgba(149, 100, 221, 0.15)',
  accentGold: '#E4DA72',       // Warm Gold / Soft Yellow (rgb: 228, 218, 114)
  accentGoldLight: '#FAF7DC',
  headerBg: '#3E0F8D',

  // Background & Surfaces
  background: '#F7F6FA',       // Subtle tinted background
  surface: '#FFFFFF',          // Pure white elevated cards
  surfaceLight: '#F3F0FA',     // Soft lavender tinted surface
  surfaceSecondary: '#EEEEEE', // Soft Neutral Gray (rgb: 238, 238, 238)
  border: '#E5DFEE',
  borderLight: '#F0EBF7',

  // Text Hierarchy
  textPrimary: '#1F1438',      // Deep purple-slate dark text
  textSecondary: '#6B5F80',    // Medium purple-gray
  textMuted: '#9B90B0',        // Soft muted text
  textWhite: '#FFFFFF',

  // Slot Theme Pastel Boxes
  slotPurple: {
    bg: '#EFE7FA',             // Soft lavender
    text: '#3E0F8D',
    tagBg: '#FAF7DC',          // Gold tag
    tagText: '#8A7B0A',
  },
  slotViolet: {
    bg: '#E9E0F8',             // Light violet
    text: '#7A38D6',
    tagBg: '#EFE7FA',
    tagText: '#3E0F8D',
  },
  slotGold: {
    bg: '#FAF7DC',             // Warm soft gold
    text: '#948308',
    tagBg: '#EFE7FA',
    tagText: '#3E0F8D',
  },
  slotGray: {
    bg: '#EEEEEE',             // Soft neutral gray
    text: '#3E0F8D',
    tagBg: '#FAF7DC',
    tagText: '#8A7B0A',
  },

  // Backward compatible slot colors
  slotBlue: {
    bg: '#E9E0F8',
    text: '#3E0F8D',
    tagBg: '#FAF7DC',
    tagText: '#8A7B0A',
  },
  slotAmber: {
    bg: '#FAF7DC',
    text: '#948308',
    tagBg: '#EFE7FA',
    tagText: '#3E0F8D',
  },
  slotGreen: {
    bg: '#E2F7EC',
    text: '#0D8A52',
    tagBg: '#FAF7DC',
    tagText: '#8A7B0A',
  },

  // Status & Badges
  availableBg: '#E8F7EE',
  availableText: '#0D8A52',
  availableDot: '#10B981',
  success: '#0D8A52',
  error: '#DC2626',
  warning: '#D97706',

  // Legacy badges
  labBadgeBg: '#FAF7DC',
  labBadgeText: '#948308',
  labBorder: '#E4DA72',
  oneHrBadgeBg: '#EFE7FA',
  oneHrBadgeText: '#3E0F8D',
  oneHrBorder: '#9564DD',
  lecBadgeBg: '#F3F0FA',
  lecBadgeText: '#3E0F8D',
  lecBorder: '#9564DD',

  // Bottom Navigation
  tabActive: '#3E0F8D',
  tabInactive: '#9B90B0',
};

export const SlotTimes = [
  { id: 1, name: 'S1', time: '8:30 - 9:55' },
  { id: 2, name: 'S2', time: '9:55 - 11:20' },
  { id: 3, name: 'S3', time: '11:20 - 12:45' },
  { id: 4, name: 'S4', time: '1:40 - 3:05' },
  { id: 5, name: 'S5', time: '3:05 - 4:30' },
];
