import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  TextInput,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, Building, Users, Calendar, DoorOpen } from 'lucide-react-native';
import { ApiService } from '../api/client';
import { Session } from '../types';
import { ClassCard } from '../components/ClassCard';
import { Header } from '../components/Header';
import { EmptyState } from '../components/EmptyState';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { Colors } from '../constants/theme';

type FilterCategory = 'all' | 'dept' | 'batch' | 'section' | 'room';

export const ExploreScreen: React.FC = () => {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeCategory, setActiveCategory] = useState<FilterCategory>('all');
  const [selectedDay, setSelectedDay] = useState<string>('Monday');
  const [activeFilterValue, setActiveFilterValue] = useState<string>('');

  const fetchExploreData = useCallback(async () => {
    try {
      const params: any = { day: selectedDay };
      if (activeCategory === 'dept' && activeFilterValue) params.dept = activeFilterValue;
      if (activeCategory === 'batch' && activeFilterValue) params.batch = activeFilterValue;
      if (activeCategory === 'section' && activeFilterValue) params.section = activeFilterValue;
      if (activeCategory === 'room' && activeFilterValue) params.room = activeFilterValue;

      const data = await ApiService.getSchedule(params);
      let results = data.sessions;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        results = results.filter(
          (s) =>
            s.course.toLowerCase().includes(q) ||
            s.instructor.toLowerCase().includes(q) ||
            s.room.toLowerCase().includes(q)
        );
      }

      results.sort((a, b) => a.start_time.localeCompare(b.start_time));
      setSessions(results);
    } catch (e) {
      console.log('Error fetching explore schedule', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeCategory, activeFilterValue, selectedDay, searchQuery]);

  useEffect(() => {
    setLoading(true);
    fetchExploreData();
  }, [fetchExploreData]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchExploreData();
  };

  const renderFilterPills = () => {
    if (activeCategory === 'dept') {
      return ['CS', 'EE', 'MT', 'HUM'].map((d) => (
        <TouchableOpacity
          key={d}
          style={[styles.subPill, activeFilterValue === d && styles.subPillActive]}
          onPress={() => setActiveFilterValue(activeFilterValue === d ? '' : d)}
        >
          <Text style={[styles.subPillText, activeFilterValue === d && styles.subPillTextActive]}>{d}</Text>
        </TouchableOpacity>
      ));
    }

    if (activeCategory === 'batch') {
      return ['Batch 2024', 'Batch 2023', 'Batch 2022', 'Batch 2021'].map((b) => (
        <TouchableOpacity
          key={b}
          style={[styles.subPill, activeFilterValue === b && styles.subPillActive]}
          onPress={() => setActiveFilterValue(activeFilterValue === b ? '' : b)}
        >
          <Text style={[styles.subPillText, activeFilterValue === b && styles.subPillTextActive]}>{b}</Text>
        </TouchableOpacity>
      ));
    }

    if (activeCategory === 'section') {
      return ['BCS-1A', 'BCS-3A', 'BCS-5A', 'BCS-7A'].map((s) => (
        <TouchableOpacity
          key={s}
          style={[styles.subPill, activeFilterValue === s && styles.subPillActive]}
          onPress={() => setActiveFilterValue(activeFilterValue === s ? '' : s)}
        >
          <Text style={[styles.subPillText, activeFilterValue === s && styles.subPillTextActive]}>{s}</Text>
        </TouchableOpacity>
      ));
    }

    if (activeCategory === 'room') {
      return ['CLab-4', 'CLab-6', 'CLab-3', 'C1.2', 'C1.4', 'C2', 'C3', 'DLD Lab'].map((r) => (
        <TouchableOpacity
          key={r}
          style={[styles.subPill, activeFilterValue === r && styles.subPillActive]}
          onPress={() => setActiveFilterValue(activeFilterValue === r ? '' : r)}
        >
          <Text style={[styles.subPillText, activeFilterValue === r && styles.subPillTextActive]}>{r}</Text>
        </TouchableOpacity>
      ));
    }

    return null;
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header
        title="Explore Timetable"
        subtitle="Search by Department, Batch, Section, or Room"
        selectedDay={selectedDay}
        onSelectDay={setSelectedDay}
        showDaySelector={true}
      />

      {/* Search Input Bar */}
      <View style={styles.searchContainer}>
        <Search size={16} color={Colors.textMuted} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Filter by course, teacher, or room..."
          placeholderTextColor={Colors.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Primary Category Selector */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
        {[
          { id: 'all', label: 'All Classes', icon: Calendar },
          { id: 'dept', label: 'Department', icon: Building },
          { id: 'batch', label: 'Batch / Year', icon: Users },
          { id: 'section', label: 'Section', icon: Users },
          { id: 'room', label: 'Room / Lab', icon: DoorOpen },
        ].map((cat) => {
          const IconComp = cat.icon;
          const isActive = activeCategory === cat.id;
          return (
            <TouchableOpacity
              key={cat.id}
              style={[styles.catTab, isActive && styles.catTabActive]}
              onPress={() => {
                setActiveCategory(cat.id as FilterCategory);
                setActiveFilterValue('');
              }}
            >
              <IconComp size={13} color={isActive ? '#0B0F19' : Colors.textSecondary} style={{ marginRight: 5 }} />
              <Text style={[styles.catTabText, isActive && styles.catTabTextActive]}>{cat.label}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Secondary Filter Sub-pills */}
      {activeCategory !== 'all' && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.subPillScroll}>
          {renderFilterPills()}
        </ScrollView>
      )}

      {loading ? (
        <LoadingSkeleton />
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
          ListEmptyComponent={
            <EmptyState
              title="No Matching Classes"
              message="Try adjusting your search query or filter tags."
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 8,
    borderRadius: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    color: Colors.textPrimary,
    fontSize: 13,
  },
  categoryScroll: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 8,
    maxHeight: 38,
  },
  catTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: Colors.surface,
    marginRight: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  catTabActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  catTabText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  catTabTextActive: {
    color: '#0B0F19',
  },
  subPillScroll: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 10,
    maxHeight: 36,
  },
  subPill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 16,
    backgroundColor: Colors.surfaceLight,
    marginRight: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  subPillActive: {
    backgroundColor: Colors.primaryDark,
    borderColor: Colors.primary,
  },
  subPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  subPillTextActive: {
    color: Colors.textPrimary,
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
});
