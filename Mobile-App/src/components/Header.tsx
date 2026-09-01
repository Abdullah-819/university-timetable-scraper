import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Sparkles, GraduationCap } from 'lucide-react-native';
import { Colors } from '../constants/theme';

interface HeaderProps {
  title: string;
  subtitle?: string;
  selectedDay?: string;
  onSelectDay?: (day: string) => void;
  showDaySelector?: boolean;
  batch?: string | null;
  onBatchPress?: () => void;
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  selectedDay,
  onSelectDay,
  showDaySelector = false,
  batch,
  onBatchPress,
}) => {
  return (
    <View style={styles.container}>
      {/* Top Title Bar */}
      <View style={styles.topRow}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>{title}</Text>
          {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>

        <View style={styles.badgeGroup}>
          {batch && (
            <TouchableOpacity
              style={styles.batchBadge}
              onPress={onBatchPress}
              activeOpacity={0.7}
            >
              <GraduationCap size={12} color={Colors.primary} style={{ marginRight: 4 }} />
              <Text style={styles.batchText}>{batch.replace('Batch ', '')}</Text>
            </TouchableOpacity>
          )}

          <View style={styles.semesterBadge}>
            <Sparkles size={11} color={Colors.primary} style={{ marginRight: 3 }} />
            <Text style={styles.semesterText}>SU26</Text>
          </View>
        </View>
      </View>

      {/* Optional Day Selector Bar */}
      {showDaySelector && onSelectDay && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.daysScroll}
        >
          {DAYS.map((day) => {
            const isSelected = selectedDay === day;
            const shortName = day.slice(0, 3).toUpperCase();

            return (
              <TouchableOpacity
                key={day}
                onPress={() => onSelectDay(day)}
                style={[
                  styles.dayButton,
                  isSelected && styles.dayButtonActive,
                ]}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.dayButtonText,
                    isSelected && styles.dayButtonTextActive,
                  ]}
                >
                  {shortName}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.background,
    paddingTop: 12,
    paddingHorizontal: 16,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  titleContainer: {
    flex: 1,
    marginRight: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  badgeGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  batchBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#162846',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.4)',
  },
  batchText: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.primary,
  },
  semesterBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primaryGlow,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
  },
  semesterText: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.primary,
  },
  daysScroll: {
    flexDirection: 'row',
    paddingVertical: 4,
    gap: 8,
  },
  dayButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  dayButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  dayButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  dayButtonTextActive: {
    color: '#0B0F19',
  },
});
