export interface Session {
  day: string;
  course: string;
  session_type: string; // "Lecture", "Lab", "1-Hour Lecture"
  instructor: string;
  department: string;
  room: string;
  capacity: number | null;
  start_time: string;
  end_time: string;
  slots: number[];
  is_lab: boolean;
  is_one_hr: boolean;
  raw_text?: string;
  batch?: string;
  section?: string;
}

export interface TimetableResponse {
  title: string;
  semester: string;
  total_results?: number;
  total_sessions?: number;
  sessions: Session[];
}

export interface MyScheduleResponse {
  requested_courses: string[];
  total_sessions: number;
  sessions: Session[];
}

export interface CourseInfo {
  course_name: string;
  department: string;
  batch: string;
  section: string;
  total_weekly_sessions: number;
  has_lab: boolean;
  instructors: string[];
}

export interface TeacherInfo {
  name: string;
  department: string;
  total_sessions: number;
  courses_taught: string[];
  rooms_used: string[];
}

export interface FreeRoomsResponse {
  day: string;
  slot: number;
  total_available: number;
  free_rooms: string[];
  occupied_rooms: string[];
}

export interface ApiStatusResponse {
  status: string;
  service: string;
  version: string;
  semester: string;
  title: string;
  total_sessions: number;
  source_pdf: string;
  docs_url: string;
}
