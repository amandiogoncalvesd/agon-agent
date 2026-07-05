import { Course, Instructor, BlogPost } from './types';

// Dados devem ser carregados exclusivamente a partir do Supabase.
// Estes valores permanecem vazios/nulos para garantir que nenhum conteúdo fictício seja exibido.

export const PRINCIPAL_COURSE: Course | null = null;

export const COURSES_LIST: Course[] = [];

export const INSTRUCTORS_LIST: Instructor[] = [];

export const BLOG_POSTS: BlogPost[] = [];

export const TESTIMONIALS_PLACEHOLDERS: any[] = [];

export const MAIN_INSTRUCTOR: Instructor | null = null;
