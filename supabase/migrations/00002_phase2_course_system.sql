-- MultiPlus Academy - Phase 2: Real Course System Migration
-- Created: 2026-06-27

-- ============================================================
-- COURSES (teacher-owned)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.teacher_courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  thumbnail text,
  category text,
  level text,
  duration text,
  teacher_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'PUBLISHED', 'ARCHIVED')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_teacher_courses_teacher_id ON public.teacher_courses(teacher_id);
CREATE INDEX IF NOT EXISTS idx_teacher_courses_status ON public.teacher_courses(status);

-- ============================================================
-- ENROLLMENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.course_enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES public.teacher_courses(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'REMOVED')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (course_id, student_id)
);

CREATE INDEX IF NOT EXISTS idx_course_enrollments_course_id ON public.course_enrollments(course_id);
CREATE INDEX IF NOT EXISTS idx_course_enrollments_student_id ON public.course_enrollments(student_id);

-- ============================================================
-- LESSONS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.course_lessons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES public.teacher_courses(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  video_url text,
  pdf_url text,
  duration text,
  lesson_order integer NOT NULL DEFAULT 1,
  status text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'DRAFT', 'ARCHIVED')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_course_lessons_course_id ON public.course_lessons(course_id);

-- ============================================================
-- STUDENT PROGRESS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.student_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  lesson_id uuid NOT NULL REFERENCES public.course_lessons(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES public.teacher_courses(id) ON DELETE CASCADE,
  completed boolean NOT NULL DEFAULT false,
  watched_time integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (student_id, lesson_id)
);

CREATE INDEX IF NOT EXISTS idx_student_progress_student_id ON public.student_progress(student_id);
CREATE INDEX IF NOT EXISTS idx_student_progress_lesson_id ON public.student_progress(lesson_id);
CREATE INDEX IF NOT EXISTS idx_student_progress_course_id ON public.student_progress(course_id);

-- ============================================================
-- NOTIFICATIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  message text NOT NULL,
  read boolean NOT NULL DEFAULT false,
  type text NOT NULL DEFAULT 'info',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON public.notifications(user_id);

-- ============================================================
-- RLS POLICIES
-- ============================================================
ALTER TABLE public.teacher_courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- teacher_courses
CREATE POLICY "teacher_courses_select" ON public.teacher_courses FOR SELECT USING (
  auth.uid() = teacher_id
  OR (SELECT role FROM public.users WHERE id = auth.uid()) = 'ADMIN'
  OR EXISTS (SELECT 1 FROM public.course_enrollments WHERE course_id = teacher_courses.id AND student_id = auth.uid() AND status = 'ACTIVE')
);
CREATE POLICY "teacher_courses_insert" ON public.teacher_courses FOR INSERT WITH CHECK (
  (SELECT role FROM public.users WHERE id = auth.uid()) IN ('ADMIN', 'PROFESSOR')
);
CREATE POLICY "teacher_courses_update" ON public.teacher_courses FOR UPDATE USING (
  auth.uid() = teacher_id OR (SELECT role FROM public.users WHERE id = auth.uid()) = 'ADMIN'
);
CREATE POLICY "teacher_courses_delete" ON public.teacher_courses FOR DELETE USING (
  auth.uid() = teacher_id OR (SELECT role FROM public.users WHERE id = auth.uid()) = 'ADMIN'
);

-- course_enrollments
CREATE POLICY "course_enrollments_select" ON public.course_enrollments FOR SELECT USING (
  auth.uid() = student_id
  OR auth.uid() = (SELECT teacher_id FROM public.teacher_courses WHERE id = course_enrollments.course_id)
  OR (SELECT role FROM public.users WHERE id = auth.uid()) = 'ADMIN'
);
CREATE POLICY "course_enrollments_insert" ON public.course_enrollments FOR INSERT WITH CHECK (
  auth.uid() = student_id OR (SELECT role FROM public.users WHERE id = auth.uid()) = 'ADMIN'
);
CREATE POLICY "course_enrollments_update" ON public.course_enrollments FOR UPDATE USING (
  auth.uid() = student_id
  OR auth.uid() = (SELECT teacher_id FROM public.teacher_courses WHERE id = course_enrollments.course_id)
  OR (SELECT role FROM public.users WHERE id = auth.uid()) = 'ADMIN'
);
CREATE POLICY "course_enrollments_delete" ON public.course_enrollments FOR DELETE USING (
  auth.uid() = student_id
  OR auth.uid() = (SELECT teacher_id FROM public.teacher_courses WHERE id = course_enrollments.course_id)
  OR (SELECT role FROM public.users WHERE id = auth.uid()) = 'ADMIN'
);

-- course_lessons
CREATE POLICY "course_lessons_select" ON public.course_lessons FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.course_enrollments WHERE course_id = course_lessons.course_id AND student_id = auth.uid() AND status = 'ACTIVE')
  OR auth.uid() = (SELECT teacher_id FROM public.teacher_courses WHERE id = course_lessons.course_id)
  OR (SELECT role FROM public.users WHERE id = auth.uid()) = 'ADMIN'
);
CREATE POLICY "course_lessons_insert" ON public.course_lessons FOR INSERT WITH CHECK (
  auth.uid() = (SELECT teacher_id FROM public.teacher_courses WHERE id = course_lessons.course_id)
  OR (SELECT role FROM public.users WHERE id = auth.uid()) = 'ADMIN'
);
CREATE POLICY "course_lessons_update" ON public.course_lessons FOR UPDATE USING (
  auth.uid() = (SELECT teacher_id FROM public.teacher_courses WHERE id = course_lessons.course_id)
  OR (SELECT role FROM public.users WHERE id = auth.uid()) = 'ADMIN'
);
CREATE POLICY "course_lessons_delete" ON public.course_lessons FOR DELETE USING (
  auth.uid() = (SELECT teacher_id FROM public.teacher_courses WHERE id = course_lessons.course_id)
  OR (SELECT role FROM public.users WHERE id = auth.uid()) = 'ADMIN'
);

-- student_progress
CREATE POLICY "student_progress_select" ON public.student_progress FOR SELECT USING (
  auth.uid() = student_id
  OR auth.uid() = (SELECT teacher_id FROM public.teacher_courses WHERE id = student_progress.course_id)
  OR (SELECT role FROM public.users WHERE id = auth.uid()) = 'ADMIN'
);
CREATE POLICY "student_progress_insert" ON public.student_progress FOR INSERT WITH CHECK (
  auth.uid() = student_id OR (SELECT role FROM public.users WHERE id = auth.uid()) = 'ADMIN'
);
CREATE POLICY "student_progress_update" ON public.student_progress FOR UPDATE USING (
  auth.uid() = student_id OR (SELECT role FROM public.users WHERE id = auth.uid()) = 'ADMIN'
);

-- notifications
CREATE POLICY "notifications_select_own" ON public.notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "notifications_admin_all" ON public.notifications FOR ALL USING ((SELECT role FROM public.users WHERE id = auth.uid()) = 'ADMIN');
