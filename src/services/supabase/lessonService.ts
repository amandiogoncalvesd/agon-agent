import { supabase } from '../../lib/supabase/client';
import { Lesson, LessonQuestion, StudentProgress } from '../../types';

export type LessonStatus = 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | 'ARCHIVED';

export interface SupabaseLesson {
  id: string;
  course_id: string;
  teacher_id: string;
  title: string;
  description: string;
  video_url: string;
  thumbnail_url: string;
  order_number: number;
  status: LessonStatus;
  scheduled_at: string;
  created_at: string;
  updated_at: string;
}

export interface SupabaseMaterial {
  id: string;
  lesson_id: string;
  title: string;
  file_url: string;
  type: string;
  created_at: string;
}

export const lessonService = {
  async getLessonsByCourse(courseId: string): Promise<Lesson[]> {
    const { data, error } = await supabase
      .from('lessons_v2')
      .select('*')
      .eq('course_id', courseId)
      .order('order_number', { ascending: true });
    if (error) throw error;
    return (data || []).map(mapLesson);
  },

  async getPublishedLessonsByCourse(courseId: string): Promise<Lesson[]> {
    const now = new Date().toISOString();
    const { data, error } = await supabase
      .from('lessons_v2')
      .select('*')
      .eq('course_id', courseId)
      .or(`status.eq.PUBLISHED,and(status.eq.SCHEDULED,scheduled_at.lte.${now})`)
      .order('order_number', { ascending: true });
    if (error) throw error;
    return (data || []).map(mapLesson);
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

  async createLesson(lesson: Partial<Lesson> & { course_id: string; teacher_id: string }): Promise<Lesson> {
    const dbLesson: any = {
      id: lesson.id || `lesson_${Date.now()}`,
      course_id: lesson.course_id,
      teacher_id: lesson.teacher_id,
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
    const dbUpdates: any = {};
    if (updates.title !== undefined) dbUpdates.title = updates.title;
    if (updates.description !== undefined) dbUpdates.description = updates.description;
    if (updates.video_url !== undefined) dbUpdates.video_url = updates.video_url;
    if (updates.thumbnail_url !== undefined) dbUpdates.thumbnail_url = updates.thumbnail_url;
    if (updates.order_number !== undefined || updates.order !== undefined) dbUpdates.order_number = updates.order_number || updates.order;
    if (updates.status !== undefined) dbUpdates.status = updates.status;
    if (updates.scheduled_at !== undefined) dbUpdates.scheduled_at = updates.scheduled_at;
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
    const { error } = await supabase.from('course_lessons').delete().eq('id', id);
    if (error) throw error;
  },

  async publishLesson(id: string): Promise<Lesson> {
    const lesson = await this.getLessonById(id);
    if (!lesson) throw new Error('Aula não encontrada');
    const now = new Date().toISOString();
    const status: LessonStatus = lesson.scheduled_at && lesson.scheduled_at > now ? 'SCHEDULED' : 'PUBLISHED';
    return this.updateLesson(id, { status });
  },

  // Materials
  async getMaterials(lessonId: string): Promise<SupabaseMaterial[]> {
    const { data, error } = await supabase
      .from('materials')
      .select('*')
      .eq('lesson_id', lessonId)
      .order('created_at', { ascending: true });
    if (error) throw error;
    return (data || []).map(mapMaterial);
  },

  async addMaterial(material: Partial<SupabaseMaterial>): Promise<SupabaseMaterial> {
    const dbMaterial: any = {
      lesson_id: material.lesson_id,
      title: material.title || '',
      file_url: material.file_url || '',
      type: material.type || 'PDF'
    };
    const { data, error } = await supabase
      .from('materials')
      .insert(dbMaterial)
      .select()
      .single();
    if (error) throw error;
    return mapMaterial(data);
  },

  async deleteMaterial(id: string): Promise<void> {
    const { error } = await supabase.from('materials').delete().eq('id', id);
    if (error) throw error;
  },

  // Questions
  async getQuestions(lessonId: string): Promise<LessonQuestion[]> {
    const { data, error } = await supabase
      .from('lesson_questions')
      .select('*')
      .eq('lesson_id', lessonId)
      .order('created_at', { ascending: true });
    if (error) throw error;
    return (data || []).map(mapQuestion);
  },

  async createQuestion(question: Partial<LessonQuestion>): Promise<LessonQuestion> {
    const dbQuestion: any = {
      lesson_id: question.lesson_id,
      question: question.question || '',
      options: question.options || [],
      correct_answer: question.correct_answer || ''
    };
    const { data, error } = await supabase
      .from('lesson_questions')
      .insert(dbQuestion)
      .select()
      .single();
    if (error) throw error;
    return mapQuestion(data);
  },

  async deleteQuestion(id: string): Promise<void> {
    const { error } = await supabase.from('lesson_questions').delete().eq('id', id);
    if (error) throw error;
  },

  // Progress
  async getStudentProgress(studentId: string): Promise<StudentProgress[]> {
    const { data, error } = await supabase
      .from('student_progress_v2')
      .select('*')
      .eq('student_id', studentId);
    if (error) throw error;
    return (data || []).map(mapProgress);
  },

  async getProgress(studentId: string, lessonId: string): Promise<StudentProgress | null> {
    const { data, error } = await supabase
      .from('student_progress_v2')
      .select('*')
      .eq('student_id', studentId)
      .eq('lesson_id', lessonId)
      .single();
    if (error || !data) return null;
    return mapProgress(data);
  },

  async saveProgress(progress: Partial<StudentProgress>): Promise<StudentProgress> {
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
      return mapProgress(data);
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
      return mapProgress(data);
    }
  }
};

function mapLesson(l: any): Lesson {
  return {
    id: l.id,
    course_id: l.course_id,
    teacher_id: l.teacher_id,
    title: l.title || l.titulo || '',
    description: l.description || l.descricao || '',
    video_url: l.video_url || '',
    thumbnail_url: l.thumbnail_url || '',
    order_number: l.order_number || l.ordem || 1,
    order: l.order_number || l.ordem || 1,
    status: l.status || 'DRAFT',
    scheduled_at: l.scheduled_at,
    created_at: l.created_at,
    updated_at: l.updated_at,
    duration: l.duration || ''
  };
}

function mapMaterial(m: any): SupabaseMaterial {
  return {
    id: m.id,
    lesson_id: m.lesson_id,
    title: m.title || m.titulo || '',
    file_url: m.file_url || m.arquivo_url || '',
    type: m.type || m.tipo || 'PDF',
    created_at: m.created_at
  };
}

function mapQuestion(q: any): LessonQuestion {
  return {
    id: q.id,
    lesson_id: q.lesson_id,
    question: q.question || '',
    options: Array.isArray(q.options) ? q.options : [],
    correct_answer: q.correct_answer || ''
  };
}

function mapProgress(p: any): StudentProgress {
  return {
    id: p.id,
    student_id: p.student_id,
    lesson_id: p.lesson_id,
    started_at: p.started_at,
    last_position: p.last_position || 0,
    completed: p.completed || false,
    completed_at: p.completed_at,
    updated_at: p.updated_at
  };
}
