export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      academic_years: {
        Row: {
          created_at: string
          end_date: string
          id: string
          is_current: boolean
          name: string
          school_id: string
          start_date: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          end_date: string
          id?: string
          is_current?: boolean
          name: string
          school_id: string
          start_date: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          end_date?: string
          id?: string
          is_current?: boolean
          name?: string
          school_id?: string
          start_date?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "academic_years_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      announcements: {
        Row: {
          audience: Database["public"]["Enums"]["announcement_audience"]
          content: string
          created_at: string
          id: string
          is_published: boolean
          published_at: string | null
          published_by: string | null
          school_id: string
          title: string
          updated_at: string
        }
        Insert: {
          audience?: Database["public"]["Enums"]["announcement_audience"]
          content: string
          created_at?: string
          id?: string
          is_published?: boolean
          published_at?: string | null
          published_by?: string | null
          school_id: string
          title: string
          updated_at?: string
        }
        Update: {
          audience?: Database["public"]["Enums"]["announcement_audience"]
          content?: string
          created_at?: string
          id?: string
          is_published?: boolean
          published_at?: string | null
          published_by?: string | null
          school_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          created_at: string
          id: string
          ip_address: string | null
          new_data: Json | null
          old_data: Json | null
          record_id: string | null
          school_id: string
          table_name: string
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string
          id?: string
          ip_address?: string | null
          new_data?: Json | null
          old_data?: Json | null
          record_id?: string | null
          school_id: string
          table_name: string
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          ip_address?: string | null
          new_data?: Json | null
          old_data?: Json | null
          record_id?: string | null
          school_id?: string
          table_name?: string
          user_id?: string | null
        }
        Relationships: []
      }
      book_borrowings: {
        Row: {
          book_id: string
          borrowed_at: string
          created_at: string
          due_date: string
          fine_amount: number
          id: string
          returned_at: string | null
          school_id: string
          status: Database["public"]["Enums"]["borrowing_status"]
          student_id: string
        }
        Insert: {
          book_id: string
          borrowed_at?: string
          created_at?: string
          due_date: string
          fine_amount?: number
          id?: string
          returned_at?: string | null
          school_id: string
          status?: Database["public"]["Enums"]["borrowing_status"]
          student_id: string
        }
        Update: {
          book_id?: string
          borrowed_at?: string
          created_at?: string
          due_date?: string
          fine_amount?: number
          id?: string
          returned_at?: string | null
          school_id?: string
          status?: Database["public"]["Enums"]["borrowing_status"]
          student_id?: string
        }
        Relationships: []
      }
      bus_allocations: {
        Row: {
          academic_year_id: string
          created_at: string
          id: string
          route_id: string
          student_id: string
        }
        Insert: {
          academic_year_id: string
          created_at?: string
          id?: string
          route_id: string
          student_id: string
        }
        Update: {
          academic_year_id?: string
          created_at?: string
          id?: string
          route_id?: string
          student_id?: string
        }
        Relationships: []
      }
      classes: {
        Row: {
          academic_year_id: string | null
          capacity: number | null
          class_teacher_id: string | null
          created_at: string
          grade_level: number | null
          id: string
          name: string
          school_id: string
          section: string | null
          updated_at: string
        }
        Insert: {
          academic_year_id?: string | null
          capacity?: number | null
          class_teacher_id?: string | null
          created_at?: string
          grade_level?: number | null
          id?: string
          name: string
          school_id: string
          section?: string | null
          updated_at?: string
        }
        Update: {
          academic_year_id?: string | null
          capacity?: number | null
          class_teacher_id?: string | null
          created_at?: string
          grade_level?: number | null
          id?: string
          name?: string
          school_id?: string
          section?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      class_subjects: {
        Row: {
          academic_year_id: string
          class_id: string
          created_at: string
          id: string
          staff_id: string | null
          subject_id: string
        }
        Insert: {
          academic_year_id: string
          class_id: string
          created_at?: string
          id?: string
          staff_id?: string | null
          subject_id: string
        }
        Update: {
          academic_year_id?: string
          class_id?: string
          created_at?: string
          id?: string
          staff_id?: string | null
          subject_id?: string
        }
        Relationships: []
      }
      departments: {
        Row: {
          created_at: string
          head_staff_id: string | null
          id: string
          name: string
          school_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          head_staff_id?: string | null
          id?: string
          name: string
          school_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          head_staff_id?: string | null
          id?: string
          name?: string
          school_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      exam_results: {
        Row: {
          class_subject_id: string
          created_at: string
          exam_id: string
          grade: string | null
          id: string
          marks: number
          remarks: string | null
          student_id: string
          updated_at: string
        }
        Insert: {
          class_subject_id: string
          created_at?: string
          exam_id: string
          grade?: string | null
          id?: string
          marks: number
          remarks?: string | null
          student_id: string
          updated_at?: string
        }
        Update: {
          class_subject_id?: string
          created_at?: string
          exam_id?: string
          grade?: string | null
          id?: string
          marks?: number
          remarks?: string | null
          student_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      exams: {
        Row: {
          created_at: string
          exam_date: string | null
          id: string
          name: string
          school_id: string
          term_id: string
          total_marks: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          exam_date?: string | null
          id?: string
          name: string
          school_id: string
          term_id: string
          total_marks?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          exam_date?: string | null
          id?: string
          name?: string
          school_id?: string
          term_id?: string
          total_marks?: number
          updated_at?: string
        }
        Relationships: []
      }
      expenses: {
        Row: {
          amount: number
          category: string
          created_at: string
          description: string | null
          expense_date: string
          id: string
          receipt_url: string | null
          recorded_by: string | null
          school_id: string
          updated_at: string
        }
        Insert: {
          amount: number
          category: string
          created_at?: string
          description?: string | null
          expense_date: string
          id?: string
          receipt_url?: string | null
          recorded_by?: string | null
          school_id: string
          updated_at?: string
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string
          description?: string | null
          expense_date?: string
          id?: string
          receipt_url?: string | null
          recorded_by?: string | null
          school_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      fee_structures: {
        Row: {
          academic_year_id: string
          class_id: string | null
          created_at: string
          due_date: string | null
          id: string
          name: string
          school_id: string
          total_amount: number
          updated_at: string
        }
        Insert: {
          academic_year_id: string
          class_id?: string | null
          created_at?: string
          due_date?: string | null
          id?: string
          name: string
          school_id: string
          total_amount: number
          updated_at?: string
        }
        Update: {
          academic_year_id?: string
          class_id?: string | null
          created_at?: string
          due_date?: string | null
          id?: string
          name?: string
          school_id?: string
          total_amount?: number
          updated_at?: string
        }
        Relationships: []
      }
      grading_scale: {
        Row: {
          created_at: string
          description: string | null
          grade: string
          id: string
          max_mark: number
          min_mark: number
          points: number
          school_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          grade: string
          id?: string
          max_mark: number
          min_mark: number
          points?: number
          school_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          grade?: string
          id?: string
          max_mark?: number
          min_mark?: number
          points?: number
          school_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      hostel_allocations: {
        Row: {
          academic_year_id: string
          bed_number: number
          created_at: string
          id: string
          room_id: string
          student_id: string
        }
        Insert: {
          academic_year_id: string
          bed_number: number
          created_at?: string
          id?: string
          room_id: string
          student_id: string
        }
        Update: {
          academic_year_id?: string
          bed_number?: number
          created_at?: string
          id?: string
          room_id?: string
          student_id?: string
        }
        Relationships: []
      }
      hostel_rooms: {
        Row: {
          capacity: number
          created_at: string
          fee_per_term: number
          hostel_name: string | null
          id: string
          room_number: string
          school_id: string
          updated_at: string
        }
        Insert: {
          capacity?: number
          created_at?: string
          fee_per_term?: number
          hostel_name?: string | null
          id?: string
          room_number: string
          school_id: string
          updated_at?: string
        }
        Update: {
          capacity?: number
          created_at?: string
          fee_per_term?: number
          hostel_name?: string | null
          id?: string
          room_number?: string
          school_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      library_books: {
        Row: {
          available_copies: number
          author: string
          category: string | null
          created_at: string
          id: string
          isbn: string | null
          location: string | null
          school_id: string
          title: string
          total_copies: number
          updated_at: string
        }
        Insert: {
          available_copies?: number
          author: string
          category?: string | null
          created_at?: string
          id?: string
          isbn?: string | null
          location?: string | null
          school_id: string
          title: string
          total_copies?: number
          updated_at?: string
        }
        Update: {
          available_copies?: number
          author?: string
          category?: string | null
          created_at?: string
          id?: string
          isbn?: string | null
          location?: string | null
          school_id?: string
          title?: string
          total_copies?: number
          updated_at?: string
        }
        Relationships: []
      }
      messages: {
        Row: {
          body: string
          created_at: string
          id: string
          is_read: boolean
          receiver_id: string
          school_id: string
          sender_id: string
          subject: string | null
        }
        Insert: {
          body: string
          created_at?: string
          id?: string
          is_read?: boolean
          receiver_id: string
          school_id: string
          sender_id: string
          subject?: string | null
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          is_read?: boolean
          receiver_id?: string
          school_id?: string
          sender_id?: string
          subject?: string | null
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean
          link: string | null
          message: string
          school_id: string
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          message: string
          school_id: string
          title: string
          type?: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          message?: string
          school_id?: string
          title?: string
          type?: Database["public"]["Enums"]["notification_type"]
          user_id?: string
        }
        Relationships: []
      }
      attendance: {
        Row: {
          class_id: string
          created_at: string
          date: string
          id: string
          marked_by: string | null
          notes: string | null
          school_id: string
          status: Database["public"]["Enums"]["attendance_status"]
          student_id: string
        }
        Insert: {
          class_id: string
          created_at?: string
          date: string
          id?: string
          marked_by?: string | null
          notes?: string | null
          school_id: string
          status?: Database["public"]["Enums"]["attendance_status"]
          student_id: string
        }
        Update: {
          class_id?: string
          created_at?: string
          date?: string
          id?: string
          marked_by?: string | null
          notes?: string | null
          school_id?: string
          status?: Database["public"]["Enums"]["attendance_status"]
          student_id?: string
        }
        Relationships: []
      }
      attendance_settings: {
        Row: {
          created_at: string
          enable_biometric: boolean
          enable_qr: boolean
          id: string
          late_threshold_minutes: number
          school_id: string
          sms_alerts: boolean
          updated_at: string
        }
        Insert: {
          created_at?: string
          enable_biometric?: boolean
          enable_qr?: boolean
          id?: string
          late_threshold_minutes?: number
          school_id: string
          sms_alerts?: boolean
          updated_at?: string
        }
        Update: {
          created_at?: string
          enable_biometric?: boolean
          enable_qr?: boolean
          id?: string
          late_threshold_minutes?: number
          school_id?: string
          sms_alerts?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          fee_structure_id: string
          id: string
          paid_at: string | null
          paid_by: string | null
          payment_method: Database["public"]["Enums"]["payment_method"]
          school_id: string
          status: Database["public"]["Enums"]["payment_status"]
          student_id: string
          transaction_ref: string | null
          updated_at: string
        }
        Insert: {
          amount: number
          created_at?: string
          fee_structure_id: string
          id?: string
          paid_at?: string | null
          paid_by?: string | null
          payment_method?: Database["public"]["Enums"]["payment_method"]
          school_id: string
          status?: Database["public"]["Enums"]["payment_status"]
          student_id: string
          transaction_ref?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          fee_structure_id?: string
          id?: string
          paid_at?: string | null
          paid_by?: string | null
          payment_method?: Database["public"]["Enums"]["payment_method"]
          school_id?: string
          status?: Database["public"]["Enums"]["payment_status"]
          student_id?: string
          transaction_ref?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      schools: {
        Row: {
          address: string | null
          code: string | null
          country: string | null
          created_at: string
          email: string | null
          id: string
          logo_url: string | null
          motto: string | null
          name: string
          owner_id: string | null
          phone: string | null
          school_type: string | null
          updated_at: string
          website: string | null
        }
        Insert: {
          address?: string | null
          code?: string | null
          country?: string | null
          created_at?: string
          email?: string | null
          id?: string
          logo_url?: string | null
          motto?: string | null
          name: string
          owner_id?: string | null
          phone?: string | null
          school_type?: string | null
          updated_at?: string
          website?: string | null
        }
        Update: {
          address?: string | null
          code?: string | null
          country?: string | null
          created_at?: string
          email?: string | null
          id?: string
          logo_url?: string | null
          motto?: string | null
          name?: string
          owner_id?: string | null
          phone?: string | null
          school_type?: string | null
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      staff: {
        Row: {
          created_at: string
          department: string | null
          email: string | null
          employee_number: string | null
          first_name: string
          hire_date: string | null
          id: string
          job_title: string | null
          last_name: string
          phone: string | null
          photo_url: string | null
          school_id: string
          status: Database["public"]["Enums"]["staff_status"]
          updated_at: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          department?: string | null
          email?: string | null
          employee_number?: string | null
          first_name: string
          hire_date?: string | null
          id?: string
          job_title?: string | null
          last_name: string
          phone?: string | null
          photo_url?: string | null
          school_id: string
          status?: Database["public"]["Enums"]["staff_status"]
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          department?: string | null
          email?: string | null
          employee_number?: string | null
          first_name?: string
          hire_date?: string | null
          id?: string
          job_title?: string | null
          last_name?: string
          phone?: string | null
          photo_url?: string | null
          school_id?: string
          status?: Database["public"]["Enums"]["staff_status"]
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      students: {
        Row: {
          address: string | null
          admission_date: string
          admission_number: string
          class_id: string | null
          created_at: string
          date_of_birth: string | null
          first_name: string
          gender: Database["public"]["Enums"]["gender"] | null
          guardian_email: string | null
          guardian_name: string | null
          guardian_phone: string | null
          id: string
          last_name: string
          medical_notes: string | null
          photo_url: string | null
          school_id: string
          status: Database["public"]["Enums"]["student_status"]
          updated_at: string
        }
        Insert: {
          address?: string | null
          admission_date?: string
          admission_number: string
          class_id?: string | null
          created_at?: string
          date_of_birth?: string | null
          first_name: string
          gender?: Database["public"]["Enums"]["gender"] | null
          guardian_email?: string | null
          guardian_name?: string | null
          guardian_phone?: string | null
          id?: string
          last_name: string
          medical_notes?: string | null
          photo_url?: string | null
          school_id: string
          status?: Database["public"]["Enums"]["student_status"]
          updated_at?: string
        }
        Update: {
          address?: string | null
          admission_date?: string
          admission_number?: string
          class_id?: string | null
          created_at?: string
          date_of_birth?: string | null
          first_name?: string
          gender?: Database["public"]["Enums"]["gender"] | null
          guardian_email?: string | null
          guardian_name?: string | null
          guardian_phone?: string | null
          id?: string
          last_name?: string
          medical_notes?: string | null
          photo_url?: string | null
          school_id?: string
          status?: Database["public"]["Enums"]["student_status"]
          updated_at?: string
        }
        Relationships: []
      }
      subjects: {
        Row: {
          code: string | null
          created_at: string
          description: string | null
          id: string
          name: string
          school_id: string
          updated_at: string
        }
        Insert: {
          code?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name: string
          school_id: string
          updated_at?: string
        }
        Update: {
          code?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          school_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      terms: {
        Row: {
          academic_year_id: string
          created_at: string
          end_date: string
          id: string
          is_current: boolean
          name: string
          school_id: string
          start_date: string
          updated_at: string
        }
        Insert: {
          academic_year_id: string
          created_at?: string
          end_date: string
          id?: string
          is_current?: boolean
          name: string
          school_id: string
          start_date: string
          updated_at?: string
        }
        Update: {
          academic_year_id?: string
          created_at?: string
          end_date?: string
          id?: string
          is_current?: boolean
          name?: string
          school_id?: string
          start_date?: string
          updated_at?: string
        }
        Relationships: []
      }
      transport_routes: {
        Row: {
          capacity: number
          created_at: string
          driver_name: string | null
          driver_phone: string | null
          fee_per_term: number
          id: string
          route_name: string
          school_id: string
          updated_at: string
        }
        Insert: {
          capacity?: number
          created_at?: string
          driver_name?: string | null
          driver_phone?: string | null
          fee_per_term?: number
          id?: string
          route_name: string
          school_id: string
          updated_at?: string
        }
        Update: {
          capacity?: number
          created_at?: string
          driver_name?: string | null
          driver_phone?: string | null
          fee_per_term?: number
          id?: string
          route_name?: string
          school_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          school_id: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          school_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          school_id?: string | null
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_school: {
        Args: {
          _address: string
          _code: string
          _country: string
          _email: string
          _name: string
          _phone: string
          _school_type: string
        }
        Returns: string
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _school_id: string
          _user_id: string
        }
        Returns: boolean
      }
      is_school_admin: {
        Args: { _school_id: string; _user_id: string }
        Returns: boolean
      }
      is_school_member: {
        Args: { _school_id: string; _user_id: string }
        Returns: boolean
      }
      user_school_ids: { Args: { _user_id: string }; Returns: string[] }
    }
    Enums: {
      app_role:
        | "super_admin"
        | "school_admin"
        | "principal"
        | "accountant"
        | "teacher"
        | "student"
        | "parent"
      announcement_audience: "all" | "students" | "staff" | "parents"
      attendance_status: "present" | "absent" | "late" | "excused"
      borrowing_status: "borrowed" | "returned" | "overdue"
      gender: "male" | "female" | "other"
      notification_type: "info" | "warning" | "alert" | "success"
      payment_method: "mpesa" | "airtel_money" | "bank" | "cash" | "other"
      payment_status: "pending" | "confirmed" | "failed" | "refunded"
      staff_status: "active" | "on_leave" | "terminated"
      student_status:
        | "active"
        | "graduated"
        | "transferred"
        | "suspended"
        | "withdrawn"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: [
        "super_admin",
        "school_admin",
        "principal",
        "accountant",
        "teacher",
        "student",
        "parent",
      ],
      announcement_audience: ["all", "students", "staff", "parents"],
      attendance_status: ["present", "absent", "late", "excused"],
      borrowing_status: ["borrowed", "returned", "overdue"],
      gender: ["male", "female", "other"],
      notification_type: ["info", "warning", "alert", "success"],
      payment_method: ["mpesa", "airtel_money", "bank", "cash", "other"],
      payment_status: ["pending", "confirmed", "failed", "refunded"],
      staff_status: ["active", "on_leave", "terminated"],
      student_status: [
        "active",
        "graduated",
        "transferred",
        "suspended",
        "withdrawn",
      ],
    },
  },
} as const
