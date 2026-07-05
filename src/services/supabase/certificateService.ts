import { supabase } from '../../lib/supabase/client';
import { Certificate } from '../../types';

export const certificateService = {
  async getCertificates(studentId?: string): Promise<Certificate[]> {
    let query = supabase.from('certificates').select('*, courses(*)');
    if (studentId) query = query.eq('student_id', studentId);
    const { data, error } = await query.order('issue_date', { ascending: false });
    if (error) throw error;
    return (data || []).map(mapCertificate);
  },

  async getCertificateByCode(code: string): Promise<Certificate | null> {
    const { data, error } = await supabase
      .from('certificates')
      .select('*, courses(*), users(*)')
      .eq('verification_code', code)
      .single();
    if (error || !data) return null;
    return mapCertificate(data);
  },

  async createCertificate(certificate: Partial<Certificate>): Promise<Certificate> {
    const dbCert: any = {
      student_id: certificate.student_id,
      course_id: certificate.course_id,
      verification_code: certificate.verification_code || generateVerificationCode(),
      final_grade: certificate.final_grade || 'Aprovado',
      issue_date: certificate.issue_date || new Date().toISOString().slice(0, 10)
    };
    const { data, error } = await supabase
      .from('certificates')
      .insert(dbCert)
      .select()
      .single();
    if (error) throw error;
    return mapCertificate(data);
  },

  async deleteCertificate(id: string): Promise<void> {
    const { error } = await supabase.from('certificates').delete().eq('id', id);
    if (error) throw error;
  }
};

function mapCertificate(c: any): Certificate {
  const course = c.courses || {};
  const user = c.users || {};
  const fullName = user.full_name || user.nome_completo || '';
  return {
    id: c.id,
    student_id: c.student_id,
    course_id: c.course_id,
    verification_code: c.verification_code,
    final_grade: c.final_grade,
    issue_date: c.issue_date,
    courseName: course.title || course.titulo || '',
    recipientName: fullName,
    isValid: true,
    institution: 'MultiPlus Academy (Angola)',
    completionDate: c.issue_date,
    instructorName: 'Dra. Esmeralda Sumbelelo'
  };
}

function generateVerificationCode(): string {
  const year = new Date().getFullYear();
  const random = Math.floor(Math.random() * 9000 + 1000);
  return `MPA-${year}-${random}`;
}
