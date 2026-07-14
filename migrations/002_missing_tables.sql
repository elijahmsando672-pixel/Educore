-- =========================
-- EduCore Missing Tables Migration
-- Tables 9-26 (18 new tables)
-- =========================

-- =========================
-- Phase 2: Academics
-- =========================

-- terms
CREATE TABLE public.terms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  academic_year_id uuid NOT NULL REFERENCES public.academic_years(id) ON DELETE CASCADE,
  name text NOT NULL,
  start_date date NOT NULL,
  end_date date NOT NULL,
  is_current boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (school_id, academic_year_id, name)
);

CREATE TRIGGER trg_terms_updated_at BEFORE UPDATE ON public.terms
FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

CREATE POLICY "Members read terms" ON public.terms
  FOR SELECT TO authenticated USING (public.is_school_member(auth.uid(), school_id));
CREATE POLICY "Admins manage terms" ON public.terms
  FOR ALL TO authenticated
  USING (public.is_school_admin(auth.uid(), school_id))
  WITH CHECK (public.is_school_admin(auth.uid(), school_id));

ALTER TABLE public.terms ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.terms TO authenticated;
GRANT ALL ON public.terms TO service_role;

-- departments
CREATE TABLE public.departments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  name text NOT NULL,
  head_staff_id uuid REFERENCES public.staff(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (school_id, name)
);

CREATE TRIGGER trg_departments_updated_at BEFORE UPDATE ON public.departments
FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

CREATE POLICY "Members read departments" ON public.departments
  FOR SELECT TO authenticated USING (public.is_school_member(auth.uid(), school_id));
CREATE POLICY "Admins manage departments" ON public.departments
  FOR ALL TO authenticated
  USING (public.is_school_admin(auth.uid(), school_id))
  WITH CHECK (public.is_school_admin(auth.uid(), school_id));

ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.departments TO authenticated;
GRANT ALL ON public.departments TO service_role;

-- class_subjects (junction: which subjects taught in which class by which teacher)
CREATE TABLE public.class_subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id uuid NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  subject_id uuid NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
  staff_id uuid REFERENCES public.staff(id) ON DELETE SET NULL,
  academic_year_id uuid NOT NULL REFERENCES public.academic_years(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (class_id, subject_id, academic_year_id)
);

CREATE POLICY "Members read class_subjects" ON public.class_subjects
  FOR SELECT TO authenticated USING (
    public.is_school_member(auth.uid(), (
      SELECT school_id FROM public.classes WHERE id = class_id
    ))
  );
CREATE POLICY "Admins manage class_subjects" ON public.class_subjects
  FOR ALL TO authenticated
  USING (
    public.is_school_admin(auth.uid(), (
      SELECT school_id FROM public.classes WHERE id = class_id
    ))
  )
  WITH CHECK (
    public.is_school_admin(auth.uid(), (
      SELECT school_id FROM public.classes WHERE id = class_id
    ))
  );

ALTER TABLE public.class_subjects ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.class_subjects TO authenticated;
GRANT ALL ON public.class_subjects TO service_role;

-- exams
CREATE TABLE public.exams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  term_id uuid NOT NULL REFERENCES public.terms(id) ON DELETE CASCADE,
  name text NOT NULL,
  exam_date date,
  total_marks int NOT NULL DEFAULT 100,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_exams_updated_at BEFORE UPDATE ON public.exams
FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

CREATE POLICY "Members read exams" ON public.exams
  FOR SELECT TO authenticated USING (public.is_school_member(auth.uid(), school_id));
CREATE POLICY "Admins manage exams" ON public.exams
  FOR ALL TO authenticated
  USING (public.is_school_admin(auth.uid(), school_id))
  WITH CHECK (public.is_school_admin(auth.uid(), school_id));

ALTER TABLE public.exams ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.exams TO authenticated;
GRANT ALL ON public.exams TO service_role;

-- exam_results
CREATE TABLE public.exam_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id uuid NOT NULL REFERENCES public.exams(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  class_subject_id uuid NOT NULL REFERENCES public.class_subjects(id) ON DELETE CASCADE,
  marks numeric(5,2) NOT NULL,
  grade text,
  remarks text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (exam_id, student_id, class_subject_id)
);

CREATE TRIGGER trg_exam_results_updated_at BEFORE UPDATE ON public.exam_results
FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

CREATE POLICY "Members read exam_results" ON public.exam_results
  FOR SELECT TO authenticated USING (
    public.is_school_member(auth.uid(), (
      SELECT school_id FROM public.exams WHERE id = exam_id
    ))
  );
CREATE POLICY "Admins manage exam_results" ON public.exam_results
  FOR ALL TO authenticated
  USING (
    public.is_school_admin(auth.uid(), (
      SELECT school_id FROM public.exams WHERE id = exam_id
    ))
  )
  WITH CHECK (
    public.is_school_admin(auth.uid(), (
      SELECT school_id FROM public.exams WHERE id = exam_id
    ))
  );

ALTER TABLE public.exam_results ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.exam_results TO authenticated;
GRANT ALL ON public.exam_results TO service_role;

-- grading_scale
CREATE TABLE public.grading_scale (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  grade text NOT NULL,
  min_mark numeric(5,2) NOT NULL,
  max_mark numeric(5,2) NOT NULL,
  points int NOT NULL DEFAULT 0,
  description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (school_id, grade)
);

CREATE TRIGGER trg_grading_scale_updated_at BEFORE UPDATE ON public.grading_scale
FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

CREATE POLICY "Members read grading_scale" ON public.grading_scale
  FOR SELECT TO authenticated USING (public.is_school_member(auth.uid(), school_id));
CREATE POLICY "Admins manage grading_scale" ON public.grading_scale
  FOR ALL TO authenticated
  USING (public.is_school_admin(auth.uid(), school_id))
  WITH CHECK (public.is_school_admin(auth.uid(), school_id));

ALTER TABLE public.grading_scale ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.grading_scale TO authenticated;
GRANT ALL ON public.grading_scale TO service_role;

-- =========================
-- Phase 3: Attendance
-- =========================

CREATE TYPE public.attendance_status AS ENUM ('present','absent','late','excused');

-- attendance
CREATE TABLE public.attendance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  class_id uuid NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  date date NOT NULL,
  status public.attendance_status NOT NULL DEFAULT 'present',
  marked_by uuid REFERENCES public.staff(id) ON DELETE SET NULL,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (student_id, date)
);

CREATE POLICY "Members read attendance" ON public.attendance
  FOR SELECT TO authenticated USING (public.is_school_member(auth.uid(), school_id));
CREATE POLICY "Admins manage attendance" ON public.attendance
  FOR ALL TO authenticated
  USING (public.is_school_admin(auth.uid(), school_id))
  WITH CHECK (public.is_school_admin(auth.uid(), school_id));

ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.attendance TO authenticated;
GRANT ALL ON public.attendance TO service_role;

-- attendance_settings
CREATE TABLE public.attendance_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE UNIQUE,
  enable_biometric boolean NOT NULL DEFAULT false,
  enable_qr boolean NOT NULL DEFAULT false,
  sms_alerts boolean NOT NULL DEFAULT false,
  late_threshold_minutes int NOT NULL DEFAULT 30,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_attendance_settings_updated_at BEFORE UPDATE ON public.attendance_settings
FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

CREATE POLICY "Members read attendance_settings" ON public.attendance_settings
  FOR SELECT TO authenticated USING (public.is_school_member(auth.uid(), school_id));
CREATE POLICY "Admins manage attendance_settings" ON public.attendance_settings
  FOR ALL TO authenticated
  USING (public.is_school_admin(auth.uid(), school_id))
  WITH CHECK (public.is_school_admin(auth.uid(), school_id));

ALTER TABLE public.attendance_settings ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.attendance_settings TO authenticated;
GRANT ALL ON public.attendance_settings TO service_role;

-- =========================
-- Phase 4: Finance
-- =========================

CREATE TYPE public.payment_method AS ENUM ('mpesa','airtel_money','bank','cash','other');
CREATE TYPE public.payment_status AS ENUM ('pending','confirmed','failed','refunded');

-- fee_structures
CREATE TABLE public.fee_structures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  academic_year_id uuid NOT NULL REFERENCES public.academic_years(id) ON DELETE CASCADE,
  name text NOT NULL,
  class_id uuid REFERENCES public.classes(id) ON DELETE SET NULL,
  total_amount numeric(12,2) NOT NULL,
  due_date date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_fee_structures_updated_at BEFORE UPDATE ON public.fee_structures
FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

CREATE POLICY "Members read fee_structures" ON public.fee_structures
  FOR SELECT TO authenticated USING (public.is_school_member(auth.uid(), school_id));
CREATE POLICY "Admins manage fee_structures" ON public.fee_structures
  FOR ALL TO authenticated
  USING (public.is_school_admin(auth.uid(), school_id))
  WITH CHECK (public.is_school_admin(auth.uid(), school_id));

ALTER TABLE public.fee_structures ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.fee_structures TO authenticated;
GRANT ALL ON public.fee_structures TO service_role;

-- payments
CREATE TABLE public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  fee_structure_id uuid NOT NULL REFERENCES public.fee_structures(id) ON DELETE CASCADE,
  amount numeric(12,2) NOT NULL,
  payment_method public.payment_method NOT NULL DEFAULT 'cash',
  transaction_ref text,
  paid_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  status public.payment_status NOT NULL DEFAULT 'pending',
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_payments_updated_at BEFORE UPDATE ON public.payments
FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

CREATE POLICY "Members read payments" ON public.payments
  FOR SELECT TO authenticated USING (public.is_school_member(auth.uid(), school_id));
CREATE POLICY "Admins manage payments" ON public.payments
  FOR ALL TO authenticated
  USING (public.is_school_admin(auth.uid(), school_id))
  WITH CHECK (public.is_school_admin(auth.uid(), school_id));

ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.payments TO authenticated;
GRANT ALL ON public.payments TO service_role;

-- expenses
CREATE TABLE public.expenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  category text NOT NULL,
  description text,
  amount numeric(12,2) NOT NULL,
  expense_date date NOT NULL,
  recorded_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  receipt_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_expenses_updated_at BEFORE UPDATE ON public.expenses
FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

CREATE POLICY "Members read expenses" ON public.expenses
  FOR SELECT TO authenticated USING (public.is_school_member(auth.uid(), school_id));
CREATE POLICY "Admins manage expenses" ON public.expenses
  FOR ALL TO authenticated
  USING (public.is_school_admin(auth.uid(), school_id))
  WITH CHECK (public.is_school_admin(auth.uid(), school_id));

ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.expenses TO authenticated;
GRANT ALL ON public.expenses TO service_role;

-- =========================
-- Phase 5: Communication
-- =========================

CREATE TYPE public.notification_type AS ENUM ('info','warning','alert','success');
CREATE TYPE public announcement_audience AS ENUM ('all','students','staff','parents');

-- notifications
CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  message text NOT NULL,
  type public.notification_type NOT NULL DEFAULT 'info',
  is_read boolean NOT NULL DEFAULT false,
  link text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE POLICY "Users read own notifications" ON public.notifications
  FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Admins manage notifications" ON public.notifications
  FOR ALL TO authenticated
  USING (public.is_school_admin(auth.uid(), school_id))
  WITH CHECK (public.is_school_admin(auth.uid(), school_id));

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.notifications TO authenticated;
GRANT ALL ON public.notifications TO service_role;

-- announcements
CREATE TABLE public.announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  title text NOT NULL,
  content text NOT NULL,
  audience public.announcement_audience NOT NULL DEFAULT 'all',
  published_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  is_published boolean NOT NULL DEFAULT false,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_announcements_updated_at BEFORE UPDATE ON public.announcements
FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

CREATE POLICY "Members read announcements" ON public.announcements
  FOR SELECT TO authenticated USING (public.is_school_member(auth.uid(), school_id));
CREATE POLICY "Admins manage announcements" ON public.announcements
  FOR ALL TO authenticated
  USING (public.is_school_admin(auth.uid(), school_id))
  WITH CHECK (public.is_school_admin(auth.uid(), school_id));

ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.announcements TO authenticated;
GRANT ALL ON public.announcements TO service_role;

-- messages
CREATE TABLE public.messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  receiver_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subject text,
  body text NOT NULL,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE POLICY "Users read own messages" ON public.messages
  FOR SELECT TO authenticated USING (sender_id = auth.uid() OR receiver_id = auth.uid());
CREATE POLICY "Users send messages" ON public.messages
  FOR INSERT TO authenticated WITH CHECK (sender_id = auth.uid());
CREATE POLICY "Users update own messages" ON public.messages
  FOR UPDATE TO authenticated
  USING (sender_id = auth.uid() OR receiver_id = auth.uid())
  WITH CHECK (sender_id = auth.uid() OR receiver_id = auth.uid());

ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.messages TO authenticated;
GRANT ALL ON public.messages TO service_role;

-- =========================
-- Phase 6: Library
-- =========================

CREATE TYPE public.borrowing_status AS ENUM ('borrowed','returned','overdue');

-- library_books
CREATE TABLE public.library_books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  title text NOT NULL,
  author text NOT NULL,
  isbn text,
  category text,
  total_copies int NOT NULL DEFAULT 1,
  available_copies int NOT NULL DEFAULT 1,
  location text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_library_books_updated_at BEFORE UPDATE ON public.library_books
FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

CREATE POLICY "Members read library_books" ON public.library_books
  FOR SELECT TO authenticated USING (public.is_school_member(auth.uid(), school_id));
CREATE POLICY "Admins manage library_books" ON public.library_books
  FOR ALL TO authenticated
  USING (public.is_school_admin(auth.uid(), school_id))
  WITH CHECK (public.is_school_admin(auth.uid(), school_id));

ALTER TABLE public.library_books ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.library_books TO authenticated;
GRANT ALL ON public.library_books TO service_role;

-- book_borrowings
CREATE TABLE public.book_borrowings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  book_id uuid NOT NULL REFERENCES public.library_books(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  borrowed_at timestamptz NOT NULL DEFAULT now(),
  due_date date NOT NULL,
  returned_at timestamptz,
  fine_amount numeric(8,2) NOT NULL DEFAULT 0,
  status public.borrowing_status NOT NULL DEFAULT 'borrowed',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE POLICY "Members read book_borrowings" ON public.book_borrowings
  FOR SELECT TO authenticated USING (public.is_school_member(auth.uid(), school_id));
CREATE POLICY "Admins manage book_borrowings" ON public.book_borrowings
  FOR ALL TO authenticated
  USING (public.is_school_admin(auth.uid(), school_id))
  WITH CHECK (public.is_school_admin(auth.uid(), school_id));

ALTER TABLE public.book_borrowings ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.book_borrowings TO authenticated;
GRANT ALL ON public.book_borrowings TO service_role;

-- =========================
-- Phase 7: Transport & Hostel
-- =========================

-- transport_routes
CREATE TABLE public.transport_routes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  route_name text NOT NULL,
  bus_number text,
  driver_name text,
  driver_phone text,
  capacity int NOT NULL DEFAULT 30,
  fee_per_term numeric(10,2) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_transport_routes_updated_at BEFORE UPDATE ON public.transport_routes
FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

CREATE POLICY "Members read transport_routes" ON public.transport_routes
  FOR SELECT TO authenticated USING (public.is_school_member(auth.uid(), school_id));
CREATE POLICY "Admins manage transport_routes" ON public.transport_routes
  FOR ALL TO authenticated
  USING (public.is_school_admin(auth.uid(), school_id))
  WITH CHECK (public.is_school_admin(auth.uid(), school_id));

ALTER TABLE public.transport_routes ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.transport_routes TO authenticated;
GRANT ALL ON public.transport_routes TO service_role;

-- bus_allocations
CREATE TABLE public.bus_allocations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  route_id uuid NOT NULL REFERENCES public.transport_routes(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  academic_year_id uuid NOT NULL REFERENCES public.academic_years(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (route_id, student_id, academic_year_id)
);

CREATE POLICY "Members read bus_allocations" ON public.bus_allocations
  FOR SELECT TO authenticated USING (
    public.is_school_member(auth.uid(), (
      SELECT school_id FROM public.transport_routes WHERE id = route_id
    ))
  );
CREATE POLICY "Admins manage bus_allocations" ON public.bus_allocations
  FOR ALL TO authenticated
  USING (
    public.is_school_admin(auth.uid(), (
      SELECT school_id FROM public.transport_routes WHERE id = route_id
    ))
  )
  WITH CHECK (
    public.is_school_admin(auth.uid(), (
      SELECT school_id FROM public.transport_routes WHERE id = route_id
    ))
  );

ALTER TABLE public.bus_allocations ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bus_allocations TO authenticated;
GRANT ALL ON public.bus_allocations TO service_role;

-- hostel_rooms
CREATE TABLE public.hostel_rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  room_number text NOT NULL,
  capacity int NOT NULL DEFAULT 4,
  hostel_name text,
  fee_per_term numeric(10,2) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (school_id, room_number)
);

CREATE TRIGGER trg_hostel_rooms_updated_at BEFORE UPDATE ON public.hostel_rooms
FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

CREATE POLICY "Members read hostel_rooms" ON public.hostel_rooms
  FOR SELECT TO authenticated USING (public.is_school_member(auth.uid(), school_id));
CREATE POLICY "Admins manage hostel_rooms" ON public.hostel_rooms
  FOR ALL TO authenticated
  USING (public.is_school_admin(auth.uid(), school_id))
  WITH CHECK (public.is_school_admin(auth.uid(), school_id));

ALTER TABLE public.hostel_rooms ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.hostel_rooms TO authenticated;
GRANT ALL ON public.hostel_rooms TO service_role;

-- hostel_allocations
CREATE TABLE public.hostel_allocations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES public.hostel_rooms(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  academic_year_id uuid NOT NULL REFERENCES public.academic_years(id) ON DELETE CASCADE,
  bed_number int NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (room_id, student_id, academic_year_id)
);

CREATE POLICY "Members read hostel_allocations" ON public.hostel_allocations
  FOR SELECT TO authenticated USING (
    public.is_school_member(auth.uid(), (
      SELECT school_id FROM public.hostel_rooms WHERE id = room_id
    ))
  );
CREATE POLICY "Admins manage hostel_allocations" ON public.hostel_allocations
  FOR ALL TO authenticated
  USING (
    public.is_school_admin(auth.uid(), (
      SELECT school_id FROM public.hostel_rooms WHERE id = room_id
    ))
  )
  WITH CHECK (
    public.is_school_admin(auth.uid(), (
      SELECT school_id FROM public.hostel_rooms WHERE id = room_id
    ))
  );

ALTER TABLE public.hostel_allocations ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.hostel_allocations TO authenticated;
GRANT ALL ON public.hostel_allocations TO service_role;

-- =========================
-- Phase 8: Audit
-- =========================

-- audit_logs
CREATE TABLE public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  action text NOT NULL,
  table_name text NOT NULL,
  record_id uuid,
  old_data jsonb,
  new_data jsonb,
  ip_address inet,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE POLICY "Admins read audit_logs" ON public.audit_logs
  FOR SELECT TO authenticated USING (public.is_school_admin(auth.uid(), school_id));
CREATE POLICY "System insert audit_logs" ON public.audit_logs
  FOR INSERT TO authenticated WITH CHECK (true);

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.audit_logs TO authenticated;
GRANT ALL ON public.audit_logs TO service_role;

-- =========================
-- Indexes for performance
-- =========================

CREATE INDEX idx_terms_school_id ON public.terms(school_id);
CREATE INDEX idx_terms_academic_year_id ON public.terms(academic_year_id);
CREATE INDEX idx_departments_school_id ON public.departments(school_id);
CREATE INDEX idx_class_subjects_class_id ON public.class_subjects(class_id);
CREATE INDEX idx_class_subjects_subject_id ON public.class_subjects(subject_id);
CREATE INDEX idx_class_subjects_staff_id ON public.class_subjects(staff_id);
CREATE INDEX idx_exams_school_id ON public.exams(school_id);
CREATE INDEX idx_exams_term_id ON public.exams(term_id);
CREATE INDEX idx_exam_results_exam_id ON public.exam_results(exam_id);
CREATE INDEX idx_exam_results_student_id ON public.exam_results(student_id);
CREATE INDEX idx_exam_results_class_subject_id ON public.exam_results(class_subject_id);
CREATE INDEX idx_grading_scale_school_id ON public.grading_scale(school_id);
CREATE INDEX idx_attendance_school_id ON public.attendance(school_id);
CREATE INDEX idx_attendance_student_id ON public.attendance(student_id);
CREATE INDEX idx_attendance_class_id ON public.attendance(class_id);
CREATE INDEX idx_attendance_date ON public.attendance(date);
CREATE INDEX idx_fee_structures_school_id ON public.fee_structures(school_id);
CREATE INDEX idx_payments_school_id ON public.payments(school_id);
CREATE INDEX idx_payments_student_id ON public.payments(student_id);
CREATE INDEX idx_expenses_school_id ON public.expenses(school_id);
CREATE INDEX idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX idx_notifications_school_id ON public.notifications(school_id);
CREATE INDEX idx_announcements_school_id ON public.announcements(school_id);
CREATE INDEX idx_messages_sender_id ON public.messages(sender_id);
CREATE INDEX idx_messages_receiver_id ON public.messages(receiver_id);
CREATE INDEX idx_library_books_school_id ON public.library_books(school_id);
CREATE INDEX idx_book_borrowings_school_id ON public.book_borrowings(school_id);
CREATE INDEX idx_book_borrowings_book_id ON public.book_borrowings(book_id);
CREATE INDEX idx_book_borrowings_student_id ON public.book_borrowings(student_id);
CREATE INDEX idx_transport_routes_school_id ON public.transport_routes(school_id);
CREATE INDEX idx_bus_allocations_route_id ON public.bus_allocations(route_id);
CREATE INDEX idx_hostel_rooms_school_id ON public.hostel_rooms(school_id);
CREATE INDEX idx_hostel_allocations_room_id ON public.hostel_allocations(room_id);
CREATE INDEX idx_audit_logs_school_id ON public.audit_logs(school_id);
CREATE INDEX idx_audit_logs_user_id ON public.audit_logs(user_id);
CREATE INDEX idx_audit_logs_table_name ON public.audit_logs(table_name);
CREATE INDEX idx_audit_logs_created_at ON public.audit_logs(created_at);
