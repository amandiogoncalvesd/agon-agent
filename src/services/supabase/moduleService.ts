import { supabase } from '../../lib/supabase/client';
import { CourseModule } from '../../types';

export const moduleService = {
  async getModulesByCourse(courseId: string): Promise<CourseModule[]> {
    const { data, error } = await supabase
      .from('course_modules')
      .select('*')
      .eq('course_id', courseId)
      .eq('status', 'ACTIVE')
      .order('module_order', { ascending: true });
    if (error) throw error;
    return (data || []).map(mapModule);
  },

  async createModule(module: Partial<CourseModule>): Promise<CourseModule> {
    const dbModule: any = {
      id: module.id || `module_${Date.now()}`,
      course_id: module.course_id,
      title: module.title || '',
      description: module.description || '',
      module_order: module.module_order || 1,
      status: module.status || 'ACTIVE'
    };
    const { data, error } = await supabase
      .from('course_modules')
      .insert(dbModule)
      .select()
      .single();
    if (error) throw error;
    return mapModule(data);
  },

  async updateModule(id: string, updates: Partial<CourseModule>): Promise<CourseModule> {
    const { data, error } = await supabase
      .from('course_modules')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return mapModule(data);
  },

  async deleteModule(id: string): Promise<void> {
    const { error } = await supabase.from('course_modules').delete().eq('id', id);
    if (error) throw error;
  }
};

function mapModule(m: any): CourseModule {
  return {
    id: m.id,
    course_id: m.course_id,
    title: m.title || '',
    description: m.description || '',
    module_order: m.module_order || 1,
    status: m.status || 'ACTIVE',
    created_at: m.created_at
  };
}
