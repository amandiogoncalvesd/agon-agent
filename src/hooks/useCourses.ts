import { useState, useEffect, useCallback } from 'react';
import { courseService } from '../services/supabase/courseService';
import { Course } from '../types';

export function useCourses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await courseService.getPublishedCourses();
      setCourses(data);
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar cursos');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const createCourse = async (course: Partial<Course>) => {
    try {
      const newCourse = await courseService.createCourse(course);
      setCourses(prev => [newCourse, ...prev]);
      return newCourse;
    } catch (err: any) {
      setError(err.message || 'Erro ao criar curso');
      throw err;
    }
  };

  const deleteCourse = async (id: string) => {
    try {
      await courseService.deleteCourse(id);
      setCourses(prev => prev.filter(c => c.id !== id));
    } catch (err: any) {
      setError(err.message || 'Erro ao remover curso');
      throw err;
    }
  };

  return { courses, loading, error, fetchCourses, createCourse, deleteCourse };
}

export function useTeacherCourses(teacherId?: string) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCourses = useCallback(async () => {
    if (!teacherId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await courseService.getTeacherCourses(teacherId);
      setCourses(data);
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar cursos');
    } finally {
      setLoading(false);
    }
  }, [teacherId]);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const createCourse = async (course: Partial<Course>) => {
    try {
      const newCourse = await courseService.createCourse({ ...course, teacher_id: teacherId });
      setCourses(prev => [newCourse, ...prev]);
      return newCourse;
    } catch (err: any) {
      setError(err.message || 'Erro ao criar curso');
      throw err;
    }
  };

  const updateCourse = async (id: string, updates: Partial<Course>) => {
    try {
      const updated = await courseService.updateCourse(id, updates);
      setCourses(prev => prev.map(c => c.id === id ? updated : c));
      return updated;
    } catch (err: any) {
      setError(err.message || 'Erro ao atualizar curso');
      throw err;
    }
  };

  const deleteCourse = async (id: string) => {
    try {
      await courseService.deleteCourse(id);
      setCourses(prev => prev.filter(c => c.id !== id));
    } catch (err: any) {
      setError(err.message || 'Erro ao remover curso');
      throw err;
    }
  };

  return { courses, loading, error, fetchCourses, createCourse, updateCourse, deleteCourse };
}

export function useCourseStats(teacherId?: string) {
  const [stats, setStats] = useState({ courses: 0, students: 0, lessons: 0 });
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    if (!teacherId) {
      setLoading(false);
      return;
    }
    try {
      const data = await courseService.getTeacherStats(teacherId);
      setStats(data);
    } catch (err) {
      console.error('Stats error:', err);
    } finally {
      setLoading(false);
    }
  }, [teacherId]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return { stats, loading, fetchStats };
}
