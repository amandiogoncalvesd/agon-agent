import { useState, useEffect, useCallback } from 'react';
import { courseService } from '../services/supabase/courseService';
import { Enrollment } from '../types';

export function useEnrollments(studentId?: string) {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEnrollments = useCallback(async () => {
    if (!studentId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await courseService.getStudentEnrollments(studentId);
      setEnrollments(data);
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar matrículas');
    } finally {
      setLoading(false);
    }
  }, [studentId]);

  useEffect(() => {
    fetchEnrollments();
  }, [fetchEnrollments]);

  const enroll = async (courseId: string) => {
    if (!studentId) throw new Error('Utilizador não autenticado');
    try {
      const enrollment = await courseService.enrollStudent(studentId, courseId);
      setEnrollments(prev => [...prev, enrollment]);
      return enrollment;
    } catch (err: any) {
      setError(err.message || 'Erro ao matricular');
      throw err;
    }
  };

  return { enrollments, loading, error, fetchEnrollments, enroll };
}
