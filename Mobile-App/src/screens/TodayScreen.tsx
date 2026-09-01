import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Clock, Zap, AlertCircle } from 'lucide-react-native';
import { ApiService } from '../api/client';
import { Session } from '../types';
import { ClassCard } from '../components/ClassCard';
import { Header } from '../components/Header';
import { EmptyState } from '../components/EmptyState';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { Colors } from '../constants/theme';

import { StorageService } from '../storage';

export const TodayScreen: React.FC<{ navigation?: any }> = ({ navigation }) => {
  const [selectedDay, setSelectedDay] = useState<string>('Monday');
  const [selectedBatch, setSelectedBatch] = useState<string | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Load batch on focus / mount
  useEffect(() => {
    const loadBatch = async () => {
      const batch = await StorageService.getBatch();
      setSelectedBatch(batch || 'Batch 2023');
    };
    loadBatch();
  }, []);

  // Set initial selected day to current day of week if Monday-Friday
  useEffect(() => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const currentDayName = days[new Date().getDay()];
    if (['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].includes(currentDayName)) {
      setSelectedDay(currentDayName);
    } else {
      setSelectedDay('Monday');
    }
  }, []);

  const fetchSchedule = useCallback(async () => {
    try {
      setError(null);
      const batch = await StorageService.getBatch();
      const params: any = { day: selectedDay };
      if (batch) {
        params.batch = batch;
      }
      const data = await ApiService.getSchedule(params);
      // Sort sessions by start time
      const sorted = [...data.sessions].sort((a, b) => a.start_time.localeCompare(b.start_time));
      setSessions(sorted);
    } catch (err: any) {
      setError(err.message || 'Failed to connect to backend.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedDay]);

  useEffect(() => {
    setLoading(true);
    fetchSchedule();
  }, [fetchSchedule]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchSchedule();
  };

  // Find next upcoming class for hero card
  const getNextClass = () => {
    if (!sessions.length) return null;
    return sessions[0];
  };

  const nextClass = getNextClass();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      <Header
        title="Campus Schedule"
        subtitle={`${selectedBatch || 'All Batches'} • ${selectedDay}`}
        selectedDay={selectedDay}
        onSelectDay={setSelectedDay}
        showDaySelector={true}
        batch={selectedBatch}
        onBatchPress={() => navigation?.navigate('BatchSelect')}
      />


      {loading ? (
        <LoadingSkeleton />
      ) : error ? (
        <EmptyState
          title="Connection Notice"
          message={`${error}\nCheck if the backend server (api.py) is running.`}
          onRetry={onRefresh}
          icon={<AlertCircle size={36} color={Colors.warning} />}
        />
      ) : (
        <FlatList
          data={sessions}
          keyExtractor={(item, index) => `${item.course}-${item.start_time}-${index}`}
          renderItem={({ item }) => <ClassCard session={item} />}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={Colors.primary}
              colors={[Colors.primary]}
            />
          }
          ListHeaderComponent={
            nextClass ? (
              <View style={styles.heroCard}>
                <View style={styles.heroTop}>
                  <View style={styles.heroPill}>
                    <Zap size={12} color="#0B0F19" />
                    <Text style={styles.heroPillText}>UPCOMING NEXT</Text>
                  </View>
                  <Text style={styles.heroTime}>{nextClass.start_time} - {nextClass.end_time}</Text>
                </View>

                <Text style={styles.heroCourse} numberOfLines={2}>{nextClass.course}</Text>
                
                <View style={styles.heroFooter}>
                  <Text style={styles.heroInstructor}>👤 {nextClass.instructor}</Text>
                  <View style={styles.heroRoom}>
                    <Text style={styles.heroRoomText}>🚪 {nextClass.room}</Text>
                  </View>
                </View>
              </View>
            ) : null
          }
          ListEmptyComponent={
            <EmptyState
              title={`No Classes on ${selectedDay}`}
              message="You have no lectures or laboratory sessions scheduled for this day."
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
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  heroCard: {
    backgroundColor: '#162846',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  heroPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  heroPillText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#0B0F19',
    letterSpacing: 0.5,
  },
  heroTime: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  heroCourse: {
    fontSize: 17,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: 12,
    lineHeight: 22,
  },
  heroFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(56, 189, 248, 0.2)',
    paddingTop: 8,
  },
  heroInstructor: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  heroRoom: {
    backgroundColor: Colors.primaryGlow,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  heroRoomText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
  },
});
