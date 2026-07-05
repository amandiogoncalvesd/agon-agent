export type PageId = 
  | 'home' 
  | 'about' 
  | 'courses' 
  | 'instructors' 
  | 'blog' 
  | 'contact'
  | 'student-dashboard'
  | 'instructor-dashboard'
  | 'admin-dashboard'
  | 'login'
  | 'register'
  | 'verify-certificate';

export type UserRole = 'STUDENT' | 'INSTRUCTOR' | 'ADMIN';
export type CourseStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
export type EnrollmentStatus = 'ACTIVE' | 'REMOVED';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  avatarUrl?: string;
  phone?: string;
  whatsapp?: string;
  status: 'ACTIVE' | 'SUSPENDED';
  streak?: number;
  longestStreak?: number;
  totalHoursLearned?: number;
}

export interface Profile {
  id: string;
  user_id: string;
  biography?: string;
  birth_date?: string;
  address?: string;
  english_level?: string;
  objectives?: string;
  created_at?: string;
}

export interface Course {
  id: string;
  title: string;
  description?: string;
  thumbnail?: string;
  image?: string;
  category?: string;
  level?: string;
  duration?: string;
  teacher_id?: string;
  status: CourseStatus;
  slug?: string;
  subtitle?: string;
  summary?: string;
  hours?: string;
  language?: string;
  modality?: 'Híbrido' | 'Online' | 'Presencial';
  schedule?: string;
  price?: string;
  startDate?: string;
  targetAudience?: string[];
  modules?: CourseModule[];
  lessons?: Lesson[];
  created_at?: string;
  updated_at?: string;
}

export interface CourseModule {
  id: string;
  course_id: string;
  title: string;
  description?: string;
  module_order: number;
  number?: string;
  topics?: string[];
  status?: CourseStatus;
  created_at?: string;
}

export interface Lesson {
  id: string;
  course_id?: string;
  teacher_id?: string;
  module_id?: string;
  title: string;
  description?: string;
  video_url?: string;
  pdf_url?: string;
  thumbnail_url?: string;
  duration?: string;
  lesson_order?: number;
  order_number?: number;
  order?: number;
  status?: CourseStatus | 'DRAFT' | 'PUBLISHED' | 'SCHEDULED';
  scheduled_at?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Enrollment {
  id?: string;
  student_id?: string;
  course_id: string;
  status: EnrollmentStatus;
  progress_percent?: number;
  enrolledAt?: string;
  created_at?: string;
  course?: Course;
  student?: User;
}

export interface StudentProgress {
  id?: string;
  student_id?: string;
  lesson_id?: string;
  course_id?: string;
  started_at?: string;
  last_position?: number;
  completed?: boolean;
  watched_time?: number;
  completed_at?: string;
  updated_at?: string;
}

export type LessonProgress = StudentProgress;

export interface LessonQuestion {
  id?: string;
  lesson_id?: string;
  question: string;
  options: string[];
  correct_answer: string;
}

export interface LessonNote {
  id: string;
  lessonId: string;
  courseId: string;
  content: string;
  timestamp: number;
  createdAt: string;
}

export interface Message {
  id: string;
  sender_id?: string;
  receiver_id?: string;
  senderName: string;
  recipientName: string;
  subject: string;
  content: string;
  createdAt: string;
  isRead: boolean;
  isReply?: boolean;
}

export interface Conversation {
  id: string;
  title?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Certificate {
  id?: string;
  student_id?: string;
  course_id?: string;
  verification_code: string;
  final_grade?: string;
  issue_date?: string;
  courseName?: string;
  recipientName?: string;
  isValid?: boolean;
  institution?: string;
  completionDate?: string;
  instructorName?: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  read: boolean;
  type: string;
  created_at: string;
}

export interface Instructor {
  id: string;
  name: string;
  role: string;
  credentials: string[];
  bio: string;
  experienceYears: number;
  specializations: string[];
  institutions: string[];
  photo: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  date: string;
  readTime: string;
  image: string;
  author: {
    name: string;
    role: string;
    avatar: string;
  };
}

export interface ContactMessage {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}
