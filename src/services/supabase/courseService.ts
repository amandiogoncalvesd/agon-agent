import { supabase } from '../../lib/supabase/client';
import { Course, CourseStatus, Enrollment, Lesson } from '../../types';

export const courseService = {
  // ==================== COURSES ====================
  async createCourse(course: Partial<Course>): Promise<Course> {
    const { data: userData } = await supabase.auth.getUser();
    const teacherId = course.teacher_id || userData.user?.id;
    if (!teacherId) throw new Error('Professor não autenticado');

    const { data, error } = await supabase
      .from('teacher_courses')
      .insert({
        title: course.title || '',
        description: course.description || '',
        thumbnail: course.thumbnail || course.image || '',
        category: course.category || '',
        level: course.level || '',
        duration: course.duration || '',
        teacher_id: teacherId,
        status: course.status || 'DRAFT'
      })
      .select()
      .single();
    if (error) throw error;
    return mapCourse(data);
  },

  async getCourseById(id: string): Promise<Course | null> {
    const { data, error } = await supabase
      .from('teacher_courses')
      .select('*')
      .eq('id', id)
      .single();
    if (error || !data) return null;
    return mapCourse(data);
  },

  async getCourseBySlug(slug: string): Promise<Course | null> {
    const { data, error } = await supabase
      .from('teacher_courses')
      .select('*')
      .eq('slug', slug)
      .single();
    if (error || !data) return null;
    return mapCourse(data);
  },

  async getAllCourses(): Promise<Course[]> {
    const { data, error } = await supabase
      .from('teacher_courses')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []).map(mapCourse);
  },

  async getPublishedCourses(): Promise<Course[]> {
    const { data, error } = await supabase
      .from('teacher_courses')
      .select('*')
      .eq('status', 'PUBLISHED')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []).map(mapCourse);
  },

  async getTeacherCourses(teacherId: string): Promise<Course[]> {
    const { data, error } = await supabase
      .from('teacher_courses')
      .select('*')
      .eq('teacher_id', teacherId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []).map(mapCourse);
  },

  async getStudentCourses(studentId: string): Promise<Course[]> {
    const { data, error } = await supabase
      .from('course_enrollments')
      .select('course_id, teacher_courses(*)')
      .eq('student_id', studentId)
      .eq('status', 'ACTIVE');
    if (error) throw error;
    return (data || []).map((e: any) => mapCourse(e.teacher_courses));
  },

  async updateCourse(id: string, updates: Partial<Course>): Promise<Course> {
    const dbUpdates: any = {};
    if (updates.title !== undefined) dbUpdates.title = updates.title;
    if (updates.description !== undefined) dbUpdates.description = updates.description;
    if (updates.thumbnail !== undefined || updates.image !== undefined) dbUpdates.thumbnail = updates.thumbnail || updates.image;
    if (updates.category !== undefined) dbUpdates.category = updates.category;
    if (updates.level !== undefined) dbUpdates.level = updates.level;
    if (updates.duration !== undefined) dbUpdates.duration = updates.duration;
    if (updates.status !== undefined) dbUpdates.status = updates.status;
    dbUpdates.updated_at = new Date().toISOString();

    const { data, error } = await supabase
      .from('teacher_courses')
      .update(dbUpdates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return mapCourse(data);
  },

  async deleteCourse(id: string): Promise<void> {
    const { error } = await supabase.from('teacher_courses').delete().eq('id', id);
    if (error) throw error;
  },

  // ==================== ENROLLMENTS ====================
  async enrollStudent(studentId: string, courseId: string): Promise<Enrollment> {
    const { data, error } = await supabase
      .from('course_enrollments')
      .insert({ student_id: studentId, course_id: courseId, status: 'ACTIVE' })
      .select()
      .single();
    if (error) throw error;
    return mapEnrollment(data);
  },

  async getCourseEnrollments(courseId: string): Promise<Enrollment[]> {
    const { data, error } = await supabase
      .from('course_enrollments')
      .select('*, users(*)')
      .eq('course_id', courseId)
      .eq('status', 'ACTIVE')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []).map(mapEnrollment);
  },

  async getStudentEnrollments(studentId: string): Promise<Enrollment[]> {
    const { data, error } = await supabase
      .from('course_enrollments')
      .select('*, teacher_courses(*)')
      .eq('student_id', studentId)
      .eq('status', 'ACTIVE')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []).map(mapEnrollment);
  },

  async removeEnrollment(enrollmentId: string): Promise<void> {
    const { error } = await supabase
      .from('course_enrollments')
      .update({ status: 'REMOVED' })
      .eq('id', enrollmentId);
    if (error) throw error;
  },

  // ==================== LESSONS ====================
  async getCourseLessons(courseId: string, includeDrafts = false): Promise<Lesson[]> {
    let query = supabase
      .from('lessons_v2')
      .select('*')
      .eq('course_id', courseId)
      .order('order_number', { ascending: true });
    if (!includeDrafts) query = query.neq('status', 'DRAFT');
    const { data, error } = await query;
    if (error) throw error;
    return (data || []).map(mapLesson);
  },

  async createLesson(lesson: Partial<Lesson>): Promise<Lesson> {
    const { data: userData } = await supabase.auth.getUser();
    const dbLesson: any = {
      course_id: lesson.course_id || '',
      teacher_id: lesson.teacher_id || userData.user?.id,
      title: lesson.title || '',
      description: lesson.description || '',
      video_url: lesson.video_url || '',
      thumbnail_url: lesson.thumbnail_url || '',
      order_number: lesson.order_number || lesson.order || 1,
      status: lesson.status || 'DRAFT',
      scheduled_at: lesson.scheduled_at || null
    };
    const { data, error } = await supabase
      .from('lessons_v2')
      .insert(dbLesson)
      .select()
      .single();
    if (error) throw error;
    return mapLesson(data);
  },

  async updateLesson(id: string, updates: Partial<Lesson>): Promise<Lesson> {
    const dbUpdates: any = { ...updates };
    if (updates.order !== undefined) {
      dbUpdates.order_number = updates.order;
      delete dbUpdates.order;
    }
    dbUpdates.updated_at = new Date().toISOString();

    const { data, error } = await supabase
      .from('lessons_v2')
      .update(dbUpdates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return mapLesson(data);
  },

  async deleteLesson(id: string): Promise<void> {
    const { error } = await supabase.from('lessons_v2').delete().eq('id', id);
    if (error) throw error;
  },

  async publishLesson(id: string): Promise<Lesson> {
    const lesson = await this.getLessonById(id);
    if (!lesson) throw new Error('Aula não encontrada');
    const now = new Date().toISOString();
    const status = lesson.scheduled_at && lesson.scheduled_at > now ? 'SCHEDULED' : 'PUBLISHED';
    return this.updateLesson(id, { status });
  },

  async getLessonById(id: string): Promise<Lesson | null> {
    const { data, error } = await supabase
      .from('lessons_v2')
      .select('*')
      .eq('id', id)
      .single();
    if (error || !data) return null;
    return mapLesson(data);
  },

  // ==================== LESSON QUESTIONS ====================
  async getLessonQuestions(lessonId: string): Promise<any[]> {
    const { data, error } = await supabase
      .from('lesson_questions')
      .select('*')
      .eq('lesson_id', lessonId)
      .order('created_at', { ascending: true });
    if (error) throw error;
    return data || [];
  },

  async createLessonQuestion(question: Partial<any>): Promise<any> {
    const { data, error } = await supabase
      .from('lesson_questions')
      .insert({
        lesson_id: question.lesson_id,
        question: question.question || '',
        options: question.options || [],
        correct_answer: question.correct_answer || ''
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async deleteLessonQuestion(id: string): Promise<void> {
    const { error } = await supabase.from('lesson_questions').delete().eq('id', id);
    if (error) throw error;
  },

  // ==================== STUDENT PROGRESS ====================
  async getStudentProgress(studentId: string, lessonId: string): Promise<any | null> {
    const { data, error } = await supabase
      .from('student_progress_v2')
      .select('*')
      .eq('student_id', studentId)
      .eq('lesson_id', lessonId)
      .single();
    if (error || !data) return null;
    return data;
  },

  async saveStudentProgress(progress: Partial<any>): Promise<any> {
    const { data: existing } = await supabase
      .from('student_progress_v2')
      .select('id')
      .eq('student_id', progress.student_id)
      .eq('lesson_id', progress.lesson_id)
      .single();

    if (existing) {
      const { data, error } = await supabase
        .from('student_progress_v2')
        .update({
          last_position: progress.last_position,
          completed: progress.completed,
          completed_at: progress.completed ? new Date().toISOString() : undefined,
          updated_at: new Date().toISOString()
        })
        .eq('id', existing.id)
        .select()
        .single();
      if (error) throw error;
      return data;
    } else {
      const { data, error } = await supabase
        .from('student_progress_v2')
        .insert({
          student_id: progress.student_id,
          lesson_id: progress.lesson_id,
          started_at: new Date().toISOString(),
          last_position: progress.last_position || 0,
          completed: progress.completed || false
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    }
  },

  // ==================== DASHBOARD STATS ====================
  async getTeacherStats(teacherId: string): Promise<{ courses: number; students: number; lessons: number }> {
    const { count: coursesCount, error: coursesError } = await supabase
      .from('teacher_courses')
      .select('*', { count: 'exact', head: true })
      .eq('teacher_id', teacherId);
    if (coursesError) throw coursesError;

    const { data: courseIds, error: courseIdsError } = await supabase
      .from('teacher_courses')
      .select('id')
      .eq('teacher_id', teacherId);
    if (courseIdsError) throw courseIdsError;

    let studentsCount = 0;
    let lessonsCount = 0;

    if (courseIds && courseIds.length > 0) {
      const ids = courseIds.map(c => c.id);
      const { count: enrollCount, error: enrollError } = await supabase
        .from('course_enrollments')
        .select('*', { count: 'exact', head: true })
        .in('course_id', ids)
        .eq('status', 'ACTIVE');
      if (enrollError) throw enrollError;
      studentsCount = enrollCount || 0;

      const { count: lessonCount, error: lessonError } = await supabase
        .from('lessons_v2')
        .select('*', { count: 'exact', head: true })
        .in('course_id', ids);
      if (lessonError) throw lessonError;
      lessonsCount = lessonCount || 0;
    }

    return {
      courses: coursesCount || 0,
      students: studentsCount,
      lessons: lessonsCount
    };
  }
};

function mapCourse(c: any): Course {
  return {
    id: c.id,
    title: c.title || c.titulo || '',
    description: c.description || c.descricao || '',
    thumbnail: c.thumbnail || c.imagem || '',
    image: c.thumbnail || c.imagem || '',
    category: c.category || c.categoria || '',
    level: c.level || '',
    duration: c.duration || c.duracao || '',
    teacher_id: c.teacher_id,
    status: c.status || 'DRAFT',
    created_at: c.created_at,
    updated_at: c.updated_at,
    slug: c.slug || '',
    subtitle: c.subtitle || '',
    summary: c.description || c.descricao || '',
    hours: c.duration || c.duracao || '',
    startDate: c.created_at ? c.created_at.slice(0, 10) : ''
  };
}

function mapEnrollment(e: any): Enrollment {
  return {
    id: e.id,
    student_id: e.student_id,
    course_id: e.course_id,
    status: e.status || 'ACTIVE',
    created_at: e.created_at,
    enrolledAt: e.created_at,
    course: e.teacher_courses ? mapCourse(e.teacher_courses) : undefined,
    student: e.users ? {
      id: e.users.id,
      email: e.users.email,
      firstName: (e.users.full_name || e.users.nome_completo || '').split(' ')[0] || '',
      lastName: (e.users.full_name || e.users.nome_completo || '').split(' ').slice(1).join(' ') || '',
      role: e.users.role === 'ADMIN' ? 'ADMIN' : e.users.role === 'PROFESSOR' ? 'INSTRUCTOR' : 'STUDENT',
      status: 'ACTIVE',
      avatarUrl: e.users.avatar_url || e.users.foto_perfil || '',
      phone: e.users.phone || e.users.telefone || '',
      streak: 0,
      longestStreak: 0,
      totalHoursLearned: 0
    } : undefined
  };
}

function mapLesson(l: any): Lesson {
  return {
    id: l.id,
    course_id: l.course_id,
    teacher_id: l.teacher_id,
    module_id: l.course_id,
    title: l.title || l.titulo || '',
    description: l.description || l.descricao || '',
    video_url: l.video_url || '',
    thumbnail_url: l.thumbnail_url || '',
    duration: l.duration || l.duracao || '',
    lesson_order: l.order_number || l.lesson_order || l.ordem || 1,
    order_number: l.order_number || l.lesson_order || l.ordem || 1,
    order: l.order_number || l.lesson_order || l.ordem || 1,
    status: l.status || 'DRAFT',
    scheduled_at: l.scheduled_at,
    created_at: l.created_at,
    updated_at: l.updated_at
  };
}
