import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Sparkles, Calendar } from 'lucide-react-native';
import { CuiHeader } from '../components/CuiHeader';
import { CuiClassCard } from '../components/CuiClassCard';
import { EmptyState } from '../components/EmptyState';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { ApiService } from '../api/client';
import { Session } from '../types';
import { Colors } from '../constants/theme';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

interface DetailScheduleScreenProps {
  route: any;
  navigation: any;
}

export const DetailScheduleScreen: React.FC<DetailScheduleScreenProps> = ({ route, navigation }) => {
  const { title, filterType, filterValue } = route.params || {
    title: 'Schedule Details',
    filterType: 'section',
    filterValue: '',
  };

  const [selectedDay, setSelectedDay] = useState<string>('Monday');
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // Set initial day to current weekday
  useEffect(() => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const current = days[new Date().getDay()];
    if (DAYS.includes(current)) {
      setSelectedDay(current);
    } else {
      setSelectedDay('Monday');
    }
  }, []);

  const fetchSchedule = useCallback(async () => {
    try {
      setLoading(true);
      let list: Session[] = [];

      if (filterType === 'teacher') {
        const res = await ApiService.getTeacherSchedule(filterValue);
        list = res.sessions.filter((s) => s.day.toLowerCase() === selectedDay.toLowerCase());
      } else {
        // Precise Section & Batch query
        const res = await ApiService.getSchedule({
          batch: filterValue,
          section: filterValue,
          day: selectedDay,
        });
        list = res.sessions;
      }

      list.sort((a, b) => {
        const slotA = a.slots[0] || 99;
        const slotB = b.slots[0] || 99;
        if (slotA !== slotB) return slotA - slotB;
        return a.start_time.localeCompare(b.start_time);
      });
      setSessions(list);
    } catch (e) {
      console.log('Error fetching detail schedule', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [filterType, filterValue, selectedDay]);

  useEffect(() => {
    fetchSchedule();
  }, [fetchSchedule]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchSchedule();
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header with Back Arrow */}
      <CuiHeader
        title={title}
        showBack={true}
        onBack={() => navigation.goBack()}
        rightBadge={filterType === 'teacher' ? 'Faculty' : 'Section'}
      />

      {/* Select Day Section Header */}
      <View style={styles.selectDayHeader}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Calendar size={16} color={Colors.primary} style={{ marginRight: 6 }} strokeWidth={2.2} />
          <Text style={styles.selectDayTitle}>Select Day</Text>
        </View>

        <View style={styles.classCountBadge}>
          <Text style={styles.classCountText}>
            {sessions.length} {sessions.length === 1 ? 'class' : 'classes'}
          </Text>
        </View>
      </View>

      {/* Horizontal Day Pills */}
      <View style={styles.daysScrollWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.daysScroll}
        >
          {DAYS.map((day) => {
            const isSelected = selectedDay === day;
            return (
              <TouchableOpacity
                key={day}
                style={[styles.dayPill, isSelected && styles.dayPillActive]}
                onPress={() => setSelectedDay(day)}
                activeOpacity={0.7}
              >
                <Text style={[styles.dayPillText, isSelected && styles.dayPillTextActive]}>
                  {day}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Classes Feed */}
      {loading ? (
        <LoadingSkeleton />
      ) : (
        <FlatList
          data={sessions}
          keyExtractor={(item, index) => `${item.course}-${item.start_time}-${index}`}
          renderItem={({ item, index }) => (
            <CuiClassCard
              session={item}
              viewType={filterType === 'teacher' ? 'teacher' : 'section'}
              index={index}
            />
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
          }
          ListEmptyComponent={
            <EmptyState
              title={`No Classes on ${selectedDay}`}
              message={`No scheduled sessions for ${title} on this day.`}
              onRetry={onRefresh}
            />
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  selectDayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 10,
  },
  selectDayTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  classCountBadge: {
    backgroundColor: Colors.accentGoldLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(228, 218, 114, 0.4)',
  },
  classCountText: {
    fontSize: 11,
    color: '#8A7B0A',
    fontWeight: '800',
  },
  daysScrollWrapper: {
    paddingBottom: 12,
  },
  daysScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  dayPill: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    minWidth: 80,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#3E0F8D',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  dayPillActive: {
    backgroundColor: Colors.primary, // #3E0F8D
    borderColor: Colors.primary,
    shadowColor: '#3E0F8D',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 3,
  },
  dayPillText: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.textSecondary,
  },
  dayPillTextActive: {
    color: '#FFFFFF',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
});
