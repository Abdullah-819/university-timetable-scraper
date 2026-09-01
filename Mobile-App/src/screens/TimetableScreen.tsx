import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
  RefreshControl,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BookOpen, GraduationCap, ChevronRight, Search, Sparkles } from 'lucide-react-native';
import { ApiService } from '../api/client';
import { CuiHeader } from '../components/CuiHeader';
import { Colors } from '../constants/theme';
import { TeacherInfo } from '../types';

interface TimetableScreenProps {
  navigation: any;
}

export const TimetableScreen: React.FC<TimetableScreenProps> = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState<'teachers' | 'sections'>('sections');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  const [teachers, setTeachers] = useState<TeacherInfo[]>([]);
  const [sections, setSections] = useState<{ name: string; count: number; batchKey: string }[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [tList] = await Promise.all([
        ApiService.getTeachers(),
        ApiService.getCourses(),
      ]);
      setTeachers(tList);

      const sectionList = [
        { name: 'FA24-BCS-1-A (57)', count: 16, batchKey: 'Batch 2024' },
        { name: 'FA24-BCS-1-B (57)', count: 16, batchKey: 'Batch 2024' },
        { name: 'FA23-BCS-3-A (57)', count: 24, batchKey: 'Batch 2023' },
        { name: 'FA23-BCS-3-B (57)', count: 24, batchKey: 'Batch 2023' },
        { name: 'FA22-BCS-5-A (52)', count: 21, batchKey: 'Batch 2022' },
        { name: 'FA22-BCS-5-B (52)', count: 21, batchKey: 'Batch 2022' },
        { name: 'FA21-BCS-7-A (45)', count: 16, batchKey: 'Batch 2021' },
        { name: 'FA21-BCS-7-B (45)', count: 16, batchKey: 'Batch 2021' },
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
      <CuiHeader title="CUI Timetable" rightBadge="SU26" />

      {/* Top Segmented Switcher (Teachers | Sections) */}
      <View style={styles.tabSwitcherContainer}>
        <View style={styles.tabSwitcher}>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'teachers' && styles.tabButtonActive]}
            onPress={() => setActiveTab('teachers')}
            activeOpacity={0.8}
          >
            <GraduationCap
              size={16}
              color={activeTab === 'teachers' ? '#FFFFFF' : Colors.textSecondary}
              style={{ marginRight: 6 }}
              strokeWidth={2.2}
            />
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
            <BookOpen
              size={15}
              color={activeTab === 'sections' ? '#FFFFFF' : Colors.textSecondary}
              style={{ marginRight: 6 }}
              strokeWidth={2.2}
            />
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
        <View style={styles.searchBox}>
          <Search size={17} color={Colors.primaryLight} style={{ marginRight: 8 }} strokeWidth={2.2} />
          <TextInput
            style={styles.searchInput}
            placeholder={activeTab === 'teachers' ? 'Search teacher name...' : 'Search section (e.g. FA24, BCS)...'}
            placeholderTextColor={Colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {/* Count Indicator */}
      <View style={styles.countRow}>
        <Sparkles size={12} color={Colors.accentGold} style={{ marginRight: 4 }} />
        <Text style={styles.countText}>
          {activeTab === 'sections'
            ? `${filteredSections.length} sections found`
            : `${filteredTeachers.length} teachers found`}
        </Text>
      </View>

      {/* List Feed */}
      <FlatList
        data={activeTab === 'sections' ? (filteredSections as any[]) : (filteredTeachers as any[])}
        keyExtractor={(item) => (activeTab === 'sections' ? item.name : item.name)}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
        }
        renderItem={({ item, index }) => {
          if (activeTab === 'sections') {
            return (
              <TouchableOpacity
                style={styles.itemCard}
                onPress={() =>
                  navigation.navigate('DetailSchedule', {
                    title: item.name,
                    filterType: 'section',
                    filterValue: item.batchKey,
                  })
                }
                activeOpacity={0.7}
              >
                <View style={styles.iconBox}>
                  <BookOpen size={20} color={Colors.primary} strokeWidth={2.2} />
                </View>

                <View style={styles.itemDetails}>
                  <Text style={styles.itemTitle}>{item.name}</Text>
                  <Text style={styles.itemSubtitle}>Academic Section • {item.batchKey}</Text>
                </View>

                <View style={styles.arrowCircle}>
                  <ChevronRight size={16} color={Colors.primary} strokeWidth={2.5} />
                </View>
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
              <View style={[styles.iconBox, { backgroundColor: '#FAF7DC' }]}>
                <GraduationCap size={22} color="#8A7B0A" strokeWidth={2.2} />
              </View>

              <View style={styles.itemDetails}>
                <Text style={styles.itemTitle}>
                  {item.department ? `${item.department} ` : ''}
                  {item.name}
                </Text>
                <Text style={styles.itemSubtitle}>Faculty Member • {item.total_sessions} sessions</Text>
              </View>

              <View style={styles.arrowCircle}>
                <ChevronRight size={16} color={Colors.primary} strokeWidth={2.5} />
              </View>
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
    paddingBottom: 10,
  },
  tabSwitcher: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 4,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#3E0F8D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabButtonActive: {
    backgroundColor: Colors.primary, // #3E0F8D
    shadowColor: '#3E0F8D',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  tabButtonText: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.textSecondary,
  },
  tabButtonTextActive: {
    color: '#FFFFFF',
  },
  searchWrapper: {
    paddingHorizontal: 16,
    marginBottom: 6,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 11,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  countRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  countText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primaryLight,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#3E0F8D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#EFEAF6',
  },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#EFE7FA',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  itemDetails: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  itemSubtitle: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  arrowCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F3F0FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
