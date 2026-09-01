import axios from 'axios';
import { StorageService } from '../storage';
import {
  TimetableResponse,
  MyScheduleResponse,
  CourseInfo,
  TeacherInfo,
  FreeRoomsResponse,
  ApiStatusResponse,
  Session,
} from '../types';

export const ApiService = {
  async getClient() {
    const baseURL = await StorageService.getBackendUrl();
    return axios.create({
      baseURL,
      timeout: 8000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  },

  async getStatus(): Promise<ApiStatusResponse> {
    const client = await this.getClient();
    const res = await client.get<ApiStatusResponse>('/');
    return res.data;
  },

  async getSchedule(params?: {
    dept?: string;
    section?: string;
    batch?: string;
    day?: string;
    room?: string;
    instructor?: string;
    is_lab?: boolean;
  }): Promise<TimetableResponse> {
    const client = await this.getClient();
    const res = await client.get<TimetableResponse>('/api/schedule', { params });
    // Cache full schedule offline if no filters
    if (!params || Object.keys(params).length === 0) {
      StorageService.setCachedSchedule(res.data.sessions);
    }
    return res.data;
  },

  async getMySchedule(courses: string[]): Promise<MyScheduleResponse> {
    if (!courses.length) {
      return { requested_courses: [], total_sessions: 0, sessions: [] };
    }
    const client = await this.getClient();
    const res = await client.get<MyScheduleResponse>('/api/my-schedule', {
      params: { courses: courses.join(',') },
    });
    return res.data;
  },

  async getCourses(): Promise<CourseInfo[]> {
    const client = await this.getClient();
    const res = await client.get<{ total_courses: number; courses: CourseInfo[] }>('/api/courses');
    return res.data.courses;
  },

  async getTeachers(): Promise<TeacherInfo[]> {
    const client = await this.getClient();
    const res = await client.get<{ total_teachers: number; teachers: TeacherInfo[] }>('/api/teachers');
    return res.data.teachers;
  },

  async getTeacherSchedule(teacherName: string): Promise<{
    instructor: string;
    department: string;
    total_sessions: number;
    sessions: Session[];
  }> {
    const client = await this.getClient();
    const res = await client.get(`/api/teachers/${encodeURIComponent(teacherName)}`);
    return res.data;
  },

  async getFreeRooms(day: string, slot: number): Promise<FreeRoomsResponse> {
    const client = await this.getClient();
    const res = await client.get<FreeRoomsResponse>('/api/free-rooms', {
      params: { day, slot },
    });
    return res.data;
  },

  async getIcsExportUrl(courses?: string[]): Promise<string> {
    const baseUrl = await StorageService.getBackendUrl();
    if (courses && courses.length) {
      return `${baseUrl}/api/export/ics?courses=${encodeURIComponent(courses.join(','))}`;
    }
    return `${baseUrl}/api/export/ics`;
  },
};
