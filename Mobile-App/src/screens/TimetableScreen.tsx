import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Book, User, ChevronRight } from 'lucide-react-native';
import { ApiService } from '../api/client';
import { CuiHeader } from '../components/CuiHeader';
import { Colors } from '../constants/theme';
import { TeacherInfo, CourseInfo } from '../types';

interface TimetableScreenProps {
  navigation: any;
}

export const TimetableScreen: React.FC<TimetableScreenProps> = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState<'teachers' | 'sections'>('sections');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  const [teachers, setTeachers] = useState<TeacherInfo[]>([]);
  const [sections, setSections] = useState<{ name: string; count: number; batch?: string }[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [tList, courses] = await Promise.all([
        ApiService.getTeachers(),
        ApiService.getCourses(),
      ]);
      setTeachers(tList);

      // Extract unique sections from courses or predefined sections
      const secMap = new Map<string, number>();
      courses.forEach((c) => {
        const sec = c.section || 'BCS-3A';
        secMap.set(sec, (secMap.get(sec) || 0) + c.total_weekly_sessions);
      });

      // Sample fallback sections matching CUI semester format
      const sectionList = [
        { name: 'FA24-BCS-4-A (57)', count: 24, batch: 'FA24' },
        { name: 'FA24-BCS-4-B (57)', count: 24, batch: 'FA24' },
        { name: 'FA24-BCS-4-C (57)', count: 21, batch: 'FA24' },
        { name: 'FA24-BCS-4-D (57)', count: 21, batch: 'FA24' },
        { name: 'FA24-BCS-4-E (57)', count: 24, batch: 'FA24' },
        { name: 'FA24-BCS-4-F (57)', count: 24, batch: 'FA24' },
        { name: 'SP24-BCS-2-A (48)', count: 18, batch: 'SP24' },
        { name: 'SP24-BCS-2-B (48)', count: 18, batch: 'SP24' },
        { name: 'FA23-BCS-6-A (52)', count: 20, batch: 'FA23' },
        { name: 'FA23-BCS-6-B (52)', count: 20, batch: 'FA23' },
        { name: 'FA22-BCS-8-A (45)', count: 16, batch: 'FA22' },
      ];

      setSections(sectionList);
    } catch (e) {
      console.log('Error loading timetable data', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  // Filter sections
  const filteredSections = sections.filter((s) =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Filter teachers
  const filteredTeachers = teachers.filter((t) =>
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <CuiHeader title="CUI Timetable" />

      {/* Top Segmented Switcher (Teachers | Sections) */}
      <View style={styles.tabSwitcherContainer}>
        <View style={styles.tabSwitcher}>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'teachers' && styles.tabButtonActive]}
            onPress={() => setActiveTab('teachers')}
            activeOpacity={0.8}
          >
            <Text
              style={[styles.tabButtonText, activeTab === 'teachers' && styles.tabButtonTextActive]}
            >
              Teachers
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'sections' && styles.tabButtonActive]}
            onPress={() => setActiveTab('sections')}
            activeOpacity={0.8}
          >
            <Text
              style={[styles.tabButtonText, activeTab === 'sections' && styles.tabButtonTextActive]}
            >
              Sections
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchWrapper}>
        <TextInput
          style={styles.searchInput}
          placeholder={activeTab === 'teachers' ? 'Search teacher name...' : 'Search section (e.g. FA24)...'}
          placeholderTextColor={Colors.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Count Indicator */}
      <Text style={styles.countText}>
        {activeTab === 'sections'
          ? `${filteredSections.length} sections found`
          : `${filteredTeachers.length} teachers found`}
      </Text>

      {/* List Feed */}
      <FlatList
        data={activeTab === 'sections' ? (filteredSections as any[]) : (filteredTeachers as any[])}
        keyExtractor={(item) => (activeTab === 'sections' ? item.name : item.name)}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
        }
        renderItem={({ item }) => {
          if (activeTab === 'sections') {
            return (
              <TouchableOpacity
                style={styles.itemCard}
                onPress={() =>
                  navigation.navigate('DetailSchedule', {
                    title: item.name,
                    filterType: 'section',
                    filterValue: item.name.split(' ')[0],
                  })
                }
                activeOpacity={0.7}
              >
                <View style={styles.iconBox}>
                  <Book size={18} color="#0284C7" />
                </View>

                <View style={styles.itemDetails}>
                  <Text style={styles.itemTitle}>{item.name}</Text>
                  <Text style={styles.itemSubtitle}>Section</Text>
                </View>

                <ChevronRight size={18} color={Colors.textMuted} />
              </TouchableOpacity>
            );
          }

          return (
            <TouchableOpacity
              style={styles.itemCard}
              onPress={() =>
                navigation.navigate('DetailSchedule', {
                  title: `${item.department} ${item.name}`,
                  filterType: 'teacher',
                  filterValue: item.name,
                })
              }
              activeOpacity={0.7}
            >
              <View style={styles.iconBox}>
                <User size={18} color="#0284C7" />
              </View>

              <View style={styles.itemDetails}>
                <Text style={styles.itemTitle}>
                  {item.department ? `${item.department} ` : ''}
                  {item.name}
                </Text>
                <Text style={styles.itemSubtitle}>Teacher</Text>
              </View>

              <ChevronRight size={18} color={Colors.textMuted} />
            </TouchableOpacity>
          );
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  tabSwitcherContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  tabSwitcher: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabButtonActive: {
    backgroundColor: Colors.primary,
  },
  tabButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  tabButtonTextActive: {
    color: '#FFFFFF',
  },
  searchWrapper: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  searchInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  countText: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.textSecondary,
    paddingHorizontal: 18,
    marginBottom: 10,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 2,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#E0F2FE',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  itemDetails: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  itemSubtitle: {
    fontSize: 11,
    color: Colors.textMuted,
  },
});
