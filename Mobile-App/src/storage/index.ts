import AsyncStorage from '@react-native-async-storage/async-storage';
import { Session } from '../types';

const KEYS = {
  BACKEND_URL: '@unitime_backend_url',
  MY_COURSES: '@unitime_my_courses',
  OFFLINE_SCHEDULE: '@unitime_offline_schedule',
  SELECTED_BATCH: '@unitime_selected_batch',
  SELECTED_SECTION: '@unitime_selected_section',
};

// Default fallback URL:
// 10.0.2.2 is localhost for Android Emulator
// Change in settings for Real Device Wi-Fi IP or Cloud URL
export const DEFAULT_BACKEND_URL = 'http://10.0.2.2:8000';

export const StorageService = {
  // Backend URL
  async getBackendUrl(): Promise<string> {
    try {
      const url = await AsyncStorage.getItem(KEYS.BACKEND_URL);
      return url || DEFAULT_BACKEND_URL;
    } catch {
      return DEFAULT_BACKEND_URL;
    }
  },

  async setBackendUrl(url: string): Promise<void> {
    await AsyncStorage.setItem(KEYS.BACKEND_URL, url.trim().replace(/\/$/, ''));
  },

  // My Enrolled Courses
  async getMyCourses(): Promise<string[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.MY_COURSES);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  async setMyCourses(courses: string[]): Promise<void> {
    await AsyncStorage.setItem(KEYS.MY_COURSES, JSON.stringify(courses));
  },

  // Offline Schedule Cache
  async getCachedSchedule(): Promise<Session[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.OFFLINE_SCHEDULE);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  async setCachedSchedule(sessions: Session[]): Promise<void> {
    await AsyncStorage.setItem(KEYS.OFFLINE_SCHEDULE, JSON.stringify(sessions));
  },

  // Batch & Section
  async getBatch(): Promise<string | null> {
    return AsyncStorage.getItem(KEYS.SELECTED_BATCH);
  },

  async setBatch(batch: string): Promise<void> {
    await AsyncStorage.setItem(KEYS.SELECTED_BATCH, batch);
  },

  async getSection(): Promise<string | null> {
    return AsyncStorage.getItem(KEYS.SELECTED_SECTION);
  },

  async setSection(section: string): Promise<void> {
    await AsyncStorage.setItem(KEYS.SELECTED_SECTION, section);
  },

  async clearAll(): Promise<void> {
    await AsyncStorage.clear();
  },
};
