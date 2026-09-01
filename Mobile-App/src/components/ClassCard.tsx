import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Clock, MapPin, User, BookOpen, Layers } from 'lucide-react-native';
import { Session } from '../types';
import { Colors } from '../constants/theme';

interface ClassCardProps {
  session: Session;
  isCurrent?: boolean;
}

export const ClassCard: React.FC<ClassCardProps> = ({ session, isCurrent }) => {
  const getBadgeStyle = () => {
    if (session.is_lab) {
      return {
        bg: Colors.labBadgeBg,
        text: Colors.labBadgeText,
        border: Colors.labBorder,
        label: 'LAB (3-HR)',
      };
    }
    if (session.is_one_hr) {
      return {
        bg: Colors.oneHrBadgeBg,
        text: Colors.oneHrBadgeText,
        border: Colors.oneHrBorder,
        label: '1-HOUR',
      };
    }
    return {
      bg: Colors.lecBadgeBg,
      text: Colors.lecBadgeText,
      border: Colors.lecBorder,
      label: 'LECTURE',
    };
  };

  const badge = getBadgeStyle();

  return (
    <View
      style={[
        styles.card,
        { borderLeftColor: badge.border },
        isCurrent && styles.activeCard,
      ]}
    >
      {/* Top Header: Timing & Badge */}
      <View style={styles.topRow}>
        <View style={styles.timeBadge}>
          <Clock size={13} color={Colors.primary} style={styles.timeIcon} />
          <Text style={styles.timeText}>
            {session.start_time} — {session.end_time}
          </Text>
          <Text style={styles.slotTag}>
            (Slot {session.slots.join(', ')})
          </Text>
        </View>

        <View style={[styles.typeBadge, { backgroundColor: badge.bg }]}>
          <Text style={[styles.typeBadgeText, { color: badge.text }]}>
            {badge.label}
          </Text>
        </View>
      </View>

      {/* Course Title */}
      <View style={styles.courseRow}>
        <BookOpen size={16} color={Colors.textPrimary} style={{ marginRight: 6, marginTop: 2 }} />
        <Text style={styles.courseTitle} numberOfLines={2}>
          {session.course}
        </Text>
      </View>

      {/* Details Row: Teacher & Room */}
      <View style={styles.detailsRow}>
        {/* Instructor */}
        <View style={styles.detailItem}>
          <User size={13} color={Colors.textSecondary} style={{ marginRight: 4 }} />
          <Text style={styles.detailText} numberOfLines={1}>
            {session.instructor}
            <Text style={styles.deptTag}> ({session.department})</Text>
          </Text>
        </View>

        {/* Room */}
        <View style={styles.roomBadge}>
          <MapPin size={12} color={Colors.primary} style={{ marginRight: 3 }} />
          <Text style={styles.roomText}>
            {session.room}
            {session.capacity ? ` (${session.capacity})` : ''}
          </Text>
        </View>
      </View>

      {/* Batch / Section metadata if available */}
      {(session.batch || session.section) && (
        <View style={styles.footerRow}>
          <Layers size={11} color={Colors.textMuted} style={{ marginRight: 4 }} />
          <Text style={styles.footerText}>
            {session.batch || ''} {session.section ? `• ${session.section}` : ''}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  activeCard: {
    borderColor: Colors.primary,
    backgroundColor: '#162238',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  timeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeIcon: {
    marginRight: 4,
  },
  timeText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  slotTag: {
    fontSize: 11,
    color: Colors.textMuted,
    marginLeft: 4,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  typeBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  courseRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  courseTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
    flex: 1,
    lineHeight: 20,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 8,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  detailText: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  deptTag: {
    color: Colors.textMuted,
    fontSize: 11,
  },
  roomBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primaryGlow,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  roomText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.primary,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    paddingTop: 4,
  },
  footerText: {
    fontSize: 10,
    color: Colors.textMuted,
  },
});
