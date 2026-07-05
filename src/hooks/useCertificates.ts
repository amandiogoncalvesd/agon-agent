import { useState, useEffect, useCallback } from 'react';
import { certificateService } from '../services/supabase/certificateService';
import { Certificate } from '../types';

export function useCertificates(studentId?: string) {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCertificates = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await certificateService.getCertificates(studentId);
      setCertificates(data);
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar certificados');
    } finally {
      setLoading(false);
    }
  }, [studentId]);

  useEffect(() => {
    fetchCertificates();
  }, [fetchCertificates]);

  return { certificates, loading, error, fetchCertificates };
}
