import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, StatusBar } from 'react-native';
import { Menu, ChevronLeft, Sparkles, GraduationCap } from 'lucide-react-native';
import { Colors } from '../constants/theme';

interface CuiHeaderProps {
  title: string;
  showBack?: boolean;
  onBack?: () => void;
  onMenu?: () => void;
  rightBadge?: string;
}

export const CuiHeader: React.FC<CuiHeaderProps> = ({
  title,
  showBack = false,
  onBack,
  onMenu,
  rightBadge,
}) => {
  return (
    <View style={styles.header}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.headerBg} />

      <View style={styles.content}>
        {showBack ? (
          <TouchableOpacity onPress={onBack} style={styles.iconButton} activeOpacity={0.7}>
            <ChevronLeft size={24} color="#FFFFFF" strokeWidth={2.5} />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={onMenu} style={styles.iconButton} activeOpacity={0.7}>
            <Menu size={22} color="#FFFFFF" strokeWidth={2.5} />
          </TouchableOpacity>
        )}

        <View style={styles.titleContainer}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
        </View>

        {rightBadge ? (
          <View style={styles.badgeBox}>
            <Text style={styles.badgeText}>{rightBadge}</Text>
          </View>
        ) : (
          <View style={styles.rightPlaceholder} />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    backgroundColor: Colors.headerBg,
    paddingTop: 10,
    paddingBottom: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(228, 218, 114, 0.25)', // Subtle gold accent border
    shadowColor: '#3E0F8D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 5,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleContainer: {
    flex: 1,
    paddingHorizontal: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  badgeBox: {
    backgroundColor: Colors.accentGold,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.primary,
  },
  rightPlaceholder: {
    width: 38,
  },
});
