import { useState, useEffect, useCallback } from 'react';
import { lessonService, SupabaseMaterial } from '../services/supabase/lessonService';
import { Lesson, LessonQuestion, StudentProgress } from '../types';

export function useLessons(courseId?: string) {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLessons = useCallback(async () => {
    if (!courseId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await lessonService.getLessonsByCourse(courseId);
      setLessons(data);
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar aulas');
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    fetchLessons();
  }, [fetchLessons]);

  const createLesson = async (lesson: Partial<Lesson> & { course_id: string; teacher_id: string }) => {
    try {
      const newLesson = await lessonService.createLesson(lesson);
      setLessons(prev => [...prev, newLesson]);
      return newLesson;
    } catch (err: any) {
      setError(err.message || 'Erro ao criar aula');
      throw err;
    }
  };

  const updateLesson = async (id: string, updates: Partial<Lesson>) => {
    try {
      const updated = await lessonService.updateLesson(id, updates);
      setLessons(prev => prev.map(l => l.id === id ? updated : l));
      return updated;
    } catch (err: any) {
      setError(err.message || 'Erro ao atualizar aula');
      throw err;
    }
  };

  const deleteLesson = async (id: string) => {
    try {
      await lessonService.deleteLesson(id);
      setLessons(prev => prev.filter(l => l.id !== id));
    } catch (err: any) {
      setError(err.message || 'Erro ao remover aula');
      throw err;
    }
  };

  const publishLesson = async (id: string) => {
    try {
      const published = await lessonService.publishLesson(id);
      setLessons(prev => prev.map(l => l.id === id ? published : l));
      return published;
    } catch (err: any) {
      setError(err.message || 'Erro ao publicar aula');
      throw err;
    }
  };

  return {
    lessons,
    loading,
    error,
    fetchLessons,
    createLesson,
    updateLesson,
    deleteLesson,
    publishLesson
  };
}

export function usePublishedLessons(courseId?: string) {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!courseId) {
      setLoading(false);
      return;
    }
    lessonService.getPublishedLessonsByCourse(courseId)
      .then(setLessons)
      .finally(() => setLoading(false));
  }, [courseId]);

  return { lessons, loading };
}

export function useLessonMaterials(lessonId?: string) {
  const [materials, setMaterials] = useState<SupabaseMaterial[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMaterials = useCallback(async () => {
    if (!lessonId) {
      setLoading(false);
      return;
    }
    try {
      const data = await lessonService.getMaterials(lessonId);
      setMaterials(data);
    } finally {
      setLoading(false);
    }
  }, [lessonId]);

  useEffect(() => {
    fetchMaterials();
  }, [fetchMaterials]);

  const addMaterial = async (material: Partial<SupabaseMaterial>) => {
    const saved = await lessonService.addMaterial(material as any);
    setMaterials(prev => [...prev, saved]);
    return saved;
  };

  const deleteMaterial = async (id: string) => {
    await lessonService.deleteMaterial(id);
    setMaterials(prev => prev.filter(m => m.id !== id));
  };

  return { materials, loading, fetchMaterials, addMaterial, deleteMaterial };
}

export function useLessonQuestions(lessonId?: string) {
  const [questions, setQuestions] = useState<LessonQuestion[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchQuestions = useCallback(async () => {
    if (!lessonId) {
      setLoading(false);
      return;
    }
    try {
      const data = await lessonService.getQuestions(lessonId);
      setQuestions(data);
    } finally {
      setLoading(false);
    }
  }, [lessonId]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  const createQuestion = async (question: Partial<LessonQuestion>) => {
    const saved = await lessonService.createQuestion(question);
    setQuestions(prev => [...prev, saved]);
    return saved;
  };

  const deleteQuestion = async (id: string) => {
    await lessonService.deleteQuestion(id);
    setQuestions(prev => prev.filter(q => q.id !== id));
  };

  return { questions, loading, fetchQuestions, createQuestion, deleteQuestion };
}

export function useLessonProgress(studentId?: string) {
  const [progress, setProgress] = useState<StudentProgress[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!studentId) {
      setLoading(false);
      return;
    }
    lessonService.getStudentProgress(studentId)
      .then(setProgress)
      .finally(() => setLoading(false));
  }, [studentId]);

  return { progress, loading };
}

export function useStudentProgress(studentId?: string, lessonId?: string) {
  const [progress, setProgress] = useState<StudentProgress | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProgress = useCallback(async () => {
    if (!studentId || !lessonId) {
      setLoading(false);
      return;
    }
    try {
      const data = await lessonService.getProgress(studentId, lessonId);
      setProgress(data);
    } finally {
      setLoading(false);
    }
  }, [studentId, lessonId]);

  useEffect(() => {
    fetchProgress();
  }, [fetchProgress]);

  const saveProgress = async (p: Partial<StudentProgress>) => {
    if (!studentId || !lessonId) return;
    const saved = await lessonService.saveProgress({
      student_id: studentId,
      lesson_id: lessonId,
      ...p
    });
    setProgress(saved);
    return saved;
  };

  return { progress, loading, fetchProgress, saveProgress };
}
